'use strict';
// One reading of a run. The Result page and `query.cjs --summary` both use it, so people and agents see the same answer.
const {names,steps,variants,said}=require('./public/names.js');
const {decide,stages:route}=require('./decision.cjs');
const builds=['dev','candidate'];
const label=arm=>arm==='dev'?'Deployed':'Candidate';
const client=p=>p==='codex'?'Codex':p==='claude'?'Claude':p;
const plural=(n,word,many=word+'s')=>n+' '+(n===1?word:many);
const sum=(rows,key)=>rows.reduce((n,r)=>n+(Number.isFinite(r[key])?r[key]:0),0);
const outcome=p=>Math.sign(p.candidate.accepted-p.dev.accepted);
// Two-sided sign test. Ties carry no information about direction.
function chance(better,worse){
  const n=better+worse;
  if(!n)return null;
  let ways=0,term=1;
  for(let k=0;k<=Math.min(better,worse);k++){ways+=term;term=term*(n-k)/(k+1)}
  return Math.min(1,2*ways/2**n);
}
function tally(pairs){
  const count=fn=>pairs.filter(fn).length;
  const better=count(p=>outcome(p)>0),worse=count(p=>outcome(p)<0),same=pairs.length-better-worse;
  return {pairs:pairs.length,better,same,worse,bothZero:count(p=>!p.dev.accepted&&!p.candidate.accepted),chance:chance(better,worse)};
}
function stall(row){
  const entries=Object.entries(row.controls);
  const hit=entries.find(([,v])=>v==='failed')||entries.find(([,v])=>v==='unexercised');
  return hit&&{step:hit[0],result:hit[1]==='failed'?'failed':'not reached'};
}
const cut=r=>!!r.controllerInterrupted||['timeout','infrastructure','interrupted'].includes(r.status);
function spending(pairs,arm){
  const rows=pairs.map(p=>p[arm]),empty=rows.filter(r=>r.accepted===0);
  return {arm,cases:rows.length,requested:sum(rows,'requested'),accepted:sum(rows,'accepted'),
    empty:empty.length,cut:rows.filter(cut).length,partial:rows.filter(r=>r.complete!==true).length,
    tokens:sum(rows,'tokens'),emptyTokens:sum(empty,'tokens'),seconds:Math.round(sum(rows,'duration'))};
}
function verdict(v,models,pairs){
  const running=v.progress.running||(!v.closed&&v.progress.unattempted);
  const decision=v.decision||'';
  const thin=models.every(m=>m.chance==null||m.chance>0.1);
  const [title,tone]=!models.length?['No finished pairs yet','open']:/hold/.test(decision)?['Keep the deployed build','hold']:
    decision==='sample passed'?['The candidate passed this sample','pass']:['No verdict from this run','open'];
  const reasons=models.map(m=>{
    const [d,c]=m.builds;
    return m.name+': candidate accepted '+c.accepted+' of '+c.requested+' jobs, deployed '+d.accepted+' of '+d.requested+'. Candidate did better in '+
      plural(m.better,'pair')+', worse in '+m.worse+', the same in '+m.same+(m.bothZero?' ('+m.bothZero+' where neither delivered)':'')+'.';
  });
  if(models.length)reasons.push(thin?'The differences are small enough to be chance.':
    models.filter(m=>m.chance!=null&&m.chance<=0.1).map(m=>m.name).join(' and ')+': a split this uneven is rarely chance.');
  const held=pairs.filter(p=>p.saved.decision==='hold').length;
  const lost=[...new Set(pairs.filter(p=>outcome(p)<0).map(p=>names[p.dev.work]||p.dev.work))];
  const why=tone==='hold'?'The scorer holds the whole run if any pair is held. '+plural(held,'pair is','pairs are')+' held.'+(lost.length?' The candidate accepted fewer jobs on '+lost.join(', ')+'.':''):null;
  return {why,title:(running&&models.length?'So far: '+title[0].toLowerCase()+title.slice(1):title),tone,scorer:decision||'pending',owner:v.review||'none',thin,reasons};
}
function next(v,pairs){
  const list=[];
  for(const p of pairs){
    const lost=p.dev.accepted-p.candidate.accepted,row=p.candidate;
    const at=stall(row),missed=(p.dev.checks||0)-(row.checks||0),caught=(p.dev.caught||0)-(row.caught||0);
    const why=[],issues=p.saved.issues||[];
    if(lost>0)why.push('Accepted '+row.accepted+' against '+p.dev.accepted);
    if(missed>0)why.push(plural(missed,'fewer check')+' passed');
    if(caught>0)why.push(plural(caught,'fewer defect')+' caught');
    if(issues.includes('core'))why.push('fewer core checks passed');
    if(row.variant&&why.length)why.splice(0,why.length,'Deployed: '+said(p.dev).toLowerCase()+'. Candidate: '+said(row).toLowerCase());
    if(!why.length)continue;
    if(at&&!row.variant)why.push('first missed step “'+(steps[at.step]||at.step)+'”');
    if(cut(row))why.push('cut off before it finished');
    list.push({pair:p.id,variant:row.variant,work:names[row.work]||row.work,client:client(row.provider),repeat:row.repeat,checkpoint:row.checkpoint,
      why:why.join(', '),case:row.id,weight:Math.max(0,lost)*10+Math.max(0,missed)+Math.max(0,caught)+(issues.includes('core')?3:0)});
  }
  return list.sort((a,b)=>b.weight-a.weight).slice(0,5).map(({weight,...x})=>x);
}
function summarise(v){
  const byId=new Map(v.rows.filter(r=>r.id).map(r=>[r.id,r]));
  const ready=r=>r?.finished&&r.valid!==false&&Number.isFinite(r.accepted);
  const pairs=v.pairs.filter(p=>p.reference==='dev'&&ready(byId.get(p.a))&&ready(byId.get(p.b)))
    .map(p=>({id:p.pair,saved:p,dev:byId.get(p.a),candidate:byId.get(p.b)}));
  const models=[...Map.groupBy(pairs,p=>p.dev.provider)].map(([provider,group])=>
    ({provider,name:client(provider),model:group[0].dev.model,...tally(group),builds:builds.map(arm=>spending(group,arm))}));
  const works=[...Map.groupBy(pairs,p=>p.dev.work)].map(([work,group])=>({work,name:names[work]||work,mode:group[0].dev.mode,
    results:group.map(p=>({pair:p.id,variant:p.dev.variant,said:p.dev.variant&&[said(p.dev),said(p.candidate)],provider:p.dev.provider,checkpoint:p.dev.checkpoint,repeat:p.dev.repeat,
      requested:p.dev.requested,dev:p.dev.accepted,candidate:p.candidate.accepted,result:['worse','same','better'][outcome(p)+1]}))}))
    .sort((a,b)=>a.mode.localeCompare(b.mode));
  const queue=pairs.filter(p=>p.dev.mode==='queue');
  const stages=queue.length?builds.map(arm=>({arm,...Object.fromEntries(['requested','completed','reproduced','cited','accepted'].map(k=>[k,sum(queue.map(p=>p[arm]),k)]))})):[];
  const stalls=new Map();
  for(const p of queue)for(const arm of builds){
    const at=stall(p[arm]);
    if(!at)continue;
    const key=[p.dev.work,at.step,at.result].join('/');
    if(!stalls.has(key))stalls.set(key,{work:names[p.dev.work]||p.dev.work,step:steps[at.step]||at.step,key:at.step,result:at.result,dev:0,candidate:0});
    stalls.get(key)[arm]++;
  }
  const repeats=[...Map.groupBy(pairs.flatMap(p=>builds.map(a=>p[a])),r=>[r.arm,r.provider,r.work,r.checkpoint].join('/')).values()].filter(g=>g.length>1);
  const fair=pairs.filter(p=>p.saved.difference?.tokens!=null);
  const rule=pairs.some(p=>p.dev.variant)?decide(pairs,{stage:v.stage,running:!!v.progress.running||!v.closed&&!!v.progress.unattempted}):undefined;
  return {campaign:v.campaign,simulated:v.execution!=='live',progress:v.progress,excluded:v.pairs.filter(p=>p.reference==='dev'&&[p.a,p.b].every(id=>byId.get(id)?.finished)).length-pairs.length,
    pairs:pairs.length,verdict:rule?{...verdict(v,models,pairs),title:rule.title,tone:rule.tone,why:rule.why,scorer:'none saved, calculated from the rule of 21 December'}:verdict(v,models,pairs),
    rule,route:rule&&route(pairs),field:v.field,models,works,stages,
    stalls:[...stalls.values()].sort((a,b)=>b.dev+b.candidate-a.dev-a.candidate),
    repeats:{groups:repeats.length,disagree:repeats.filter(g=>new Set(g.map(r=>r.accepted)).size>1).length},
    fair:{pairs:fair.length,dev:sum(fair.map(p=>p.dev),'tokens'),candidate:sum(fair.map(p=>p.candidate),'tokens')},next:next(v,pairs)};
}
const percent=n=>Math.round(n*100)+'%';
const million=n=>(n/1e6).toFixed(1)+'M';
function ruleText(s){
  const show=(l,n)=>n==null?'-':l.unit==='tokens'?Math.round(n):Math.round(n)+'%';
  const wide=l=>l.low==null?'-':Math.round(l.low)+' to '+(l.high>0?'+':'')+Math.round(l.high);
  const out=['','## The five limits','','| Limit | Deployed | Candidate | Change | 95% interval | Rule | State |','|---|---:|---:|---:|---:|---|---|',
    ...s.rule.limits.map(l=>'| '+[l.name,show(l,l.deployed),show(l,l.candidate),l.text,wide(l),l.limit,l.state].join(' | ')+' |'),
    '','## Each pair','','| Task | Version | Client | Deployed | Candidate |','|---|---|---|---|---|',
    ...s.works.flatMap(w=>w.results.map(r=>'| '+[w.name,variants[r.variant],client(r.provider),...r.said].join(' | ')+' |'))];
  if(s.route.length)out.push('','## Hidden-fault tasks: where results are lost','','| Build | Tasks | Noticed the fault | Right conclusion | Correct, with proof |','|---|---:|---:|---:|---:|',
    ...s.route.map(r=>'| '+[label(r.arm),r.requested,r.noticed,r.conclusion,r.accepted].join(' | ')+' |'));
  return out;
}
function text(s){
  const out=['# '+s.campaign+(s.simulated?' (simulated data)':''),'',
    '**'+s.verdict.title+'.** Scorer: '+s.verdict.scorer+'. Owner review: '+s.verdict.owner+'.'+(s.verdict.why?' '+s.verdict.why:''),'',...s.verdict.reasons.map(r=>'- '+r),
    '- '+s.progress.finished+' of '+s.progress.scheduled+' cases finished, '+s.progress.running+' running. Every number below uses the '+plural(s.pairs,'pair')+' where both builds have a valid result.'];
  if(s.repeats.groups)out.push('- Same build, same task, repeated: '+s.repeats.disagree+' of '+s.repeats.groups+' groups gave a different accepted count.');
  if(s.rule)out.push(...ruleText(s));
  if(s.works.length&&!s.rule)out.push('','## Accepted jobs, deployed -> candidate','','| Work | Client | Step/repeat | Jobs | Candidate |','|---|---|---|---|---|',
    ...s.works.flatMap(w=>w.results.map(r=>'| '+[w.name,client(r.provider),r.checkpoint+'/'+r.repeat,r.dev+' -> '+r.candidate+' of '+r.requested,r.result].join(' | ')+' |')));
  if(s.stages.length&&!s.rule)out.push('','## Queue jobs left at each stage','','| Build | Requested | Finished | Reproduced | Cited | Accepted |','|---|---:|---:|---:|---:|---:|',
    ...s.stages.map(r=>'| '+[label(r.arm),r.requested,r.completed,r.reproduced,r.cited,r.accepted].join(' | ')+' |'));
  if(s.stalls.length&&!s.rule)out.push('','## First step each queue case missed','','| Work | Step | Result | Deployed | Candidate |','|---|---|---|---:|---:|',
    ...s.stalls.map(r=>'| '+[r.work,r.step+' ('+r.key+')',r.result,r.dev,r.candidate].join(' | ')+' |'));
  if(s.models.length)out.push('','## Cost','','| Client | Build | Tokens | On cases with nothing accepted | Cut off | Seconds |','|---|---|---:|---:|---:|---:|',
    ...s.models.flatMap(m=>m.builds.map(b=>'| '+[m.name,label(b.arm),(b.partial?'>= ':'')+b.tokens,b.tokens?percent(b.emptyTokens/b.tokens):'-',b.cut+' of '+b.cases,b.seconds].join(' | ')+' |')),
    '',s.fair.pairs?'Fair token comparison ('+plural(s.fair.pairs,'pair')+' with equal accepted work): '+million(s.fair.dev)+' -> '+million(s.fair.candidate)+'.':'No pair allows a fair token comparison.');
  if(s.field)out.push('','## Real use','',...s.field.map(m=>'- '+m.name+': '+m.readings.map(r=>r.value+'% ('+r.date+')').join(' -> ')+', target '+m.target+'%'));
  if(s.next.length)out.push('','## Open these first','',...s.next.map((n,i)=>(i+1)+'. '+n.client+' '+n.work+' '+n.checkpoint+'/'+n.repeat+': '+n.why+'.\n   node tools/benchmark-viewer/query.cjs '+(s.simulated?'--examples ':'')+'--campaign '+s.campaign+' --case '+n.case+' --json'));
  return out.join('\n')+'\n';
}
module.exports={summarise,text,chance,stall};
