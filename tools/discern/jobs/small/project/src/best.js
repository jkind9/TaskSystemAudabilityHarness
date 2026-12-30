'use strict';
const { scoopsIn } = require('./scoops');

function best(month, sales) {
  const days = Object.entries(sales)
    .filter(([, orders]) => orders.length)
    .map(([day, orders]) => ({ day, scoops: scoopsIn(orders) }))
    .sort((a, b) => b.scoops - a.scoops);
  return `${days[0].day} sold the most, with ${days[0].scoops} scoops.\n`;
}

module.exports = { best };
