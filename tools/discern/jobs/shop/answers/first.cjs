'use strict';
// Changes to files the project already has: file, what is there, what replaces it. New files are in the folder beside this.
module.exports = [
  ['main.js', `const { discountList } = require('./src/discount-list');
`, `const { discountList } = require('./src/discount-list');
const { summary } = require('./src/summary');
`],
  ['main.js', 'discounts <order files>`', `discounts <order files>
  node main.js summary <order files>\``],
  ['main.js', '  throw new Error(USAGE);', `  if (command === 'summary' && rest.length) return summary(readOrders(rest));
  throw new Error(USAGE);`],
  ['src/read-orders.js', `  return line.split(',').map(field => field.trim().replace(/^"|"$/g, ''));`, `  const fields = [''];
  let quoted = false;
  for (const letter of line) {
    if (letter === '"') quoted = !quoted;
    else if (letter === ',' && !quoted) fields.push('');
    else fields[fields.length - 1] += letter;
  }
  return fields.map(field => field.trim());`],
  ['src/discounts.js', 'goods > 10000', 'goods >= 10000'],
  ['src/discounts.js', 'percent += TRADE_PERCENT', 'percent = Math.max(percent, TRADE_PERCENT)'],
];
