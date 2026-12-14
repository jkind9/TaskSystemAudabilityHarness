'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { assign, checkReceipt } = require('./choice.cjs');
const { mismatch } = require('../harness/task-system/queue-routing.js');

const job = { role: 'code', attempt: 'a1', revision: 'r1', permissions: ['edit'], data: 'private',
  context: 10, tools: ['node'], deadline: 5, limit: 10, review: 3, effort: 'fixed' };
const options = ['A', 'B'].map(id => ({ id, version: '1', launchable: true, roles: ['code'],
  permissions: ['edit'], data: 'private', tools: ['node'], context: 20, duration: 4, price: 6 }));

test('keep the approved default and persist an explicit choice across restart', () => {
  assert.equal(assign(job, options, 'A').id, 'A');
  const request = { ...job, pin: 'B' };
  const selected = assign(request, options, 'A');
  const restored = JSON.parse(JSON.stringify(selected));
  assert.deepEqual(assign(request, options, 'A', restored), selected);
  assert.match(assign(job, options, 'A', restored).hold, /handover/);
  assert.ok(assign(request, options.slice(0, 1), 'A', restored).hold);
  assert.equal(selected.reserved, 9);
  const receipt = { id: 'B', version: '1', effort: 'fixed', attempt: 'a1', revision: 'r1', role: 'code' };
  assert.equal(mismatch({ model: 'B' }, 'B'), '');
  assert.equal(checkReceipt(selected, null), false);
  assert.ok(checkReceipt(selected, receipt));
  for (const field of Object.keys(receipt)) assert.equal(checkReceipt(selected, { ...receipt, [field]: 'alias' }), false);
  console.log({ requested: request.pin, simulated: receipt, reserved: selected.reserved });
});

test('exclude unsupported choices with reasons and never fall back from a pin', () => {
  for (const invalid of [{ pin: 'alias' }, { context: 21 }, { tools: ['unavailable'] }, { limit: 8 },
    { role: 'review' }, { permissions: ['admin'] }, { deadline: 3 }, { data: 'outside' }]) {
    const result = assign({ ...job, pin: 'B', ...invalid }, options, 'A');
    assert.ok(result.hold && !result.id);
    console.log(invalid, result.hold);
  }
});
