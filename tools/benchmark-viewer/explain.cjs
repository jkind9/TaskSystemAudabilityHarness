'use strict';
const {pick,checked,json,check}=require('./catalog.cjs');
const {prosePatterns,ownProse}=require('../../harness/checks/prose.cjs');
const tokenFields='input cacheRead cacheCreation output total';
const measures='checks strict accepted completed reproduced cited caught controlsPassed core recoveries falseFailures regressions tokens elapsed worker requested possible';
function difference(data){
  if(!data)return null;
  return Object.fromEntries(measures.split(' ').map(k=>[k,Number.isFinite(data[k])?data[k]:null]));
}
function statistics(data){
  if(!data)return;
  return Object.fromEntries(['checks','accepted','tokens','elapsed'].map(k=>[k,{
    ...pick(data[k],'n wins ties losses'),range:data[k]?.range?.filter?.(Number.isFinite)}]));
}
function clean(value){
  return typeof value==='string'?value.slice(0,24000)
    .replace(/(?:[a-z]:[\\/]|\\\\|\/(?:home|mnt|Users|tmp)\/)[^\r\n]*/gi,'[private path]')
    .replace(/\b[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}\b/gi,'[session]')
    .replace(/(?:sk-[\w-]{10,}|gh[pousr]_\w+|(?:password|authorization|bearer|secret|api[_-]?key|access[_-]?token)\s*[:= ]\s*.*)/gi,'[redacted]'):undefined;
}
const list=a=>Array.isArray(a)?a.map(clean).filter(Boolean):[];
const answer=r=>clean(r?.reader?.answer||r?.data?.reader?.answer||r?.events?.find(e=>e.key==='reader')?.reply);
function explain(meta,r={},legacy,waiting){
  const status=r.status??(waiting?'unattempted':'missing');
  const finished=!['missing','unattempted','running','interrupted','blocked'].includes(status);
  const tokens=r.usage?.total??r.tokens?.total??(Number.isFinite(r.tokens)?r.tokens:undefined);
  const complete=r.meterComplete??r.complete??r.usage?.complete;
  const reader=r.reader??r.data?.reader;
  const controls=Object.fromEntries(Object.entries(r.controls||{}).filter(([k,v])=>/^\w+$/.test(k)&&['passed','failed','unexercised'].includes(v)));
  return {...meta,...pick(r,'conclusion noticed falseAlarm breach'),status,finished,controls,tokens,complete,legacy,
    tokenPath:r.usage?.total!=null?'usage/total':r.tokens?.total!=null?'tokens/total':'tokens',
    caughtPath:r.defectsCaught!=null?'defectsCaught':'caught',
    ...pick(r,'valid compliant accepted requested completed reproduced cited checks possible falseFailures core strict regressions recoveries tested reran closed clean committed standaloneTest checkRecord intact roleCoverage independent reviewReady reviewUnclaimed stuck controllerInterrupted regraded finishedAt charged usd worker'),
    caught:r.caught??r.defectsCaught,defects:r.grade?.defectsTotal??r.tests?.mutants?.length,referenceFailures:r.referenceFailures,
    readerPath:r.reader?'reader':'data/reader',citations:reader?.checks?.citationsResolve,readerClarity:reader?.clarity,auditClarity:r.audit?.clarity,
    verified:r.audit?.verified,readerVerified:reader?.verified,
    duration:r.workerSeconds??r.elapsed??(legacy===108?r.seconds:undefined),
    scope:r.workerSeconds!=null?'worker':legacy===108?'reported':'case',
    perJob:complete&&r.accepted>0&&Number.isFinite(tokens)?tokens/r.accepted:null,
    perJobReason:complete===false?'meter_incomplete':r.accepted===0?'zero_accepted':!complete||!r.accepted||tokens==null?'not_captured':null,
    coverage:{reader:!!answer(r),prompts:!!r.prompts?.length,events:!!r.events?.length,
      structure:!!r.stats,edits:!!r.edits?.length,worker:!!r.final,task:!!r.taskRecord,docs:!!r.docs}};
}
function attention(rows){
  const result=[];
  for(const r of rows){
    const add=(priority,fact,effect)=>result.push({priority,id:r.id,order:r.order,fact,effect});
    if(['infrastructure','interrupted','blocked','missing','startup-failure'].includes(r.status))add(0,r.status,'Check recovery before interpreting results');
    if(r.complete===false||r.controllerInterrupted)add(1,r.controllerInterrupted?'Controller interrupted':'Usage incomplete','Lower bound only');
    if(r.regraded)add(1,'Grade amended','Inspect original receipt and offline grade');
    if(r.citations===false)add(1,'Unresolved citations','Reader evidence cannot be verified');
    if(r.tested===false||r.reran===false)add(1,'Separate test calls unconfirmed','Command evidence is insufficient');
    const failed=Object.keys(r.controls).filter(k=>r.controls[k]==='failed');
    if(failed.length)add(2,'Failed · '+failed.join(', '),'Control unmet. Cause unknown.');
    if(r.status==='no-submission'||r.status==='timeout')add(2,r.status,'Retained as graded by runner');
    if(r.accepted<r.requested)add(2,r.accepted+' of '+r.requested+' accepted','Delivery incomplete');
    else if(r.compliant===false&&!failed.length)add(2,'Requirements unmet','Review recorded conditions');
  }
  return result.sort((a,b)=>a.priority-b.priority);
}
function compare(rows,card,legacy){
  const out=[];
  for(const pair of new Set(rows.map(r=>r.pair))){
    const group=rows.filter(r=>r.pair===pair),b=group.find(r=>r.arm==='candidate');
    const refs=group.filter(r=>r!==b);
    for(const a of refs.length?refs:[null]){
      const saved=card?.comparisons?.find(g=>g.reference===a?.arm&&g.pairs.some(p=>p.id===pair));
      const diff=difference(saved?.pairs.find(p=>p.id===pair).difference);
      const pilot=legacy&&card?.pairs?.find(p=>p.model===b?.model&&p.mode===b?.mode);
      const reason=!a||!b?'missing_reference':a.complete===false||b.complete===false?'meter_incomplete':
        diff?.tokens==null?'withheld_by_scorer':null;
      const flags=[a,b].filter(Boolean);
      const state=!a||!b||[a,b].some(r=>typeof r.compliant!=='boolean')?'unknown':
        a.compliant?(b.compliant?'still passing':'newly failed'):(b.compliant?'recovered':'still failing');
      out.push({pair,a:a?.id,b:b?.id,reference:a?.arm,decision:saved?.decision,improved:saved?.improved,
        issues:list(saved?.issues),stats:statistics(saved?.stats),difference:diff,reason,state,
        pointer:saved?'/comparisons/'+card.comparisons.indexOf(saved):null,
        historical:pilot?{equivalent:pilot.equivalentAcceptedWork,...pick(pilot.candidateMinusDeployed,'totalTokens cacheRead seconds tokenPercent')}:undefined,
        changed:!!(a&&b&&['status','accepted','checks','caught','falseFailures','compliant','controls','citations','readerClarity','auditClarity','tested','reran'].some(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]))),
        failure:saved?.decision==='hold'||flags.some(r=>r.compliant===false||r.accepted<r.requested||Object.values(r.controls).includes('failed')),
        missing:!a||!b||flags.some(r=>!r.finished||!r.complete||r.valid===false),
        unexercised:flags.some(r=>Object.values(r.controls).includes('unexercised')),regraded:flags.some(r=>r.regraded)});
    }
  }
  return out;
}
function prose(text){
  if(!text)return null;
  const {words,hits,per1000}=prosePatterns(text);
  const sentences=Array.from(new Intl.Segmenter('en',{granularity:'sentence'}).segment(ownProse(text))).filter(s=>/\w/.test(s.segment)).length;
  return {words,hits:hits.length,per1000,sentences,wordsPerSentence:sentences?Math.round(words*10/sentences)/10:null,
    examples:hits.slice(0,5).map(h=>clean(h.text))};
}
function receipt(base,c,row,suffix=''){
  const path=c.dir+'/'+(suffix||row.id+'.json');
  try{
    const {data,digest}=checked(base,path);
    const original=json(data);
    check(original.id===row.id);
    return {path,digest,verification:'digest checked',status:original.status,error:clean(original.error?.split?.('\n')[0]),
      ...pick(original,'runner script original evidenceSha256'),outcome:pick(original.outcome,'status compliant checks caught accepted')};
  }catch{return {path,verification:'unavailable or digest mismatch'}}
}
function detail(base,c,row,r={},snapshot,card){
  const original=row.finished?receipt(base,c,row):null;
  const amended=row.regraded?receipt(base,c,row,'regrade.json'):null;
  const events=(r.events?.length?r.events:r.milestones||[]).map(e=>({
    ...pick(e,'key actor tag role at actionAt ack finishedAt releasedAt hold sent result'),
    request:clean(e.text),reply:clean(e.reply),starts:list(e.starts),overlap:e.overlap?.map(x=>clean(x.id)),
    board:clean(e.page)}));
  const prompts=r.prompts?.map(p=>({...pick(p,'role tag hash at'),text:clean(p.text)}));
  const seen=new Set(),parts=[];
  for(const p of r.usage?.parts||[]){
    if(p.id&&seen.has(p.id))continue;
    seen.add(p.id);
    parts.push({roles:list(p.roles),complete:p.complete,...pick(p.tokens,tokenFields)});
  }
  const text={reader:answer(r),worker:clean(r.final),task:clean(r.taskRecord),docs:clean(r.docs)};
  const reader=r.reader??r.data?.reader;
  const stats=pick(r.stats,'lines growth duplicated verbosity erosion skipped');
  for(const group of ['Core','Functionality','Error']){
    const scores=r.stats?.groups?.[group];
    if(scores?.length===2&&scores.every(Number.isFinite))stats[group]=scores.join(' / ');
  }
  if(!row.previous)delete stats.growth;
  for(const k of ['uncompared','added','removed','regressions','recoveries'])if(r.stats?.[k])stats[k]=list(r.stats[k]);
  return {schema:1,snapshot,row,original,amended,events,prompts,text,
    prose:Object.fromEntries(Object.entries(text).map(([k,v])=>[k,prose(v)])),
    audit:{files:list(reader?.citations?.files),unresolved:list(reader?.citations?.unresolved),tests:list(reader?.unresolvedTests),
      trace:pick(r.grade?.evidence,'reproducedFromFinalSource committed citedInCommittedRecord allThree of'),
      ...pick(r.queueUse,'opened claims page'),items:list(r.queueUse?.items),...pick(r,'guideRequests boardOpened queueOpened claims nativeClaims')},
    code:{stats,previous:row.previous,baseline:pick(card?.rows.find(x=>x.id===row.previous)?.stats,'lines duplicated verbosity erosion'),
      tests:r.results?.map(j=>({...pick(j,'name publicPass accepted'),test:clean(j.test),sources:list(j.sources),
        ...pick(j.grade,'passed total')})),edits:r.edits?.map(e=>({...pick(e,'commit firstEditAt'),files:list(e.firstFiles)}))},
    parts,composition:pick(r.meter?.tokens??r.tokens,tokenFields),meter:pick(r.meter,'reservedUsd limitUsd costUsd'),
    identity:{...pick(r,'seed initialCommit head contract evidenceSha256'),...pick(r.roles?.worker?.evidence,'version permissionMode hasInstructionFile hasTaskCli'),
      skills:r.roles?.worker?.evidence?.skills?.length,hooks:r.roles?.worker?.evidence?.hooks?.length},
    originalError:clean(r.originalError?.split('\n')[0])};
}
function samples(rows,pairs,card){
  const done=new Map(rows.filter(r=>r.finished&&r.valid!==false).map(r=>[r.id,r]));
  const metrics=(r,comparable)=>{
    const raw=card.rows[r.order-1],text=prose(answer(raw));
    const controls=Object.values(r.controls);
    const values={...pick(r,'order checks possible requested accepted tokens reviewReady reviewUnclaimed citations complete duration'),
      ...pick(raw.meter?.tokens,'input cacheRead cacheCreation output'),
      perAccepted:comparable?r.perJob:null,// The structured rating comes first. The loose reader field once read "5/5 tests" as a rating.
      rating:r.auditClarity??r.readerClarity??raw.grade?.readerClarity,
      reader:r.readerVerified??raw.grade?.readerVerified,flags:text?.hits,
      traced:raw.grade?.evidence?.allThree,submitted:raw.grade?.evidence?.of,
      caught:r.caught,defects:r.defects,
      lines:raw.stats?.lines,duplicates:raw.stats?.duplicated,words:text?.words,sentence:text?.wordsPerSentence,
      controls:controls.length,passed:controls.filter(v=>v==='passed').length};
    return Object.fromEntries(Object.entries(values).filter(([,v])=>Number.isFinite(v)||typeof v==='boolean'));
  };
  return pairs.filter(p=>done.has(p.a)&&done.has(p.b)&&p.reference==='dev').map(p=>{
    const a=done.get(p.a),b=done.get(p.b);
    const comparable=a.complete&&b.complete&&a.accepted>0&&a.accepted===b.accepted&&Number.isFinite(p.difference?.tokens);
    return {dev:metrics(a,comparable),candidate:metrics(b,comparable),delta:comparable?p.difference.tokens:null};
  });
}
module.exports={explain,compare,attention,detail,clean,prose,difference,samples};
