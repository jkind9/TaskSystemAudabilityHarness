'use strict';

const LIGHT = 495;
const HEAVY = 995;
const HEAVY_FROM_KG = 10;
const ISLANDS_EXTRA = 400;

/** Delivery price in pence. */
function deliveryPrice({ region, weight }) {
  if (region === 'collect') return 0;
  const price = weight > HEAVY_FROM_KG ? HEAVY : LIGHT;
  return region === 'islands' ? price + ISLANDS_EXTRA : price;
}

module.exports = { deliveryPrice };
