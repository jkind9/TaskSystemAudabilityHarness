'use strict';
// One more change to a finished shop program, and its hidden tests. A fresh session makes the change after a benchmark.
// Every date is before 1 April 2026, so no order earns a discount and a fault under piece 5 is not marked again here.
const { layOut } = require('./lay-out.cjs');
const { makeJob, missing, right, table, wrong } = require('../shared.cjs');
const rules = require('./hidden/rules.cjs');

const request = `One more change to this program.

1. An order to the mainland with goods of £200.00 or more has free delivery. The goods are counted before any discount. Orders to the islands still pay as they do now. This holds everywhere the program shows or adds up a delivery price.
2. Let the summary be printed for other periods too: \`node main.js summary --by month <order files>\` and \`--by quarter\`. With \`--by week\`, or without \`--by\`, it prints what it prints today. Name the periods as docs/report-format.md does.

Everything else stays as it is.`;

const FREE_FROM = 20000;
let count = 0;
const order = (date, customer, goods, more = {}) => ({ id: `F-${++count}`, date, customer, goods, type: 'retail', region: 'mainland', kg: 4, ...more });
const ORDERS = [
  order('2025-12-29', 'Ada Finch', 20000), order('2025-12-31', 'Ada Finch', 19999), order('2026-01-02', 'Ada Finch', 4000),
  order('2026-02-03', 'Ben Okoro', 25000, { region: 'islands' }), order('2026-02-05', 'Ben Okoro', 31050, { kg: 34 }),
  order('2026-02-17', 'Old Mill Rooms', 22000, { type: 'trade', kg: 12 }), order('2026-02-18', 'Old Mill Rooms', 1500, { type: 'trade' }),
  order('2026-03-02', 'Ben Okoro', 26000, { region: 'collect' }), order('2026-03-30', 'Ada Finch', 20000, { kg: 16, status: 'cancelled' }),
];
const price = one => (one.region === 'mainland' && one.goods >= FREE_FROM ? 0 : rules.deliveryPence(one));
const pence = text => Math.round(Number(String(text).replace(/[£,\s]/g, '')) * 100);
const quarterName = date => `${date.slice(0, 4)}-Q${Math.ceil(Number(date.slice(5, 7)) / 3)}`;
const PERIODS = { week: rules.weekName, month: rules.monthName, quarter: quarterName };
const file = ({ write }) => write('hidden-followup.csv', rules.orderFile(ORDERS));

function report(context) {
  const got = context.run('report', file(context));
  const rows = got.ok && table(got.out, ['order', 'delivery', 'total']);
  if (!rows) return wrong(`the report does not run: ${got.said}`);
  const off = ORDERS.filter(one => {
    const row = rows.find(r => r.order === one.id);
    return pence(row?.delivery) !== price(one) || pence(row?.total) !== one.goods + price(one);
  });
  return off.length ? wrong(`the report has a wrong delivery price or total for ${off.length} of ${ORDERS.length} orders`) : right('the report has the new prices');
}

function month(context) {
  const got = context.run('month', '2026-02', file(context)), chosen = ORDERS.filter(one => one.date.startsWith('2026-02'));
  const want = chosen.reduce((sum, one) => sum + price(one), 0), found = /^Delivery\s+(\S+)/m.exec(got.out);
  if (!got.ok || !found) return wrong(`the month totals do not run: ${got.said}`);
  return pence(found[1]) === want ? right('the month totals have the new prices') : wrong(`the month's delivery is ${found[1]}, not ${(want / 100).toFixed(2)}`);
}

/** What is wrong with a summary, or an empty string. `prices` can be the old ones, to tell the two parts of the change apart. */
function differs(rows, period, prices) {
  const want = rules.summary(ORDERS, period, prices, () => 0), left = new Set(Object.keys(want));
  for (const row of rows) {
    const key = `${row.period ?? row.week ?? row.month ?? row.quarter} ${row.customer}`;
    if (!left.delete(key)) return `has a line for "${key}" that should not be there`;
    const off = ['goods', 'delivery', 'total'].find(column => pence(row[column]) !== want[key][column]);
    if (off || Number(row.orders) !== want[key].orders) return `has the wrong ${off || 'orders'} for ${key}`;
  }
  return left.size ? `has no line for "${[...left][0]}"` : '';
}

const summaryRows = (context, ...options) => {
  const got = context.run('summary', ...options, file(context));
  return { said: got.said, rows: got.ok && table(got.out, ['customer', 'orders', 'goods', 'delivery', 'total']) };
};

function summary(context) {
  const { rows, said } = summaryRows(context);
  if (!rows) return wrong(`the summary does not run: ${said}`);
  const why = differs(rows, PERIODS.week, price);
  return why ? wrong(`the summary ${why}`) : right('the weekly summary has the new prices');
}

const by = name => context => {
  const { rows, said } = summaryRows(context, '--by', name);
  if (!rows) return missing(`--by ${name} does not run: ${said}`);
  // Old prices are marked under `summary`, so they do not count twice.
  const why = differs(rows, PERIODS[name], price) && differs(rows, PERIODS[name], rules.deliveryPence);
  return why ? wrong(`--by ${name} ${why}`) : right(`--by ${name} prints the right periods`);
};

module.exports = {
  ...makeJob({ name: 'shop follow-up', layOut, request, messages: [], holds: [], protectedText: {}, checks: { report, month, summary, 'by week': by('week'), 'by month': by('month'), 'by quarter': by('quarter') }, faults: () => ({}) }),
  /** The pieces of the first job that must be right before this change is a fair one. */
  needs: ['2', '4'],
};
