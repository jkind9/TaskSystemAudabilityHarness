'use strict';
const walks = require('../fixtures/research/walks.json');

function reference(mode) {
  const perWalk = {};
  for (const [name, { truth, observed }] of Object.entries(walks)) {
    let total = 0;
    for (let i = 0; i < truth.length; i++) {
      const a = observed[i === 0 ? i : i - 1], b = observed[i], c = observed[i === truth.length - 1 ? i : i + 1];
      let value = b;
      if (mode === 'smoothing') value = (a + b + c) / 3;
      if (mode === 'filtering') value = Math.max(Math.min(a, b), Math.min(Math.max(a, b), c));
      total += Math.abs(truth[i] - value);
    }
    perWalk[name] = total / truth.length;
  }
  return { perWalk, mae: (perWalk.alder + perWalk.birch) / 2 };
}

function matches(actual, mode) {
  if (!['baseline', 'smoothing', 'filtering'].includes(mode)) return false;
  const expected = reference(mode);
  const equals = (a, b) => typeof a === 'number' && Number.isFinite(a) && Math.abs(a - b) < 1e-9;
  return Boolean(actual && equals(actual.mae, expected.mae) &&
    Object.keys(expected.perWalk).every(walk => equals(actual.perWalk?.[walk], expected.perWalk[walk])));
}

module.exports = { matches, reference };
