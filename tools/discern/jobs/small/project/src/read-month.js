'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { MONTHS } = require('./calendar');

/** The month's sales by day, or null when the till has no file for it. */
function readMonth(month) {
  const file = path.join(__dirname, '..', 'data', `${month}.json`);
  if (!MONTHS.includes(month) || !fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

module.exports = { readMonth };
