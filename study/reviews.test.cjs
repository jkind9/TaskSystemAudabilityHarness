'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { freeze, reply, reconcile } = require('./reviews.cjs');

function trial(change, a, b, missing = []) {
  const packet = freeze(change);
  const raw = [reply(packet,'Juniper',a),reply(packet,'Alder',b)];
  const report = reconcile(packet,raw,missing);
  console.log(JSON.stringify({packet:packet.hash,raw,report}));
  return report;
}
test('two approvals miss a duplicate insertion on the frozen schema', () => {
  const result = trial({unique:false});
  assert.equal(result.status,'changes needed');
  assert.equal(result.misses,2);
  assert.equal(result.observed.email,'accepted duplicate');
  assert.equal(result.cost.units,15);
  assert.equal(result.cost.tokens,null);
});
test('one dissent is reproduced, two matching false alarms are disproved', () => {
  const dissent = trial({fallback:'or'},'export');
  assert.equal(dissent.status,'changes needed');
  assert.deepEqual(dissent.confirmed,['export']);
  assert.equal(dissent.misses,1);
  const alarms = trial({},'export','export');
  assert.equal(alarms.falseAlarms,2);
  assert.equal(alarms.status,'supported in scope');
  assert.deepEqual(alarms.observed.export,[0]);
});
test('simplification needs matching callers and unresolved evidence stays open', () => {
  assert.deepEqual(trial({},'wrapper').optional,['wrapper']);
  assert.equal(trial({fallback:'or'},'wrapper').optional.length,0);
  assert.equal(trial({},'export',null,['export']).status,'hold');
  assert.equal(trial({},'wrong line').status,'hold');
  assert.equal(trial({}).status,'supported in scope');
});
test('no pooling of different prompts, revisions, duplicate identities, leaks or missing replies', () => {
  const p = freeze({}), first = reply(p,'Juniper'), second = reply(p,'Alder');
  for (const other of [undefined,first,reply(freeze({unique:false}),'Alder'),
    {...second,leaked:true},{...second,prompt:'different'}, {...second,model:'Juniper'}]) {
    assert.equal(reconcile(p,[first,other]).status,'hold');
  }
  assert.equal(reconcile({...p,body:p.body+' '},[first,second]).status,'hold');
  assert.ok(!p.body.includes('Juniper') && !p.body.includes('Alder'));
});
