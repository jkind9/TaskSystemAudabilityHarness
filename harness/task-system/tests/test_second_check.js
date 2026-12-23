'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { as, ok, repo, writeGoal } = require('./queue-fixture.js');

function claimed(t, value = 41.5) {
  const root = repo(t);
  writeGoal(root);
  for (const id of ['ONE', 'TWO']) ok(as(root, 'S', 'queue', 'add', 'Work ' + id, '--id', id));
  ok(as(root, 'S', 'begin', '--from', 'ONE', '--files', 'out.json,check.js'));
  fs.writeFileSync(path.join(root, 'out.json'), JSON.stringify({ value }) + '\n');
  fs.writeFileSync(path.join(root, 'check.js'), "const saved = require('./out.json').value, again = 83 / 2;\nconsole.log('saved ' + saved + ', recomputed ' + again);\nprocess.exit(saved === again ? 0 : 1);\n");
  return root;
}
const close = (root, verdict, ...more) => as(root, 'S', 'finish', '--item', 'ONE', '--verdict', verdict, '--result', 'out.json', '--summary', 'The value is 41.5.', '--left', 'none', ...more);
const status = (root, id = 'ONE') => /^status: (\w+)/m.exec(fs.readFileSync(path.join(root, 'task_list', 'queue', id + '.md'), 'utf8'))[1];
const row = root => JSON.parse(fs.readFileSync(path.join(root, 'task_list', 'results.jsonl'), 'utf8').trim());

test('a passing second check closes the item, and the record keeps what it compared', t => {
  const root = claimed(t);
  ok(close(root, 'measured', '--run', process.execPath, 'check.js'));
  assert.equal(status(root), 'done');
  assert.deepEqual([row(root).check.exit, row(root).check.output], [0, 'saved 41.5, recomputed 41.5']);
  const done = path.join(root, 'task_list', 'done');
  assert.match(fs.readFileSync(path.join(done, fs.readdirSync(done)[0]), 'utf8'), /check\.js -> exit 0: saved 41\.5, recomputed 41\.5/);
});

test('without a check, or with one that only reads the file, adopted and measured work stays open', t => {
  const root = claimed(t);
  for (const verdict of ['measured', 'adopted']) assert.match(close(root, verdict, '--checked', 'node check.js -> agrees').stderr, /different route/);
  assert.match(close(root, 'measured', '--run', 'python', '-m', 'json.tool', 'out.json').stderr, /only shows the file can be read/);
  assert.equal(status(root), 'taken');
});

test('a check that disagrees keeps the item open and claims nothing else; inconclusive may still close', t => {
  const root = claimed(t, 40);
  const r = close(root, 'measured', '--commit', 'One', '--next', '--files', 'two.json', '--run', process.execPath, 'check.js');
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /did not pass[\s\S]*saved 40, recomputed 41\.5[\s\S]*inconclusive/);
  assert.deepEqual([status(root), status(root, 'TWO')], ['taken', 'queued']);
  ok(close(root, 'inconclusive', '--checked', 'node check.js -> the two routes disagree'));
  assert.equal(status(root), 'done');
});

test('a check may not be silent or rewrite the result it checks', t => {
  const root = claimed(t);
  fs.writeFileSync(path.join(root, 'quiet.js'), '');
  assert.match(close(root, 'measured', '--run', process.execPath, 'quiet.js').stderr, /printed nothing/);
  fs.writeFileSync(path.join(root, 'fix.js'), "require('fs').writeFileSync('out.json', '{}'); console.log('agrees');");
  assert.match(close(root, 'measured', '--run', process.execPath, 'fix.js').stderr, /changed out\.json/);
  assert.equal(status(root), 'taken');
});

test('work that cannot be checked twice says so on the page', t => {
  const root = claimed(t);
  ok(close(root, 'measured', '--unchecked', 'The recording was made once.'));
  assert.equal(row(root).unchecked, 'The recording was made once.');
  assert.match(fs.readFileSync(path.join(root, 'task_list', 'SESSION.md'), 'utf8'), /ONE Work ONE\*\*: measured.*not checked by a second route/);
});
