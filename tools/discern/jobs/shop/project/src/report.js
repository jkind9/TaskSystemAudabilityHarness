'use strict';
const { deliveryPrice } = require('./delivery');
const { toPounds } = require('./money');
const { csv } = require('./write-csv');

function report(orders) {
  const rows = orders.map(order => {
    const delivery = deliveryPrice(order);
    return [order.id, order.date, order.customer, toPounds(order.goods), toPounds(delivery), toPounds(order.goods + delivery)];
  });
  return csv([['order', 'date', 'customer', 'goods', 'delivery', 'total'], ...rows]);
}

module.exports = { report };
