'use strict';
const {parseArgs}=require('node:util');
const {catalog,root,check}=require('./catalog.cjs');
const {snapshot,inspect}=require('./snapshot.cjs');
const {text:report}=require('./summary.cjs');
const fields=['provider','model','mode','work','checkpoint','repeat','arm','status','tree','case'];
const numeric=['accepted','requested','tokens','checks','caught','falseFailures','readerClarity','duration'];
const presets=['reader-short','citations','partial','wording','restart','unmatched'];
function metric(row,key){
  const paths={readerClarity:row.readerPath+'/clarity',citations:row.readerPath+'/checks/citationsResolve',auditClarity:'audit/clarity',verified:'audit/verified',
    tokens:row.tokenPath,caught:row.caughtPath,defects:'grade/defectsTotal',duration:row.scope==='worker'?'workerSeconds':row.scope==='reported'?'seconds':'elapsed'};
  const denominator={accepted:row.requested,checks:row.possible,caught:row.defects}[key]??null;
  const value=key==='checks'&&row.possible===0?null:row[key]??null;
  const reason=value!==null?null:row.status==='unattempted'?'not_yet_run':row.valid===false?'invalid':
    key==='checks'&&row.possible===0?'not_applicable':'not_captured';
  return {campaign:row.campaign,case:row.id,pair:row.pair,metric:key,value,denominator,
    unit:key==='duration'?row.scope+' seconds':key==='tokens'?'tokens':key.endsWith('Clarity')?'rating':typeof value==='boolean'?'boolean':'count',
    availability:reason?'unavailable':'present',reason,origin:'Recorded',source:row.source,pointer:row.pointer&&row.pointer+'/'+(paths[key]||key)};
}
function query(base,options={},readOnly=false){
  const {campaign='primary',versions,field='accepted',op='eq',value,preset,text,attention}=options;
  for(const k of Object.keys(options))check([...fields,'field','op','value','preset','text','campaign','versions','limit','offset','attention'].includes(k),'Unknown filter');
  check(!versions||versions==='all','Expected all versions');
  const offset=Number(options.offset||0),limit=Number(options.limit||100);
  check(Number.isSafeInteger(offset)&&offset>=0&&Number.isInteger(limit)&&limit>=1&&limit<=200,'Invalid page');
  check(numeric.includes(field)&&['lt','eq','gt'].includes(op)&&(!value||Number.isFinite(Number(value))),'Invalid comparison');
  check((!preset||presets.includes(preset))&&(!text||text.length<=180),'Unsupported search');
  const cat=catalog(base),matches=[],excluded=[],snapshots={};
  const names=versions?cat.campaigns.filter(c=>c.role!=='calibration').map(c=>c.name).sort():[campaign];
  for(const name of names){
    let v;
    try{v=snapshot(base,name,false,readOnly)}catch(e){
      if(!versions)throw e;
      excluded.push({campaign:name,reason:'unreadable_campaign'});continue;
    }
    check(!v.error,'Read failed');
    if(v.restricted){
      if(!versions&&!fields.some(k=>options[k])&&!text&&!preset&&!value)return v;
      check(false,'Progress only during live testing');
    }
    snapshots[v.campaign]=v.snapshot;
    if(attention)return {schema:1,campaign:v.campaign,snapshot:v.snapshot,attention:v.attention};
    for(const r of v.rows){
      if(readOnly&&!r.finished)continue;
      if(!fields.every(k=>!options[k]||String(k==='tree'?r.build.tree||'stock':k==='case'?r.id:r[k])===options[k]))continue;
      const pair=v.pairs.find(p=>p.a===r.id||p.b===r.id);
      const peer=v.rows.find(x=>x.id&&x.id===(pair.a===r.id?pair.b:pair.a));
      const unmatched=!peer?.finished||!r.finished;
      const context=unmatched?'missing counterpart':!r.model||!r.effort||!r.runner?'conditions unknown':
        pair.decision?'matched within campaign':'historical context';
      let ok=true;
      if(value!=null)ok=r[field]==null?null:({eq:r[field]===+value,lt:r[field]<+value,gt:r[field]>+value})[op];
      const sample=x=>inspect(base,x.campaign,x.id,v.snapshot,readOnly).text;
      if(ok&&text){
        const excerpts=Object.values(sample(r)).filter(Boolean);
        ok=excerpts.length?excerpts.some(t=>t.toLowerCase().includes(text.toLowerCase())):null;
      }
      if(ok&&preset)switch(preset){
        case 'reader-short':ok=r.controls.reader==null||r.accepted==null||r.requested==null?null:r.controls.reader==='passed'&&r.accepted<r.requested;break;
        case 'citations':ok=r.citations==null||!r.possible?null:r.citations===false&&r.checks===r.possible;break;
        case 'partial':ok=r.complete==null?null:!r.complete;break;
        case 'restart':ok=r.controls.restart==null?null:r.controls.restart==='passed'&&Object.values(r.controls).some(v=>v!=='passed');break;
        case 'unmatched':ok=unmatched;break;
        case 'wording':ok=!peer?.coverage.reader||!r.coverage.reader||r.accepted==null?null:r.accepted===peer.accepted&&sample(r).reader!==sample(peer).reader;break;
      }
      if(!ok){excluded.push({campaign:r.campaign,id:r.id,reason:ok==null?'missing_input':'filter_mismatch'});continue}
      matches.push({row:r,context,pair,review:v.review,metrics:[...new Set([field,'checks','caught','falseFailures','accepted','readerClarity','auditClarity','verified','citations','tested','reran','compliant','tokens','duration'])].map(k=>metric(r,k))});
    }
  }
  check(Object.keys(snapshots).length,'No readable campaigns');
  return {schema:1,snapshots,total:matches.length,offset,limit,matches:matches.slice(offset,offset+limit),excluded,gaps:cat.gaps};
}
if(require.main===module){
  try{
    const args=Object.fromEntries([...fields,'campaign','versions','field','op','value','text','preset','limit','offset'].map(k=>[k,{type:'string'}]));
    const {values:{json,summary,attention,examples,...options}}=parseArgs({options:{...args,json:{type:'boolean'},summary:{type:'boolean'},attention:{type:'boolean'},examples:{type:'boolean'}}});
    const base=examples?require('./demo.cjs').demo().base:root;
    if(summary){
      const v=snapshot(base,options.campaign);
      check(!v.restricted,'Progress only during live testing');
      console.log(json?JSON.stringify(v.summary):report(v.summary));
      return;
    }
    const result=query(base,{...options,attention});
    if(examples)result.execution='simulated';
    if(options.case&&result.matches?.length===1){
      const {row}=result.matches[0];
      result.detail=inspect(base,row.campaign,row.id,result.snapshots[row.campaign]);
    }
    if(json||!result.matches||result.detail)console.log(JSON.stringify(result,null,json?0:2));
    else console.table(result.matches.map(({row:r,pair})=>({campaign:r.campaign,case:r.id,accepted:r.accepted,requested:r.requested,
      reader:r.controls.reader,decision:pair.decision,tokens:r.tokens,delta:pair.difference?.tokens??pair.reason})));
    if(result.total===0)process.exitCode=1;
  }catch(e){console.error(JSON.stringify({schema:1,error:e.public?e.message:'Invalid arguments or unreadable source'}));process.exitCode=2}
}
module.exports={query};
