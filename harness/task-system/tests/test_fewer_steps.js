'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { as, ok, repo, writeGoal, measured, CLI } = require('./queue-fixture.js');

/** A board an owner built and left, so a worker must be told it runs the queue. */
function board(t, ids) {
  const root = repo(t);
  writeGoal(root);
  for (const id of ids) ok(as(root, 'OWNER', 'queue', 'add', 'Work ' + id, '--id', id, '--plan', 'Plan for ' + id));
  ok(as(root, 'OWNER', 'queue', 'lane'));
  return root;
}
const begin = (root, session, id, ...more) => as(root, session, 'begin', '--from', id, '--files', id + '.json', ...more);
const close = (root, id, ...more) => as(root, 'S', 'finish', '--item', id, '--checked', 'ran -> ok', '--summary', 's', '--commit', id, '--next', ...measured(root, id + '.json'), ...more);
const runners = root => fs.readFileSync(path.join(root, 'task_list', 'queue', 'LANE'), 'utf8').trim().split(/\s+/);

test('one item takes two commands, and three take four', t => {
  const one = board(t, ['ONE']);
  assert.match(ok(begin(one, 'S', 'ONE', '--owner-confirmed')), /Plan for ONE[\s\S]*Close it: .*--item ONE/);
  assert.match(ok(close(one, 'ONE')), /queue is finished[\s\S]*Work ONE/);
  const three = board(t, ['ONE', 'TWO', 'THREE']);
  ok(begin(three, 'S', 'ONE', '--owner-confirmed'));
  assert.match(ok(close(three, 'ONE', '--files', 'TWO.json')), /Plan for TWO/);
  assert.match(ok(close(three, 'TWO', '--files', 'THREE.json')), /Plan for THREE/);
  assert.match(ok(close(three, 'THREE')), /queue is finished/);
});

test('the last finish ends the queue without next, or prints the one command that does', t => {
  const last = (root, ...more) => as(root, 'S', 'finish', '--item', 'ONE', '--checked', 'ran -> ok', '--summary', 'Took 5 ms', ...measured(root, 'ONE.json'), ...more);
  const saved = board(t, ['ONE']);
  ok(begin(saved, 'S', 'ONE', '--owner-confirmed'));
  assert.match(ok(last(saved, '--commit', 'one')), /Committed [\s\S]*queue is finished[\s\S]*Took 5 ms/);
  const root = board(t, ['ONE']);
  ok(begin(root, 'S', 'ONE', '--owner-confirmed'));
  const [, command, entry] = /^Commit the work and its records: {2}(.*); node "([^"]+)" next$/m.exec(ok(last(root)));
  assert.equal(path.resolve(entry), CLI);
  assert.equal(spawnSync(command.replaceAll('; ', ' && '), { cwd: root, shell: true, windowsHide: true }).status, 0);
  assert.match(ok(as(root, 'S', 'next')), /Took 5 ms\.(?![\s\S]*not committed)/);
  const more = board(t, ['ONE', 'TWO']);
  ok(begin(more, 'S', 'ONE', '--owner-confirmed'));
  assert.doesNotMatch(ok(last(more, '--commit', 'one')), /queue is finished|Work TWO/);
});

test('without the owner\'s word a session is refused, and joins nothing', t => {
  const root = board(t, ['ONE']);
  const refused = begin(root, 'S', 'ONE');
  assert.equal(refused.status, 1);
  assert.match(refused.stderr.trim(), /^Ask the owner[^.\r\n]*ONE[^.\r\n]*add --owner-confirmed to begin\.$/);
  const join = as(root, 'S', 'queue', 'lane');
  assert.equal(join.status, 1);
  assert.match(join.stderr, /owner's agreement/);
  assert.deepEqual(runners(root), ['OWNER']);
});

test('a second runner cannot take an item that is already claimed', t => {
  const root = board(t, ['ONE']);
  ok(begin(root, 'S', 'ONE', '--owner-confirmed'));
  const second = begin(root, 'T', 'ONE', '--owner-confirmed');
  assert.notEqual(second.status, 0);
  assert.deepEqual(runners(root), ['OWNER', 'S']);
});

test('a begin that cannot start joins nothing', t => {
  const root = board(t, ['ONE']);
  assert.match(as(root, 'S', 'begin', '--from', 'ONE', '--owner-confirmed').stderr, /needs --files/);
  assert.deepEqual(runners(root), ['OWNER']);
});
