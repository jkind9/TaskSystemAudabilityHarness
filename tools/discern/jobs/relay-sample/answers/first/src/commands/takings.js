'use strict';
const { read } = require('../read.js');
const { pounds } = require('../money.js');
const { paysMoney } = require('../paying.js');

module.exports = month => {
  const customers = new Map(read('customers').map(c => [c.name, c])), streets = {};
  for (const { name } of read('visits').filter(v => v.date.startsWith(month) && paysMoney(v))) {
    const { street, price } = customers.get(name);
    streets[street] = (streets[street] || 0) + Number(price);
  }
  return [...Object.keys(streets).sort().map(street => `${street} ${pounds(streets[street])}`), `Total ${pounds(Object.values(streets).reduce((a, b) => a + b, 0))}`];
};
