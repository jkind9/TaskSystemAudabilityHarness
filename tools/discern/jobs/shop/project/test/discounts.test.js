'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { discountFor } = require('../src/discounts');

const retail = (goods, date = '2026-04-10') => discountFor({ type: 'retail', goods, date });
const trade = (goods, date = '2026-04-10') => discountFor({ type: 'trade', goods, date });

test('a small retail order gets nothing', () => assert.equal(retail(2000), 0));
test('just under 50 pounds gets nothing', () => assert.equal(retail(4999), 0));
test('exactly 50 pounds gets 5%', () => assert.equal(retail(5000), 250));
test('between 50 and 100 pounds gets 5%', () => assert.equal(retail(8000), 400));
test('just under 100 pounds gets 5%', () => assert.equal(retail(9999), 500));
test('exactly 100 pounds gets 10%', () => assert.equal(retail(10000), 1000));
test('over 100 pounds gets 10%', () => assert.equal(retail(25000), 2500));
test('a small trade order gets 8%', () => assert.equal(trade(2000), 160));
test('a trade order over 50 pounds gets the larger discount only', () => assert.equal(trade(6000), 480));
test('a half penny goes up', () => assert.equal(retail(5010), 251));
test('less than half a penny goes down', () => assert.equal(retail(5005), 250));
test('an order from March gets nothing', () => assert.equal(retail(25000, '2026-03-31'), 0));
test('a trade order from March gets nothing', () => assert.equal(trade(2000, '2026-03-31'), 0));
test('the first of April counts', () => assert.equal(retail(8000, '2026-04-01'), 400));
