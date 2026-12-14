'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { as, ok, repo, git, writeGoal } = require('../harness/task-system/tests/queue-fixture.js');

for (const order of ['AB', 'BA']) test('only committed results open review in order ' + order, t => {
  const root = repo(t);
  writeGoal(root);
  const owner = (...args) => ok(as(root, 'owner', ...args));
  const attempt = (role, id) => as(root, role, 'begin', '--from', id, '--files', 'a.py');
  for (const id of 'AB') owner('queue', 'add', id, '--id', id);
  owner('queue', 'add', 'Review', '--id', 'R', '--waits-on', 'A:adopted,B:adopted');
  owner('queue', 'pause', 'wait for the correction');
  owner('queue', 'rank', order[0], '0', '--steer', 'First check ' + order[0]);
  for (const id of 'ABR') assert.match(attempt('owner', id).stderr, /paused/i);
  owner('queue', 'release');
  assert.match(owner('next'), new RegExp('^Next: ' + order[0], 'm'));
  assert.notEqual(attempt('peer', order[0]).status, 0);
  for (const id of order) {
    ok(attempt('owner', id));
    const check = ['finish', '--item', id, '--verdict', 'adopted', '--run', 'node', '-e'];
    assert.match(as(root, 'owner', ...check, 'process.exit(3)').stderr, /exit 3/);
    assert.notEqual(attempt('owner', 'R').status, 0);
    owner(...check, 'require("node:assert/strict").equal(1+1,2)');
    assert.notEqual(attempt('owner', 'R').status, 0);
    ok(git(root, 'add', 'task_list/checks', 'task_list/results.jsonl', 'task_list/done', 'task_list/queue/' + id + '.md'));
    ok(git(root, 'commit', '-qm', 'check ' + id));
    if (id === order[0]) assert.notEqual(attempt('owner', 'R').status, 0);
  }
  assert.match(owner('next'), /^Next: R/m);
  ok(attempt('owner', 'R'));
  assert.notEqual(attempt('owner', 'R').status, 0);
  owner('queue', 'skip', 'R', 'owner cancelled review');
  assert.match(owner('next'), /cancel/i);
  console.log({ order, role: 'owner', premature: 0, rejectedDuringPause: 3, rejectedBeforeCommit: 2, claims: 1 });
});
