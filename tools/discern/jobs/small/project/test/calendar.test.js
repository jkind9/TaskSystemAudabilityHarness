'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { daysOf } = require('../src/calendar');

test('a month has all its days', () => {
  assert.equal(daysOf('may').length, 31);
  assert.equal(daysOf('june').at(-1), '2026-06-30');
  assert.equal(daysOf('february').length, 28);
});
