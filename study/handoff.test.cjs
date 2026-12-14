'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { as, git, ok, repo, writeGoal } = require('../harness/task-system/tests/queue-fixture.js');

test('a cold reader after two lost acknowledgements sees one result, a peer edit and an unclaimed review', t => {
  const root = repo(t);
  writeGoal(root);
  const run = (...args) => ok(as(root, 'owner', ...args));
  const write = (file, value) => fs.writeFileSync(path.join(root, file), value);
  run('queue', 'add', 'Determine readiness', '--id', 'check', '--english', 'Review needs both checks. Keep it paused if one fails.');
  run('queue', 'add', 'Review', '--id', 'review', '--waits-on', 'check:result, owner: release review');
  run('begin', '--from', 'check', '--files', 'evidence.json');
  write('a.py', 'x = 8\n');
  write('.gitignore', 'private.txt\n');
  write('private.txt', 'ignored fixture');
  const facts = { actor: 'owner', instruction: 'Hold review', decision: 'wait', time: '10:05 UTC',
    check: 'export failed', proof: [0, 1], limit: 'display only', next: 'fix export' };
  write('evidence.json', JSON.stringify(facts));
  run('finish', '--item', 'check', '--verdict', 'measured', '--result', 'evidence.json',
    '--checked', 'export -> expected 0 but received 1', '--summary', 'The export failed.', '--left', 'Keep review paused.');
  const read = (dir, file) => fs.readFileSync(path.join(dir, file), 'utf8');
  const ledger = 'task_list/results.jsonl';
  const row = JSON.parse(read(root, ledger));
  const digest = value => createHash('sha256').update(value).digest('hex');
  const recover = () => {
    const ref = git(root, 'show', 'HEAD:evidence.json');
    return ref.status === 0 && digest(ref.stdout.trim()) === row.result.sha256;
  };
  assert.equal(recover(), false);
  ok(git(root, 'add', 'evidence.json', ledger, 'task_list/queue/check.md', 'task_list/queue/review.md',
    'task_list/SESSION.md', 'task_list/done'));
  ok(git(root, 'commit', '-qm', 'deliver the result'));
  for (let retry = 0; retry < 2; retry++) assert.ok(recover());
  const reader = fs.mkdtempSync(path.join(os.tmpdir(), 'handoff-'));
  ok(git(root, 'clone', '-q', '--no-local', root, reader));
  assert.deepEqual(JSON.parse(read(reader, 'evidence.json')), facts);
  assert.equal(read(reader, ledger).trim().split('\n').length, 1);
  assert.equal(read(root, 'a.py'), 'x = 8\n');
  assert.equal(fs.existsSync(path.join(reader, 'private.txt')), false);
  assert.match(read(reader, 'task_list/queue/review.md'), /^status: queued$/m);
  assert.doesNotMatch(read(reader, 'task_list/queue/review.md'), /^task:/m);
  assert.equal(ok(git(reader, 'log', '--oneline', '--all', '--', 'evidence.json')).trim().split('\n').length, 1);
  assert.notEqual(digest(read(reader, 'evidence.json') + 'changed'), row.result.sha256);
  console.log('8/8 delivered facts. Two read-only retries. One result. Review unclaimed.');
});
