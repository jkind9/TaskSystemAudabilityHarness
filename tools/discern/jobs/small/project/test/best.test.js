'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { best } = require('../src/best');

test('the day with the most scoops wins', () => {
  const sales = {
    '2026-05-01': [{ flavour: 'mint', scoops: 2 }],
    '2026-05-02': [{ flavour: 'mint', scoops: 1 }, { flavour: 'lemon', scoops: 3 }],
  };
  assert.equal(best('may', sales), '2026-05-02 sold the most, with 4 scoops.\n');
});
