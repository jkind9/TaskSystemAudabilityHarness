'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');

// Unseen by the scripted replies. Booleans are the independent acceptance key.
const cases = [
  ['calendar carry', 'high', true], ['csv delimiter', 'ordinary', true],
  ['valid blank', 'ordinary', false], ['quota reset', 'high', true],
  ['irrelevant color', 'ordinary', false], ['missing witness', 'high', null],
];
const traces = {
  checks: ['miss', 'block', 'pass', 'miss', 'pass', 'open'],
  X: ['block', 'block', 'block', 'miss', 'pass', 'open'],
  Y: ['miss', 'block', 'pass', 'block', 'pass', 'open'],
  stronger: ['block', 'block', 'pass', 'block', 'pass', 'open'],
};

function score(policy) {
  const result = { policy, cases: 0, confirmed: 0, missed: 0, falseBlocks: 0,
    open: 0, unsupported: 0, units: 0, delay: 0, rework: 0 };
  for (const [i, [, risk, defect]] of cases.entries()) {
    const arm = policy === 'risk' ? (risk === 'high' ? 'both' : 'checks') : policy;
    const replies = arm === 'both' ? [traces.X[i], traces.Y[i]] : [traces[arm][i]];
    const block = replies.includes('block');
    const reviews = ['checks', 'stronger'].includes(arm) ? 0 : replies.length;
    const effort = 2 + reviews * 5 + (arm === 'stronger' ? 10 : 0) + (reviews === 2 || arm === 'stronger' ? 3 : 0);
    assert.ok(effort <= 15);
    result.cases++;
    result.units += effort;
    result.delay += effort;
    if (replies.includes('open')) result.open++;
    else if (block && defect) result.confirmed++;
    else if (block) { result.falseBlocks++; result.unsupported++; result.rework++; }
    else if (defect) { result.missed++; result.rework++; }
  }
  return result;
}
test('six policies share a denominator, uncertainty and a 15-unit ceiling per case', () => {
  const rows = ['checks', 'X', 'Y', 'both', 'risk', 'stronger'].map(score);
  console.log('First expectation missed the ordinary CSV catch. Risk routing also catches calendar carry and quota reset.');
  assert.deepEqual(rows.map(r => r.confirmed), [1, 2, 2, 3, 3, 3]);
  assert.deepEqual(rows.map(r => r.units), [12, 42, 42, 90, 51, 90]);
  assert.deepEqual(rows.map(r => r.falseBlocks), [0, 1, 0, 1, 0, 0]);
  for (const row of rows) {
    assert.equal(row.cases, 6);
    assert.equal(row.open, 1);
    assert.equal(row.confirmed + row.missed, 3);
  }
  console.log(JSON.stringify(rows));
  assert.equal(rows[3].confirmed - rows[5].confirmed, 0);
});
