'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { as, ok, repo, writeGoal, CLI } = require('./queue-fixture.js');

test('queue claim and finish instructions stay on the build that printed them', t => {
  const root = repo(t);
  writeGoal(root);
  const run = (...args) => as(root, 'OWNER', ...args);
  ok(run('queue', 'add', 'Record a marker', '--id', 'marker'));
  const command = 'node "' + CLI.replace(/\\/g, '/') + '" ';
  const claim = command + 'begin --from marker --files ';
  const finish = command + 'finish --item marker ';
  const brief = ok(run('next', 'marker', '--brief'));
  assert.ok(brief.includes('T = ' + command.trimEnd() + '\n'), brief);
  assert.ok(brief.includes('T begin --from marker --files '));
  assert.ok(brief.includes('T finish --checked '));
  assert.ok(brief.includes('T finish --item marker --verdict adopted --run '));
  assert.ok(ok(run('next')).includes(claim));
  assert.ok(ok(run('begin', '--from', 'marker', '--files', 'a.txt')).includes(finish));
  assert.ok(ok(run('next')).includes(command + 'finish --checked '));
  const unchecked = run('finish', '--item', 'marker', '--checked', 'Not run');
  assert.equal(unchecked.status, 1);
  assert.ok(unchecked.stderr.includes(command + 'finish --checked '), unchecked.stderr);
});
