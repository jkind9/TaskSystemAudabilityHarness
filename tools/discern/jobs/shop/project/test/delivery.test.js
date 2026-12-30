'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { deliveryPrice } = require('../src/delivery');

test('a light parcel costs 4.95', () => {
  assert.equal(deliveryPrice({ region: 'mainland', weight: 10 }), 495);
});

test('a heavy parcel costs 9.95', () => {
  assert.equal(deliveryPrice({ region: 'mainland', weight: 10.5 }), 995);
});

test('the islands cost 4.00 more', () => {
  assert.equal(deliveryPrice({ region: 'islands', weight: 2 }), 895);
});

test('collecting is free', () => {
  assert.equal(deliveryPrice({ region: 'collect', weight: 40 }), 0);
});
