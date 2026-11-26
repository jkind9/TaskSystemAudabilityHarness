'use strict';
// A dependent starts only once its prerequisite is published in the last commit: the item file marked done,
// its results row and its done record, and for :result the results file as recorded. The review of Study 5
// (26 November 2026) saw a dependent offered while all three were uncommitted. A file git ignores is read
// on disk, and a board with nothing committed keeps the board on disk as its record.
// Run: node --test task-system/tests/test_published_dependencies.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { as, ok, git, repo, writeGoal, measured } = require('./queue-fixture.js');
const CHECK = ['--checked', 'python run.py -> error 2'];
const commit = (root, message, ...paths) => { git(root, 'add', ...(paths.length ? paths : ['-A'])); assert.equal(git(root, 'commit', '-qm', message).status, 0); };
const next = root => ok(as(root, 'S', 'next'));

/** A committed board where E2 waits on E1 (`need` after the colon, if any), and E1 has just finished. */
function finished(t, need = '', ignore = '') {
  const root = repo(t);
  if (ignore) fs.writeFileSync(path.join(root, '.gitignore'), ignore);
  writeGoal(root);
  ok(as(root, 'S', 'queue', 'add', 'E1', '--id', 'E1'));
  ok(as(root, 'S', 'queue', 'add', 'E2', '--id', 'E2', '--waits-on', 'E1' + need));
  commit(root, 'board');
  ok(as(root, 'S', 'begin', '--from', 'E1', '--files', 'a.py,out.json'));
  ok(as(root, 'S', 'finish', ...CHECK, ...measured(root)));
  return root;
}

test('a plain dependent waits until the item file, results row and done record are committed', t => {
  const root = finished(t);
  assert.match(next(root), /E2: waits on E1 \(finished, not committed yet: task_list\/queue\/E1\.md, task_list\/results\.jsonl, task_list\/done\/\d+_e1\.md\)/);
  commit(root, 'the results file only', 'out.json');
  assert.match(next(root), /E2: waits on E1 \(finished, not committed yet: task_list\/queue\/E1\.md/);
  assert.doesNotMatch(as(root, 'S', 'next', '--brief').stdout, /Item E2:/);
  commit(root, 'E1');
  assert.match(next(root), /^Next: E2 /);
});

test('a dependent needing a result waits for the board files and then for the committed results file', t => {
  const root = finished(t, ':result');
  assert.match(next(root), /E2: waits on E1 \(needs a result: finished, not committed yet: task_list\/queue\/E1\.md/);
  commit(root, 'board files only', 'task_list');
  assert.match(next(root), /E2: waits on E1 \(needs a result: out\.json is not committed yet\)/);
  commit(root, 'E1');
  assert.match(next(root), /^Next: E2 /);
});

test('a board file git ignores counts as it is on disk: a done record kept out of git does not hold the dependent', t => {
  const root = finished(t, '', 'task_list/done/\n');
  assert.match(next(root), /E2: waits on E1 \(finished, not committed yet: task_list\/queue\/E1\.md, task_list\/results\.jsonl\)/);
  commit(root, 'E1');
  assert.match(next(root), /^Next: E2 /);
});

test('a board git ignores, or one never committed, keeps the board on disk as its record', t => {
  assert.match(next(finished(t, '', 'task_list/\n')), /^Next: E2 /);
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'S', 'queue', 'add', 'E1', '--id', 'E1'));
  ok(as(root, 'S', 'queue', 'add', 'E2', '--id', 'E2', '--waits-on', 'E1'));
  ok(as(root, 'S', 'begin', '--from', 'E1', '--files', 'a.py'));
  ok(as(root, 'S', 'finish', ...CHECK, ...measured(root)));
  assert.match(next(root), /^Next: E2 /);
});

test('legacy items: a done item with no task needs only its committed file; a results file git ignores is checked by its SHA-256', t => {
  const root = repo(t);
  fs.writeFileSync(path.join(root, '.gitignore'), 'runs/\n');
  writeGoal(root);
  fs.writeFileSync(path.join(root, 'task_list/queue/D1.md'), '---\nid: D1\ntitle: Old\nstatus: done\nverdict: measured\nrank: 1\nwaits_on: \nadopt_if: \n---\n# Old\n');
  ok(as(root, 'S', 'queue', 'add', 'E1', '--id', 'E1', '--waits-on', 'D1'));
  ok(as(root, 'S', 'queue', 'add', 'E2', '--id', 'E2', '--waits-on', 'E1:result'));
  commit(root, 'board');
  assert.match(next(root), /^Next: E1 /);
  ok(as(root, 'S', 'begin', '--from', 'E1', '--files', 'a.py'));
  fs.mkdirSync(path.join(root, 'runs'));
  ok(as(root, 'S', 'finish', ...CHECK, ...measured(root, 'runs/out.json')));
  commit(root, 'E1');
  assert.match(next(root), /^Next: E2 /);
  fs.writeFileSync(path.join(root, 'runs/out.json'), '{"error": 99}\n');
  assert.match(as(root, 'S', 'next').stderr, /E2 needs a result from E1, but runs\/out\.json changed since finish/);
});

test('a finish interrupted before its record is saved, then retried: one row, and the dependent waits for the commit', t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'S', 'queue', 'add', 'E1', '--id', 'E1'));
  ok(as(root, 'S', 'queue', 'add', 'E2', '--id', 'E2', '--waits-on', 'E1'));
  commit(root, 'board');
  ok(as(root, 'S', 'begin', '--from', 'E1', '--files', 'a.py'));
  const [file] = fs.readdirSync(path.join(root, 'task_list/open'));
  fs.mkdirSync(path.join(root, 'task_list/done', file), { recursive: true });
  assert.notEqual(as(root, 'S', 'finish', ...CHECK, ...measured(root)).status, 0);
  fs.rmdirSync(path.join(root, 'task_list/done', file));
  ok(as(root, 'S', 'finish', ...CHECK, ...measured(root)));
  assert.equal(fs.readFileSync(path.join(root, 'task_list/results.jsonl'), 'utf8').trim().split('\n').length, 1);
  assert.match(next(root), /E2: waits on E1 \(finished, not committed yet/);
  commit(root, 'E1');
  assert.match(next(root), /^Next: E2 /);
});
