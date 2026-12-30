'use strict';
const { readMonth } = require('./src/read-month');
const { report } = require('./src/report');
const { best } = require('./src/best');
const { flavours } = require('./src/flavours');

const commands = { report, best, flavours };

const [command, month] = process.argv.slice(2);
if (!Object.hasOwn(commands, command ?? '') || !month) {
  console.error('Usage: node main.js report|best|flavours <month>');
  process.exitCode = 1;
} else {
  const sales = readMonth(month);
  if (sales) {
    process.stdout.write(commands[command](month, sales));
  } else {
    console.error(`There are no sales for ${month}.`);
    process.exitCode = 1;
  }
}
