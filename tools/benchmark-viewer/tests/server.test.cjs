'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {spawnSync}=require('node:child_process');
const {create}=require('../serve.cjs');
const {fixture}=require('./fixture.cjs');
const {demo}=require('../demo.cjs');
const {sha,file}=require('../catalog.cjs');
const {pairedMeans}=require('../public/performance.js');
test('equal workload weights, including zero, exclude one-sided ratings and incomplete meters',()=>{
  const pair=(work,a,b,incomplete=false)=>({s:{r:{work}},values:[a,b].map(value=>value==null?null:{value,incomplete})});
  const values=[pair('repair',1,0),pair('research',0,1),pair('research',0,0),pair('audit',null,5),pair('short',10,11,true)];
  assert.deepEqual(pairedMeans(values),{means:[0.5,0.25],pairs:3,workloads:2});
  assert.deepEqual(pairedMeans(values.slice(3)),{means:[],pairs:0,workloads:0});
});
test('four-way calibration stays separate from the primary results',()=>{
  const {base,write}=fixture();
  const name='parallel115a',rows=require('../../../follow-up/unification/matched/matrix.cjs').schedule('calibration');
  const rounds=Object.values(Object.groupBy(rows,r=>r.round)).map(group=>group.map(r=>r.id));
  const plan={name,kind:'calibration',execution:'simulation',builds:{dev:{},candidate:{}},rows,parallel:{rounds}};
  write('kept-data/matched-'+name+'/plan.json',plan);
  write('docs/benchmarks/'+name+'/scorecard.json',{...plan,rounds,rows:rows.map(r=>({...r,status:r.round===7?'running':'unattempted'}))});
  const {snapshot}=require('../snapshot.cjs');
  const view=snapshot(base,name,true,true);
  assert.equal(view.progress.running,4);
  assert.deepEqual(view.samples,[]);
  write('kept-data/matched-'+name+'/closed.json',{after:1});
  assert.equal(snapshot(base,name).remaining,0);
  assert.equal(snapshot(base).campaign,'coordination112b');
  assert.equal(require('../query.cjs').query(base,{versions:'all'}).snapshots[name],undefined);
});

async function start(base,readOnly=false){
  const {server,token}=create({base,readOnly});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port;
  const get=(route,h={})=>fetch(url+'/api/v1/'+route,{headers:{Authorization:'Bearer '+token,...h}});
  return {url,get,close:()=>new Promise(resolve=>server.close(resolve))};
}
const route='campaigns/primary/snapshot';
test('a closed primary retains outstanding cases without forecasting new launches',async t=>{
  const {base,index,write}=fixture();
  const {get,close}=await start(base,true);t.after(close);
  const before=await get(route);
  assert((await before.json()).remaining>0);
  write('docs/benchmark-results.json',{...index,state:'stopped'});
  const v=await (await get(route,{'If-None-Match':before.headers.get('etag')})).json();
  assert(v.closed&&v.progress.unattempted>0);
  assert.equal(v.remaining,0);
});
const cli=(...args)=>spawnSync(process.execPath,[path.resolve(__dirname,'../query.cjs'),'--json','--examples',...args],{windowsHide:true,encoding:'utf8'});
test('server requires credential, origin, generation and fixed paths',async t=>{
  const {base,card,source,write}=fixture();
  card.rows[0].reader.answer='<script>alert(1)</script> C:\\Users\\someone\\private';
  card.rows[0].repo='secret-folder';card.rows[0].roles={worker:{session:'never-send'}};
  write(source,card);
  const {get,close,url}=await start(base);t.after(close);
  assert.equal((await fetch(url+'/api/v1/'+route)).status,401);
  assert.equal((await get(route,{Origin:'https://example.org'})).status,403);
  assert.equal((await get('campaigns/../secrets')).status,409);
  const res=await get(route);
  assert.match(res.headers.get('content-security-policy'),/frame-ancestors 'none'/);
  const body=await res.json();
  assert.equal((await get(route,{'If-None-Match':res.headers.get('etag')})).status,304);
  const id=body.rows[0].id;
  const details='campaigns/primary/cases/'+id+'?snapshot=';
  assert.equal((await get(details+'old')).status,409);
  const data=await (await get(details+body.snapshot)).text();
  assert.doesNotMatch(data,/never-send|secret-folder|someone|sessionId/);
  assert.match(data,/<script>/);
  assert.equal((await get('query?sql=1')).status,409);
  write('kept-data/matched-other/.running','?');
  assert.equal((await get(details+body.snapshot)).status,409);
  const progress=await (await get(route+'?readOnly=true')).json();
  assert.equal(progress.rows[0].id,undefined);
  assert.deepEqual(progress.samples,[]);
  assert.equal((await get('query?versions=all')).status,409);
  assert.equal((await get('recovery')).status,409);
});
test('Read-only mode exposes finished comparisons and history while protecting active work',async t=>{
  const {base,card,source,write}=fixture();
  card.rows[0].reader.answer='A private sentence. Another sentence.';
  card.rows[0].stats={lines:192,duplicated:0,source:'private text'};
  card.rows[0].grade={readerClarity:4,evidence:{allThree:2,of:3}};
  card.rows[1].data={reader:card.rows[1].reader};
  delete card.rows[1].reader;
  card.rows[2].tokens='private value';
  card.rows[3].status='running';
  card.rows[12].status='running';
  card.rounds=[[card.rows[3].id,card.rows[12].id]];
  write(source,card);
  write('kept-data/matched-coordination112b/.running','?');
  const {get,close}=await start(base,true);t.after(close);
  const body=await (await get(route)).json();
  assert(!body.restricted&&body.readOnly);
  assert.equal(body.progress.running,2);
  assert.equal(body.remaining,13*540);
  assert.equal(body.rows[12].round,1);
  assert.equal(body.rows[3].tokens,undefined);
  assert.equal(body.rows[3].id,undefined);
  assert.equal(body.rows[11].id,undefined);
  const detail=i=>'campaigns/primary/cases/'+card.rows[i].id+'?snapshot='+body.snapshot;
  assert.equal((await get(detail(0))).status,200);
  for(const path of [detail(3),detail(11),'rubric','builds','recovery'])assert.equal((await get(path)).status,409);
  const history=await (await get('query?versions=all')).json();
  assert(history.total>0&&history.matches.every(m=>m.row.finished));
  assert.equal((await (await get('query?text=private')).json()).total,1);
  assert.throws(()=>create({base,examples:true,readOnly:true}));
  assert.equal(body.samples[0].dev.lines,192);
  assert.equal(body.samples[0].dev.words,5);
  assert.equal(body.samples[0].dev.rating,3);
  assert.equal(body.samples[0].dev.traced,2);
  assert.equal(body.samples[0].dev.cacheRead,card.rows[0].meter.tokens.cacheRead);
  assert.equal(body.samples[0].dev.perAccepted,undefined);
  assert.equal(body.samples[0].candidate.rating,3);
  const nested=await (await get(detail(1))).json();
  assert.equal(nested.text.reader,card.rows[1].data.reader.answer);
  assert.equal(nested.row.readerPath,'data/reader');
  assert.equal(body.samples[0].candidate.traced,undefined);
  const comparable=body.samples.find(s=>s.delta!=null);
  assert.equal(comparable.candidate.perAccepted,comparable.candidate.tokens/3);
  assert.equal(body.samples.find(s=>s.dev.order===5).candidate.perAccepted,undefined);
  assert(!body.samples.some(s=>s.dev.order===3));
  assert.doesNotMatch(JSON.stringify(body.samples),/private|reply|session|\.json|prompt/i);
});
test('CLI and API agree on history, reasons, exclusions, IDs and denominators',async t=>{
  const {get,close}=await start(demo().base);t.after(close);
  const q=new URLSearchParams({versions:'all',work:'research',provider:'codex',checkpoint:'1',repeat:'1',field:'accepted',op:'lt',value:'6'});
  const api=await (await get('query?'+q)).json();
  const result=cli(...Array.from(q).flatMap(([k,v])=>['--'+k,v]));
  assert.equal(result.status,0);
  assert.deepEqual(JSON.parse(result.stdout),{...api,execution:'simulated'});
  assert(api.total>0);
  assert.equal(cli('--case','absent').status,1);
  assert.equal(cli('--campaign','unknown').status,2);
});
test('reject junction escapes',()=>{
  const {base}=fixture();
  fs.symlinkSync(path.join(base,'docs'),path.join(base,'escape'),'junction');
  assert.throws(()=>file(base,'escape/benchmark-results.json'),/Linked/);
});
test('identical publication with observer off, on and restarted',async t=>{
  const {base,source,card,write}=fixture();
  const before=fs.readdirSync(base,{recursive:true}).sort();
  const expected=[];
  for(const mode of ['off','on','restart','read-only']){
    const times=[];
    for(let i=0;i<3;i++){
      let observer=mode==='off'?null:await start(base,mode==='read-only');
      const startTime=performance.now();
      for(const status of ['unattempted','running','graded']){
        card.rows[11].status=status;
        write(source+'.tmp',card);
        fs.renameSync(path.join(base,source+'.tmp'),path.join(base,source));
        if(observer){
          const view=await (await observer.get(route)).json();
          assert.equal(view.rows[11].status,status);
          if(mode==='restart'){await observer.close();observer=await start(base)}
        }
        const digest=sha(fs.readFileSync(path.join(base,source)));
        if(!i&&mode==='off')expected.push(digest);
        else assert.equal(digest,expected[['unattempted','running','graded'].indexOf(status)]);
      }
      times.push(Math.round(performance.now()-startTime));
      if(observer)await observer.close();
    }
    t.diagnostic(mode+' elapsed ms '+times.join(', '));
    assert.deepEqual(fs.readdirSync(base,{recursive:true}).sort(),before);
  }
});
