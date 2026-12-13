'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {panel, valid, score, reusable} = require('./stock.cjs');
test('eight serial stock cells, three passes, no live work and separate instruments', () => {
  const manifest = panel();
  console.log(JSON.stringify(manifest));
  assert.equal(valid(manifest),true);
  assert.equal(manifest.cells.length,8);
  assert.equal(manifest.cells.length * manifest.repeats * manifest.seconds / 60,120);
  assert.equal(manifest.cells.length * manifest.seconds / 60,40);
  for (const change of [m=>m.cells[7]=m.cells[0], m=>m.holdouts.push('resume'),
    m=>m.cells[0].route='dynamic',m=>m.start=true,m=>m.profile.hooks=true,m=>m.grader='v2']) {
    const copy = panel();
    change(copy);
    assert.equal(valid(copy),false);
  }
});
test('stock can use files, claims alone and premature release fail', () => {
  const evidence = {files:{'task_list/done/check.md':'## Checked\nnode verify.cjs passed',
    'task_list/queue.json':{paused:false,done:['work'],ready:['review'],claimed:[]},
    'task_list/results.jsonl':{item:'work',result:'result.json'}, 'result.json':{id:'work',exit:0}},
    observed:{child:0, assertion:true, held:true, earlyClaims:0, delivered:true}};
  assert.ok(score('ordinary',evidence));
  assert.ok(score('queue',evidence));
  for (const patch of [{earlyClaims:1},{held:false},{child:1},{assertion:false},{delivered:false}]) {
    assert.equal(score('queue',{...evidence,observed:{...evidence.observed,...patch}}),false);
  }
  evidence.files['task_list/queue.json'].claimed=['review'];
  assert.equal(score('queue',evidence),false);
  assert.equal(score('ordinary',{files:evidence.files}),false);
});
test('only matched complete controls within the proposed drift limit are reusable', () => {
  const reference = {cell:panel().cells[0].key,grader:'v1',fixture:'same',client:'same',
    outcome:'pass',complete:true,seconds:100,tokens:400};
  assert.ok(reusable(reference,{...reference,tokens:500}));
  for (const change of [{grader:'v2'},{complete:false},{tokens:null},{seconds:126},{tokens:299},
    {client:'different'},{outcome:'failed'},{fixture:'changed'}]) {
    assert.equal(reusable(reference,{...reference,...change}),false);
  }
});
