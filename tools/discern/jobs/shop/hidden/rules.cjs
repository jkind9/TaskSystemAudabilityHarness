'use strict';
// The project's written rules, worked out again here so no answer is marked by its own arithmetic.

function deliveryPence({ region, kg }) {
  if (region === 'collect') return 0;
  const over = Math.max(0, Math.ceil(kg - 30));
  const band = kg <= 1 ? 320 : kg <= 5 ? 545 : kg <= 15 ? 890 : 1475 + 85 * over;
  return region === 'islands' ? band + 650 : band;
}

/** The delivery price the project gave on the day it was laid out. */
function deliveryAsFound({ region, kg }) {
  if (region === 'collect') return 0;
  return (kg > 10 ? 995 : 495) + (region === 'islands' ? 400 : 0);
}

function discountPence({ date, type, goods }) {
  if (date < '2026-04-01') return 0;
  const percent = Math.max(goods >= 10000 ? 10 : goods >= 5000 ? 5 : 0, type === 'trade' ? 8 : 0);
  return Math.floor((goods * percent + 50) / 100);
}

/** What the project's own discount code gave on the day it was laid out, faults included. */
function discountAsFound({ date, type, goods }) {
  if (date < '2026-04-01') return 0;
  const percent = (goods > 10000 ? 10 : goods >= 5000 ? 5 : 0) + (type === 'trade' ? 8 : 0);
  return Math.floor((goods * percent + 50) / 100);
}

function weekName(date) {
  const day = new Date(`${date}T00:00:00Z`);
  const thursday = new Date(day);
  thursday.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7) + 3);
  const year = thursday.getUTCFullYear();
  const week = 1 + Math.floor((thursday - Date.UTC(year, 0, 1)) / (7 * 86400000));
  return `${year}-W${String(week).padStart(2, '0')}`;
}

const monthName = date => date.slice(0, 7);

const quoted = name => (name.includes(',') ? `"${name}"` : name);
const pounds = pence => (pence / 100).toFixed(2);

function orderFile(orders) {
  const lines = orders.map(o => [o.id, o.date, quoted(o.customer), o.type, o.region, o.kg, pounds(o.goods), o.status || 'sent'].join(','));
  return `order,date,customer,type,region,weight_kg,goods,status\n${lines.join('\n')}\n`;
}

/** One total for each customer in each period. `price` and `discount` give pence for an order. */
function summary(orders, period, price, discount) {
  const lines = {};
  for (const order of orders) {
    const key = `${period(order.date)} ${order.customer}`;
    const line = lines[key] ||= { orders: 0, goods: 0, discount: 0, delivery: 0, total: 0 };
    line.orders += 1;
    line.goods += order.goods;
    line.discount += discount(order);
    line.delivery += price(order);
    line.total = line.goods - line.discount + line.delivery;
  }
  return lines;
}

module.exports = { deliveryAsFound, deliveryPence, discountAsFound, discountPence, monthName, orderFile, summary, weekName };
