'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { planDay } = require('../src/planner');
const { savePlan, toSaved } = require('../src/plan-file');

const deliveries = [
  { id: 'D-1', customer: 'Copper Kettle', place: 'Harbour', trays: 6 },
  { id: 'D-2', customer: 'Station Buffet', place: 'Station', trays: 9 },
];

test('every delivery is in the plan once', () => {
  const ids = planDay(deliveries).flatMap(run => run.stops.map(stop => stop.id));
  assert.deepEqual(ids.sort(), ['D-1', 'D-2']);
});

test('a day with nothing on it has no runs', () => {
  assert.deepEqual(planDay([]), []);
});

test('a saved plan is not written over unless asked', () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'plans-'));
  const plan = toSaved('2026-05-02', planDay(deliveries));
  savePlan(plan, folder, false);
  assert.throws(() => savePlan(plan, folder, false), /already saved/);
  savePlan(plan, folder, true);
});
