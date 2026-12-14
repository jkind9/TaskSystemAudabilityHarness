'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { reconcile } = require('./meter.cjs');

function example(reset) {
  const roles = ['startup', 'retrieval', 'coding', 'testing', 'retry', 'review', 'recovery', 'closure'];
  const requests = Array.from({ length: 34 }, (_, id) => ({
    id, role: roles[id % roles.length], fresh: 2, write: 0, output: 1,
    read: [647253, ...Array(16).fill(1), 455028, ...Array(7).fill(1), 576377][id] ?? 1,
  }));
  const segment = (start, stop, reset, reads, n) => ({
    reset, units: 'exclusive', events: requests.slice(start, stop),
    end: { read: reads, fresh: 2 * n, write: 0, output: n },
  });
  const chunks = [segment(0, 17, true, 647269, 17),
    segment(17, 25, reset, reset ? 455035 : 1102304, reset ? 8 : 25),
    segment(25, 34, false, reset ? 1031420 : 1678689, reset ? 17 : 34)];
  chunks[1].events.unshift({ ...requests[0] });
  return chunks;
}

test('both boundaries agree with an independent per-role count over all 34 requests', () => {
  for (const reset of [false, true]) {
    const trace = example(reset);
    const result = reconcile(trace, 34);
    assert.deepEqual(result.total, { read: 1678689, fresh: 68, write: 0, output: 34 });
    assert.deepEqual(result.byRole, { startup: 5, retrieval: 5, coding: 4, testing: 4,
      retry: 4, review: 4, recovery: 4, closure: 4 });
    assert.equal(result.duplicates, 1);
    assert.equal(result.total.read - trace[2].end.read, reset ? 647269 : 0);
    assert.ok(trace.reduce((n, part) => n + part.end.read, 0) > result.total.read);
    console.log({ reset, ...result });
  }
});

test('unknown totals stay unknown even when the last whole segment vanishes', () => {
  for (const corrupt of [
    t => t.pop(), t => t[2].events.pop(), t => delete t[0].end, t => delete t[1].reset,
    t => delete t[2].events[0].output, t => t[1].events[0].read++, t => t[2].end.write++,
    t => t[0].units = 'inclusive', t => t[0].events[0].output = -1,
    t => t[0].events[0].id = null, t => t[0].events[1].role = '',
  ]) {
    const input = example(true);
    corrupt(input);
    assert.equal(reconcile(input, 34), null);
  }
  assert.equal(reconcile([], 0), null);
});
