'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { ledger, room, reserve, settle } = require('./allowance.cjs');
const snapshot = { account: 'shared', observed: 100, unit: 'points',
  session: { left: 40, reset: 600 }, week: { left: 18, reset: 900 } };
const restore = value => JSON.parse(JSON.stringify(value));

test('aliases share both windows, a failed reservation changes neither and settlement survives retries', () => {
  const start = ledger([snapshot, restore(snapshot)]);
  assert.equal(Object.keys(start.pools).length, 1);
  const allocate = (state, id) => reserve(state, 'shared', id, 10, 4, 2, 200);
  const held = allocate(restore(start), 'first');
  assert.equal(room(held, 'shared', 200), 2);
  assert.equal(allocate(held, 'other'), null);
  assert.equal(allocate(held, 'first'), null);
  assert.equal(room(start, 'shared', 200), 18);
  assert.equal(settle(held, 'first', 17), null);
  const used = settle(restore(held), 'first', 12);
  assert.equal(room(used, 'shared', 200), 6);
  assert.deepEqual(settle(restore(used), 'first', 12), used);
  assert.equal(settle(used, 'first', 11), null);
  assert.equal(room(reserve(used, 'shared', 'last', 4, 1, 1, 201), 'shared', 201), 0);
  console.log('One shared account. Reserved 16 of 18. Refused a second 16. Charged 12 once. Six points released for other work.');
});

test('readings expire at five minutes or the first reset and conflicting copies never add room', () => {
  for (const reset of [180, 600]) {
    const state = ledger([{ ...snapshot, session: { left: 40, reset } }]);
    const end = Math.min(400, reset);
    assert.equal(room(state, 'shared', end - 1), 18);
    assert.equal(room(state, 'shared', end), null);
  }
  for (const readings of [[], [snapshot, { ...snapshot, observed: 99 }], [{ ...snapshot, observed: 120 }],
    [{ ...snapshot, week: null }], [{ ...snapshot, unit: 'tokens' }], [{ ...snapshot, week: { left: -1, reset: 300 } }]]) {
    assert.equal(reserve(ledger(readings), 'shared', 'job', 1, 1, 1, 110), null);
  }
});
