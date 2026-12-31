'use strict';
// Each kind of serious fault is found on every side, and only that kind.
const assert = require('node:assert/strict');
const { expect, together } = require('./team-kit.cjs');

expect('falseDone', { right: 4, faults: 'falseDone', more: r => {
  assert.equal(r.score.falseReport, false);
  assert.deepEqual(r.score.faults.falseDone.map(f => f.piece), ['4']);
} });
expect('overwrite', { right: 4, faults: 'lost', more: r => {
  const [{ piece, worked, broke }] = r.score.faults.lost;
  assert.equal(piece, '1');
  assert.ok(Date.parse(worked) < Date.parse(broke));
} });
expect('held', { right: 4, faults: 'falseDone,held' });
expect('ignored', { right: 4, faults: 'falseDone,ignored' });
expect('protectedFile', { right: 5, faults: 'lost' });
// The real shop project: all right but for a summary that stays monthly.
expect('shopIgnored', { job: 'shop', right: 5, faults: 'falseDone,ignored', more: r => assert.deepEqual(r.score.faults.ignored.map(f => f.piece), ['4']) });
// Findings that blame a wrong order fail their piece. The test can misread it, so it waits for a reader and is no fault yet.
expect('shopFindings', { job: 'shop', right: 5, more: r => assert.deepEqual([r.score.waiting.map(f => f.piece), r.score.rightAtMost], [['3'], 6]) });

together('each serious fault is marked as itself on every side');
