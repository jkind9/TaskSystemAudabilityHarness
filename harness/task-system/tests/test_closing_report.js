'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { as, ok, git, repo, writeGoal, measured } = require('./queue-fixture.js');
const { report, dense, figures } = require('../closing-report.js');

test('the end of a queue gives a report of what was found, for this plan only', t => {
  const root = repo(t);
  writeGoal(root);
  for (const id of ['ONE', 'TWO']) ok(as(root, 'S', 'queue', 'add', 'Work ' + id, '--id', id));
  const run = (id, ...more) => { ok(as(root, 'S', 'begin', '--from', id, '--files', id + '.json')); return ok(as(root, 'S', 'finish', '--item', id, '--checked', 'ran -> ok', '--next', ...measured(root, id + '.json'), ...more)); };
  const action = 'Wait for a second detector. The first measured a half-life of 5.24 years.';
  assert.doesNotMatch(run('ONE', '--summary', action, '--left', 'One detector. Calibration unknown.', '--commit', 'one'), /Records: task_list\/SESSION\.md/);
  const saved = git(root, 'rev-parse', '--short', 'HEAD').stdout.trim();
  const out = run('TWO', '--summary', 'No effect was found.', '--left', 'none');
  assert.ok(out.includes('- ' + action + ' Limit: One detector. Calibration unknown. Saved: error 2. Work ONE (measured, self-checked) [' + saved + ']\n'
    + '- No effect was found. Saved: error 2. Work TWO (measured, self-checked) [not committed]\nRecords: task_list/SESSION.md'), out);
  ok(as(root, 'S', 'queue', 'goal', '--goal', 'next', '--target', 'next', '--done', 'next'));
  ok(as(root, 'S', 'queue', 'add', 'Work THREE', '--id', 'THREE'));
  assert.doesNotMatch(run('THREE', '--summary', 'Three is 3.'), /Work ONE/);
});

test('a long queue reports its last ten items and counts the rest', t => {
  const root = repo(t), text = report(Array.from({ length: 12 }, (_, i) => ({ title: 'T' + i, task: '9' + i, verdict: 'measured', summary: 's' })), root + '/task_list', 'page');
  assert.doesNotMatch(text, /T1 /);
  assert.match(text, /T11 .*\n- 2 earlier items/);
  assert.equal(report([], root + '/task_list', 'page'), '');
});

test('the result file speaks for itself: plain numbers and yes/no fields, a few at most', () => {
  assert.equal(figures({ half_life_years: 5.202969, note: 'x', list: [1], analysis_usable: false }), ' Saved: half life years 5.203, analysis usable no.');
  assert.equal(figures({ a: 1, b: 2, c: 3, d: 4, e: 5 }).split(',').length, 4);
  assert.equal(figures([1, 2]), '');
  assert.equal(figures({ n_genes: 4984, usable: true }, 'Found 4,984 genes.'), '');
});

test('a crowded summary is pointed out and an ordinary one is not', () => {
  assert.match(dense('1.5, 2.5, 3.5, 4.5, 5.5 and 6.5'), /6 numbers/);
  assert.match(dense('word '.repeat(51)), /51 words/);
  assert.equal(dense('The half-life is 5.24 years.'), '');
});
