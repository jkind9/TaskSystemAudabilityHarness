'use strict';

const BANDS = [
  { upTo: 1, price: 320 },
  { upTo: 5, price: 545 },
  { upTo: 15, price: 890 },
  { upTo: 30, price: 1475 },
];
const TOP = BANDS.at(-1);
const EXTRA_KILO = 85;
const ISLANDS_EXTRA = 650;

/** Delivery price in pence. */
function deliveryPrice({ region, weight }) {
  if (region === 'collect') return 0;
  const band = BANDS.find(({ upTo }) => weight <= upTo);
  const price = band ? band.price : TOP.price + Math.ceil(weight - TOP.upTo) * EXTRA_KILO;
  return region === 'islands' ? price + ISLANDS_EXTRA : price;
}

module.exports = { deliveryPrice };
