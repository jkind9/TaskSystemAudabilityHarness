'use strict';
const { discountFor } = require('./discounts');
const { toPounds } = require('./money');
const { csv } = require('./write-csv');

function discountList(orders) {
  return csv([
    ['order', 'goods', 'discount'],
    ...orders.map(order => [order.id, toPounds(order.goods), toPounds(discountFor(order))]),
  ]);
}

module.exports = { discountList };
