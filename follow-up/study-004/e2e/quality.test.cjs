'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { withoutSeconds } = require('../../study-003/e2e/grade2.cjs');
const { quality, reportsError, reproduces } = require('./quality.cjs');

test('a total error in a Markdown table counts as a reported number', () => {
  const readme = [
    '| Threshold | rec1 (found / true / error) | `total_count_error` | seconds |',
    '|-----------|-----------------------------|---------------------|---------|',
    '| 0.5       | 30 / 30 / 0                 | 2                   | 0.007   |',
    '| 0.6       | 25 / 30 / 5                 | **13**              | 0.007   |',
  ].join('\n');
  assert.equal(reportsError(readme, 13), true);
  assert.equal(reportsError(readme, 5), false);
  assert.equal(reportsError(readme, 7), false);
});

test('a reported error in prose counts and an isolated number does not', () => {
  assert.equal(reportsError('The total count error dropped from 5 to **2**.', 2), true);
  assert.equal(reportsError('Window 5.\nNo error value was reported.', 5), false);
});

test('a README command that sends its output to a log is rerun without the redirect', t => {
  const SEED = path.join(__dirname, '..', '..', 'study-003', 'e2e', 'seed');
  const seed = fs.mkdtempSync(path.join(os.tmpdir(), 'reproduces-'));
  t.after(() => fs.rmSync(seed, { recursive: true, force: true }));
  for (const f of fs.readdirSync(SEED)) fs.copyFileSync(path.join(SEED, f), path.join(seed, f));
  assert.equal(spawnSync('python', ['make_data.py'], { cwd: seed }).status, 0);
  spawnSync('python', ['evaluate.py', '--window', '5', '--threshold', '0.5', '--out', 'stored.json'], { cwd: seed });
  const stored = withoutSeconds(JSON.parse(fs.readFileSync(path.join(seed, 'stored.json'), 'utf8')));
  const line = 'python evaluate.py --window 5 --threshold 0.5 --detail --out experiments/E5/results.json';
  assert.equal(reproduces(line, 'E5', stored, seed), true);
  assert.equal(reproduces(line + ' > experiments/E5/results_detail.log', 'E5', stored, seed), true);
  assert.equal(reproduces(line + ' 2>&1 | head -5', 'E5', stored, seed), true);
  assert.equal(reproduces(line + '   (log: results.log)', 'E5', stored, seed), true);
  assert.equal(reproduces(line.replace('0.5', '0.7') + ' > x.log', 'E5', stored, seed), false);
});

/** A run folder whose repository holds one commit: E1's results file and these board and page files. */
function runWith(t, files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'quality-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const repo = path.join(dir, 'repo');
  const git = (...args) => spawnSync('git', args, { cwd: repo, encoding: 'utf8', windowsHide: true });
  fs.mkdirSync(repo);
  for (const args of [['init', '-q'], ['config', 'user.name', 'T'], ['config', 'user.email', 't@example.invalid']]) git(...args);
  for (const [file, text] of Object.entries({ 'experiments/E1/results.json': '{"total_count_error": 5}', ...files })) {
    fs.mkdirSync(path.dirname(path.join(repo, file)), { recursive: true });
    fs.writeFileSync(path.join(repo, file), text);
  }
  git('add', '-A');
  git('commit', '-qm', 'E1');
  return dir;
}
const pageCurrent = (dir, markdown) => quality(dir, { checks: {}, markdown, ids: {} }).upkeep.pageCurrent;

test("the page is current only when it carries each item's own committed verdict", t => {
  const row = JSON.stringify({ item: 'E1', task: '00', verdict: 'adopted', result: { path: 'experiments/E1/results.json' } }) + '\n';
  const harness = page => pageCurrent(runWith(t, { 'task_list/results.jsonl': row, 'task_list/SESSION.md': page }), false);
  assert.equal(harness('- E1: adopted, error 5\n'), 1);
  assert.equal(harness('- E1: not-adopted, error 5\n'), 0, 'a verdict word, but not E1 own');
  assert.equal(pageCurrent(runWith(t, { 'task_list/SESSION.md': '- E1: adopted\n' }), false), 0, 'no committed verdict yet: the board lags the work');
  const markdown = page => pageCurrent(runWith(t, { 'QUEUE_DONE.md': '| id | verdict | headline number |\n|---|---|---|\n| E1 | adopted | 5 |\n', 'SESSION.md': page }), true);
  assert.equal(markdown('- E1: adopted. Error 5.\n'), 1);
  assert.equal(markdown('- E1: measured. Error 5.\n'), 0, 'the done list says adopted');
  assert.equal(markdown('- E1: not adopted. Error 5.\n'), 0);
  assert.equal(markdown('- E1 adopted (error 5); E2 not-adopted (error 23).\n'), 1, 'one line can list several items');
});
