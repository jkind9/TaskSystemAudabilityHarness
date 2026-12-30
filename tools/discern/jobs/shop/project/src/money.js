'use strict';

// Money is kept in whole pence, because adding fractions of a pound drifts.
function toPence(text) {
  return Math.round(Number(text) * 100);
}

function toPounds(pence) {
  return (pence / 100).toFixed(2);
}

module.exports = { toPence, toPounds };
