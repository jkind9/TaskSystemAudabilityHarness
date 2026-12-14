'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { ledger, settle } = require('./allowance.cjs');
const { route } = require('./routing.cjs');

const models = ['A', 'B', 'C'].map((id, i) => ({ id, account: id, provider: i === 2 ? 'other' : 'local',
  version: '1', price: 6 - i * 2, unit: 'sim', roles: ['code'], permissions: ['read'], tools: ['node'],
  data: 'public', duration: 2, context: 100, launchable: true }));
const proof = models.map(m => ({ id: m.id, version: '1', role: 'code', source: 'independent',
  verified: 1, critical: 0, at: 0, expires: 1000 }));
const job = { default: 'A', role: 'code', approved: ['A@1', 'B@1', 'C@1'], providers: ['local'],
  unit: 'sim', minimum: 0.95, review: 1, limit: 9, context: 40, tools: ['node'], data: 'public',
  permissions: ['read'], deadline: 4, workPoints: 6, reviewPoints: 1, handoverPoints: 1 };
const start = () => ledger(models.map(({ id }, i) => ({ account: id, unit: 'points', observed: 0,
  session: { left: 8 + i * 8, reset: 600 }, week: { left: 32, reset: 700 } })));

test('same arrivals, deadlines, evidence and 21-unit ceiling, with a late owner pin', () => {
  const answers = { fixed: ['A', null, null], qualified: ['A', 'B', null],
    price: ['B', 'B', 'A'], room: ['B', 'A', null] };
  for (const [policy, expected] of Object.entries(answers)) {
    let state = start(), cost = 0;
    const results = [];
    for (const [n, pin] of [undefined, undefined, 'A'].entries()) {
      const attempt = 'job-' + n;
      const { selected, reasons } = route(policy, { ...job, attempt, pin }, models, proof, state, 20 + n);
      assert.ok(reasons.C);
      const id = selected?.id ?? null;
      results.push(id);
      if (selected) {
        const evidence = proof.find(p => p.id === id);
        assert.equal(evidence.verified, 1);
        assert.ok(models.find(m => m.id === id).duration <= job.deadline);
        cost += selected.price;
        state = settle(selected.reservation, attempt, 8);
        assert.ok(state);
      }
      console.log({ policy, attempt, pin, id, reasons, remaining: selected?.remaining });
    }
    assert.deepEqual(results, expected);
    assert.ok(cost <= 21);
    const completed = results.filter(Boolean).length;
    console.log({ policy, completed, held: 3 - completed, cost, perSuccess: cost / completed });
  }
});

test('stale, ineligible, duplicate and interrupted assignments cannot silently switch', () => {
  const request = { ...job, attempt: 'pending', pin: 'A' };
  const first = route('room', request, models, proof, start(), 5);
  assert.equal(first.selected.id, 'A');
  const restarted = JSON.parse(JSON.stringify(first.selected.reservation));
  assert.equal(route('price', { ...request, pin: undefined }, models, proof, restarted, 6).selected, null);
  assert.equal(route('qualified', request, models, proof, start(), 300).selected, null);
  assert.equal(route('price', request, models, [], start(), 5).selected, null);
  const tied = models.map(m => ({ ...m, price: 5 }));
  assert.equal(route('price', { ...request, pin: undefined }, tied, proof, start(), 5).selected.id, 'A');
});
