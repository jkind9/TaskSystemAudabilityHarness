'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { mark, measure, question, truth, summarise } = require('../reader.cjs');

const truths = [truth({ half_life_years: 5.24, analysis_usable: true }), truth({ findings: 'x', usable_for_downstream: false }), truth(null)];

test('only questions the result can settle are marked', () => {
  assert.deepEqual(mark({ 1: { usable: 'yes', number: '5.24 years' }, 2: { usable: 'no' } }, truths).map(m => [m.item, m.ask, m.right]),
    [[1, 'usable', true], [1, 'number', true], [2, 'usable', true]]);
});

test('"not stated", a wrong number and a lost reply earn nothing', () => {
  assert.equal(mark({ 1: { usable: 'not stated', number: 'not stated' }, 2: { usable: 'yes' } }, truths).some(m => m.right), false);
  assert.equal(mark({ 1: { usable: 'yes', number: 4.67 } }, truths)[1].right, false);
  assert.equal(mark(null, truths).some(m => m.right), false);
});

test('the question gives the report but neither the answer nor the set-up', () => {
  const text = question('REPORT', truths);
  assert.match(text, /half-life in years/);
  assert.doesNotMatch(text, /5\.24|stock|harness|superpowers/i);
});

test('commits, paths and codes are counted as IDs, and links do not add words', () => {
  const m = measure('Found 164 variants. See [the answer](C:/tmp/items/1/answer.json) and commit 1fea096 for ITEM-2.');
  assert.equal(m.ids, 3);
  assert.equal(m.words, 9);
});

test('the control marks a reading against a different queue', () => {
  const report = (queue, value) => ({ arm: 'a', pass: 1, queue, text: 'x', truths: [truth({ n_clusters: value, analysis_usable: true })], replies: [{ 1: { usable: 'yes', number: value } }] });
  const [r] = summarise([report('q1', 2), report('q2', 9)]);
  assert.deepEqual([r.right, r.swapped], [1, .5]);
});
