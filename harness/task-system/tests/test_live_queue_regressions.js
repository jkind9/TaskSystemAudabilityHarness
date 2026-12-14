'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { as, git, ok, repo, writeGoal } = require('./queue-fixture.js');

const checked = ['--checked', 'node --test -> passed'];
const inconclusive = ['--verdict', 'inconclusive', '--summary', 'No measurement.'];
const boardFile = (root, file) => path.join(root, 'task_list', file);
const commitFiles = (root, ...files) => {
  ok(git(root, 'add', '--', ...files));
  ok(git(root, 'commit', '-qm', 'fixture', '--', ...files));
};
function board(t) {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'owner', 'queue', 'add', 'Delivery check', '--id', 'NEXT'));
  return root;
}

test('a fresh brief caps old decisions on an 89-result board and points to the ledger', t => {
  const root = board(t);
  const history = Array.from({ length: 89 }, (_, index) => ({
    item: 'OLD-' + (index + 1), task: String(index + 1), left: 'Historical decision '.repeat(29),
  }));
  fs.writeFileSync(boardFile(root, 'results.jsonl'), history.map(row => JSON.stringify(row)).join('\n') + '\n');
  const brief = ok(as(root, 'worker', 'next', 'NEXT', '--brief'));
  const decisions = brief.match(/^- OLD-\d+ \(task /gm);
  assert.equal(decisions?.length, 10, `brief has ${decisions?.length} decisions and ${Buffer.byteLength(brief)} bytes`);
  assert.match(brief, /OLD-89 \(task 89\)/);
  assert.doesNotMatch(brief, /OLD-79 \(task 79\)/);
  assert.match(brief, /task_list\/results\.jsonl/);
});

test('lane registration and full status distinguish a recent action from an undated legacy lane', t => {
  const root = board(t);
  fs.writeFileSync(boardFile(root, 'queue/LANE'), 'older\n');
  const opened = ok(as(root, 'current', 'queue', 'lane', '--owner-confirmed'));
  const status = ok(as(root, 'current', 'queue', 'status', '--full'));
  for (const output of [opened, status]) {
    assert.match(output, /^Lanes: .*older \(no recorded activity\)/m);
    assert.match(output, /current \(last recorded activity: \d{4}-\d\d-\d\d \d\d:\d\d\)/);
  }
  assert.equal(fs.readFileSync(boardFile(root, 'queue/LANE'), 'utf8'), 'older\ncurrent\n');
});

test('begin dates a conflicting session record even when the session left it open', t => {
  const root = board(t);
  ok(as(root, 'older', 'begin', 'Unfinished check', '--files', 'a.py'));
  const journal = boardFile(root, '.journal.log');
  const begun = /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d(?= begin 00 )/m;
  const log = fs.readFileSync(journal, 'utf8');
  assert.match(log, begun);
  fs.writeFileSync(journal, log.replace(begun, '2026-11-26 17:00:00'));
  ok(as(root, 'current', 'queue', 'lane', '--owner-confirmed'));
  const started = ok(as(root, 'current', 'begin', '--from', 'NEXT', '--files', 'a.py'));
  assert.match(started, /open task 00 in another session.*a\.py.*last recorded activity: 2026-11-26 17:00/i);
});

test('begin on a released queue omits the previous task’s pause reminder', t => {
  const root = board(t);
  ok(as(root, 'owner', 'queue', 'pause', 'for review'));
  ok(as(root, 'owner', 'begin', 'Review hold', '--files', 'a.py'));
  ok(as(root, 'owner', 'finish', ...checked, '--left', 'The queue stays paused until I release it.'));
  ok(as(root, 'owner', 'queue', 'release'));
  ok(as(root, 'worker', 'queue', 'lane', '--owner-confirmed'));
  const started = ok(as(root, 'worker', 'begin', '--from', 'NEXT', '--files', 'a.py'));
  assert.match(started, /queue item NEXT taken/);
  assert.doesNotMatch(started, /stays paused|Left over from task 00/i);
});

test('finish leaves an owner-held board README out of the commit instructions', t => {
  const root = board(t);
  const rules = '## Hard limits\n\n- Keep the receipts. Never commit task_list/README.md until the owner settles its wording.\n';
  fs.writeFileSync(boardFile(root, 'queue/RULES.md'), rules);
  const ownerPage = '# Draft handbook\n';
  fs.writeFileSync(boardFile(root, 'README.md'), ownerPage);
  ok(as(root, 'worker', 'queue', 'lane', '--owner-confirmed'));
  ok(as(root, 'worker', 'begin', '--from', 'NEXT', '--files', 'a.py'));
  const finished = ok(as(root, 'worker', 'finish', ...checked, ...inconclusive));
  assert.doesNotMatch(finished.match(/^Commit these task board files.*$/m)?.[0] || '', /task_list\/README\.md/);
  assert.match(finished, /^Board files reserved by .*RULES\.md: task_list\/README\.md$/m);
  assert.equal(fs.readFileSync(boardFile(root, 'README.md'), 'utf8'), ownerPage);
});

test('finish accounts for 12 newly repeated lines when only one line was added to a matching window', t => {
  const root = repo(t, 'task_list');
  fs.mkdirSync(boardFile(root, 'open'));
  const matching = ['a = x', 'b = a', 'c = b', 'd = c', 'e = d', 'f = e'];
  fs.writeFileSync(path.join(root, 'a.py'), matching.join('\n') + '\n');
  fs.writeFileSync(path.join(root, 'b.py'), matching.slice(0, -1).join('\n') + '\n');
  commitFiles(root, 'a.py', 'b.py');
  ok(as(root, 'worker', 'begin', 'Complete the window', '--files', 'b.py'));
  fs.appendFileSync(path.join(root, 'b.py'), matching.at(-1) + '\n');
  const finished = ok(as(root, 'worker', 'finish', ...checked));
  assert.match(finished, /new duplicate blocks: 0/);
  assert.match(finished, /lines in repeated 6-line blocks 0 → 12/);
  assert.match(finished, /repetition counts matching lines.*duplicate check needs 6 meaningful added lines/);
});

test('finish credits a tracked STATE deletion to the session that released it', t => {
  const root = board(t);
  const state = 'task_list/queue/STATE';
  ok(as(root, 'owner', 'queue', 'pause', 'for review'));
  commitFiles(root, state);
  ok(as(root, 'owner', 'queue', 'release'));
  assert.match(ok(git(root, 'status', '--short', '--', state)), /^ D task_list\/queue\/STATE/m);
  ok(as(root, 'peer', 'queue', 'release'));
  ok(as(root, 'peer', 'queue', 'add', 'Peer check', '--id', 'OTHER'));
  ok(as(root, 'peer', 'queue', 'lane', '--owner-confirmed'));
  ok(as(root, 'peer', 'begin', '--from', 'OTHER', '--files', 'b.py'));
  const peerFinish = ok(as(root, 'peer', 'finish', ...checked, ...inconclusive));
  assert.match(peerFinish, /^Also changed on the board.*task_list\/queue\/STATE/m);
  ok(as(root, 'owner', 'begin', '--from', 'NEXT', '--files', 'a.py'));
  const finished = ok(as(root, 'owner', 'finish', ...checked, ...inconclusive));
  assert.match(finished, /^Commit these task board files.*task_list\/queue\/STATE/m);
  assert.doesNotMatch(finished, /^Also changed on the board.*task_list\/queue\/STATE/m);
});
