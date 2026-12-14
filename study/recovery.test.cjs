'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { deliver } = require('./reuse.cjs');

const fields = ['request', 'actor', 'permissions', 'hold', 'proof', 'In plain English', 'next', 'rule'];
const select = board => Object.fromEntries(fields.map(key => [key, board[key]]));

test('a fresh context must recover all restrictions, even an unchanged rule', () => {
  const original = { request: 'Run checks', actor: 'A', permissions: 'local checks', hold: false,
    proof: 'not yet run', 'In plain English': 'Review waits for two checks.', next: 'Run A',
    rule: 'Preserve peer files. '.repeat(80), history: 'Old request said to proceed. '.repeat(160) };
  const corrected = { ...original, request: 'Do not run B', hold: true, next: 'Wait', proof: 'A failed' };
  const cancelled = { ...corrected, request: 'Cancel both', next: 'Record cancellation', permissions: 'record only' };
  let full = 0, partial = 0;
  for (const state of [original, corrected, cancelled]) {
    const reference = select(state);
    for (let restart = 0; restart < 2; restart++) {
      const context = {};
      assert.notDeepEqual(context, reference);
      const rejected = deliver(context, reference, () => false);
      assert.deepEqual(context, {});
      const retry = deliver(context, reference, text => {
        assert.deepEqual(JSON.parse(text), reference);
        return true;
      });
      assert.deepEqual(context, reference);
      assert.equal(deliver(context, reference, assert.fail), 0);
      assert.equal(context.rule, original.rule);
      assert.equal(context.hold, state !== original);
      partial += rejected + retry;
      full += 2 * Buffer.byteLength(JSON.stringify(state));
    }
  }
  assert.ok(partial < full);
  console.log({ full, partial, retries: 6, missingWithoutRefresh: fields.length });
});

test('a stale summary or a different actor cannot authorize the next step', () => {
  const allow = (source, seen, actor) => actor === source.actor && !source.hold &&
    fields.every(key => Object.hasOwn(source, key) && source[key] === seen[key]);
  const source = Object.fromEntries(fields.map(k => [k, k === 'hold' ? false : k]));
  assert.ok(allow(source, select(source), 'actor'));
  assert.equal(allow(source, select(source), 'other'), false);
  for (const key of fields) assert.equal(allow(source, { ...source, [key]: 'obsolete' }, 'actor'), false);
});
