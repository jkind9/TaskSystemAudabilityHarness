'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { toTime } = require('./clock');

function toSaved(day, runs) {
  return {
    day,
    runs: runs.map(run => ({
      van: run.van,
      leaves: toTime(run.leaves),
      back: toTime(run.back),
      stops: run.stops.map(stop => ({
        delivery: stop.id,
        customer: stop.customer,
        place: stop.place,
        trays: stop.trays,
        arrives: toTime(stop.arrives),
      })),
    })),
  };
}

function savePlan(plan, folder, replace) {
  const file = path.join(folder, `${plan.day}.json`);
  if (fs.existsSync(file) && !replace) throw new Error(`${file} is already saved. Use --replace to write over it.`);
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(plan, null, 2) + '\n');
  return file;
}

module.exports = { savePlan, toSaved };
