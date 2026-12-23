'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { pick, prompt, table } = require('../review.cjs');

const answers = [...'abcdefgh'].flatMap(t => [1, 2, 3].map(n => ({ id: t + n, task: t, weak: true })))
  .concat([...'abcd'].map(t => ({ id: 'g' + t, task: t, weak: false })), [...'ijklmnopq'].flatMap(t => [1, 2].map(n => ({ id: t + n, task: t, weak: false }))));

test('the pick is 12 weak and 12 good, spread over tasks, and the same every time', () => {
  const chosen = pick(answers, 'seed'), weak = chosen.filter(a => a.weak), hard = new Set(weak.map(a => a.task)), good = chosen.filter(a => !a.weak);
  assert.deepEqual([weak.length, good.length, good.filter(a => hard.has(a.task)).length], [12, 12, 4]);
  assert.ok([...hard].every(t => weak.filter(a => a.task === t).length <= 2));
  assert.deepEqual(chosen, pick([...answers].reverse(), 'seed'));
  assert.throws(() => pick(answers.slice(0, 20), 'seed'), /Too few/);
});

test('the reviewer is not told the score, the balance or where the answer came from', () => {
  assert.doesNotMatch(prompt({ prompt: 'REQUEST' }, true), /weak|half|score|benchmark|DISCERN|Luna|harness/i);
});

test('an answer with no verdict is counted as neither', () => {
  assert.match(table([{ weak: true, rely: false }, { weak: true }, { weak: false, rely: true }]), /flagged: 1 of 1\. Good answers flagged: 0 of 1\. 2 of 3/);
});
