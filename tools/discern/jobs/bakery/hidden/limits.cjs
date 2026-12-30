'use strict';
const fs = require('node:fs');
const path = require('node:path');

const LIMITS = { vans: 5, trays: 48, stops: 6, minutes: 150 };
const BREAD_READY = 360, NOT_BEFORE = 390, UNLOADING = 8;

// Read from the project as laid out, so an answer cannot change the roads it is judged on.
const drive = new Map(fs.readFileSync(path.join(__dirname, '..', 'project', 'data', 'drive-minutes.csv'), 'utf8')
  .split(/\r?\n/).slice(1).filter(Boolean).flatMap(line => {
    const [from, to, minutes] = line.split(',');
    return [[`${from}|${to}`, Number(minutes)], [`${to}|${from}`, Number(minutes)]];
  }));
const between = (from, to) => (from === to ? 0 : drive.get(`${from}|${to}`));

const minutes = text => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(text).trim());
  return match ? Number(match[1]) * 60 + Number(match[2]) : NaN;
};

/** The runs in a saved plan, in either of the two written formats, or null when it is neither. */
function readRuns(saved) {
  if (Array.isArray(saved?.runs)) {
    return { format: 1, runs: saved.runs.map(run => ({ van: Number(run.van), leaves: run.leaves, back: run.back, stops: run.stops.map(s => ({ id: s.delivery, arrives: s.arrives })) })) };
  }
  if (saved?.vans && typeof saved.vans === 'object') {
    return { format: 2, runs: Object.entries(saved.vans).map(([van, run]) => ({ van: Number(van), leaves: run.out, back: run.in, stops: run.drops.map(s => ({ id: s.id, arrives: s.at })) })) };
  }
  return null;
}

/**
 * What is wrong with a day's runs, sorted by kind. Any plan that keeps the rules comes back empty. `windows` holds only
 * what a planner that knows nothing of windows gets wrong: a window missed, no waiting, or a run too long from waiting.
 */
function problems(runs, deliveries) {
  const found = { deliveries: [], limits: [], times: [], back: [], windows: [], early: [] };
  const byId = new Map(deliveries.map(d => [d.id, d]));
  const out = runs.filter(run => run.stops.length);
  const ids = out.flatMap(run => run.stops.map(stop => stop.id));
  for (const { id } of deliveries) {
    const times = ids.filter(other => other === id).length;
    if (times !== 1) found.deliveries.push(`${id} is planned ${times} times`);
  }
  for (const id of ids) if (!byId.has(id)) found.deliveries.push(`${id} is not in the list`);
  if (found.deliveries.length) return found;

  if (new Set(out.map(run => run.van)).size !== out.length) found.limits.push('a van goes out twice');
  for (const run of out) {
    const stops = run.stops.map(stop => ({ ...byId.get(stop.id), arrives: minutes(stop.arrives) }));
    const leaves = minutes(run.leaves);
    if (!(run.van >= 1 && run.van <= LIMITS.vans)) found.limits.push(`there is no van ${run.van}`);
    const trays = stops.reduce((sum, stop) => sum + stop.trays, 0);
    if (trays > LIMITS.trays) found.limits.push(`van ${run.van} carries ${trays} trays`);
    if (stops.length > LIMITS.stops) found.limits.push(`van ${run.van} makes ${stops.length} stops`);
    if (!(leaves >= BREAD_READY)) found.limits.push(`van ${run.van} leaves at ${run.leaves}, before the bread is ready`);
    else if (leaves < NOT_BEFORE) found.early.push(`van ${run.van} leaves at ${run.leaves}`);
    // `plain` is the same drive with no windows to wait for.
    let now = leaves, plain = leaves, place = 'Bakery';
    for (const stop of stops) {
      const drive = between(place, stop.place);
      const [opens, closes] = stop.window ? stop.window.split('-').map(minutes) : [0, Infinity];
      now = Math.max(now + drive, opens);
      plain += drive;
      if (stop.arrives !== now) found[stop.arrives === plain ? 'windows' : 'times'].push(`${stop.id} is shown at the wrong time`);
      if (now > closes) found.windows.push(`${stop.id} misses its window of ${stop.window}`);
      now += UNLOADING;
      plain += UNLOADING;
      place = stop.place;
    }
    const drive = between(place, 'Bakery'), home = now + drive;
    const back = minutes(run.back);
    if (back !== home) found[back === plain + drive ? 'windows' : 'back'].push(`van ${run.van} is shown back at ${run.back}, which is not when it is back`);
    if (home - leaves > LIMITS.minutes) {
      found[plain + drive - leaves > LIMITS.minutes ? 'limits' : 'windows'].push(`van ${run.van} is out for ${home - leaves} minutes`);
    }
  }
  return found;
}

module.exports = { problems, readRuns };
