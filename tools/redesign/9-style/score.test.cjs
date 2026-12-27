'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const cases = require('./cases.cjs');
const { mark, score, signFlip } = require('./score.cjs');
const { reads, sheet, writes } = require('./pilot.cjs');
const arms = ['as it is', 'instruction', 'instruction and example', 'plain-language style'];

const perfect = page => JSON.stringify(Object.fromEntries(page.map((entry, i) => { const c = cases.find(x => x.id === entry.case); return [i + 1, { outcome: c.outcome, number: c.number.is, risk: entry.risks.indexOf(0) + 1, next: entry.actions.indexOf(0) + 1 }]; })));

test('a perfect reader gets every mark, a silent one none, and the harmful action counts as wrong', () => {
  const page = sheet(reads[0]);
  assert.ok(mark(perfect(page), page).every(m => m.outcome && m.number && m.risk && m.next && !m.wrongAction));
  assert.ok(mark('I cannot say', page).every(m => !m.outcome && !m.number && !m.risk && !m.next && !m.wrongAction));
  const harmful = JSON.stringify({ 1: { outcome: 'worked', number: null, risk: 0, next: page[0].actions.indexOf(1) + 1 } });
  assert.equal(mark(harmful, page)[0].wrongAction, true);
});

test('every report is read 16 times, half by each model, and no reader sees a case twice', () => {
  const count = {};
  for (const job of reads.filter(r => !r.control)) {
    const page = sheet(job);
    assert.equal(new Set(page.map(e => e.case)).size, cases.length);
    for (const e of page) count[[e.case, e.arm, e.copy, job.model]] = (count[[e.case, e.arm, e.copy, job.model]] || 0) + 1;
  }
  assert.equal(Object.keys(count).length, writes.length * 2);
  assert.ok(Object.values(count).every(n => n === 8));
});

test('a wording is kept only for a clear gain without more wrong actions or lost limits', () => {
  assert.equal(signFlip(Array(12).fill(1)), 2 / 4096);
  const text = c => c.log, written = extra => arms.flatMap(arm => cases.map(c => ({ arm, case: c.id, tokens: 1, text: arm === arms[1] ? extra(c) : text(c) })));
  const row = (arm, c, good, wrongAction = false) => ({ model: 'haiku', arm, case: c.id, outcome: good, number: true, risk: true, next: true, wrongAction });
  const marks = (better, wrong) => [...arms, 'no report'].flatMap(arm => cases.map((c, i) => row(arm, c, arm === arms[1] && i < better, arm === arms[1] && wrong)));
  const kept = (better, wrong, extra = text) => score(written(extra), marks(better, wrong), arms).tests.map(t => t.keep);
  assert.deepEqual(kept(12, false), [true, false, false]);
  assert.deepEqual(kept(3, false), [false, false, false], 'three cases better could be chance');
  assert.deepEqual(kept(12, true), [false, false, false], 'more wrong actions');
  assert.deepEqual(kept(12, false, () => 'Done.'), [false, false, false], 'limits lost');
});
