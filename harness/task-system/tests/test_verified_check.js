'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { as, ok, repo, writeGoal, git } = require('./queue-fixture.js');
const { runCheck } = require('../verified-check.js');
const { openIn } = require('../lean-board.js');
const check = ['finish', '--item', 'repair', '--verdict', 'adopted', '--run', 'node', 'verify.cjs'];

test('finish help gives the first-pass command without opening a board', t => {
  const root = repo(t);
  assert.match(ok(as(root, 'W', 'finish', '--help')), /--verdict adopted --run <program>/);
  assert.equal(fs.existsSync(path.join(root, 'task_list')), false);
});

function fixture(t, script) {
  const root = repo(t);
  writeGoal(root);
  fs.writeFileSync(path.join(root, 'verify.cjs'), script);
  ok(as(root, 'OWNER', 'queue', 'add', 'Repair', '--id', 'repair'));
  ok(as(root, 'OWNER', 'queue', 'add', 'Read the result', '--id', 'reader', '--waits-on', 'repair:adopted'));
  ok(as(root, 'W', 'begin', '--from', 'repair', '--files', 'a.py,verify.cjs'));
  return root;
}

test('one passing execution closes the repaired item and its committed evidence releases the reader', t => {
  const root = fixture(t, [
    "const fs = require('node:fs');",
    "if (fs.readFileSync(0).length) throw new Error('Unexpected check input');",
    "fs.appendFileSync('runs.log', 'run\\n');",
    "if (!fs.readFileSync('a.py', 'utf8').includes('x = 2')) process.exit(1);",
    "console.log('1 contract passed');",
  ].join('\n'));
  const file = p => path.join(root, p);
  const ledger = file('task_list/results.jsonl');
  assert.notEqual(as(root, 'OTHER', ...check).status, 0);
  assert.equal(fs.existsSync(file('runs.log')), false);
  assert.match(as(root, 'W', ...check).stderr, /Check failed/);
  assert.equal(fs.existsSync(ledger), false);
  fs.writeFileSync(file('a.py'), 'x = 2\n');
  const closed = ok(as(root, 'W', ...check));
  const row = JSON.parse(fs.readFileSync(ledger, 'utf8'));
  const bytes = fs.readFileSync(file(row.result.path));
  const result = JSON.parse(bytes);
  assert.deepEqual(result.argv, ['node', 'verify.cjs']);
  assert.deepEqual([result.exit, result.cwd, result.stdout.trim()], [0, '.', '1 contract passed']);
  assert.deepEqual(result.inputs.map(entry => entry[0]), ['a.py', 'verify.cjs']);
  assert.equal(row.result.sha256, createHash('sha256').update(bytes).digest('hex'));
  assert.match(closed, /task_list[\\/]checks[\\/]00.json/);
  assert.match(fs.readFileSync(file('runs.log'), 'utf8'), /^run\nrun\n$/);
  assert.match(ok(as(root, 'READER', 'next')), /not committed yet/);
  fs.writeFileSync(file('a.py'), 'x = 3\n');
  ok(git(root, 'add', 'a.py', 'verify.cjs', row.result.path));
  ok(git(root, 'commit', '-qm', 'receipt with an untested edit'));
  assert.match(ok(as(root, 'READER', 'next')), /needs the checked inputs committed/);
  fs.writeFileSync(file('a.py'), 'x = 2\n');
  ok(git(root, 'commit', '-qam', 'verified revision'));
  assert.match(ok(as(root, 'READER', 'next')), /results row is not committed yet/);
  ok(git(root, 'add', 'task_list/results.jsonl'));
  ok(git(root, 'commit', '-qm', 'cite the adoption'));
  assert.match(ok(as(root, 'READER', 'next')), /^Next: reader/m);
  fs.writeFileSync(file('a.py'), 'x = 4\n');
  ok(git(root, 'commit', '-qam', 'later revision'));
  assert.match(ok(as(root, 'READER', 'next')), /^Next: reader/m);
});

test('a peer edit after the successful process exits invalidates the observed input', t => {
  const root = fixture(t, "console.log('pass')");
  const board = path.join(root, 'task_list'), task = openIn(board, 'W')[0];
  const receipt = path.join(board, 'checks', task.id + '.json');
  for (const name of ['a.py', 'verify.cjs']) {
    const save = runCheck(root, task, ['node', 'verify.cjs'], root);
    ok(spawnSync(process.execPath, ['-e', "require('fs').appendFileSync(process.argv[1], '\\n')", name], { cwd: root, encoding: 'utf8' }));
    assert.throws(() => save(receipt), /claimed input changed/);
    assert.equal(fs.existsSync(receipt), false);
  }
  assert.equal(openIn(board, 'W').length, 1);
  assert.equal(fs.existsSync(path.join(board, 'results.jsonl')), false);
});

test('a check that changes a claimed input or runs after cancellation cannot close an item', t => {
  const root = fixture(t, "require('fs').appendFileSync('a.py', 'x = 2\\n')");
  assert.match(as(root, 'W', ...check).stderr, /claimed input changed/);
  ok(as(root, 'OWNER', 'queue', 'skip', 'repair', 'stop the repair'));
  const before = fs.readFileSync(path.join(root, 'a.py'), 'utf8');
  assert.match(as(root, 'W', ...check).stderr, /uncancelled claim/);
  assert.equal(fs.readFileSync(path.join(root, 'a.py'), 'utf8'), before);
});

test('interrupted publication recovers the original output without a second execution', t => {
  const root = fixture(t, "require('fs').appendFileSync('runs.log', 'x'); console.log(process.pid)");
  const board = path.join(root, 'task_list'), task = openIn(board, 'W')[0];
  const item = path.join(board, 'queue/repair.md'), before = fs.readFileSync(item);
  ok(as(root, 'W', ...check));
  const ledger = path.join(board, 'results.jsonl'), saved = fs.readFileSync(ledger, 'utf8');
  fs.writeFileSync(task.path, task.text);
  fs.writeFileSync(item, before);
  ok(as(root, 'W', ...check));
  assert.equal(fs.readFileSync(path.join(root, 'runs.log'), 'utf8'), 'x');
  assert.equal(fs.readFileSync(ledger, 'utf8'), saved);
  const r = JSON.parse(saved).result;
  assert.equal(createHash('sha256').update(fs.readFileSync(path.join(root, r.path))).digest('hex'), r.sha256);
});

test('an ignored verified receipt still needs a commit before handoff', t => {
  const root = fixture(t, "console.log('pass')");
  fs.writeFileSync(path.join(root, '.gitignore'), 'task_list/checks/\n');
  ok(git(root, 'add', 'verify.cjs', '.gitignore'));
  ok(git(root, 'commit', '-qm', 'source and test'));
  ok(as(root, 'W', ...check));
  assert.match(ok(as(root, 'R', 'next')), /not committed yet/);
  ok(git(root, 'add', '-f', 'task_list/checks/00.json', 'task_list/results.jsonl'));
  ok(git(root, 'commit', '-qm', 'verified receipt'));
  assert.match(ok(as(root, 'R', 'next')), /^Next: reader/m);
});
