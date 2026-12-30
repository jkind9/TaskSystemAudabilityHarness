'use strict';
const { delivery, discount } = require('./rules');

const DAY = 864e5;

/** The Monday that starts a date's week, as a day number. Day 4 of 1970 was a Monday. */
const mondayOf = date => {
  const day = Date.parse(date) / DAY;
  return day - ((day - 4) % 7);
};

function weekOf(date) {
  const monday = mondayOf(date);
  const year = new Date((monday + 3) * DAY).getUTCFullYear();
  // 4 January is always in week 1.
  const week = (monday - mondayOf(`${year}-01-04`)) / 7 + 1;
  return `${year}-W${week < 10 ? '0' : ''}${week}`;
}

function weekly(orders) {
  const groups = Object.groupBy(orders, order => `${weekOf(order.date)}\t${order.customer}`);
  const add = (list, value) => list.reduce((sum, one) => sum + value(one), 0);
  return Object.keys(groups).sort().map(key => {
    const [week, customer] = key.split('\t');
    const list = groups[key];
    return { week, customer, count: list.length, goods: add(list, o => o.goods), off: add(list, discount), carriage: add(list, delivery) };
  });
}

module.exports = { weekly };
