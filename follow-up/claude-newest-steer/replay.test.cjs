'use strict';
// Acceptance for the newest-steer change, taken from follow-up/study-008/FINDINGS.md: after a burst of
// eight steers the newest reaches the runner within two tool boundaries, unchanged boards add 0 bytes
// before the burst and once the backlog is told, every steer arrives whole exactly once, a note that
// was not written is given again, and holds and cancellations come first. The deployed changes() is
// checked to fail the first rule, so the test shows the bug it guards against.
// Run: node --test follow-up/claude-newest-steer/replay.test.cjs
const test = require('node:test'), assert = require('node:assert/strict');
const { run } = require('./replay.cjs');

test('the deployed changes() loses the newest steer of a burst', () => {
  const r = run('study8', 'current');
  assert.equal(r.newestAt, null);
  assert.equal(r.wholeDelivered, 3);
  assert.equal(r.notes[1].bytes, 0, 'and the next call is silent');
});

for (const variant of ['newest-pending', 'wide']) {
  test(variant + ': the newest steer comes first and nothing is lost or repeated', () => {
    const r = run('study8', variant);
    assert.ok(r.newestAt !== null && r.newestAt <= 2, 'newest at call ' + r.newestAt);
    assert.equal(r.wholeDelivered, r.sent);
    assert.equal(r.duplicates, 0);
    assert.equal(r.unchangedBeforeBytes, 0, 'an unchanged board adds 0 bytes before the burst');
    assert.ok(r.trailingZeros >= 10, 'and 0 bytes once the backlog is told');
    assert.ok(r.cursorMatchesBoard);
  });
  test(variant + ': a hold and a cancellation in a burst come first', () => {
    const r = run('mixed', variant);
    assert.equal(r.holdAt, 1);
    assert.equal(r.cancelAt, 1);
    assert.equal(r.newestAt, 1);
  });
  test(variant + ': a note that was not written is given again', () => {
    assert.equal(run('study8', variant, { interrupt: true }).interruptedRepeated, true);
  });
}

test('newest-pending stays within 1,024 bytes; a steer arriving during the backlog is not held behind it', () => {
  const r = run('trickle', 'newest-pending');
  assert.ok(r.maxBytes <= 1024, r.maxBytes + ' bytes');
  assert.deepEqual(r.laterSteersAt.map(l => l.at), [2, 3, 4]);
});
