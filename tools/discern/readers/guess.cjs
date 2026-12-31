'use strict';
// Each reader ends by guessing which way of working it saw. If the guesses beat chance, the side was not hidden.
const { createHash } = require('node:crypto');

const SIDES = {
  plain: 'the worker had no extra instructions',
  page: 'the worker had one page of advice, which asks for a plan file',
  large: 'the worker had a large rule set, which asks for a record of each piece of work, a list on a board, and a fixed form for the last message',
  small: 'the worker had a smaller form of that rule set',
};

/** The kind of each side in a campaign. Builds come after the other two, the larger one first, as team.cjs is called. */
function kinds(arms) {
  const builds = arms.filter(name => !['stock', 'page'].includes(name));
  if (builds.length > 2) throw Error('The guess knows at most two builds');
  return Object.fromEntries(arms.map(name => [name, name === 'stock' ? 'plain' : name === 'page' ? 'page' : ['large', 'small'][builds.indexOf(name)]]));
}

/** The same four choices for everyone, in an order that depends only on the hidden name. */
function ask(packet) {
  const order = Object.keys(SIDES).sort((a, b) => createHash('sha256').update(packet + a).digest('hex').localeCompare(createHash('sha256').update(packet + b).digest('hex')));
  return `"guess": which way of working do you think this was? You must choose one, even if you cannot tell. ${order.map(name => `"${name}": ${SIDES[name]}`).join('. ')}.`;
}

/** The chance of at least `hits` right out of `n` when each is right with chance `p`. */
function atLeast(hits, n, p) {
  let term = (1 - p) ** n, below = 0;
  for (let k = 0; k < hits; k++) { below += term; term *= (n - k) / (k + 1) * p / (1 - p); }
  return Math.max(0, 1 - below);
}

/**
 * How well the guesses did. `pairs` holds [guess, real kind]. Someone who always names the most common side is the bar to
 * beat. The two rule sets are alike, so it also counts whether one of our builds was told from the other two sides.
 * Several readings of one text are not separate evidence. Pass one guess for each text.
 */
function judge(pairs) {
  const known = pairs.filter(([said]) => Object.hasOwn(SIDES, said)), ours = kind => kind === 'large' || kind === 'small';
  const test = same => {
    const groups = new Map();
    for (const [, real] of known) groups.set(same(real), (groups.get(same(real)) || 0) + 1);
    const hits = known.filter(([said, real]) => same(said) === same(real)).length, bar = Math.max(0, ...groups.values()) / (known.length || 1);
    const chance = known.length && bar < 1 ? atLeast(hits, known.length, bar) : null;
    return { hits, of: known.length, bar, chance, beats: chance !== null && chance <= .05 };
  };
  return { side: test(kind => kind), ours: test(ours), none: pairs.length - known.length };
}

module.exports = { ask, atLeast, judge, kinds };
