'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { as, repo, writeGoal, ok, measured } = require('./queue-fixture.js');
const { section } = require('../lean-board.js');

test('numerical error and zero failures are measurements', () => {
  const args = { checked: 'node calc -> error 0.31; suite -> 0 failures', summary: 'The error was 0.31.' };
  assert.equal(require('../plain-english.js').observed(args, []), '');
  assert.equal(args.summary, 'The error was 0.31.');
});

test('without a summary a recovery keeps the failed and passing outcomes', () => {
  const args = { checked: 'node first.js -> exit 1; node second.js -> passed' };
  const text = require('../plain-english.js').observed(args, []);
  assert.equal(text, 'Check 1 exit 1. Check 2 passed.');
});

test('a later passing proof explains the limit and points to the earlier failed attempt', t => {
  const root = repo(t), board = path.join(root, 'task_list');
  const reason = 'A zero must survive export. Check the display too.';
  ok(as(root, 'writer', 'begin', 'Count', '--files', 'verify.js', '--english', reason));
  const run = n => {
    fs.writeFileSync(path.join(root, 'verify.js'), 'console.log(JSON.stringify([{claim:"export",actual:' + n + ',expected:0}]))');
    return as(root, 'writer', 'finish', '--left', 'Only the local example ran.', '--run', 'node', 'verify.js');
  };
  assert.notEqual(run(1).status, 0);
  const reply = ok(run(0));
  const record = fs.readFileSync(path.join(board, 'done/00_count.md'), 'utf8');
  const plain = section(record, 'In plain English');
  assert.ok(plain.startsWith(reason));
  for (const text of [plain, reply]) {
    assert.match(text, /1 comparison passed/);
    assert.match(text, /earlier attempt failed/);
    assert.match(text, /Only the local example ran/);
    assert.match(text, /commit.*verif/i);
  }
  assert.match(section(record, 'Checked'), /00-[a-f0-9-]+\.json/);
  assert.equal(record.match(/^## In plain English$/gm).length, 1);
});

test('an optimistic queue summary cannot erase the failed check from a handover', t => {
  const root = repo(t);
  writeGoal(root);
  const task = (...args) => ok(as(root, 'owner', ...args));
  task('queue', 'add', 'Counts', '--id', 'counts', '--english', 'Customers rely on the export.');
  task('begin', '--from', 'counts', '--files', 'out.json');
  const reply = task('finish', '--item', 'counts', '--checked', 'export -> failed', '--checked', 'display -> passed',
    '--summary', 'The display passed.', '--left', 'Hold release.', ...measured(root));
  for (const file of ['done/00_counts.md', 'queue/counts.md', 'SESSION.md']) {
    const text = fs.readFileSync(path.join(root, 'task_list', file), 'utf8');
    assert.match(file === 'SESSION.md' ? text : section(text, 'In plain English'), /export failed/);
  }
  assert.match(reply, /export failed/);
  assert.match(reply, /Hold release/);
});
