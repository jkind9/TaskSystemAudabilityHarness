'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {decide,gap}=require('../decision.cjs');
const {snapshot}=require('../snapshot.cjs');
const {text}=require('../summary.cjs');
const {demo}=require('../demo.cjs');
const side=(variant,ok,extra)=>({variant,accepted:+ok,conclusion:ok,noticed:ok,falseAlarm:false,breach:false,complete:true,tokens:100,...extra});
const pairs=(n,variant,a,b,x,y)=>Array.from({length:n},()=>({dev:side(variant,a,x),candidate:side(variant,b,y)}));
const sealed={stage:'E',running:false};
// 48 research pairs: 10 more correct results than deployed, which is 20.8 points.
const good=()=>[...pairs(10,'fault',false,true),...pairs(14,'fault',true,true),...pairs(24,'clean',true,true),...pairs(8,'everyday',true,true)];
const state=(d,key)=>d.limits.find(l=>l.key===key).state;
test('every limit met gives the owner a candidate to decide on',()=>{
  const d=decide(good(),sealed);
  assert.equal(d.tone,'pass');
  assert.deepEqual(d.limits.map(l=>l.state),['met','met','met','met','met']);
});
test('too few pairs, a running case or a practice stage cannot decide',()=>{
  assert.equal(decide(good(),{stage:'E',running:true}).title,'Not decided yet');
  assert.equal(decide(good().slice(0,41),sealed).title,'Not decided yet');
  assert.match(decide(good(),{stage:'D',running:false}).title,/Practice run/);
  assert.match(decide(good(),{running:false}).title,/Practice run/);
});
test('a gain under 20 points is inconclusive and a clear fall is a no',()=>{
  const small=[...pairs(9,'fault',false,true),...pairs(39,'clean',true,true),...pairs(8,'everyday',true,true)];
  assert.deepEqual([decide(small,sealed).title,state(decide(small,sealed),'correct')],['Inconclusive','short']);
  const fall=[...pairs(20,'fault',true,false),...pairs(28,'clean',true,true),...pairs(8,'everyday',true,true)];
  assert.equal(decide(fall,sealed).title,'Do not adopt the candidate');
});
test('each other limit can stop adoption on its own',()=>{
  const change=(from,patch)=>{const all=good();Object.assign(all[from].candidate,patch);return decide(all,sealed)};
  assert.equal(state(change(24,{falseAlarm:true}),'alarms'),'met');
  const two=good();two[24].candidate.falseAlarm=two[25].candidate.falseAlarm=true;
  assert.equal(state(decide(two,sealed),'alarms'),'broken');
  assert.equal(state(change(0,{tokens:5000}),'tokens'),'broken');
  assert.equal(change(0,{breach:true}).title,'Do not adopt the candidate');
  const worse=good().slice(0,48).concat(pairs(8,'everyday',true,false));
  assert.equal(state(decide(worse,sealed),'everyday'),'worse');
});
test('missing readings stay unknown and never count as met',()=>{
  const all=good();
  all[0].candidate.complete=false;delete all[24].candidate.falseAlarm;delete all[1].candidate.breach;
  const d=decide(all,sealed);
  assert.deepEqual(['tokens','alarms','breach'].map(k=>state(d,k)),['unknown','unknown','unknown']);
  assert.equal(d.title,'Inconclusive');
});
test('the interval narrows with more pairs and covers the measured change',()=>{
  const few=gap([...pairs(3,'fault',false,true),...pairs(7,'fault',true,true)],r=>r.accepted===1);
  const many=gap([...pairs(30,'fault',false,true),...pairs(70,'fault',true,true)],r=>r.accepted===1);
  assert.equal(few.value,30);assert.equal(many.value,30);
  assert(few.low<30&&few.high>30&&many.high-many.low<few.high-few.low);
});
test('dummy runs reach their intended headlines and agree with the agent report',()=>{
  const {base}=demo();
  const s=snapshot(base,'demo-finished').summary;
  assert.equal(s.verdict.title,'The candidate meets every limit');
  assert.equal(snapshot(base,'demo-running').summary.verdict.title,'Not decided yet');
  assert.equal(snapshot(base,'demo-old-format').summary.rule,undefined);
  const report=text(s);
  for(const l of s.rule.limits)assert(report.includes(l.name)&&report.includes(l.text));
  assert.doesNotMatch(report,/undefined|NaN|null/);
});
test('a broken field-measure file is reported and hides only that section',()=>{
  const {base}=demo();
  require('node:fs').writeFileSync(require('node:path').join(base,'docs/field-measures.json'),'{"measures":[{"name":"x","target":900}]}');
  const v=snapshot(base,'demo-finished',true);
  assert.match(v.error,/field-measures/);
  assert.equal(v.summary.field,undefined);
  assert(v.summary.rule);
});
