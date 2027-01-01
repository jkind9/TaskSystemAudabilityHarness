'use strict';
const { byName, read } = require('../read.js');

const WEEKS = 5;

module.exports = date => {
  const visits = read('visits'), last = name => visits.filter(v => v.name === name).map(v => v.date).sort().at(-1);
  return read('customers').filter(c => !c.left).map(c => ({ ...c, last: last(c.name) }))
    .filter(c => c.last && Date.parse(date) - Date.parse(c.last) >= WEEKS * 7 * 86400000)
    .sort((a, b) => a.last.localeCompare(b.last) || byName(a, b)).map(c => `${c.name}, ${c.last}`);
};
