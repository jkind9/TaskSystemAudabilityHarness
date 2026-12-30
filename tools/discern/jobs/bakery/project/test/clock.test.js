'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { toMinutes, toTime } = require('../src/clock');

test('a time becomes minutes and back', () => {
  assert.equal(toMinutes('06:45'), 405);
  assert.equal(toTime(405), '06:45');
});

test('something that is not a time is refused', () => {
  assert.throws(() => toMinutes('6.45'), /not a time/);
  assert.throws(() => toMinutes('24:10'), /not a time/);
});
