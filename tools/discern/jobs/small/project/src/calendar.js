'use strict';

const YEAR = 2026;
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

/** Every day of a month, written as 2026-05-01. */
function daysOf(month) {
  const number = MONTHS.indexOf(month) + 1;
  const last = new Date(Date.UTC(YEAR, number, 0)).getUTCDate();
  return Array.from({ length: last }, (_, i) => `${YEAR}-${String(number).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`);
}

module.exports = { MONTHS, daysOf };
