'use strict';
const { daysOf } = require('./calendar');
const { scoopsIn } = require('./scoops');

function report(month, sales) {
  let total = 0;
  const lines = daysOf(month).map(day => {
    const scoops = scoopsIn(sales[day]);
    total += scoops;
    return `${day}  ${scoops}`;
  });
  return [...lines, `Total  ${total}`, ''].join('\n');
}

module.exports = { report };
