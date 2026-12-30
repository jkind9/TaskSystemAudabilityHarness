'use strict';

function showRun(run) {
  const trays = run.stops.reduce((sum, stop) => sum + stop.trays, 0);
  const stops = run.stops.map(stop => `  ${stop.arrives}  ${stop.delivery}  ${stop.customer}, ${stop.place}\n`);
  return `Van ${run.van} leaves ${run.leaves}, back ${run.back}, ${run.stops.length} stops, ${trays} trays\n${stops.join('')}`;
}

function showPlan(plan) {
  return plan.runs.map(showRun).join('');
}

module.exports = { showPlan };
