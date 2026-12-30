'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { as, ok, git, repo, writeGoal, measured } = require('./queue-fixture.js');
const evidence = require('../evidence.js');

/** Two committed items, the first closed by its own word and the second by a check finish ran. */
function board(t) {
  const root = repo(t), taskRoot = path.join(root, 'task_list');
  writeGoal(root);
  for (const id of ['ONE', 'TWO']) ok(as(root, 'S', 'queue', 'add', 'Work ' + id, '--id', id));
  ok(as(root, 'S', 'begin', '--from', 'ONE', '--files', 'one.json'));
  ok(as(root, 'S', 'finish', '--item', 'ONE', '--checked', 'ran -> ok', '--summary', 's', '--commit', 'one', ...measured(root, 'one.json')));
  ok(as(root, 'S', 'begin', '--from', 'TWO', '--files', 'check.js'));
  fs.writeFileSync(path.join(root, 'check.js'), 'process.exit(0)\n');
  ok(as(root, 'S', 'finish', '--item', 'TWO', '--verdict', 'adopted', '--summary', 's', '--commit', 'two', '--run', 'node', 'check.js'));
  const rows = () => fs.readFileSync(path.join(taskRoot, 'results.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l));
  return { root, taskRoot, rows, page: () => { ok(as(root, 'S', 'queue', 'page')); return fs.readFileSync(path.join(taskRoot, 'SESSION.md'), 'utf8'); } };
}

test('an honest item gains only the label that says who ran its check', t => {
  const { root, taskRoot, rows, page } = board(t), [one, two] = rows();
  assert.deepEqual([one, two].map(evidence.checkedBy), ['self-checked', 'tool-checked']);
  assert.deepEqual([one, two].map(r => evidence.fault(root, rows(), r)), ['', '']);
  assert.match(evidence.savedIn(root, taskRoot, one), /^[0-9a-f]{7,}$/);
  fs.writeFileSync(path.join(root, 'one.json'), fs.readFileSync(path.join(root, 'one.json'), 'utf8').replaceAll('\n', '\r\n'));
  const text = page();
  assert.match(text, /one\.json\), self-checked\.\n/);
  assert.doesNotMatch(text, /CHANGED|MISSING/);
});

test('a result changed after closing, and a check whose receipt is gone, are shown', t => {
  const { root, rows, page } = board(t);
  fs.writeFileSync(path.join(root, 'one.json'), '{"error":9}\n');
  fs.unlinkSync(path.join(root, rows()[1].result.path));
  const text = page();
  assert.match(text, /ONE Work ONE.*CHANGED AFTER CLOSING: one\.json/);
  assert.match(text, /TWO Work TWO.*FILE MISSING: task_list\/checks\//);
});

test('a result no commit holds is not credited to an older commit of the same file', t => {
  const { root, taskRoot, rows } = board(t);
  fs.writeFileSync(path.join(root, 'one.json'), '{"error":9}\n');
  const blob = git(root, 'hash-object', 'one.json').stdout.trim(), row = rows()[0];
  assert.equal(evidence.savedIn(root, taskRoot, { ...row, result: { ...row.result, blob } }), '');
});

test('the citation still opens the original result after replacement or deletion', t => {
  const root = repo(t), taskRoot = path.join(root, 'task_list');
  const blob = ok(git(root, 'rev-parse', 'HEAD:a.py')).trim();
  const row = { result: { path: 'a.py', blob } };
  fs.writeFileSync(path.join(root, 'a.py'), 'x = 2\n');
  ok(git(root, 'commit', '-qm', 'replace', '--', 'a.py'));
  const cited = () => evidence.savedIn(root, taskRoot, row);
  const replacement = cited();
  ok(git(root, 'rm', 'a.py'));
  ok(git(root, 'commit', '-qm', 'remove', '--', 'a.py'));
  const original = ok(git(root, 'rev-parse', '--short', 'HEAD~2')).trim();
  assert.deepEqual([replacement, cited()], [original, original]);
});

test('a file a later item rewrote is not called a fault', t => {
  const { root, rows } = board(t), [one] = rows();
  fs.writeFileSync(path.join(root, 'one.json'), '{"error":9}\n');
  assert.equal(evidence.fault(root, [one, { ...one, item: 'THREE' }], one), 'File rewritten by THREE.');
});
