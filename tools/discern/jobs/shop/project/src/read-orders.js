'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { toPence } = require('./money');

const COLUMNS = ['order', 'date', 'customer', 'type', 'region', 'weight_kg', 'goods', 'status'];

function splitLine(line) {
  return line.split(',').map(field => field.trim().replace(/^"|"$/g, ''));
}

function readFile(file) {
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  const orders = [];
  lines.forEach((line, i) => {
    if (i === 0 || !line.trim()) return;
    const fields = splitLine(line);
    if (fields.length !== COLUMNS.length) {
      throw new Error(`${path.basename(file)} line ${i + 1}: expected ${COLUMNS.length} fields, found ${fields.length}`);
    }
    const row = Object.fromEntries(COLUMNS.map((name, n) => [name, fields[n]]));
    orders.push({
      id: row.order,
      date: row.date,
      customer: row.customer,
      type: row.type,
      region: row.region,
      weight: Number(row.weight_kg),
      goods: toPence(row.goods),
      status: row.status,
    });
  });
  return orders;
}

function readOrders(files) {
  return files.flatMap(readFile);
}

module.exports = { readOrders, splitLine };
