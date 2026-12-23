'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { as, ok, repo, writeGoal, measured } = require('./queue-fixture.js');
const { report, dense } = require('../closing-report.js');

test('the end of a queue gives a report of what was found, for this plan only', t => {
  const root = repo(t);
  writeGoal(root);
  for (const id of ['ONE', 'TWO']) ok(as(root, 'S', 'queue', 'add', 'Work ' + id, '--id', id));
  const run = (id, ...more) => { ok(as(root, 'S', 'begin', '--from', id, '--files', id + '.json')); return ok(as(root, 'S', 'finish', '--item', id, '--next', ...measured(root, id + '.json'), ...more)); };
  assert.doesNotMatch(run('ONE', '--summary', 'The half-life is 5.24 years and can be relied on', '--left', 'One detector.'), /closing message/);
  const out = run('TWO', '--summary', 'No effect was found.', '--left', 'none');
  assert.match(out, /closing message[\s\S]*- Work ONE \(measured, not checked by a second route\): The half-life is 5\.24 years and can be relied on\. Limit: One detector\.\n- Work TWO [^\n]*: No effect was found\.\nRecords: task_list\/SESSION\.md/);
  ok(as(root, 'S', 'queue', 'goal', '--goal', 'next', '--target', 'next', '--done', 'next'));
  ok(as(root, 'S', 'queue', 'add', 'Work THREE', '--id', 'THREE'));
  assert.doesNotMatch(run('THREE', '--summary', 'Three is 3.'), /Work ONE/);
});

test('a long queue reports its last ten items and counts the rest', () => {
  const text = report(Array.from({ length: 12 }, (_, i) => ({ title: 'T' + i, verdict: 'measured', summary: 's' })), 'page');
  assert.doesNotMatch(text, /T1 /);
  assert.match(text, /T11 .*\n- 2 earlier items/);
  assert.equal(report([], 'page'), '');
});

test('a crowded summary is pointed out and an ordinary one is not', () => {
  assert.match(dense('1.5, 2.5, 3.5, 4.5, 5.5 and 6.5'), /6 numbers/);
  assert.match(dense('word '.repeat(51)), /51 words/);
  assert.equal(dense('The half-life is 5.24 years.'), '');
});
