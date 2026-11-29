'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { CATEGORIES } = require('./attribute.cjs');
const s = require('./summarise.cjs');

function row(setup, role, requests, raw, firstContext, bookkeeping = 0, extra = {}) {
  const byCategory = Object.fromEntries(CATEGORIES.map(c => [c, { requests: 0, raw: 0 }]));
  byCategory.bookkeeping = { requests: bookkeeping, raw: bookkeeping * 10 };
  byCategory.implementation = { requests: requests - bookkeeping, raw: raw - bookkeeping * 10 };
  return { campaign: 'study8-day-x', fixture: 'r1-medium', setup, role, session: setup + role, requests, streamed: raw, meter: raw,
    firstContext, byCategory, pureBookkeeping: bookkeeping, mixedBookkeeping: 0, afterRefusal: { requests: 0, raw: 0 },
    saving: { bookkeeping: { merged: bookkeeping * 10, removed: bookkeeping * 15 }, refusalRework: { merged: 0, removed: 0 } }, ...extra };
}

test('workloads and roles group as in the Study 8 report', () => {
  assert.equal(s.familyOf({ campaign: 'study8-slop-20261129', fixture: 'etl_pipeline-1' }), 'scbench');
  assert.equal(s.familyOf({ campaign: 'study6-x', fixture: 'r2-queue' }), 'queue');
  assert.equal(s.familyOf({ campaign: 'study6-x', fixture: 'r1-handover-close' }), 'orchestration');
  assert.equal(s.familyOf({ campaign: 'study8-queued-edits-x', fixture: 'r1-queued-edits' }), 'coding');
  assert.equal(s.roleOf({ role: 'resumedIdle' }), 'worker');
  assert.equal(s.roleOf({ role: 'maintainer' }), 'other');
});

test('matched cases compare like with like and give the fixed prompt cost per request', () => {
  const rows = [
    row('stock', 'worker', 10, 300, 100), row('stock', 'reader', 4, 50, 80),
    row('deployed', 'worker', 20, 700, 130, 3), row('deployed', 'reader', 4, 60, 80),
    row('superpowers', 'worker', 12, 400, 110, 0, { meter: null }),
  ];
  const out = s.summarise(rows);
  assert.deepEqual(out.incompleteCases, ['study8-day-x/r1-medium/superpowers']);
  const m = out.matched.coding.deployed;
  assert.equal(m.cases, 1);
  assert.equal(m.stock.raw, 350);
  assert.equal(m.setup.raw, 760);
  assert.equal(m.setup.byCategory.bookkeeping.requests, 3);
  assert.equal(m.setup.saving.bookkeeping.removed, 45);
  assert.deepEqual(out.promptCost.deployed, { fixtures: 1, medianExtraPerRequest: 30, ceiling: 600,
    detail: [{ fixture: 'study8-day-x/r1-medium', extra: 30, workerRequests: 20 }] });
  assert.equal(out.matched.coding.superpowers, undefined);
});

test('two runs of one fixture give the spread and the pairs a paired test needs', () => {
  const c = (fixture, streamed) => ({ complete: true, campaign: 's6', fixture, setup: 'stock', rows: [{ streamed }] });
  const out = s.repeats([c('r1-ordinary', 100), c('r2-ordinary', 100 * Math.exp(0.2)), c('r1-queue', 50)]);
  assert.equal(out.pairs, 1);
  assert.equal(out.logSd, +(0.2 / Math.SQRT2).toFixed(3));
  // n = ((1.96 + 0.84) * sqrt(2) * sd / ln(1 / 0.8))^2 for a 20% saving
  assert.equal(out.pairsNeeded['0.2'], Math.ceil(Math.pow(2.8 * 0.2 / Math.log(1.25), 2)));
});
