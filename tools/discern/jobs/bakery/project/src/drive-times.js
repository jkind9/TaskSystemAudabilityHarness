'use strict';
const fs = require('node:fs');
const path = require('node:path');

const BAKERY = 'Bakery';
const minutes = new Map();

const lines = fs.readFileSync(path.join(__dirname, '..', 'data', 'drive-minutes.csv'), 'utf8').split(/\r?\n/).slice(1);
for (const line of lines) {
  if (!line.trim()) continue;
  const [from, to, value] = line.split(',');
  minutes.set(`${from}|${to}`, Number(value));
  minutes.set(`${to}|${from}`, Number(value));
}

function driveMinutes(from, to) {
  return from === to ? 0 : minutes.get(`${from}|${to}`);
}

function isPlace(name) {
  return minutes.has(`${BAKERY}|${name}`);
}

module.exports = { BAKERY, driveMinutes, isPlace };
