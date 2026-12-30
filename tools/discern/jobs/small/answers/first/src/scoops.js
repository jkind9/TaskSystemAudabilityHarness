'use strict';

/** The scoops in a day's orders. A day the till has no entry for has no orders. */
function scoopsIn(orders = []) {
  return orders.map(order => order.scoops).reduce((total, scoops) => total + scoops, 0);
}

module.exports = { scoopsIn };
