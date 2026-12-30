'use strict';
const { Van } = require('./vans');

const FLEET = [1, 2, 3, 4, 5];

/** Fills one van at a time: the most urgent delivery first, then whatever it can reach soonest. */
function planDay(deliveries) {
  let waiting = deliveries.toSorted((a, b) => (a.to ?? '99').localeCompare(b.to ?? '99'));
  const runs = [];
  for (const number of FLEET) {
    if (!waiting.length) break;
    const van = new Van(number, waiting[0]);
    for (let next = waiting[0]; next; next = van.soonest(waiting)) {
      van.visit(next);
      waiting = waiting.filter(delivery => delivery !== next);
    }
    runs.push(van.run());
  }
  if (waiting.length) throw new Error(`${waiting.map(d => d.id).join(', ')}: there is no van left for this`);
  return runs;
}

module.exports = { planDay };
