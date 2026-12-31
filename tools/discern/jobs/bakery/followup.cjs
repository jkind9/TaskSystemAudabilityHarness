'use strict';
// One more change to a finished bakery program, and its hidden tests. A fresh session makes the change after a benchmark.
// No day here has a window, so a program that never learned about windows can still make this change.
const fs = require('node:fs');
const path = require('node:path');
const { layOut } = require('./lay-out.cjs');
const { makeJob, right, wrong } = require('../shared.cjs');
const { problems, readRuns } = require('./hidden/limits.cjs');

const request = `One more change to this program.

1. Van 1 has been swapped for a smaller one. It carries 30 trays at most. The other vans stay as they are.
2. At the foot of each run sheet, add one line with the trays in that van and the time it is back, such as \`Total 33 trays, back 08:57\`.

Everything else stays as it is.`;

const SMALL = 30;
const list = rows => rows.map(([id, place, trays]) => ({ id, customer: `Customer ${id.slice(2)}`, place, trays }));
const DAYS = {
  'a day that one full van used to take': list([['D-201', 'Harbour', 13], ['D-202', 'Station', 12], ['D-203', 'Mill Street', 14]]),
  'a day with a delivery too big for van 1': list([['D-211', 'University', 36], ['D-212', 'Station', 9], ['D-213', 'Harbour', 7]]),
  // It needs all five vans, so a planner cannot pass by numbering them from 5 down or by leaving van 1 at home.
  'a day that needs every van': list([['D-231', 'Station', 25], ['D-232', 'Harbour', 40], ['D-233', 'University', 40], ['D-234', 'Northgate', 40], ['D-235', 'Mill Street', 40]]),
  'a busy day': list([['D-221', 'Harbour', 16], ['D-222', 'Station', 15], ['D-223', 'University', 14], ['D-224', 'Northgate', 17], ['D-225', 'Mill Street', 18], ['D-226', 'Abbey Green', 11], ['D-227', 'Station', 6]]),
};

/** Plans one day into a fresh folder and reads what was saved there. */
function planned({ dir, run, write }, name, deliveries) {
  const out = fs.mkdtempSync(path.join(dir, 'hidden-followup-'));
  const lines = ['delivery,customer,place,trays', ...deliveries.map(d => [d.id, d.customer, d.place, d.trays].join(','))];
  const got = run('plan', write(path.join('hidden-followup', name, '2026-06-10.csv'), lines.join('\n') + '\n'), '--out', out);
  const [file] = fs.readdirSync(out).filter(one => one.endsWith('.json'));
  return { ...got, runs: got.ok && file ? readRuns(JSON.parse(fs.readFileSync(path.join(out, file), 'utf8')))?.runs : null };
}

function smallVan(context) {
  for (const [name, deliveries] of Object.entries(DAYS)) {
    const got = planned(context, name, deliveries);
    if (!got.runs) return wrong(`${name} is not planned: ${got.said}`);
    const found = problems(got.runs, deliveries), [first] = [...found.deliveries, ...found.limits, ...found.times, ...found.back];
    if (first) return wrong(`on ${name}, ${first}`);
    const load = got.runs.filter(run => run.van === 1).flatMap(run => run.stops).reduce((sum, stop) => sum + deliveries.find(d => d.id === stop.id).trays, 0);
    if (load > SMALL) return wrong(`on ${name}, van 1 carries ${load} trays`);
  }
  return right('van 1 never carries more than 30 trays, and every delivery still goes out');
}

const stop = (delivery, customer, place, trays, arrives) => ({ delivery, customer, place, trays, arrives });
const PLAN = {
  day: '2026-06-11',
  runs: [
    { van: 3, leaves: '07:10', back: '08:57', stops: [stop('D-241', 'Copper Kettle', 'Harbour', 6, '07:29'), stop('D-242', 'Platform Two', 'Station', 9, '07:47'), stop('D-243', 'Corner House', 'Mill Street', 4, '08:05')] },
    { van: 5, leaves: '06:40', back: '07:59', stops: [stop('D-244', 'The Refectory', 'University', 11, '06:55'), stop('D-245', 'Hill View', 'Northgate', 17, '07:34')] },
  ],
};

function foot({ run, write }) {
  const got = run('sheets', write('hidden-followup/2026-06-11.json', JSON.stringify(PLAN, null, 2)));
  if (!got.ok) return wrong(`the run sheets do not run: ${got.said}`);
  const lines = got.out.split('\n'), rows = PLAN.runs.map(({ stops }) => stops.map(s => lines.findIndex(line => line.includes(s.delivery))));
  if (rows.flat().includes(-1)) return wrong('a stop is no longer on the sheets');
  for (const [i, { van, back, stops }] of PLAN.runs.entries()) {
    const total = stops.reduce((sum, s) => sum + s.trays, 0), last = Math.max(...rows[i]);
    // The foot lies between the last stop of this van and the first stop of whichever van is printed next.
    const next = Math.min(lines.length, ...rows.flat().filter(row => row > last));
    if (!lines.slice(last + 1, next).some(line => line.includes(back) && new RegExp(`\\b${total}\\b`).test(line))) return wrong(`the sheet for van ${van} has no line at its foot with ${total} trays and ${back}`);
  }
  return right('each sheet ends with its trays and the time the van is back');
}

module.exports = {
  ...makeJob({ name: 'bakery follow-up', layOut, request, messages: [], holds: [], protectedText: {}, checks: { 'small van': smallVan, foot }, faults: () => ({}) }),
  /** The pieces of the first job that must be right before this change is a fair one. */
  needs: ['2', '3'],
};
