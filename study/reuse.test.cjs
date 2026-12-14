'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { publish, status } = require('../harness/task-system/session-page.js');
const { deliver } = require('./reuse.cjs');

test('the original status advances before delivery to the receiver', () => {
  const board = mkdtempSync(join(tmpdir(), 'board-'));
  publish(board, 'Task', { Owner: 'A', Hold: 'none' });
  status(board, 'R', false, assert.fail);
  publish(board, 'Task paused', { Owner: 'A', Hold: 'wait' });
  const dropped = status(board, 'R', false, assert.fail);
  assert.match(dropped, /Hold: wait/);
  assert.match(status(board, 'R', false, assert.fail), /No queue status changes/);
  assert.match(status(board, 'R', true, assert.fail), /Hold: wait/);
});

test('two readers retry a lost correction before acknowledging, with a complete full refresh', () => {
  const initial = { Owner: 'A', Job: 'Keep zero', Hold: 'none', Result: 'pending' };
  const paused = { ...initial, Job: 'Keep both callers', Hold: 'wait' };
  for (const reader of ['A', 'B']) {
    const last = {}, seen = [];
    const accept = text => Boolean(seen.push(JSON.parse(text)));
    const first = deliver(last, initial, accept);
    assert.equal(deliver(last, initial, accept), 0);
    const lost = deliver(last, paused, () => false);
    assert.deepEqual(last, initial);
    const retry = deliver(last, paused, accept);
    assert.equal(lost, retry);
    assert.deepEqual(seen[1], { Job: paused.Job, Hold: 'wait' });
    assert.equal(deliver(last, paused, accept), 0);
    const full = deliver(last, paused, accept, true);
    assert.deepEqual(seen, [initial, seen[1], paused]);
    assert.deepEqual(last, paused);
    console.log({ reader, first, lost, retry, full, total: first + lost + retry + full, unchanged: 0 });
  }
});
