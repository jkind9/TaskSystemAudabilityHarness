'use strict';
const { readFileSync } = require('node:fs');

// A field is either anything in double quotes, or anything up to the next comma.
const FIELD = /\s*(?:"([^"]*)"|([^,]*))\s*(?:,|$)/y;

function fieldsOf(line, howMany) {
  FIELD.lastIndex = 0;
  return Array.from({ length: howMany }, () => {
    const found = FIELD.exec(line);
    if (!found) throw new Error(`too few fields: ${line}`);
    return (found[1] ?? found[2]).trim();
  });
}

const parseFiles = files => files.flatMap(file => {
  const [first, ...rest] = readFileSync(file, 'utf8').trim().split(/\r?\n/);
  const names = first.split(',');
  return rest.filter(Boolean).map(line => {
    const row = Object.fromEntries(fieldsOf(line, names.length).map((value, i) => [names[i], value]));
    return { ...row, id: row.order, weight: Number(row.weight_kg), goods: Math.round(row.goods * 100) };
  });
});

module.exports = { parseFiles };
