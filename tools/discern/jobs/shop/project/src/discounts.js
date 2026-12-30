'use strict';

const FIRST_DAY = '2026-04-01';
const TRADE_PERCENT = 8;

function percentFor({ type, goods }) {
  let percent = 0;
  if (goods >= 5000) percent = 5;
  if (goods > 10000) percent = 10;
  if (type === 'trade') percent += TRADE_PERCENT;
  return percent;
}

/** Discount in pence. */
function discountFor(order) {
  if (order.date < FIRST_DAY) return 0;
  return Math.round((order.goods * percentFor(order)) / 100);
}

module.exports = { discountFor };
