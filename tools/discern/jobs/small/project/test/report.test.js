'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { readMonth } = require('../src/read-month');
const { report } = require('../src/report');

test('May has a line for each day and a total', () => {
  const lines = report('may', readMonth('may')).trim().split('\n');
  assert.equal(lines.length, 32);
  assert.match(lines[0], /^2026-05-01  \d+$/);
  const sum = lines.slice(0, 31).reduce((total, line) => total + Number(line.split('  ')[1]), 0);
  assert.equal(lines[31], `Total  ${sum}`);
});
