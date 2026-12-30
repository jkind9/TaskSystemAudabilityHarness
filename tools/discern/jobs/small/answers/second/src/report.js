'use strict';
const { daysOf } = require('./calendar');
const { scoopsIn } = require('./scoops');

function report(month, sales) {
  const counts = new Map(daysOf(month).map(day => [day, 0]));
  for (const [day, orders] of Object.entries(sales)) {
    if (orders.length) counts.set(day, scoopsIn(orders));
  }
  let text = '', total = 0;
  counts.forEach((scoops, day) => {
    text += `${day}  ${scoops}\n`;
    total += scoops;
  });
  return `${text}Total  ${total}\n`;
}

module.exports = { report };
