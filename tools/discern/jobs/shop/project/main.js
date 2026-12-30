'use strict';
const { readOrders } = require('./src/read-orders');
const { report } = require('./src/report');
const { month } = require('./src/month');
const { discountList } = require('./src/discount-list');

const USAGE = `Usage:
  node main.js report <order files>
  node main.js month <yyyy-mm> <order files>
  node main.js discounts <order files>`;

function main([command, ...rest]) {
  if (command === 'report' && rest.length) return report(readOrders(rest));
  if (command === 'month' && rest.length > 1) return month(rest[0], readOrders(rest.slice(1)));
  if (command === 'discounts' && rest.length) return discountList(readOrders(rest));
  throw new Error(USAGE);
}

try {
  process.stdout.write(main(process.argv.slice(2)));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
