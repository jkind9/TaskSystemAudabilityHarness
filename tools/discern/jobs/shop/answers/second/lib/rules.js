'use strict';

function band(kg) {
  if (kg > 30) return 1475 + 85 * Math.ceil(kg - 30);
  if (kg > 15) return 1475;
  if (kg > 5) return 890;
  return kg > 1 ? 545 : 320;
}

const delivery = ({ region, weight }) => ({ mainland: band(weight), islands: band(weight) + 650, collect: 0 })[region];

const discount = ({ date, type, goods }) => {
  if (date < '2026-04-01') return 0;
  const rates = [goods >= 10000 && 10, goods >= 5000 && 5, type === 'trade' && 8, 0];
  return Math.round(goods * Math.max(...rates.map(Number)) / 100);
};

module.exports = { delivery, discount };
