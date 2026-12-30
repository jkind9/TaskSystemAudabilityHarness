'use strict';
const { BAKERY, driveMinutes } = require('./drive-times');

const BREAD_READY = 6 * 60;
const UNLOADING = 8;

/** Works out when a van reaches each stop, and when it is back. Times are minutes after midnight. */
function timeRun(leaves, deliveries) {
  let now = leaves;
  let place = BAKERY;
  const stops = deliveries.map(delivery => {
    now += driveMinutes(place, delivery.place);
    place = delivery.place;
    const arrives = now;
    now += UNLOADING;
    return { ...delivery, arrives };
  });
  return { leaves, back: now + driveMinutes(place, BAKERY), stops };
}

module.exports = { BREAD_READY, UNLOADING, timeRun };
