'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { spawnSync } = require('node:child_process');
const { HARNESS, as, env, ok, repo, writeGoal, measured } = require('./queue-fixture.js');
const context = require('../board-context.js');

function setup(t) {
  const root = repo(t);
  writeGoal(root);
  for (const id of ['peer', 'waiting']) ok(as(root, 'owner', 'queue', 'add', id, '--id', id));
  ok(as(root, 'old', 'queue', 'lane', '--owner-confirmed'));
  ok(as(root, 'peer-worker', 'queue', 'lane', '--owner-confirmed'));
  ok(as(root, 'peer-worker', 'begin', '--from', 'peer', '--files', 'a.py'));
  return { root, board: path.join(root, 'task_list') };
}

function ask(root, session) {
  return spawnSync(process.execPath, [path.join(HARNESS, 'scripts/hooks/queue-ask-gate.js')], {
    input: JSON.stringify({ cwd: root, session_id: session }), env, windowsHide: true, encoding: 'utf8',
  }).status;
}

test('a fresh runner taking over the paused board can ask the owner and cannot claim pending work', t => {
  const { root, board } = setup(t);
  const state = 'planned: paused for the owner review (2026-01-12 12:00)\n';
  fs.writeFileSync(path.join(board, 'queue', 'STATE'), state);
  const peerFile = path.join(board, 'queue', 'peer.md'), original = fs.readFileSync(peerFile, 'utf8');
  const takeover = ok(as(root, 'fresh', 'queue', 'lane', '--replace', 'old', '--owner-confirmed'));
  assert.equal(ask(root, 'fresh'), 0);
  assert.match(takeover, /Next allowed action: wait/i);
  assert.match(context.recovery(board, 'fresh'), /Hold: [^\n]*paused for the owner review/i);
  for (const args of [['next'], ['next', '--brief'], ['next', 'waiting']]) {
    const response = as(root, 'fresh', ...args);
    assert.match(response.stdout + response.stderr, /paused for the owner review/);
    assert.doesNotMatch(response.stdout, /Start it with|^Next: waiting/m);
  }
  const blocked = as(root, 'fresh', 'begin', '--from', 'waiting', '--files', 'b.py');
  assert.notEqual(blocked.status, 0);
  assert.match(blocked.stderr, /paused for the owner review/);
  assert.equal(fs.readdirSync(path.join(board, 'open')).length, 1);
  assert.equal(fs.readFileSync(peerFile, 'utf8'), original);
  assert.equal(fs.readFileSync(path.join(board, 'queue', 'STATE'), 'utf8'), state);
  const status = ok(as(root, 'fresh', 'queue', 'status', '--full'));
  assert.match(status, /Waiting on you: [^\n]*paused for the owner review/i);
  assert.match(fs.readFileSync(path.join(board, 'SESSION.md'), 'utf8'), /## Waiting on you\s+- [^\n]*paused for the owner review/i);
});

test('a deferred hold lets claimed work finish, survives restarts, and ends only on release', t => {
  const { root, board } = setup(t);
  context.attach(board, 'peer-worker').commit();
  assert.match(ok(as(root, 'owner', 'queue', 'pause', 'Check the café measurements')), /paused/i);
  const change = context.changes(board, 'peer-worker');
  assert.match(change.text, /Hold: [^\n]*Check the café measurements/);
  change.commit();
  assert.equal(context.changes(board, 'peer-worker').text, '');
  assert.match(context.recovery(board, 'peer-worker'), /Next allowed action: finish task/);
  ok(as(root, 'peer-worker', 'finish', '--item', 'peer', '--checked', 'python a.py -> passed', ...measured(root), '--left', 'none'));
  ok(as(root, 'owner', 'queue', 'add', 'new while paused', '--id', 'late'));
  ok(as(root, 'replacement', 'queue', 'lane', '--replace', 'old', '--owner-confirmed'));
  assert.equal(ask(root, 'replacement'), 0);
  assert.notEqual(as(root, 'replacement', 'begin', '--from', 'late', '--files', 'c.py').status, 0);
  ok(as(root, 'owner', 'queue', 'release'));
  assert.match(context.changes(board, 'replacement').text, /Hold no longer: [^\n]*café/);
  assert.equal(ask(root, 'replacement'), 2);
  assert.match(ok(as(root, 'replacement', 'next', 'waiting')), /^Next: waiting/m);
  ok(as(root, 'replacement', 'begin', '--from', 'waiting', '--files', 'b.py'));
});

test('an ordinary task still runs on a held board but cannot finish a pending queue item', t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'owner', 'queue', 'pause'));
  ok(as(root, 'owner', 'queue', 'add', 'After release', '--id', 'new'));
  ok(as(root, 'editor', 'begin', 'Edit prose', '--files', 'notes.md'));
  assert.equal(ask(root, 'editor'), 0);
  const refused = as(root, 'editor', 'finish', '--item', 'new', '--verdict', 'inconclusive',
    '--summary', 'Awaiting release', '--checked', 'no test exists: no measurement ran', '--left', 'none');
  assert.notEqual(refused.status, 0);
  assert.match(refused.stderr, /paused/i);
  assert.equal(fs.existsSync(path.join(root, 'task_list', 'results.jsonl')), false);
  ok(as(root, 'editor', 'finish', '--checked', 'no test exists: a prose change', '--left', 'none'));
  ok(as(root, 'owner', 'queue', 'release'));
  ok(as(root, 'owner', 'queue', 'release'));
  assert.match(ok(as(root, 'worker', 'next')), /^Next: new/m);
});

test('a pause can protect an empty plan before any items are added and release updates its page', t => {
  const root = repo(t), board = path.join(root, 'task_list');
  const state = path.join(board, 'queue', 'STATE');
  ok(as(root, 'owner', 'queue', 'pause', 'Show the order first'));
  const initial = fs.readFileSync(state, 'utf8');
  assert.match(ok(as(root, 'owner', 'queue')), /Show the order first/);
  ok(as(root, 'owner', 'queue', 'pause'));
  assert.equal(fs.readFileSync(state, 'utf8'), initial);
  assert.notEqual(as(root, 'owner', 'queue', 'release', 'mistyped').status, 0);
  assert.equal(fs.readFileSync(state, 'utf8'), initial);
  ok(as(root, 'owner', 'queue', 'release'));
  assert.doesNotMatch(fs.readFileSync(path.join(board, 'SESSION.md'), 'utf8'), /Show the order first/);
  fs.writeFileSync(state, 'planned: assemble the backlog\n');
  ok(as(root, 'owner', 'queue', 'release'));
  assert.equal(fs.readFileSync(state, 'utf8'), 'planned: assemble the backlog\n');
});

test('a pause between finish validation and the implicit claim leaves the item and ledger untouched', t => {
  const queue = require('../queue.js');
  const { root, board } = setup(t);
  const flags = { item: 'waiting', verdict: 'inconclusive', summary: 'No measurements' };
  const item = queue.checkVerdict(flags, 'title: ordinary task', board, '42');
  ok(as(root, 'owner', 'queue', 'pause', 'Wait here'));
  assert.throws(() => queue.recordResult(flags, { root, taskRoot: board }, '42', 'Ordinary task', item), /Wait here/);
  assert.equal(fs.existsSync(path.join(board, '.ids', 'item-waiting')), false);
  assert.equal(fs.existsSync(path.join(board, 'results.jsonl')), false);
});

test('a worker asking what comes next on hold still sees its own cancellation', t => {
  const { root } = setup(t);
  ok(as(root, 'owner', 'queue', 'pause', 'Review first'));
  ok(as(root, 'owner', 'queue', 'skip', 'peer', 'Wrong sensor'));
  const next = ok(as(root, 'peer-worker', 'next'));
  assert.match(next, /Wrong sensor/);
  assert.match(next, /Review first/);
  assert.doesNotMatch(ok(as(root, 'old', 'next')), /Wrong sensor/);
});

test('an interrupted begin can finish its recorded claim after a pause', t => {
  const { root, board } = setup(t);
  const pending = path.join(board, 'queue', 'waiting.md'), before = fs.readFileSync(pending);
  ok(as(root, 'new-worker', 'queue', 'lane', '--owner-confirmed'));
  ok(as(root, 'new-worker', 'begin', '--from', 'waiting', '--files', 'b.py'));
  // Simulate the process exiting after the claim and open record were saved, before queue.take.
  fs.writeFileSync(pending, before);
  ok(as(root, 'owner', 'queue', 'pause'));
  ok(as(root, 'new-worker', 'finish', '--item', 'waiting', '--checked', 'no test exists: stopped before the measurement',
    '--verdict', 'inconclusive', '--summary', 'The worker stopped before the measurement.', '--left', 'none'));
  assert.match(fs.readFileSync(pending, 'utf8'), /^status: done$/m);
});
