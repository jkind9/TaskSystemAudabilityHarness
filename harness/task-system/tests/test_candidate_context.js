'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { as, repo, ok, env, HARNESS, writeGoal } = require('./queue-fixture.js');

function read(root, session, source, mode = 'on') {
  const reload = ['resume', 'compact'].includes(source);
  const file = reload ? 'lean-session-note.js' : 'board-changes.js';
  const input = JSON.stringify({ cwd: root, session_id: session, source, tool_name: 'Edit',
    hook_event_name: reload ? 'SessionStart' : 'PreToolUse', tool_input: { file_path: path.join(root, 'a.py') } });
  const text = ok(spawnSync(process.execPath, [path.join(HARNESS, 'scripts/hooks', file)],
    { cwd: root, env: { ...env, HARNESS_BOARD_CONTEXT: mode }, input, encoding: 'utf8', windowsHide: true }));
  return text ? JSON.parse(text).hookSpecificOutput.additionalContext : '';
}

test('ordinary coding gets one relevant reminder, with recovery and no cross-session disclosure', t => {
  const root = repo(t), why = 'Keep invoice totals at zero when no tax is due.';
  ok(as(root, 'author', 'begin', 'Export', '--files', 'a.py', '--english', why));
  const { guidance } = require('../task-context.js');
  const board = path.join(root, 'task_list');
  assert.equal(guidance(board, 'author', { cwd: root, file: 'other.py' }).text, '');
  assert.equal(guidance(board, 'author', { limit: 50 }).text, '');
  assert.equal(read(root, 'peer', 'edit'), '');
  assert.equal(read(root, 'author', 'edit', 'off'), '');
  const first = read(root, 'author', 'edit');
  assert.ok(first.includes(why));
  assert.match(first, /caller/);
  assert.match(first, /In plain English/);
  assert.equal(read(root, 'author', 'edit'), '');
  for (const phase of ['compact', 'resume']) {
    assert.ok(read(root, 'author', phase).includes(why));
    assert.equal(read(root, 'author', 'edit'), '');
  }
  ok(as(root, 'author', 'files', 'add', 'tax.py'));
  assert.match(read(root, 'author', 'edit'), /tax.py/);
  t.diagnostic('First task reminder ' + Buffer.byteLength(first) + ' bytes. Repeat 0.');
});

test('recovery shows the actual owner request and restrictions even after delivery', t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'owner', 'queue', 'add', 'Check', '--id', 'check', '--english', 'Keep the raw trace private.'));
  ok(as(root, 'worker', 'queue', 'lane', '--owner-confirmed'));
  ok(as(root, 'worker', 'begin', '--from', 'check', '--files', 'a.py'));
  ok(as(root, 'owner', 'queue', 'steer', 'Use the red dataset only', '--change', 'Dataset changed'));
  const first = read(root, 'worker', 'edit');
  assert.match(first, /Use the red dataset only/);
  assert.match(first, /Keep the raw trace private/);
  assert.equal(read(root, 'worker', 'edit'), '');
  ok(as(root, 'owner', 'queue', 'pause', 'Confirm the new input'));
  const restored = read(root, 'worker', 'compact');
  assert.match(restored, /Use the red dataset only/);
  assert.match(restored, /Confirm the new input/);
  assert.match(restored, /Keep the raw trace private/);
  assert.equal(read(root, 'worker', 'edit'), '');
});

test('a lost write retries the task guidance and a long purpose points to the whole record', t => {
  const root = repo(t);
  ok(as(root, 'A', 'begin', 'Long', '--files', 'a.py', '--english', 'Case '.repeat(290)));
  const { guidance } = require('../task-context.js');
  const note = () => guidance(path.join(root, 'task_list'), 'A');
  const lost = note(), retry = note();
  assert.match(lost.text, /open\/00_long.md/);
  assert.ok(Buffer.byteLength(lost.text) <= 512);
  assert.equal(lost.text, retry.text);
  retry.commit();
  assert.equal(note().text, '');
});
