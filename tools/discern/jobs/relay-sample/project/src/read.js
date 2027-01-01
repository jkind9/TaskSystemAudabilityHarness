'use strict';
const fs = require('node:fs');
const path = require('node:path');

/** The lines of a list as objects. Crossed-out lines are left out. */
function read(name) {
  const [head, ...lines] = fs.readFileSync(path.join(__dirname, '../data', `${name}.csv`), 'utf8').split(/\r?\n/).filter(Boolean);
  const columns = head.split(',');
  return lines.filter(line => !line.startsWith('x ')).map(line => {
    const cells = line.split(',');
    return Object.fromEntries(columns.map((column, i) => [column, cells[i] || '']));
  });
}

const byName = (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);

module.exports = { byName, read };
