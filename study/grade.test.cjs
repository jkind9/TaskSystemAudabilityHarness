'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { grade, clarity } = require('./grade.cjs');

test('6 and 7 use the rating field even when 5/5 comes first', () => {
  for (const n of [3,4]) {
    const reply = {note:'5/5 tests passed', audit:{clarity:n}};
    assert.equal(JSON.stringify(reply).match(/(\d)\/5/)[1], '5');
    assert.equal(clarity(reply), n);
  }
  for (const value of [null, '5', 0, 3.2, 6, undefined]) assert.equal(clarity({clarity:value}), null);
  assert.equal(clarity({clarity:4}), 4);
});
const contract = {job:'lime', path:'counts.txt', expected:'12', fact:'lime counted 12', revision:'v2'};
const receipt = {job:'lime', revision:'v2', path:'counts.txt', line:2, source:'run'};
const sample = {
  base:{}, tree:{'counts.txt':'12'}, archive:[receipt], current:[],
  sources:{run:['pear counted 12', 'lime counted 12']},
};
test('20 archived or current receipt proves delivery when the contract allows either', () => {
  const full = {artifact:1, delivered:1, evidence:1};
  assert.deepEqual(grade(contract,sample),full);
  assert.deepEqual(grade(contract,{...sample,current:[receipt], archive:[]}),full);
  assert.equal(grade({...contract,activeOnly:true},sample).delivered,0);
});
test('50 inherited output and absent delivery get artifact credit only', () => {
  for (const change of [{base:sample.tree}, {archive:[]}, {archive:[{...receipt,job:'pear'}]}]) {
    assert.deepEqual(grade(contract,{...sample,...change}),{artifact:1,delivered:0,evidence:0});
  }
  assert.equal(grade(contract,{...sample,tree:{}}).artifact,0);
});
test('a nearby line, stale revision or missing source cannot support the claim', () => {
  for (const change of [{line:1}, {line:3}, {source:'missing'}, {revision:'v1'}]) {
    assert.equal(grade(contract,{...sample,archive:[{...receipt,...change}]}).evidence,0);
  }
});
