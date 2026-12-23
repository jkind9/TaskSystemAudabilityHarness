'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { as, ok, repo, writeGoal } = require('./queue-fixture.js');
const { report } = require('../closing-report.js');

function claimed(t, ...more) {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'S', 'queue', 'add', 'Work ONE', '--id', 'ONE', ...more));
  const shown = ok(as(root, 'S', 'begin', '--from', 'ONE', '--files', 'one.json'));
  fs.writeFileSync(path.join(root, 'one.json'), '{"value": 3}\n');
  return { root, shown, close: (...args) => as(root, 'S', 'finish', '--item', 'ONE', '--checked', 'ran -> 3', '--result', 'one.json', '--summary', 'The value is 3.', ...args) };
}
const row = root => JSON.parse(fs.readFileSync(path.join(root, 'task_list', 'results.jsonl'), 'utf8').trim());

test('a doubtful result says so in its row, record, page and report', t => {
  const { root, shown, close } = claimed(t);
  assert.match(shown, /--rely "<yes\|no\|unsure>: <reason>"/);
  assert.doesNotMatch(shown, /--verdict <adopted/);
  ok(close('--rely', 'No: two methods give 3 and 4', '--left', 'Resolve the two methods.'));
  assert.deepEqual([row(root).verdict, row(root).rely], ['measured', { answer: 'no', reason: 'two methods give 3 and 4' }]);
  const done = path.join(root, 'task_list', 'done');
  assert.match(fs.readFileSync(path.join(done, fs.readdirSync(done)[0]), 'utf8'), /Rely on it: no, two methods give 3 and 4\./);
  assert.match(fs.readFileSync(path.join(root, 'task_list', 'SESSION.md'), 'utf8'), /Rely on it: no, two methods/);
  const text = report([row(root)], path.join(root, 'task_list'), 'page');
  assert.match(text, /Work ONE \(self-checked\): The value is 3\. Rely on it: no, two methods give 3 and 4\. \[/);
  assert.doesNotMatch(text, /Limit:/);
});

test('a result closed on the worker\'s word needs an answer and a reason', t => {
  const { root, close } = claimed(t);
  assert.match(close('--verdict', 'measured').stderr, /finish needs --rely.*it is not yes/);
  assert.match(close('--rely', 'yes').stderr, /an answer and its reason/);
  assert.match(close('--rely', 'maybe: x').stderr, /an answer and its reason/);
  assert.equal(fs.existsSync(path.join(root, 'task_list', 'results.jsonl')), false);
});

test('an item with an adoption rule still needs its verdict line, and a row from an older build still reads', t => {
  const { root, shown } = claimed(t, '--adopt-if', 'value under 4');
  assert.match(shown, /--verdict <adopted\|not-adopted\|inconclusive\|failed> --rely/);
  assert.match(report([{ title: 'Old', task: '00', verdict: 'measured', summary: 'It is 3.', left: 'One run.' }], path.join(root, 'task_list'), 'page'), /- Old \(measured, self-checked\): It is 3\. Limit: One run\./);
});
