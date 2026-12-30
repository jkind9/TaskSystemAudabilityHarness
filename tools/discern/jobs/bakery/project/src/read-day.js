'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { isPlace } = require('./drive-times');

function readDelivery(row) {
  const trays = Number(row.trays);
  if (!isPlace(row.place)) throw new Error(`${row.delivery}: we do not know the place "${row.place}"`);
  if (!Number.isInteger(trays) || trays < 1) throw new Error(`${row.delivery}: "${row.trays}" is not a number of trays`);
  return { id: row.delivery, customer: row.customer, place: row.place, trays };
}

function readDay(file) {
  const [header, ...lines] = fs.readFileSync(file, 'utf8').split(/\r?\n/).filter(line => line.trim());
  const names = header.split(',').map(name => name.trim());
  const deliveries = lines.map(line => {
    const fields = line.split(',').map(field => field.trim());
    return readDelivery(Object.fromEntries(names.map((name, i) => [name, fields[i] ?? ''])));
  });
  return { day: path.basename(file, '.csv'), deliveries };
}

module.exports = { readDay };
