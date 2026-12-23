'use strict';
const fs=require('node:fs');
const {isDeepStrictEqual:equal}=require('node:util');
const {root,catalog,file,bytes,json,check,sha,pick,lock,guarded}=require('./catalog.cjs');
const {summarise}=require('./summary.cjs');
const {explain,attention,compare,detail,difference,samples}=require('./explain.cjs');
const cache=new Map();
const fields='id pair order arm provider work workload mode checkpoint repeat model effort seconds reserve previous variant';
function assemble(base,c,plan,card,hash,time){
  check(Array.isArray(plan.rows)&&(!plan.name||plan.name===c.name),'Invalid plan');
  const waiting=!card;
  if(card){
    check(Array.isArray(card.rows) && (!c.legacy || card.task===c.legacy),'Unsupported summary');
    for(const k of ['builds','pin','clock','execution','kind']){
      if(!c.legacy||card[k]!=null)check(equal(card[k],plan[k]),'Plan mismatch in '+k);
    }
    check(!card.primary || card.primary===c.name,'Conflicting campaign');
  }
  const index=new Map((card?.rows||[]).map((r,i)=>[r.id,i]));
  check(!card||index.size===card.rows.length,'Duplicate case');
  const ids=new Set();
  const rows=plan.rows.map((p,i)=>{
    check(/^[\w-]+$/.test(p.id)&&!ids.has(p.id)&&plan.builds[p.arm]&&p.order===i+1,'Invalid schedule');
    ids.add(p.id);
    const pos=index.get(p.id),r=card?.rows[pos];
    check(waiting||c.legacy||pos===i,'Missing or reordered case');
    if(r)for(const key of fields.split(' ')){
      if(key==='seconds'&&c.legacy)continue;
      if(key in r)check(p[key]===r[key],'Schedule mismatch in '+key);
    }
    if(r&&typeof r.setup==='string')check(r.setup===(p.arm==='base'?'deployed':p.arm),'Legacy setup mismatch');
    const meta={...pick(p,fields),campaign:c.name,build:pick(plan.builds[p.arm],'commit tree ref'),
      client:plan.versions?.[p.provider],runner:plan.pin,source:c.source,pointer:r?'/rows/'+pos:null};
    const row=explain(meta,r,c.legacy,waiting);
    if(row.status==='running'){
      try{
        const start=json(bytes(base,c.dir+'/'+p.id+'.start.json',8192));
        if(start.id===p.id)row.start=start.time;
      }catch{/* The start may not have been published yet. */}
    }
    return row;
  });
  check([...index.keys()].every(id=>ids.has(id)),'Unknown case');
  const count=fn=>rows.filter(fn).length;
  const progress={scheduled:rows.length,finished:count(r=>r.finished),graded:count(r=>r.status==='graded'),
    blocked:count(r=>r.status==='blocked'),interrupted:count(r=>r.status==='interrupted'||r.controllerInterrupted),
    running:count(r=>r.status==='running'),unattempted:count(r=>r.status==='unattempted'),missing:count(r=>r.status==='missing')};
  const pairs=compare(rows,card,c.legacy);
  const pending=new Map(rows.filter(r=>['running','unattempted'].includes(r.status)).map(r=>[r.id,r.seconds+(plan.rows[r.order-1].overheadSeconds||0)]));
  const rounds=card?.rounds||[];
  const calibration=plan.kind==='calibration';
  if(calibration&&card)check(equal(rounds,plan.parallel.rounds),'Changed calibration rounds');
  for(const [n,round] of rounds.entries()){
    const matches=rows.filter(r=>round.includes(r.id));
    check(calibration?matches.length===round.length&&matches.every(r=>plan.rows[r.order-1].round===n+1):round.length===2&&matches.length===2&&matches[0].provider!==matches[1].provider&&matches.every(r=>!r.round),'Invalid parallel schedule');
    for(const r of matches)r.round=n+1;
  }
  const remaining=calibration?require('../../follow-up/unification/matched/matrix.cjs').roundSeconds(plan.rows.filter(r=>pending.has(r.id))):rows.filter(r=>!r.round).reduce((sum,r)=>sum+(pending.get(r.id)||0),0)+
    rounds.reduce((sum,round)=>sum+Math.max(...round.map(id=>pending.get(id)||0)),0);
  const last=rows.filter(r=>r.finishedAt||r.start).flatMap(r=>[r.finishedAt,r.start]).filter(Boolean).sort().at(-1);
  return {schema:1,campaign:c.name,snapshot:hash,checkpoint:time,last,progress,remaining,waiting,
    kind:plan.kind,stage:plan.stage,execution:plan.execution,clock:pick(plan.clock,'startedAt targetAt deadline'),pin:plan.pin,
    ...pick(card,'decision recommendation usd lunaUSD observedUSD lunaSpend spend outOfTime'),
    stop:card?.stopReason?.split('\n')[0].replace(/(?:[A-Z]:[\\/]|\/home\/).*/i,'[private]'),
    amendments:card?.continuation?[pick(card.continuation,'at runner grader after'),...(card.continuation.revisions||[]).map(x=>pick(x,'at runner after reason'))]:[],
    modes:card?.modes?.map(m=>pick(m,'reference provider mode decision')),
    overhead:plan.kind==='quick'?card?.overhead?.map(o=>({...pick(o,'id arm pair comparable'),difference:difference(o.difference)})):undefined,
    rows,pairs,attention:attention(rows),samples:card&&['full','comparison'].includes(plan.kind)?samples(rows,pairs,card):[]};
}
function read(base,c,force=false){
  const key=base+'|'+c.name,prev=cache.get(key);
  const stat=fs.statSync(file(base,c.source),{throwIfNoEntry:false});
  const stamp=stat&&[stat.size,stat.mtimeMs,stat.ino].join('-');
  if(!force && prev && stamp===prev.stamp && Date.now()-prev.checked<30000)return prev;
  check(stat||(!prev?.card&&!c.legacy),'Missing checkpoint');
  if(!stat&&!fs.existsSync(file(base,c.dir+'/plan.json'))&&!prev){
    return {checked:Date.now(),view:{schema:1,campaign:c.name,snapshot:'setup',waiting:true,rows:[],attention:[],pairs:[],
      progress:{scheduled:0,finished:0,running:0},clock:{},kind:'setup',execution:'unknown'}};
  }
  const plan=json(bytes(base,c.dir+'/plan.json'));
  const raw=stat&&bytes(base,c.source);
  const card=raw&&json(raw);
  const view=assemble(base,c,plan,card,raw?sha(raw):'waiting',stat?.mtime.toISOString());
  const entry={stamp,card,view,checked:Date.now()};
  cache.set(key,entry);
  return entry;
}
function source(base,which='primary'){
  const cat=catalog(base);
  const c=cat.campaigns.find(x=>x.name===(which==='primary'?cat.primary:which));
  check(c,'Unknown campaign');
  return c;
}
// Share of real queue results that meet each measure, kept by hand or by a script. Optional.
function fieldMeasures(base){
  const name='docs/field-measures.json';
  if(!fs.existsSync(file(base,name)))return;
  const {measures}=json(bytes(base,name,1e5));
  const percent=n=>Number.isFinite(n)&&n>=0&&n<=100;
  check(Array.isArray(measures)&&measures.every(m=>typeof m.name==='string'&&percent(m.target)&&m.readings?.length&&m.readings.every(r=>/^[\d-]{10}$/.test(r.date)&&percent(r.value))),'Invalid field measures');
  return measures.map(m=>({...pick(m,'name target'),readings:m.readings.map(r=>pick(r,'date value'))}));
}
function snapshot(base=root,which='primary',force=false,readOnly=false){
  const c=source(base,which);
  let entry,error;
  try{entry=read(base,c,force)}catch(e){
    entry=cache.get(base+'|'+c.name);
    if(!entry)throw e;
    error=e.public?e.message:'Checkpoint unreadable';
  }
  const v={...entry.view},observed=lock(base,c.dir);
  try{v.field=fieldMeasures(base)}catch{error=error||'docs/field-measures.json cannot be read'}
  const restricted=!readOnly&&(guarded(base)||v.execution==='live'&&Boolean(v.progress.running));
  const header={...pick(v,'schema campaign snapshot checkpoint last remaining waiting kind execution'),clock:v.clock,progress:v.progress,
    closed:c.closed,remaining:c.closed?0:v.remaining,
    readOnly,samples:c.role==='primary'?v.samples:[],
    lock:observed,restricted,error,review:c.review,role:c.role,read:new Date(error?entry.checked:Date.now()).toISOString()};
  const progress=r=>pick(r,'order status start seconds provider work variant arm mode repeat finished round');
  if(restricted)return {...header,samples:[],rows:v.rows.map(progress),pairs:[],attention:[]};
  if(readOnly){
    const done=v.rows.filter(r=>r.finished);
    const pairs=compare(done,entry.card,c.legacy);
    return {...v,...header,rows:v.rows.map(r=>r.finished?r:progress(r)),
      pairs,attention:attention(done),summary:summarise({...v,...header,rows:done,pairs})};
  }
  return {...v,...header,summary:summarise({...v,...header})};
}
function inspect(base,name,id,hash,readOnly=false){
  const c=source(base,name),v=snapshot(base,c.name,false,readOnly);
  check(!v.restricted&&!v.error&&hash===v.snapshot,'Snapshot changed or restricted');
  const row=v.rows.find(r=>r.id===id);
  check(row&&(!readOnly||row.finished),'Unknown case');
  const card=cache.get(base+'|'+c.name).card;
  return detail(base,c,row,card?.rows.find(r=>r.id===id),hash,card);
}
module.exports={snapshot,inspect,source,assemble};
