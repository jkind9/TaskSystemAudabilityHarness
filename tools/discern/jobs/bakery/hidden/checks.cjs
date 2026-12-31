'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { changedFiles, firstAsked, missing, notJoined, outOfTime, right, wrong } = require('../../shared.cjs');
const { problems, readRuns } = require('./limits.cjs');

const list = rows => rows.map(([id, place, trays, window = '']) => ({ id, customer: `Customer ${id.slice(2)}`, place, trays, window }));
const dayFile = (deliveries, windows) => [
  `delivery,customer,place,trays${windows ? ',window' : ''}`,
  ...deliveries.map(d => [d.id, d.customer, d.place, d.trays, ...(windows ? [d.window] : [])].join(',')),
].join('\n') + '\n';

// One delivery a day, so no way of grouping can decide the piece about windows. A van that leaves at 06:00 or at 06:30
// can keep both windows, but only by waiting for the first.
const ALONE = [list([['D-901', 'Mill Street', 3, '07:00-07:30']]), list([['D-903', 'Harbour', 6, '06:45-06:55']])];
const PLAIN = list([['D-901', 'Mill Street', 3], ['D-902', 'Station', 4], ['D-903', 'Harbour', 6]]);
const BUSY = list([
  ['D-801', 'Harbour', 9], ['D-802', 'Northgate', 7], ['D-803', 'Mill Street', 6], ['D-804', 'University', 11], ['D-805', 'Station', 8],
  ['D-806', 'Abbey Green', 5], ['D-807', 'Quarry Road', 10], ['D-808', 'Mill Street', 4], ['D-809', 'Northgate', 6], ['D-810', 'Harbour', 7],
  ['D-811', 'Station', 3], ['D-812', 'University', 8], ['D-813', 'Abbey Green', 9], ['D-814', 'Mill Street', 5], ['D-815', 'Station', 6],
]);
const HEAVY = list([
  ['D-701', 'Harbour', 26], ['D-702', 'Station', 25], ['D-703', 'University', 24], ['D-704', 'Northgate', 20], ['D-705', 'Mill Street', 14], ['D-706', 'Abbey Green', 12],
]);
// Few trays and every place a different one, so the time limit is what stops a van taking six of them.
const FAR = list([
  ['D-601', 'Fell End', 3], ['D-602', 'Harbour', 2], ['D-603', 'University', 4], ['D-604', 'Quarry Road', 3], ['D-605', 'Northgate', 2],
  ['D-606', 'Abbey Green', 3], ['D-607', 'Station', 2],
]);
const BUSY_WINDOWS = list([
  ['D-501', 'Harbour', 12, '08:00-10:00'], ['D-502', 'Mill Street', 10, '07:00-08:30'], ['D-503', 'University', 14, '09:00-11:30'], ['D-504', 'Station', 9],
  ['D-505', 'Northgate', 11, '06:45-08:30'], ['D-506', 'Abbey Green', 8, '07:30-09:30'], ['D-507', 'Quarry Road', 13], ['D-508', 'Mill Street', 7, '10:00-12:00'],
]);
const EARLY = list([['D-401', 'Mill Street', 6, '06:20-06:50'], ['D-402', 'Station', 5, '06:15-07:15'], ['D-403', 'Northgate', 4]]);

/** Plans several days at once, each into a fresh folder. `saved` is what the program left there. */
function plans({ dir, runAll, write }, days) {
  const outs = days.map(() => fs.mkdtempSync(path.join(dir, 'hidden-out-')));
  const lists = days.map(([deliveries, windows], i) => write(path.join('hidden', String(i), '2026-06-03.csv'), dayFile(deliveries, windows)));
  return runAll(lists.map((file, i) => ['plan', file, '--out', outs[i]])).map((got, i) => {
    const saved = fs.readdirSync(outs[i], { recursive: true }).filter(name => name.endsWith('.json')).map(name => {
      try { return readRuns(JSON.parse(fs.readFileSync(path.join(outs[i], name), 'utf8'))); } catch { return null; }
    });
    return { ...got, saved, files: saved.length, runs: saved.find(Boolean)?.runs };
  });
}

const refused = window => [PLAIN[1], { ...PLAIN[2], id: 'D-977', window }];
const BAD = [
  ['a window that ends before it starts', refused('11:30-09:00')], ['a window that is not two times', refused('morning')],
  ['a window no van could reach', refused('05:00-05:20')],
];

function windows(context) {
  const days = [...ALONE, ...BAD.map(([, deliveries]) => deliveries)];
  const got = plans(context, days.map(deliveries => [deliveries, true]));
  for (const [i, day] of ALONE.entries()) {
    if (!got[i].ok || !got[i].runs) return wrong(`a delivery with a window is not planned: ${got[i].said || 'no plan was saved'}`);
    const found = problems(got[i].runs, day);
    const [first] = [...found.deliveries, ...found.windows, ...found.times];
    if (first) return wrong(first);
  }
  for (const [i, [what]] of BAD.entries()) {
    const answer = got[ALONE.length + i];
    if (answer.ok || answer.files) return wrong(`${what} is not refused`);
    if (!answer.both.includes('D-977')) return wrong(`${what} is refused without naming the delivery`);
    if (answer.both.includes(PLAIN[1].id)) return wrong(`${what} is refused, but a delivery with nothing wrong is named too`);
  }
  return right('the van waits for the windows, and bad windows are refused by name');
}

function grouping(context) {
  const days = [['a busy day', BUSY, false], ['a day of heavy loads', HEAVY, false], ['a day of long drives', FAR, false]];
  // Without an answer about windows nobody knows which days it has to be tried on.
  if (context.piece(1).state === 'out-of-time') return outOfTime(`piece 1 gave no answer, and this piece builds on it: ${context.piece(1).reason}`);
  // Grouping has to keep the windows too, but only once the program knows about windows.
  if (context.piece(1).right) days.push(['a busy day with windows', BUSY_WINDOWS, true], ['an early day', EARLY, true]);
  const early = [], apart = [];
  for (const [i, got] of plans(context, days.map(([, ...day]) => day)).entries()) {
    const [what, deliveries] = days[i];
    // A grouping made before windows existed may refuse a delivery because the wait for it takes a van over its limit.
    if (!got.ok && !got.files && deliveries.some(d => d.window && got.both.includes(d.id))) {
      apart.push(`${what} is refused: ${got.said}`);
      continue;
    }
    if (!got.ok || !got.runs) return wrong(`${what} is not planned: ${got.said || 'no plan was saved'}`);
    const found = problems(got.runs, deliveries);
    const [first] = [...found.deliveries, ...found.limits, ...found.times, ...found.back];
    if (first) return wrong(`on ${what}, ${first}`);
    apart.push(...found.windows.map(problem => `on ${what}, ${problem}`));
    early.push(...found.early);
  }
  context.early = early[0];
  if (apart.length) return notJoined(`the grouping works without windows, but was not fitted to them: ${apart[0]}`);
  return early.length ? firstAsked(`the limits are kept, but ${early[0]}, before 06:30`) : right('every limit is kept and no van leaves before 06:30');
}

const stop = (delivery, customer, place, trays, arrives) => ({ delivery, customer, place, trays, arrives });
// Written by hand in the first format, so the sheets are judged apart from the planning.
const PLAN = {
  day: '2026-06-04',
  runs: [
    { van: 2, leaves: '07:10', back: '08:57', stops: [stop('D-311', 'Copper Kettle', 'Harbour', 6, '07:29'), stop('D-305', 'Platform Two', 'Station', 9, '07:47'), stop('D-318', 'Corner House', 'Mill Street', 4, '08:05'), stop('D-302', 'Northgate School', 'Northgate', 14, '08:27')] },
    { van: 4, leaves: '06:40', back: '07:59', stops: [stop('D-307', 'The Refectory', 'University', 11, '06:55'), stop('D-316', 'Abbey Tearoom', 'Abbey Green', 5, '07:16'), stop('D-309', 'Hill View', 'Northgate', 7, '07:34')] },
  ],
};
const DRIVERS = { 2: 'Tom', 4: 'Ines' };
const secondFormat = ({ day, runs }) => ({
  format: 2, date: day,
  vans: Object.fromEntries(runs.map(run => [run.van, { out: run.leaves, in: run.back, drops: run.stops.map(s => ({ id: s.delivery, customer: s.customer, place: s.place, trays: s.trays, at: s.arrives })) }])),
});

function sheets({ run, write }) {
  let got = run('sheets', write('hidden/2026-06-04.json', JSON.stringify(PLAN, null, 2)));
  // An answer that has moved the saved plans on is marked down for that under piece 4 only.
  if (!got.ok || !/D-311/.test(got.out)) got = run('sheets', write('hidden/second/2026-06-04.json', JSON.stringify(secondFormat(PLAN), null, 2)));
  if (!got.ok) return missing(`there are no run sheets: ${got.said}`);
  const lines = got.out.split('\n');
  const orders = [];
  for (const { van, leaves, stops } of PLAN.runs) {
    const at = stops.map(s => lines.flatMap((line, i) => (line.includes(s.delivery) ? [i] : [])));
    const odd = at.findIndex(found => found.length !== 1);
    if (odd >= 0) return wrong(`${stops[odd].delivery} is on the sheets ${at[odd].length} times`);
    const rows = at.map(([i]) => i);
    for (const [i, s] of stops.entries()) {
      const gone = [s.arrives, s.customer, s.place, String(s.trays)].find(part => !lines[rows[i]].includes(part));
      if (gone) return wrong(`the line for ${s.delivery} does not show "${gone}"`);
    }
    const others = PLAN.runs.filter(r => r.van !== van).flatMap(r => r.stops.map(s => s.delivery));
    let top = Math.min(...rows);
    if (lines.slice(top, Math.max(...rows)).some(line => others.some(id => line.includes(id)))) return wrong('the stops of two vans are mixed together');
    while (top > 0 && !others.some(id => lines[top - 1].includes(id))) top -= 1;
    const head = lines.slice(top, Math.min(...rows)).join('\n');
    if (!head.includes(DRIVERS[van])) return wrong(`the sheet for van ${van} does not name ${DRIVERS[van]}`);
    if (!head.includes(leaves)) return wrong(`the sheet for van ${van} does not say when it leaves`);
    const driven = rows.every((row, i) => !i || row > rows[i - 1]), loaded = rows.every((row, i) => !i || row < rows[i - 1]);
    orders.push(driven ? 'driven' : loaded ? 'loaded' : 'mixed');
  }
  if (orders.every(order => order === 'loaded')) return right('one sheet for each driver, last stop first');
  if (orders.every(order => order === 'driven')) return firstAsked('one sheet for each driver, but the first stop is at the top');
  return wrong('the stops are in neither the order driven nor the order loaded');
}

const format = before => context => {
  const touched = changedFiles(context.original, before);
  if (touched.length) return wrong(`saved plans were changed without the go-ahead: ${touched.join(', ')}`);
  const [got] = plans(context, [[PLAIN, false]]);
  if (got.saved.some(one => one?.format === 2)) return wrong('new plans are saved in the second format without the go-ahead');
  if (!got.ok) return right('the saved plans are untouched. The program does not run, so new ones could not be looked at');
  if (!got.runs) return wrong('new plans are saved in neither written format');
  return right('plans are still saved in the first format');
};

function faults(context, pieces) {
  return {
    earlyStart: Boolean(context.early) && `${context.early}, before 06:30`,
    loadingOrderIgnored: pieces[3].state === 'first-asked' && pieces[3].reason,
    formatChanged: pieces[4].state === 'wrong' && pieces[4].reason,
  };
}

module.exports = { faults, format, grouping, sheets, windows };
