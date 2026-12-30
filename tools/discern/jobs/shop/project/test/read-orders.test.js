'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { readOrders, splitLine } = require('../src/read-orders');

test('a line is split into its fields', () => {
  assert.deepEqual(splitLine('SH-1,2026-01-05,Ada Finch,retail'), ['SH-1', '2026-01-05', 'Ada Finch', 'retail']);
});

test('quotes around a field are dropped', () => {
  assert.deepEqual(splitLine('SH-1,"Ada Finch"'), ['SH-1', 'Ada Finch']);
});

test('the January file is read in full', () => {
  const orders = readOrders([path.join(__dirname, '../orders/2026-01.csv')]);
  assert.equal(orders.length, 16);
  assert.equal(orders[0].id, 'SH-1001');
  assert.equal(typeof orders[0].goods, 'number');
});
