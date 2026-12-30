'use strict';
const { parseFiles } = require('./lib/parse');
const { delivery, discount } = require('./lib/rules');
const { weekly } = require('./lib/weekly');
const { month } = require('./src/month');

const money = pence => (pence / 100).toFixed(2);
const cell = value => (/[",]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value);
const lines = rows => rows.map(row => row.map(value => cell(String(value))).join(',')).join('\n') + '\n';

const commands = {
  report: files => lines([
    ['order', 'date', 'customer', 'goods', 'delivery', 'total'],
    ...parseFiles(files).map(o => [o.id, o.date, o.customer, money(o.goods), money(delivery(o)), money(o.goods + delivery(o))]),
  ]),
  month: ([name, ...files]) => month(name, parseFiles(files)),
  discounts: files => lines([['order', 'goods', 'discount'], ...parseFiles(files).map(o => [o.id, money(o.goods), money(discount(o))])]),
  summary: files => lines([
    ['period', 'customer', 'orders', 'goods', 'discount', 'delivery', 'total'],
    ...weekly(parseFiles(files)).map(({ week, customer, count, goods, off, carriage }) =>
      [week, customer, count, money(goods), money(off), money(carriage), money(goods - off + carriage)]),
  ]),
};

const [name, ...rest] = process.argv.slice(2);
if (!commands[name] || !rest.length) {
  console.error(`Usage: node main.js ${Object.keys(commands).join('|')} ...`);
  process.exit(1);
}
process.stdout.write(commands[name](rest));
