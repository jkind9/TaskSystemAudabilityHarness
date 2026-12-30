'use strict';
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const columns = ['arrives', 'delivery', 'customer', 'place'];

function sheets(file) {
  const { runs } = JSON.parse(readFileSync(file, 'utf8'));
  const drivers = readFileSync(join(__dirname, '../data/drivers.csv'), 'utf8');
  let text = '';
  for (const { van, leaves, stops } of runs) {
    const driver = new RegExp(`^${van},(.+)$`, 'm').exec(drivers)[1].trim();
    const widths = columns.map(name => Math.max(...stops.map(stop => stop[name].length)));
    text += `${text && '\n'}Van ${van} - ${driver} - leaves ${leaves}\n`;
    for (let i = stops.length - 1; i >= 0; i--) {
      text += columns.map((name, c) => stops[i][name].padEnd(widths[c] + 2)).join('') + `${stops[i].trays} trays\n`;
    }
  }
  return text;
}

module.exports = { sheets };
