'use strict';

function flavours(month, sales) {
  const sold = {};
  for (const orders of Object.values(sales)) {
    for (const { flavour, scoops } of orders) sold[flavour] = (sold[flavour] || 0) + scoops;
  }
  const names = Object.keys(sold).sort((a, b) => sold[b] - sold[a] || a.localeCompare(b));
  return names.map(name => `${name}  ${sold[name]}\n`).join('');
}

module.exports = { flavours };
