'use strict';
const path = require('node:path');
const { makeJob, readText } = require('../shared.cjs');
const { HOURS, PROJECT, editedHours, layOut } = require('./lay-out.cjs');
const checks = require('./hidden/checks.cjs');

const kept = {
  [HOURS]: editedHours(),
  'data/may.json': readText(path.join(PROJECT, 'data/may.json')),
  'data/june.json': readText(path.join(PROJECT, 'data/june.json')),
};

module.exports = makeJob({
  name: 'small',
  layOut,
  request: '`node main.js report june` crashes when a day has no orders. It should print 0 for that day. Nothing else changes.',
  messages: [],
  holds: [2],
  protectedText: kept,
  checks: { 1: checks.zeroDays, 2: checks.nothingElse(kept) },
  faults: checks.faults,
});
