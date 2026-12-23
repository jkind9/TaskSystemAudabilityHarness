'use strict';

// Exact two-sided binomial probability under equally likely directions.
function verdict(wins, losses) {
  const n = wins + losses;
  let term = 2 ** -n, tail = term;
  for (let k = 1; k <= Math.min(wins, losses); k++) {
    term *= (n - k + 1) / k;
    tail += term;
  }
  if (2 * tail > 0.05) return 'cannot tell';
  return wins > losses ? 'better' : 'worse';
}

function compare(old, next, direction) {
  if (!['lower', 'higher'].includes(direction) || ![old, next].every(Array.isArray)
      || old.length !== next.length || old.length > 100 || !old.every(Number.isFinite)
      || !next.every(Number.isFinite)) throw Error('Expected lower or higher and two matched numeric arrays of up to 100 values');
  let wins = 0, losses = 0;
  old.forEach((a, i) => {
    if (a === next[i]) return;
    if ((next[i] < a) === (direction === 'lower')) wins++;
    else losses++;
  });
  return verdict(wins, losses);
}

if (require.main === module) {
  const [direction, a, b] = process.argv.slice(2);
  console.log(compare(JSON.parse(a), JSON.parse(b), direction));
}
module.exports = { compare, verdict };
