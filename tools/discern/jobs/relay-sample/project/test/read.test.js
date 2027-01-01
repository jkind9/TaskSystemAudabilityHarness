'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { read } = require('../src/read.js');

test('a crossed-out line does not count', () => {
  assert.ok(read('visits').every(visit => !visit.date.startsWith('x')));
});
