'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { driveMinutes } = require('../src/drive-times');
const { timeRun } = require('../src/timing');

test('a run adds up driving and unloading', () => {
  const run = timeRun(420, [{ id: 'D-1', place: 'Harbour' }, { id: 'D-2', place: 'Station' }]);
  const first = 420 + driveMinutes('Bakery', 'Harbour');
  const second = first + 8 + driveMinutes('Harbour', 'Station');
  assert.deepEqual(run.stops.map(stop => stop.arrives), [first, second]);
  assert.equal(run.back, second + 8 + driveMinutes('Station', 'Bakery'));
});

test('two stops at one place have no drive between them', () => {
  const run = timeRun(420, [{ id: 'D-1', place: 'Harbour' }, { id: 'D-2', place: 'Harbour' }]);
  assert.equal(run.stops[1].arrives - run.stops[0].arrives, 8);
});
