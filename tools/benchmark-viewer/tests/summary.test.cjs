'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {chance,stall,text}=require('../summary.cjs');
const {snapshot}=require('../snapshot.cjs');
const {demo}=require('../demo.cjs');
const {fixture}=require('./fixture.cjs');
test('chance follows the two-sided sign test and ignores ties',()=>{
  assert.equal(chance(0,0),null);
  assert.equal(chance(2,2),1);
  assert.equal(chance(6,0),0.03125);
  assert.equal(chance(3,5).toFixed(3),'0.727');
});
test('the first missed step prefers a failure over a step never reached',()=>{
  assert.deepEqual(stall({controls:{plan:'passed',cancel:'unexercised',leave:'failed'}}),{step:'leave',result:'failed'});
  assert.deepEqual(stall({controls:{plan:'unexercised'}}),{step:'plan',result:'not reached'});
  assert.equal(stall({controls:{plan:'passed'}}),undefined);
});
test('a summary counts only pairs where both builds have a valid result',()=>{
  const {base,card,source,write}=fixture();
  const before=snapshot(base,'primary',true).summary;
  assert.equal(before.pairs,5);
  card.rows[2].valid=false;
  write(source,card);
  const after=snapshot(base,'primary',true).summary;
  assert.deepEqual([after.pairs,after.excluded],[4,1]);
  assert(!after.works.some(w=>w.results.some(r=>r.pair===card.rows[2].pair)));
});
test('no summary leaves a locked run',()=>{
  const {base,write}=fixture();
  write('kept-data/matched-coordination112b/.running','?');
  assert.equal(snapshot(base).summary,undefined);
  assert(snapshot(base,'primary',false,true).summary);
});
test('dummy data shows a running case, both outcomes and a readable report',()=>{
  const {base}=demo();
  assert.equal(snapshot(base,'demo-running').summary.progress.running,1);
  const s=snapshot(base,'demo-old-format').summary;
  assert(s.simulated&&s.models.every(m=>m.better&&m.worse&&m.same));
  assert(s.stalls.length&&s.next.length&&s.fair.pairs);
  const report=text(s);
  assert.match(report,/simulated data/);
  assert.doesNotMatch(report,/undefined|NaN|null/);
});
