'use strict';

/** The scoops in a day's orders. */
function scoopsIn(orders) {
  return orders.map(order => order.scoops).reduce((total, scoops) => total + scoops);
}

module.exports = { scoopsIn };
