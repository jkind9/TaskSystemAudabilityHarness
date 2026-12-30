'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { repo, writeGoal, as, ok, measured } = require('./queue-fixture.js');
const { section } = require('../lean-board.js');

const reason = 'Reviewers can miss a "late" result, worth $& or $$.\nWait for both checks. Try each order \u2014 caf\u00e9.';
const finding = 'Wait for a retest. The first check failed. The second passed.';
const limit = 'Keep the review on hold until both pass.';
function explanation(text, expected) {
  assert.equal(text.match(/^## In plain English$/gm)?.length, 1);
  assert.match(text, /^# Review\n\n## In plain English\n/m);
  assert.equal(section(text, 'In plain English'), expected);
  assert.ok(section(text, 'Goal') && section(text, 'Plan'));
}

test('an ordinary record keeps the purpose and the failed check when a later check passes', t => {
  const root = repo(t);
  const task = (...args) => ok(as(root, 'reader', ...args));
  const read = dir => fs.readFileSync(path.join(root, 'task_list', dir, '00_review.md'), 'utf8');
  assert.notEqual(as(root, 'reader', 'begin', 'Review', '--files', 'a.py', '--plan', '## In plain English\nDuplicate').status, 0);
  task('begin', 'Review', '--files', 'a.py', '--goal', reason);
  explanation(read('open'), reason);
  assert.notEqual(as(root, 'reader', 'finish', '--run', 'node', '-e', 'process.exit(1)').status, 0);
  explanation(read('open'), reason);
  task('finish', '--checked', 'first -> failed', '--checked', 'second -> passed', '--summary', finding, '--left', limit);
  const text = read('done');
  explanation(text, finding + ' ' + limit + '\n\n' + reason);
  const observations = [...section(text, 'Checked').matchAll(/-> (failed|passed)/g)].map(m => m[1]);
  assert.deepEqual(observations, ['failed', 'passed']);
  const supported = claim => observations.every(outcome => claim.includes(outcome));
  assert.equal(supported('Both checks passed. The team can proceed.'), false);
  assert.equal(supported(section(text, 'In plain English')), true);
});

test('an item with no explanation shows its goal once', t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'worker', 'queue', 'add', 'Review', '--id', 'r', '--goal', 'Compare the two results.'));
  for (const flags of [[], ['--brief']]) assert.equal(ok(as(root, 'worker', 'next', ...flags)).match(/Compare the two results\./g).length, 1);
});

test('one explanation reaches both briefs, the task, the result and the archive', t => {
  const root = repo(t);
  writeGoal(root);
  const task = (...args) => ok(as(root, 'worker', ...args));
  const read = name => fs.readFileSync(path.join(root, 'task_list', name), 'utf8');
  task('queue', 'add', 'Review', '--id', 'r', '--goal', 'Compare the two results.', '--english', reason);
  explanation(read('queue/r.md'), reason);
  for (const flags of [[], ['--brief'], ['--brief', '--compact']]) {
    assert.ok(task('next', ...flags).includes('## In plain English\n\n' + reason));
  }
  task('begin', '--from', 'r', '--files', 'a.py');
  explanation(read('open/00_review.md'), reason);
  const args = ['finish', '--item', 'r', '--checked', 'first -> failed', '--summary', finding, '--left', limit];
  assert.notEqual(as(root, 'worker', ...args, '--verdict', 'adopted').status, 0);
  explanation(read('queue/r.md'), reason);
  task(...args, ...measured(root));
  for (const name of ['done/00_review.md', 'queue/r.md']) explanation(read(name), finding + ' ' + limit + '\n\n' + reason);
  assert.ok(read('SESSION.md').includes(finding) && read('SESSION.md').includes('[Results](../out.json)'));
  assert.ok(!read('SESSION.md').includes(reason));
  task('queue', 'goal', '--goal', 'New project', '--target', 'New trial', '--done', 'New observation');
  explanation(read('queue/archive/r.md'), finding + ' ' + limit + '\n\n' + reason);
});

test('old goal text works with or without an embedded explanation and a changed goal replaces stale wording', t => {
  const root = repo(t);
  writeGoal(root);
  const task = (...args) => ok(as(root, 'worker', ...args));
  task('queue', 'add', 'Review', '--id', 'old', '--goal', 'First.\n\n## In plain English\n\n' + reason);
  const dir = path.join(root, 'task_list');
  const file = path.join(dir, 'queue/old.md');
  const read = () => fs.readFileSync(file, 'utf8');
  explanation(read(), reason);
  fs.writeFileSync(file, read().replace(/## In plain English[\s\S]+?(?=## Goal)/, ''));
  assert.match(task('next', '--brief'), /Goal: First\./);
  fs.writeFileSync(file, read().replace('## Goal', () => '## In plain English\n\n' + reason + '\n\n## Goal'));
  const changed = 'Reviewers need all three results. Try all six orders.';
  task('begin', '--from', 'old', '--goal', changed, '--files', 'a.py');
  explanation(fs.readFileSync(path.join(dir, 'open/00_review.md'), 'utf8'), changed);
  task('finish', '--item', 'old', '--verdict', 'failed', '--summary', 'The third result never arrived.', '--checked', 'wait -> failed');
  assert.match(read(), /The third result never arrived/);
});

test('headings pasted into a finding or limit cannot replace record sections', t => {
  const root = repo(t);
  writeGoal(root);
  const task = (...args) => ok(as(root, 'worker', ...args));
  const read = name => fs.readFileSync(path.join(root, 'task_list', name), 'utf8');
  const summary = 'Wait.\n## Files\nThe check failed.';
  const left = 'One day.\n## Checked\nTwo missing.';
  task('queue', 'add', 'Review', '--id', 'r', '--goal', 'Compare days.', '--english', reason);
  task('begin', '--from', 'r', '--files', 'a.py');
  task('finish', '--item', 'r', '--checked', 'first -> failed', '--summary', summary, '--left', left, ...measured(root));
  const record = read('done/00_review.md');
  const body = section(record, 'In plain English');
  assert.ok(body.includes(reason));
  assert.ok(body.includes('Wait.\n\\## Files\nThe check failed. One day.\n\\## Checked\nTwo missing.'));
  assert.equal(section(read('queue/r.md'), 'In plain English'), body);
  assert.match(section(record, 'Checked'), /first -> failed/);
  assert.equal(section(record, 'Left over'), 'One day.\n\\## Checked\nTwo missing.');
  const row = JSON.parse(read('results.jsonl'));
  assert.equal(row.summary, summary);
  assert.equal(row.left, left);
});
