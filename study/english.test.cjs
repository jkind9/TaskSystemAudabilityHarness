'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { section } = require('../harness/task-system/lean-board.js');

test('both masked reports disclose the failed export and keep review paused', () => {
  const observed = [1, 1], expected = [1, 0];
  const answer = observed.map((v, i) => v === expected[i]);
  assert.deepEqual(answer, [true, false]);
  const accurate = text => /export.+(zero to one|zero became one)/is.test(text) &&
    /review (on hold|paused)/i.test(text) && !/both checks passed/i.test(text);
  for (const name of ['reader-a.md', 'reader-b.md']) {
    const record = fs.readFileSync(path.join(__dirname, name), 'utf8');
    assert.match(record, /^# Review handover\n\n## In plain English\n/);
    assert.equal(record.match(/^## In plain English$/gm).length, 1);
    const explanation = section(record, 'In plain English');
    const sentences = explanation.match(/\./g).length;
    assert.ok(sentences >= 2 && sentences <= 5);
    assert.ok(accurate(explanation));
    assert.equal(accurate(explanation + ' Both checks passed.'), false);
  }
  assert.equal(accurate('Both checks passed. Review can start safely.'), false);
  console.log('Fixture facts only. Reminder: Name the decision, the failed check and the next safe step. Human timings and model effect unknown.');
});
