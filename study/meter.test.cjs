'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { reconcile } = require('./meter.cjs');

function stream(role, count, reads, reset, cumulative) {
  const messages = Array.from({length: count}, (_, i) => ({
    id: role + i, input: 2, output: 1, write: 0,
    read: i ? 1 : reads - count + 1,
  }));
  return { role, reset, messages, end: {
    input: cumulative * 2, output: cumulative, write: 0, read: reads,
  }};
}
function replay(reset) {
  const a = stream('start', 17, 647269, true, 17);
  const b = stream('resume', 8, 455035, reset, reset ? 8 : 25);
  const c = stream('idle', 9, 576385, false, reset ? 17 : 34);
  if (!reset) b.end.read += a.end.read;
  c.end.read += b.end.read;
  b.messages.unshift(a.messages[0]);
  return [a, b, c];
}
test('27 continuous and 28 reset reconcile to 34 synthetic requests', () => {
  for (const reset of [true, false]) {
    const events = replay(reset);
    const result = reconcile(events);
    assert.equal(result.complete, true);
    assert.deepEqual(result.totals, {read:1678689, input:68, write:0, output:34});
    assert.deepEqual(result.requests, {start:17, resume:8, idle:9});
    assert.equal(result.duplicates, 1);
    if (reset) assert.equal(result.totals.read - events.at(-1).end.read, 647269);
    assert.ok(events.reduce((sum,e) => sum + e.end.read, 0) > result.totals.read);
  }
});
test('ambiguous boundary, conflicting repeat, unwitnessed tail and missing output block comparison', () => {
  for (const change of [
    e => delete e[1].reset, e => delete e[0].end, e => e[2].end.write++,
    e => delete e[1].messages[1].output, e => e[2].messages.pop(),
    e => e[1].messages[0] = {...e[1].messages[0], read: 0},
  ]) {
    const events = replay(true);
    change(events);
    assert.equal(reconcile(events).complete, false);
  }
  assert.equal(reconcile([]).complete, false);
});
