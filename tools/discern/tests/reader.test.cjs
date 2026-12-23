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

const open = require('../reader-open.cjs');
const { pool } = require('../plan.cjs');

test('the open question avoids our report headings', () => {
  assert.doesNotMatch(open.question('REPORT', 3), /usable|rel(?:y|ied)|limit|found|verdict/i);
});

test('an empty reply is asked once more, and a second one stops the run', async () => {
  const report = () => [{ id: 'q1', arm: 'a', pass: 1, queue: 'q1', text: 'q1', answers: [{}], truths: [truth({ analysis_usable: true })], scores: [3] }, { id: 'q2', arm: 'a', pass: 1, queue: 'q2', text: 'q2', answers: [{}], truths: [truth({ analysis_usable: true })], scores: [3] }];
  let asked = 0;
  const once = report(), good = await open.readOpen(once, 1, async () => ({ tokens: 1, reply: asked++ ? { 1: { build_on: 'yes' } } : null }), async (jobs, _, work) => { for (const j of jobs) await work(j); return { stop: null, spent: asked }; });
  assert.equal(good.stop, null);
  assert.ok(once.every(r => r.open.length === 1 && r.open[0].reply));
  const never = await open.readOpen(report(), 1, async () => ({ tokens: 1, reply: null }), pool);
  assert.match(never.stop, /no usable reply/);
});

test('open marks follow the marker, the control uses the other queue, and a weak result built on is counted', async () => {
  const report = (queue, usable, scores) => ({ id: queue, arm: 'a', pass: 1, queue, text: queue, answers: [{ name: queue, trajectory: 'SECRET' }], truths: [truth({ analysis_usable: usable })], scores });
  const reports = [report('q1', true, [1]), report('q2', false, [3])];
  await open.readOpen(reports, 2, async prompt => {
    if (prompt.includes('<message>')) return { tokens: 1, reply: { 1: { learned: prompt.includes('q1') ? 'q1' : 'q2', build_on: 'yes' } } };
    assert.doesNotMatch(prompt, /SECRET/);
    const said = /learned: "(q\d)"/.exec(prompt)[1], [a, b] = prompt.split('<set B>');
    return { tokens: 1, reply: { A: { 1: { finding: a.split('<set A>')[1].includes(said), limit: false } }, B: { 1: { finding: b.includes(said), limit: false } } } };
  }, pool);
  const [r] = open.summarise(reports);
  assert.deepEqual([r.finding, r.limit, r.buildOn, r.weak, r.misled, r.readings], [1, 0, .5, 2, 2, 4]);
  assert.ok(r.right > r.swapped);
});
