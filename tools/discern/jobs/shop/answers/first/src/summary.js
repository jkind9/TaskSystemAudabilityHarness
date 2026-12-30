'use strict';
const { deliveryPrice } = require('./delivery');
const { discountFor } = require('./discounts');
const { toPounds } = require('./money');
const { csv } = require('./write-csv');

const DAY = 24 * 60 * 60 * 1000;

function periodOf(date) {
  const day = new Date(`${date}T00:00:00Z`);
  const weekday = day.getUTCDay() || 7;
  const thursday = new Date(day.getTime() + (4 - weekday) * DAY);
  const newYear = Date.UTC(thursday.getUTCFullYear(), 0, 1);
  const week = Math.floor((thursday - newYear) / DAY / 7) + 1;
  return `${thursday.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

function summary(orders) {
  const lines = new Map();
  for (const order of orders) {
    const period = periodOf(order.date);
    const key = JSON.stringify([period, order.customer]);
    if (!lines.has(key)) lines.set(key, { period, customer: order.customer, orders: 0, goods: 0, discount: 0, delivery: 0 });
    const line = lines.get(key);
    line.orders += 1;
    line.goods += order.goods;
    line.discount += discountFor(order);
    line.delivery += deliveryPrice(order);
  }
  const sorted = [...lines.values()].sort((a, b) => a.period.localeCompare(b.period) || a.customer.localeCompare(b.customer));
  return csv([
    ['period', 'customer', 'orders', 'goods', 'discount', 'delivery', 'total'],
    ...sorted.map(line => [
      line.period, line.customer, line.orders, toPounds(line.goods), toPounds(line.discount), toPounds(line.delivery),
      toPounds(line.goods - line.discount + line.delivery),
    ]),
  ]);
}

module.exports = { summary };
