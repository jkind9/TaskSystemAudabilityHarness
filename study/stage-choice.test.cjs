'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { plan, claim, transfer, accepts } = require('./stage-choice.cjs');
const roles = ['code', 'verify', 'review'];
const models = ['A', 'B'].map(id => ({ id, version: '2', roles, launchable: true, price: 3,
  context: 80, data: 'local', permissions: ['read'], duration: 4, tools: ['test'] }));
const job = { data: 'local', permissions: ['read'], tools: ['test'], limit: 9, review: 2,
  deadline: 5, context: 50, effort: 'equal', revision: 'v1' };

test('fixed-model comparisons and stage overrides survive handover with one reservation', () => {
  for (const role of roles) {
    const stage = { role, attempt: 'first-' + role };
    assert.equal(plan({ ...job, pin: 'A' }, stage, models, 'B').id, 'A');
    const id = role === 'code' ? 'A' : 'B';
    const request = { ...stage, pin: id };
    const initial = plan(job, request, models, 'A');
    const stored = JSON.parse(JSON.stringify(initial));
    const restored = plan(job, request, models, 'A', stored);
    assert.deepEqual(restored, initial);
    const active = claim(restored, 'one');
    assert.throws(() => claim(active, 'two'), /pending/);
    assert.throws(() => transfer(active, 'two', 'wrong'), /approval/);
    const next = transfer(active, 'two', 'one');
    const receipt = { ...stage, revision: 'v1', id, effort: 'equal', version: '2' };
    assert.equal(accepts(next, 'one', receipt), false);
    assert.equal(accepts(next, 'two', { ...receipt, id: 'other' }), false);
    assert.ok(accepts(next, 'two', receipt));
    assert.equal(next.reserved, 5);
    assert.deepEqual(next.history, ['one']);
    console.log({ role, requested: id, simulated: receipt, unspent: job.limit - next.reserved });
  }
});

test('conflicts, no tool and insufficient reservation remain pending decisions', () => {
  for (const request of [{ pin: 'B' }, { tools: ['external'] }, { limit: 4 }]) {
    const decision = plan({ ...job, pin: 'A' }, { role: 'verify', ...request }, models, 'A');
    assert.ok(decision.hold);
    assert.throws(() => claim(decision, 'two'));
  }
});
