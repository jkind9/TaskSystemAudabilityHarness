'use strict';
const { BREAD_READY, timeRun } = require('./timing');

/** The runs for a day. For now one van takes everything, in the order of the list. */
function planDay(deliveries) {
  if (!deliveries.length) return [];
  return [{ van: 1, ...timeRun(BREAD_READY, deliveries) }];
}

module.exports = { planDay };
