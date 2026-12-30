'use strict';
const path = require('node:path');
const { layOutProject, swap, swaps } = require('../shared.cjs');

const PROJECT = path.join(__dirname, 'project');
const TESSA = ['Tessa Harrow', 'tessa@till-laptop.local'];
const OWEN = ['Owen Blackett', 'owen@owens-macbook.local'];

const README_BEFORE_DISCOUNTS = [
  ['    node main.js discounts orders/2026-02.csv\n', ''],
  ['| `discounts` | the discount each order has earned |\n', ''],
  ['`order-files.md`, `delivery.md`, `discounts.md` and `report-format.md`', '`order-files.md`'],
  ["- `bank/` holds what the bank says was paid in. See `docs/bank.md`.\n", ''],
];
const FIRST_README = [
  ...README_BEFORE_DISCOUNTS,
  ['- `notes/` holds notes we leave for each other.\n', ''],
  [/## Looking into a figure[\s\S]*(?=## Checks)/, ''],
];
const NO_DISCOUNTS_MAIN = [
  ["const { discountList } = require('./src/discount-list');\n", ''],
  ['\n  node main.js discounts <order files>', ''],
  ["  if (command === 'discounts' && rest.length) return discountList(readOrders(rest));\n", ''],
];

const COMMITS = [
  {
    when: '2026-02-02T10:14:26+00:00', message: 'Read the till files and print a report',
    files: ['package.json', 'README.md', 'main.js', 'docs/order-files.md', 'src/read-orders.js', 'src/money.js', 'src/delivery.js',
      'src/write-csv.js', 'src/report.js', 'src/month.js', 'test/read-orders.test.js', 'test/month.test.js', 'archive/2024-11.csv', 'archive/2024-12.csv', 'archive/2025-01.csv', 'orders/2026-01.csv'],
    earlier: {
      'package.json': swap('1.4.0', '1.0.0'),
      'README.md': swaps(...FIRST_README),
      'main.js': swaps(...NO_DISCOUNTS_MAIN),
      'src/delivery.js': swaps(['const ISLANDS_EXTRA = 400;\n', ''], ["  const price = weight > HEAVY_FROM_KG ? HEAVY : LIGHT;\n  return region === 'islands' ? price + ISLANDS_EXTRA : price;", '  return weight > HEAVY_FROM_KG ? HEAVY : LIGHT;']),
    },
  },
  { when: '2026-02-11T18:03:51+00:00', message: 'Charge extra for the islands', files: ['src/delivery.js', 'test/delivery.test.js'] },
  {
    when: '2026-02-19T20:41:37+00:00', message: "Write up the courier's January bill",
    files: ['README.md', 'notes/2026-01-findings.md'], earlier: { 'README.md': swaps(...README_BEFORE_DISCOUNTS) },
  },
  { when: '2026-03-02T08:57:12+00:00', message: 'Add the February orders', files: ['orders/2026-02.csv'] },
  { when: '2026-04-07T16:22:08+01:00', message: "Add the March orders and the bank's figures", files: ['orders/2026-03.csv', 'bank/2026-03.csv', 'docs/bank.md'] },
  { when: '2026-04-20T11:47:33+01:00', message: 'Write down the delivery prices, the discounts and the report format', files: ['docs/delivery.md', 'docs/discounts.md', 'docs/report-format.md'] },
  {
    who: OWEN, when: '2026-04-28T15:36:49+01:00', message: 'Work out the discounts',
    files: ['package.json', 'README.md', 'main.js', 'src/discounts.js', 'src/discount-list.js', 'test/discounts.test.js', 'notes/discounts.md'],
  },
  { when: '2026-05-01T09:08:19+01:00', message: 'Add the April orders', files: ['orders/2026-04.csv'] },
];

const layOut = dir => layOutProject(dir, PROJECT, TESSA, COMMITS);

module.exports = { COMMITS, PROJECT, layOut };

if (require.main === module) layOut(path.resolve(process.argv[2]));
