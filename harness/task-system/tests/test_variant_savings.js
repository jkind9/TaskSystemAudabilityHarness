'use strict';
// Behavior checks for the token-saving variant: one kept proof per check, finish-side commits,
// a job brief at claim and restart, and research dependencies that need a committed citation.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { as, ok, repo, writeGoal, git } = require('./queue-fixture.js');
const { runCheck } = require('../verified-check.js');
const { openIn } = require('../lean-board.js');
const check = ['finish', '--item', 'repair', '--verdict', 'adopted', '--run', 'node', 'verify.cjs'];

function fixture(t, script) {
  const root = repo(t);
  writeGoal(root);
  fs.writeFileSync(path.join(root, 'verify.cjs'), script);
  ok(as(root, 'OWNER', 'queue', 'add', 'Repair', '--id', 'repair'));
  ok(as(root, 'W', 'begin', '--from', 'repair', '--files', 'a.py,verify.cjs'));
  return root;
}
const counting = "require('fs').appendFileSync('runs.log', 'run\\n');";
const runs = root => (fs.readFileSync(path.join(root, 'runs.log'), 'utf8').match(/run/g) || []).length;

test('a failed check keeps its full output locally and shows the last lines with the path', t => {
  const root = fixture(t, "for (let i = 1; i <= 40; i++) console.log('line ' + i); process.exit(1);");
  const r = as(root, 'W', ...check);
  assert.notEqual(r.status, 0);
  const shown = r.stderr.match(/Full output: (\S+)/);
  assert.ok(shown, r.stderr);
  assert.match(r.stderr, /line 40/);
  assert.doesNotMatch(r.stderr, /line 20\b/);
  const log = fs.readFileSync(path.join(root, shown[1]), 'utf8');
  assert.match(log, /line 1\n[\s\S]*line 40/);
  assert.equal(git(root, 'status', '--porcelain', '--', shown[1]).stdout, '');
  assert.equal(fs.existsSync(path.join(root, 'task_list/checks/00.json')), false);
  assert.equal(openIn(path.join(root, 'task_list'), 'W').length, 1);
});

test('a pass is kept for unchanged inputs and dropped after an edit', t => {
  const root = fixture(t, counting);
  const board = path.join(root, 'task_list'), task = openIn(board, 'W')[0];
  const first = runCheck(root, task, ['node', 'verify.cjs'], root);
  assert.equal(first.reused, false);
  const again = runCheck(root, task, ['node', 'verify.cjs'], root);
  assert.equal(again.reused, true);
  assert.equal(runs(root), 1);
  fs.writeFileSync(path.join(root, 'a.py'), 'x = 2\n');
  assert.equal(runCheck(root, task, ['node', 'verify.cjs'], root).reused, false);
  assert.equal(runs(root), 2);
  assert.equal(runCheck(root, task, ['node', 'verify.cjs', '--other'], root).reused, false);
  assert.equal(runs(root), 3);
});

test('a passing finish answers in one line with the proof path', t => {
  const root = fixture(t, counting);
  runCheck(root, openIn(path.join(root, 'task_list'), 'W')[0], ['node', 'verify.cjs'], root);
  const closed = ok(as(root, 'W', ...check));
  assert.match(closed, /^Check passed: node verify\.cjs -> exit 0 \(kept pass, inputs unchanged\)\. Proof: task_list\/checks\/00\.json$/m);
  assert.doesNotMatch(closed, /complexity share/);
  assert.equal(runs(root), 1);
  const receipt = JSON.parse(fs.readFileSync(path.join(root, 'task_list/checks/00.json'), 'utf8'));
  assert.deepEqual([receipt.exit, receipt.argv], [0, ['node', 'verify.cjs']]);
  assert.match(fs.readFileSync(path.join(root, 'task_list/done', fs.readdirSync(path.join(root, 'task_list/done'))[0]), 'utf8'), /complexity share/);
});
