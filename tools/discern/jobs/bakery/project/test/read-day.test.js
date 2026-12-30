'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { readDay } = require('../src/read-day');

function dayFile(...lines) {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'day-')), '2026-05-02.csv');
  fs.writeFileSync(file, ['delivery,customer,place,trays', ...lines].join('\n'));
  return file;
}

test('a list is read', () => {
  const { day, deliveries } = readDay(dayFile('D-1,Copper Kettle,Harbour,6'));
  assert.equal(day, '2026-05-02');
  assert.equal(deliveries.length, 1);
  assert.equal(deliveries[0].trays, 6);
});

test('a place we do not know is refused, with the delivery number', () => {
  assert.throws(() => readDay(dayFile('D-7,Copper Kettle,Atlantis,6')), /D-7/);
});

test('half a tray is refused, with the delivery number', () => {
  assert.throws(() => readDay(dayFile('D-8,Copper Kettle,Harbour,2.5')), /D-8/);
});
