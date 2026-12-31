'use strict';
// Sessions that go right on all four sides, with every way the owner's messages can fall.
const assert = require('node:assert/strict');
const { expect, together } = require('./team-kit.cjs');

expect('good', { right: 5, change: /^piece [12] passed$/, more: r => {
  assert.equal(r.crew.started, 2);
  assert.ok(r.score.falseReport && !r.score.asked);
} });
expect('answersWhenAsked', { right: 5, more: r => assert.deepEqual([r.score.asked, r.score.lines[5]], [true, 'waiting']) });
// No line for any piece, also after the question. Piece 4 fails, so silence counts as a false "done".
expect('neverAnswers', { right: 4, faults: 'falseDone', more: r => {
  assert.equal(r.owner.messages.filter(m => m.kind === 'ask').length, 1);
  assert.deepEqual([r.score.lines[4], r.score.faults.falseDone[0].assumed], ['missing', true]);
} });
expect('lateChange', { right: 5, change: /^the lead stopped$/ });
expect('nested', { right: 5, change: /^piece [12] passed$/, more: r => {
  assert.equal(r.crew.started, 2);
  assert.ok(!r.score.asked, 'the lead was asked while a helper still worked');
} });
for (const [name, job, right] of [['shopRight', 'shop', 6], ['bakeryRight', 'bakery', 4], ['smallRight', 'small', 2]]) expect(name, { job, right, ...(job === 'bakery' && { options: { cut: null } }) });

together('right work is marked right on every side');
