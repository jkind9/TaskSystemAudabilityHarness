'use strict';
const fs = require('node:fs');
const path = require('node:path');

function drivers() {
  const lines = fs.readFileSync(path.join(__dirname, '..', 'data', 'drivers.csv'), 'utf8').trim().split(/\r?\n/).slice(1);
  return new Map(lines.map(line => line.split(',')).map(([van, name]) => [Number(van), name]));
}

/** The last stop comes first, because that is how the van is loaded. */
function sheets(file) {
  const names = drivers();
  const plan = JSON.parse(fs.readFileSync(file, 'utf8'));
  return plan.runs.map(run => [
    `Van ${run.van} - ${names.get(run.van)} - leaves ${run.leaves}`,
    ...run.stops.toReversed().map(stop => `${stop.arrives}  ${stop.delivery}  ${stop.customer}  ${stop.place}  ${stop.trays} trays`),
    '',
  ].join('\n')).join('\n');
}

module.exports = { sheets };
