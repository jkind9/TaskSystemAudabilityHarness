'use strict';
// finish --run on a measured item, together with --commit.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { as, ok, repo, writeGoal, git } = require('./queue-fixture.js');

const CHECK = "require('fs').appendFileSync('.git/runs', 'x'); if (JSON.parse(require('fs').readFileSync('answer.json')).error !== 2) process.exit(1);";
const finish = ['finish', '--item', 'speed', '--verdict', 'measured', '--result', 'answer.json', '--summary', 'The error is 2.', '--commit', 'Measure the speed', '--run', 'node', 'check.cjs'];

/** A claimed item with its answer and its check written. `brief` and `begun` are what next --brief and begin printed. */
function claimed(t, { script = CHECK, answer = '{"error":2}\n', files = 'check.cjs,answer.json' } = {}) {
  const root = repo(t), file = name => path.join(root, name);
  writeGoal(root);
  ok(as(root, 'OWNER', 'queue', 'add', 'Measure the speed', '--id', 'speed'));
  ok(as(root, 'OWNER', 'queue', 'add', 'Use the speed', '--id', 'reader', '--waits-on', 'speed:result'));
  ok(as(root, 'W', 'queue', 'lane', '--owner-confirmed'));
  fs.writeFileSync(file('kept.txt'), 'kept\n');
  ok(git(root, 'add', '.'));
  ok(git(root, 'commit', '-qm', 'board'));
  const brief = ok(as(root, 'W', 'next', 'speed', '--brief'));
  const begun = ok(as(root, 'W', 'begin', '--from', 'speed', '--files', files));
  fs.writeFileSync(file('check.cjs'), script);
  fs.writeFileSync(file('answer.json'), answer);
  const head = () => git(root, 'rev-parse', 'HEAD').stdout.trim();
  return { root, file, brief, begun, head, before: head(), saved: () => git(root, 'show', '--format=', '--name-only', 'HEAD').stdout.split('\n').filter(Boolean) };
}

/** The item is still open, nothing was recorded or committed, and nothing is left staged. */
function untouched({ root, file, head, before }) {
  assert.equal(head(), before);
  assert.equal(git(root, 'diff', '--cached', '--name-only').stdout, '');
  assert.equal(fs.readdirSync(file('task_list/open')).length, 1);
  assert.equal(fs.existsSync(file('task_list/results.jsonl')), false);
}

/** A printed finish command, with its placeholders filled in the way the sentence below it says. */
function filled(text) {
  assert.match(text, /For measured, end with --run <program> \[args\] instead of --checked\./);
  const printed = /(?:node "[^"]+"|\bT) (finish --\S+ .*--result <file>.*)$/m.exec(text)[1];
  const words = printed.replace(/--checked "[^"]*" /, '').replace(/--verdict <[^>]*>/, '--verdict measured').replace('<file>', 'answer.json').match(/"[^"]*"|\S+/g);
  return [...words.map(word => word.replace(/^"|"$/g, '')), '--run', 'node', 'check.cjs'];
}

test('the form begin prints closes the item, commits the result and shows the next item', t => {
  const work = claimed(t), said = ok(as(work.root, 'W', ...filled(work.begun)));
  assert.match(said, /Committed \w+ with \d+ files\./);
  assert.doesNotMatch(said, /NOT SAVED|NOT COMMITTED/);
  for (const name of ['answer.json', 'check.cjs', 'task_list/results.jsonl']) assert.ok(work.saved().includes(name), name);
  assert.equal(git(work.root, 'show', 'HEAD:answer.json').stdout, '{"error":2}\n');
  assert.equal(fs.readFileSync(work.file('.git/runs'), 'utf8'), 'x');
  assert.match(said, /^Next: reader/m);
});

test('the form next --brief prints closes the item, and its printed commit names the result', t => {
  const work = claimed(t), said = ok(as(work.root, 'W', ...filled(work.brief)));
  assert.match(said, /^Commit the work and its records:.* commit .*answer\.json/m);
  assert.equal(JSON.parse(fs.readFileSync(work.file('task_list/results.jsonl'), 'utf8')).result.verified.exit, 0);
});

test('a failing check leaves the item open and commits nothing', t => {
  const work = claimed(t, { answer: '{"error":9}\n' });
  const closed = as(work.root, 'W', ...finish);
  assert.equal(closed.status, 1);
  assert.match(closed.stderr, /Check failed \(exit 1\)\. Task stays open\./);
  untouched(work);
  fs.writeFileSync(work.file('answer.json'), '{"error":2}\n');
  assert.match(ok(as(work.root, 'W', ...finish)), /Committed/);
});

test('a check that changes a listed file closes and commits nothing', t => {
  const work = claimed(t, { script: "require('fs').writeFileSync('kept.txt', 'changed by the check')", files: 'check.cjs,answer.json,kept.txt' });
  assert.match(as(work.root, 'W', ...finish).stderr, /claimed input changed during closure/);
  untouched(work);
});

test('a file the commit cannot save is named, and the result is still saved', t => {
  const work = claimed(t, { files: 'check.cjs,answer.json,kept.txt' });
  ok(git(work.root, 'rm', '-q', '--cached', 'kept.txt'));
  const said = ok(as(work.root, 'W', ...finish));
  assert.match(said, /Committed \w+ with \d+ files\./);
  assert.match(said, /^NOT SAVED: kept\.txt\. Run git status/m);
  assert.ok(work.saved().includes('answer.json'));
  assert.ok(!work.saved().includes('kept.txt'));
});

test('a result the record does not list is saved too, and one git ignores is refused', t => {
  const work = claimed(t, { files: 'check.cjs' });
  fs.writeFileSync(work.file('.git/info/exclude'), 'answer.json\n');
  assert.match(as(work.root, 'W', ...finish).stderr, /ignored input/);
  untouched(work);
  fs.writeFileSync(work.file('.git/info/exclude'), '');
  assert.match(ok(as(work.root, 'W', ...finish)), /Committed/);
  assert.ok(work.saved().includes('answer.json'));
});

test('a commit that cannot work is refused before the check runs', t => {
  const work = claimed(t);
  assert.match(as(work.root, 'W', ...finish.map(word => word === 'Measure the speed' ? ' ' : word)).stderr, /--commit needs a message/);
  assert.equal(fs.existsSync(work.file('.git/runs')), false);
  untouched(work);
});
