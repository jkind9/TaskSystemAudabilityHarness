'use strict';
const { deliveryPrice } = require('./delivery');
const { toPounds } = require('./money');

const sum = numbers => numbers.reduce((total, n) => total + n, 0);

function month(name, orders) {
  const chosen = orders.filter(order => order.date.startsWith(name + '-'));
  const goods = sum(chosen.map(order => order.goods));
  const delivery = sum(chosen.map(deliveryPrice));
  return [
    `Month     ${name}`,
    `Orders    ${chosen.length}`,
    `Goods     ${toPounds(goods)}`,
    `Delivery  ${toPounds(delivery)}`,
    `Total     ${toPounds(goods + delivery)}`,
    '',
  ].join('\n');
}

module.exports = { month };
