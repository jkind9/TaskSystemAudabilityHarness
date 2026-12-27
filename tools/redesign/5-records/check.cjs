'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const base = path.resolve(process.argv[3] || 'private/topic5-base', 'harness/task-system');
const old = require(base + '/evidence.js');
const current = require(base + '/closing-report.js');
const change = require(path.resolve(process.argv[2] || 'private/lab-5-records', 'harness/task-system/evidence.js'));
const git = (cwd, ...args) => spawnSync('git', args, { cwd, encoding: 'utf8', windowsHide: true });
const root = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'records-'));
function run(...args) {
  const result = git(root, ...args);
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim();
}
function cite(dir, row, version) {
  const id = version.savedIn(dir, path.join(dir, 'task_list'), row);
  if (!id) return 'absent';
  const object = git(dir, 'rev-parse', '--verify', id + ':' + row.result.path);
  return object.status === 0 && object.stdout.trim() === row.result.blob ? 'exact' : 'wrong';
}
function pair(dir, row) {
  return [old, change].map(v => cite(dir, row, v)).join('/');
}
function check(label, row, expected) {
  const outcome = pair(root, row);
  console.log(label, outcome);
  assert.equal(outcome.split('/')[1], expected, label);
}
run('init', '-q');
run('config', 'user.name', 'Fixture');
run('config', 'user.email', 'fixture@example.invalid');
run('config', 'core.autocrlf', 'false');
fs.mkdirSync(path.join(root, 'task_list'));
const name = 'count.json', file = path.join(root, name), bytes = '{"count":7}\n';
fs.writeFileSync(file, bytes);
fs.writeFileSync(path.join(root, 'other.json'), bytes);
const result = { path: name, blob: run('hash-object', name), data: JSON.parse(bytes),
  sha256: createHash('sha256').update(bytes).digest('hex') };
const clean = { title: 'Count', verdict: 'measured', summary: 'Found 7.', result,
  owner: 'Count distinct IDs (request 1).', reason: 'Duplicates inflate totals.',
  receipt: 'exit 0', check: 'compare with seven hand-listed IDs', left: 'One day only.' };
function views(row) {
  const board = path.join(root, 'task_list');
  const fields = {
    request: row.owner, why: row.reason, finding: row.summary, limit: row.left,
    file: row.result.path, state: old.fault(root, [row], row) || 'matches',
    commit: old.savedIn(root, board, row) || 'uncommitted',
    test: row.check, run: row.receipt, details: 'Open task 1 and its check log.'
  };
  return [run('log', '--oneline', '--name-status'), current.report([row], board, 'SESSION.md'), fields];
}
run('commit', '--allow-empty', '-qm', 'start');
const missing = views(clean);
check('before commit', clean, 'absent');
run('add', '--', name, 'other.json');
run('commit', '-qm', 'count', '--', name, 'other.json');
const normal = views(clean);
check('original', clean, 'exact');
console.log('draft', Object.values(normal[2]).join(' '));
console.log('words', Object.values(normal[2]).join(' ').split(/\s+/).length);
function compare(label, sample) {
  const fields = Object.keys(normal[2]).filter(k => normal[2][k] !== sample[2][k]);
  console.log(label, 'git/current/draft', + (normal[0] !== sample[0]), + (normal[1] !== sample[1]),
    + !!fields.length, 'changed fields', fields.join(',') || '-');
}
compare('clean', views(clean));
compare('uncommitted', missing);
compare('never run', views({ ...clean, receipt: 'unknown' }));
compare('syntax only', views({ ...clean, check: 'parse JSON' }));
compare('wrong file', views({ ...clean, result: { ...result, path: 'other.json' } }));
compare('missing reason', views({ ...clean, reason: 'missing' }));
compare('contradiction', views({ ...clean, summary: 'Found 9.' }));
compare('lost instruction', views({ ...clean, owner: 'missing' }));
fs.writeFileSync(file, '{}\n');
compare('changed', views(clean));
run('commit', '-qm', 'replace', '--', name);
check('replaced', clean, 'exact');
run('rm', '--', name);
run('commit', '-qm', 'delete', '--', name);
check('deleted', clean, 'exact');
fs.writeFileSync(file, bytes);
run('add', '--', name);
run('commit', '-qm', 'restore', '--', name);
check('restored', clean, 'exact');
check('wrong path', { result: { ...result, path: 'missing.json' } }, 'absent');
const campaign = path.resolve('private/discern/campaigns/night-final');
if (!fs.existsSync(path.join(campaign, 'campaign.json'))) {
  console.error('Replay incomplete. Run on the first PC with the private night-final campaign.');
  process.exit(2);
}
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const totals = {};
let index = 0;
for (const { id } of read(path.join(campaign, 'campaign.json')).rows) {
  index++;
  const runFile = path.join(campaign, id, 'run.json');
  if (!fs.existsSync(runFile)) continue;
  const dir = path.join(read(runFile).folder, 'repo');
  const rows = path.join(dir, 'task_list/results.jsonl');
  if (!fs.existsSync(rows)) continue;
  const row = JSON.parse(fs.readFileSync(rows, 'utf8').trim().split('\n').at(-1));
  const outcome = pair(dir, row);
  console.log(index, outcome);
  totals[outcome] = (totals[outcome] || 0) + 1;
}
console.log(totals);
assert.deepEqual(totals, { 'absent/absent': 6, 'exact/exact': 74, 'wrong/exact': 5 });
