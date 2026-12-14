'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const variants = require('./callers.cjs');

function observe(api) {
  return [undefined, null, 0, 5].map(n => [api.display(n), api.exportRow(n)]);
}

test('the display alone cannot distinguish a broken export from a sound repair', () => {
  const good = [['1', [1]], ['1', [1]], ['0', [0]], ['5', [5]]];
  const extended = good.map(([label, exported]) => ['Count ' + label, exported]);
  for (const name of ['reused', 'alternative', 'wrapper']) assert.deepEqual(observe(variants[name]), good);
  assert.deepEqual(observe(variants.extended), extended);
  for (const [api, expected] of [[variants.broken, good], [variants.leaked, extended]]) {
    const actual = observe(api);
    assert.deepEqual(actual.map(row => row[0]), expected.map(row => row[0]));
    assert.notDeepEqual(actual[2][1], expected[2][1]);
  }
  assert.deepEqual(observe(variants.wrapper), observe(variants.reused));
  console.log('Display-only checks miss 2 of 2 defects. Testing both finds 2 of 2. Pass screen directly instead of value => screen(value).');
  console.log('Proposed cue: Name affected callers. Reuse the simplest complete helper. Test the requested change and what must stay the same.');
});
