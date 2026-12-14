'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { screen } = require('./eligibility.cjs');

const task = { role: 'review', approved: ['A@1', 'B@1', 'C@1'], providers: ['local'], context: 30,
  permissions: ['read'], tools: ['node'], data: 'private', deadline: 5, limit: 10, review: 1, unit: 'sim', minimum: 0.95 };
const choices = ['A', 'B', 'C'].map((id, i) => ({ id, version: '1', provider: 'local', unit: 'sim',
  roles: ['review'], price: 5 - i * 2, duration: 4, launchable: true, tools: ['node'],
  context: 50, data: 'private', permissions: ['read'] }));
const proof = choices.map(({ id }) => ({ id, role: 'review', source: 'independent', version: '1',
  at: 5, expires: 12, critical: 0, verified: id === 'C' ? 0.7 : 0.95 }));

test('a cheaper but unqualified option cannot take a review', () => {
  for (const [pin, key] of [[undefined, ['A', 'B']], ['A', ['A']], ['C', []]]) {
    const { eligible, hold, reasons } = screen({ ...task, pin }, choices, proof, 10);
    assert.deepEqual(eligible.map(m => m.id), key);
    assert.equal(hold, !key.length);
    assert.equal(Object.keys(reasons).length, 3 - key.length);
    console.log({ pin, key, reasons });
  }
});

test('one proof per approved model, version and role, with all launch requirements', () => {
  const A = choices[0], good = proof[0];
  const reject = (candidate, evidence) => {
    const result = screen(task, [candidate], evidence, 10);
    assert.ok(result.hold && result.reasons.A);
    console.log(result.reasons.A);
  };
  reject(A, []);
  reject(A, [good, good]);
  for (const change of [{ source: 'self' }, { role: 'coding' }, { version: '2' }, { at: 11 }, { expires: 10 },
    { critical: 1 }, { verified: 0.949 }]) reject(A, [{ ...good, ...change }]);
  for (const change of [{ provider: 'other' }, { version: '3' }, { unit: 'other' }, { permissions: ['edit'] },
    { data: 'public' }, { context: 29 }, { tools: [] }, { price: 10 }, { duration: 6 }]) reject({ ...A, ...change }, [good]);
});
