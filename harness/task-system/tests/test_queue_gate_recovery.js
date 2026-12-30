'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const test = require('node:test');
const { as, ok, repo, writeGoal } = require('./queue-fixture.js');

const add = (root, id, ...args) => as(root, 'OWNER', 'queue', 'add', id, '--id', id, ...args);
const rank = (root, ...args) => as(root, 'OWNER', 'queue', 'rank', 'repeat', '0', ...args);
const item = root => path.join(root, 'task_list', 'queue', 'repeat.md');

test('owner-prefixed item IDs remain prerequisites beside an owner hold', t => {
  const root = repo(t);
  writeGoal(root);
  ok(add(root, 'owner-controls'));
  assert.notEqual(add(root, 'repeat', '--waits-on', 'owner-controls:adopted', '--waits-on', 'OWNER-controls').status, 0);
  assert.equal(fs.existsSync(item(root)), false);
  ok(add(root, 'repeat', '--waits-on', 'owner-controls:adopted,owner: inspect output'));
  ok(rank(root, '--remove-wait', 'owner: inspect output'));
  assert.match(ok(rank(root)), /repeat waits on owner-controls/);
  assert.notEqual(add(root, 'invalid', '--waits-on', 'owner-controls:unknown').status, 0);
});

test('an unquoted or empty owner condition fails before creating an item', t => {
  const root = repo(t);
  writeGoal(root);
  for (const words of [['owner:', 'use', 'small'], ['parent,owner:'], ['']]) {
    const result = add(root, 'repeat', '--waits-on', ...words);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /--waits-on "owner: confirm the dataset"/);
    assert.equal(fs.existsSync(item(root)), false);
  }
  ok(add(root, 'repeat', '--waits-on', 'owner: use small'));
  assert.match(ok(rank(root)), /repeat waits on the owner: use small/);
});

test('moving a repeat shows its blocker; an explicit removal preserves every other wait', t => {
  const root = repo(t);
  writeGoal(root);
  ok(add(root, 'smoothing'));
  ok(add(root, 'repeat', '--waits-on', 'smoothing,owner: check $& records'));
  assert.match(ok(rank(root)), /Current waits: smoothing,owner: check \$& records/);
  assert.notEqual(as(root, 'WORKER', 'queue', 'rank', 'repeat', '0', '--remove-wait', 'smoothing').status, 0);
  const before = fs.readFileSync(item(root), 'utf8');
  assert.notEqual(rank(root, '--remove-wait', 'unknown').status, 0);
  assert.equal(fs.readFileSync(item(root), 'utf8'), before);
  ok(rank(root, '--remove-wait', 'smoothing', '--steer', 'Run the repeat first'));
  assert.match(fs.readFileSync(item(root), 'utf8'), /waits_on: owner: check \$& records/);
  assert.match(as(root, 'OWNER', 'begin', '--from', 'repeat', '--files', 'a.py').stderr, /waits on the owner/);
  ok(rank(root, '--remove-wait', 'owner: check $& records', '--steer', 'I checked the records'));
  assert.match(ok(as(root, 'OWNER', 'next')), /^Next: repeat/);
  assert.match(fs.readFileSync(item(root), 'utf8'), /I checked the records/);
});

test('a lane can repair an existing empty owner gate without releasing other items', t => {
  const root = repo(t);
  writeGoal(root);
  ok(add(root, 'repeat', '--waits-on', 'owner: legacy'));
  ok(add(root, 'confirm', '--waits-on', 'owner: review the next run'));
  fs.writeFileSync(item(root), fs.readFileSync(item(root), 'utf8').replace('waits_on: owner: legacy', 'waits_on: owner:'));
  ok(as(root, 'OWNER', 'queue', 'release'));
  assert.notEqual(as(root, 'OWNER', 'begin', '--from', 'repeat', '--files', 'a.py').status, 0);
  ok(rank(root, '--remove-wait', 'owner:'));
  ok(as(root, 'OWNER', 'begin', '--from', 'repeat', '--files', 'a.py'));
  assert.match(as(root, 'WORKER', 'begin', '--from', 'confirm', '--files', 'a.py').stderr, /review the next run/);
  assert.notEqual(rank(root, '--remove-wait', 'owner:').status, 0);
});
