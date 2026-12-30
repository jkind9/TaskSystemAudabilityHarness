'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { month } = require('../src/month');

const order = (date, goods) => ({ date, goods, region: 'collect', weight: 1 });

test('only the chosen month is counted', () => {
  const text = month('2026-02', [order('2026-01-31', 1000), order('2026-02-01', 2050), order('2026-02-28', 999)]);
  assert.match(text, /^Orders +2$/m);
  assert.match(text, /^Goods +30\.49$/m);
});
