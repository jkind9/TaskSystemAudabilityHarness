'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { as, ok, git, repo, writeGoal, measured } = require('./queue-fixture.js');

function fixture(t) {
  const root = repo(t), board = path.join(root, 'task_list');
  writeGoal(root);
  const run = (...args) => ok(as(root, 'W', ...args));
  run('queue', 'add', 'Write', '--id', 'A');
  run('queue', 'add', 'Read', '--id', 'B', '--waits-on', 'A:result');
  const read = file => fs.readFileSync(path.join(board, file), 'utf8');
  const status = () => as(root, 'reader', 'queue', 'status', '--full');
  return { root, board, read, run, status };
}

function close({ root, run }, ...args) {
  run('begin', '--from', 'A', '--files', 'out.json');
  return run('finish', '--item', 'A', '--checked', 'inspect -> ok', ...measured(root), ...args);
}

test('finish --commit refreshes a real dependency before any next command', t => {
  const x = fixture(t);
  assert.match(close(x, '--commit', 'Result'), /Committed/);
  assert.match(x.read('SESSION.md'), /1\. B Read/);
  assert.match(ok(x.status()), /Next: B Read/);
  assert.equal(fs.existsSync(path.join(x.board, 'README.md')), false);
});

test('full status sees a manual commit and changed or removed evidence without board edits', t => {
  const x = fixture(t), file = path.join(x.root, 'out.json');
  close(x);
  assert.match(ok(x.status()), /Next: nothing ready/);
  ok(git(x.root, 'add', 'out.json'));
  ok(git(x.root, 'commit', '-qm', 'Result'));
  const refreshed = x.status();
  assert.match(ok(refreshed), /Next: B Read/);
  assert.match(refreshed.stderr, /Rebuilt stale SESSION\.md/);
  assert.equal(x.status().stderr, '');
  fs.writeFileSync(file, 'other');
  assert.match(ok(x.status()), /Next: nothing ready/);
  assert.match(x.read('SESSION.md'), /CHANGED AFTER CLOSING/);
  fs.unlinkSync(file);
  assert.match(ok(x.status()), /Next: nothing ready/);
  assert.match(x.read('SESSION.md'), /FILE MISSING/);
  ok(git(x.root, 'restore', 'out.json'));
  assert.match(x.run('next'), /^Next: B/);
  assert.match(x.read('SESSION.md'), /1\. B Read/);
});

test('a staged change to verified evidence blocks the reader even with restored working bytes', t => {
  const x = fixture(t);
  x.run('begin', '--from', 'A', '--files', 'a.py');
  x.run('finish', '--item', 'A', '--verdict', 'adopted', '--commit', 'Check',
    '--run', 'node', '-e', 'console.log("checked")');
  assert.match(ok(x.status()), /Next: B Read/);
  const receipt = 'task_list/checks/00.json', file = path.join(x.root, receipt);
  const original = fs.readFileSync(file);
  fs.writeFileSync(file, 'other');
  ok(git(x.root, 'add', receipt));
  fs.writeFileSync(file, original);
  assert.match(ok(x.status()), /Next: nothing ready/);
  assert.match(x.read('SESSION.md'), /needs the checked inputs committed/);
  ok(git(x.root, 'restore', '--staged', receipt));
  assert.match(ok(x.status()), /Next: B Read/);
});

test('status rebuilds interrupted summaries without changing owners, goals or drafts', t => {
  const x = fixture(t), index = path.join(x.board, 'README.md');
  x.run('queue', 'goal', '--target', 'Keep the new target.');
  x.run('begin', 'Other', '--files', 'other.txt');
  fs.appendFileSync(index, '\nOwner text.\n');
  const before = x.read('README.md');
  x.run('begin', '--from', 'A', '--files', 'out.json');
  assert.match(x.read('README.md'), /open\/01_write\.md/);
  fs.writeFileSync(path.join(x.root, 'out.json'), 'draft');
  const files = ['open/00_other.md', 'open/01_write.md', '.ids/item-a/attempt.json', 'queue/A.md', '../out.json'];
  const saved = files.map(x.read);
  const page = x.read('SESSION.md');
  fs.writeFileSync(index, before);
  fs.writeFileSync(path.join(x.board, 'SESSION.md'), page.split('## Now')[0] + 'partial');
  const repaired = x.status();
  assert.match(ok(repaired), /Running: A \(task 01\)/);
  assert.match(repaired.stderr, /Rebuilt stale SESSION\.md/);
  assert.equal(x.read('SESSION.md'), page);
  assert.match(page, /Keep the new target\./);
  assert.match(x.read('README.md'), /open\/01_write\.md[\s\S]*Owner text\./);
  assert.deepEqual(files.map(x.read), saved);
  x.run('finish', '--item', 'A', '--checked', 'inspect -> ok', ...measured(x.root),
    '--commit', 'Save A', '--next', '--files', 'b.txt');
  const current = x.read('README.md');
  for (const name of ['open/00_other.md', 'done/01_write.md', 'open/02_read.md', 'Owner text.']) assert.ok(current.includes(name), name);
  x.run('queue', 'return', 'B', 'Wait for more evidence');
  assert.match(x.read('README.md'), /done\/02_read\.md/);
});
