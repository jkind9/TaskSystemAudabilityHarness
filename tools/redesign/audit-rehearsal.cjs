'use strict';

// Run from the candidate root. All changes to historical records stay in memory.
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');

const git = (...args) => execFileSync('git', args).toString().trimEnd();
const show = (rev, file) => execFileSync('git', ['show', rev + ':' + file]);
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const snapshot = 'e8cafc5';
const ledger = show(snapshot, 'task_list/results.jsonl').toString().trim().split('\n').map(JSON.parse);
const index = show(snapshot, 'task_list/SESSION.md').toString();

function inspect(row, commit, bytes, page) {
  const claim = page.split('\n').find(line => line.startsWith('- **' + row.item + ' '));
  if (!claim) return 'stale index';
  if (!row.result?.path) return 'missing citation';
  if (sha(bytes) !== row.result.sha256) return 'wrong bytes';
  if (!claim.includes(row.result.path) || !claim.includes('**: ' + row.verdict + ' ')) return 'stale index';
  assert.equal(git('rev-parse', commit + ':' + row.result.path), row.result.blob);
  return 'matches record';
}

function check(task, item, commit) {
  const matches = ledger.filter(entry => entry.task === task || entry.item === item);
  assert.equal(matches.length, 1);
  const [row] = matches;
  assert.equal(row.task, task);
  assert.equal(row.item, item);
  const queue = 'task_list/queue/' + item + '.md';
  const brief = show(commit, queue).toString();
  const done = git('ls-tree', '-r', '--name-only', commit, 'task_list/done').split('\n');
  const paths = done.filter(name => name.startsWith('task_list/done/' + task + '_'));
  assert.equal(paths.length, 1);
  const [path] = paths;
  const record = show(commit, path).toString();
  assert.ok(brief.includes('task: ' + task + '\n'));
  assert.ok(brief.includes('verdict: ' + row.verdict + '\n'));
  assert.ok(record.includes('item: ' + item + '\n'));
  assert.ok(brief.includes(record.match(/^session: .+$/m)[0]));
  assert.ok(record.includes(row.result.path + ' sha256 ' + row.result.sha256.slice(0, 12)));
  assert.equal(git('rev-parse', commit + '^'), row.ran_at);
  const bytes = show(commit, row.result.path);
  assert.deepEqual(show(snapshot, row.result.path), bytes);
  assert.equal(inspect(row, commit, bytes, index), 'matches record');
  const check = row.result.data;
  if (check) {
    assert.deepEqual(JSON.parse(bytes), check);
    assert.equal(check.exit, 0);
    for (const [file, hash] of check.inputs) assert.equal(sha(show(commit, file)), hash, file);
  }
  console.log(task, item, row.verdict, git('rev-parse', commit), row.result.blob, sha(bytes));
  return { row, commit, bytes };
}

const grader = check('232', 'grader-proof', 'fa0c83e');
check('235', 'core-parity', '2fb0c3e');
check('237', 'cross-routing', '4e5e181');
const cap = check('240', 'practice-compat', '3b55eea');
check('243', 'practice-isolation', snapshot);

const wrong = Buffer.from(grader.bytes);
wrong[0] ^= 1;
assert.equal(inspect(grader.row, grader.commit, wrong, index), 'wrong bytes');
const missing = structuredClone(cap.row);
delete missing.result.path;
assert.equal(inspect(missing, cap.commit, cap.bytes, index), 'missing citation');
const oldPage = show(cap.row.ran_at, 'task_list/SESSION.md').toString();
assert.equal(inspect(cap.row, cap.commit, cap.bytes, oldPage), 'stale index');
console.log('Held replaced bytes, missing citation and stale index.');
