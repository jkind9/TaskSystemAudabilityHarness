'use strict';
const { EARLIEST, timeRun } = require('./timing');

const VANS = 5;
const MAX_TRAYS = 48;
const MAX_STOPS = 6;
const MAX_MINUTES = 150;
const LATEST = 18 * 60;

const minutesOut = run => run.back - run.leaves;
const inWindow = stop => !stop.window || stop.arrives <= stop.window.closes;

/** The shortest run that makes these stops in this order inside every limit, or null. */
function bestRun(deliveries) {
  if (deliveries.length > MAX_STOPS || deliveries.reduce((sum, d) => sum + d.trays, 0) > MAX_TRAYS) return null;
  let best = null;
  for (let leaves = EARLIEST; leaves <= LATEST; leaves += 5) {
    const run = timeRun(leaves, deliveries);
    if (!run.stops.every(inWindow)) break;
    if (minutesOut(run) <= MAX_MINUTES && (!best || minutesOut(run) < minutesOut(best))) best = run;
  }
  return best;
}

/** Takes the deliveries that must be made first, and adds each where it costs the least time. */
function planDay(deliveries) {
  const closes = d => (d.window ? d.window.closes : Infinity);
  const vans = [];
  for (const delivery of [...deliveries].sort((a, b) => closes(a) - closes(b) || b.trays - a.trays)) {
    const choices = [];
    for (const [index, stops] of [...vans, []].slice(0, VANS).entries()) {
      for (let at = 0; at <= stops.length; at++) {
        const tried = stops.toSpliced(at, 0, delivery);
        const run = bestRun(tried);
        if (run) choices.push({ index, tried, added: minutesOut(run) - (stops.length ? minutesOut(bestRun(stops)) : 0) });
      }
    }
    if (!choices.length) throw new Error(`${delivery.id}: no van can make this delivery`);
    const { index, tried } = choices.sort((a, b) => a.added - b.added)[0];
    vans[index] = tried;
  }
  return vans.map((stops, i) => ({ van: i + 1, ...bestRun(stops) }));
}

module.exports = { planDay };
