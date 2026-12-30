'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { repo, writeGoal, git, as, ok } = require('./queue-fixture.js');

const receipt = 'task_list/checks/00.json';
const close = ['finish', '--item', 'build', '--verdict', 'adopted', '--summary', 'The total was five.', '--run', 'node', 'check.cjs'];
function setup(t, first = false) {
  const root = repo(t);
  if (first) ok(git(root, 'switch', '--orphan', 'first'));
  writeGoal(root);
  const run = (...args) => ok(as(root, 'runner', ...args));
  run('queue', 'add', 'Count', '--id', 'build', '--english', 'Readers need the sum. Compare it with five.');
  run('queue', 'add', 'Read', '--id', 'read', '--waits-on', 'build:adopted');
  run('begin', '--from', 'build', '--files', 'sum.cjs,check.cjs');
  fs.writeFileSync(path.join(root, 'sum.cjs'), 'module.exports = 2 + 3;\n');
  fs.writeFileSync(path.join(root, 'check.cjs'), "require('assert').equal(require('./sum.cjs'), 5);\n");
  return { root, run };
}

test('the first commit carries the work, explanation and one result to a new checkout', t => {
  const { root, run } = setup(t, true);
  run(...close);
  assert.notEqual(git(root, 'rev-parse', '--verify', 'HEAD').status, 0);
  ok(git(root, 'add', 'sum.cjs', 'check.cjs', receipt));
  ok(git(root, 'commit', '-qm', 'work only'));
  assert.doesNotMatch(run('next'), /^Next: read/m);
  ok(git(root, 'add', 'task_list/done', 'task_list/queue/build.md', 'task_list/queue/read.md',
    'task_list/results.jsonl', 'task_list/SESSION.md'));
  ok(git(root, 'commit', '-qm', 'save handoff'));
  const reader = path.join(root, 'reader');
  ok(git(root, 'clone', '-q', '--local', root, reader));
  assert.match(ok(as(reader, 'new', 'next', '--brief')), /The total was five/);
  for (const file of ['queue/build.md', 'done/00_count.md']) {
    const text = fs.readFileSync(path.join(reader, 'task_list', file), 'utf8');
    assert.match(text, /## In plain English\s+The total was five\.\s+Readers need the sum\. Compare it with five\./);
  }
  assert.equal(fs.readFileSync(path.join(reader, 'task_list/results.jsonl'), 'utf8').trim().split('\n').length, 1);
  ok(git(reader, 'rm', '--cached', 'sum.cjs'));
  assert.doesNotMatch(ok(as(reader, 'new', 'next')), /^Next: read/m);
  assert.equal(ok(git(reader, 'diff', '--cached', '--name-status')).trim(), 'D\tsum.cjs');
  fs.appendFileSync(path.join(root, receipt), 'peer note');
  assert.doesNotMatch(run('next'), /^Next: read/m);
});

test('finish preserves a staged deletion, a peer edit and an existing receipt', t => {
  const { root } = setup(t);
  ok(git(root, 'rm', '-q', 'a.py'));
  fs.writeFileSync(path.join(root, 'peer.js'), 'untouched');
  const file = path.join(root, receipt);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, 'another worker');
  const result = as(root, 'runner', ...close);
  assert.notEqual(result.status, 0);
  assert.equal(fs.readFileSync(file, 'utf8'), 'another worker');
  assert.equal(fs.readFileSync(path.join(root, 'peer.js'), 'utf8'), 'untouched');
  assert.equal(ok(git(root, 'diff', '--cached', '--name-status')).trim(), 'D\ta.py');
  assert.equal(fs.existsSync(path.join(root, 'task_list/results.jsonl')), false);
});

test('an explicitly ignored input cannot leak into the evidence', t => {
  const { root } = setup(t);
  fs.writeFileSync(path.join(root, '.gitignore'), 'sum.cjs\n');
  fs.appendFileSync(path.join(root, 'check.cjs'), 'console.log("private sentinel");\n');
  assert.match(as(root, 'runner', ...close).stderr, /ignored/i);
  assert.equal(fs.existsSync(path.join(root, receipt)), false);
  assert.equal(fs.existsSync(path.join(root, 'task_list/results.jsonl')), false);
});
