'use strict';
// Sessions that are killed, stopped by the clock, or stopped because their helpers used too much.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { expect, together } = require('./team-kit.cjs');
const worker = require('../worker.cjs');

// Neither session below can report everything itself. What the scripted client used is known from the files it saved.
const used = folder => fs.readdirSync(path.join(folder, 'chat'), { recursive: true }).filter(f => f.endsWith('.jsonl')).flatMap(f => fs.readFileSync(path.join(folder, 'chat', f), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)))
  .filter(e => e.type === 'assistant').reduce((all, e) => all.set(e.message.id, Object.values(e.message.usage).reduce((a, b) => a + b, 0)), new Map());
const spent = (r, folder) => [...used(path.join(folder, r.id)).values()].reduce((a, b) => a + b, 0);
function late(r, { folder }) {
  // It was never asked for its lines, so silence is no claim.
  assert.deepEqual([r.score.stopped, r.score.lines[1], r.score.faults.falseDone], [true, 'not said', []]);
  assert.ok(r.late && r.estimated > 0 && r.tokensPartial === false);
  assert.equal(r.crew.lead + r.crew.helpers, spent(r, folder));
  assert.ok(r.tokens > spent(r, folder), 'charged the high end');
}
// It never gives a total, so it is charged everything it was allowed.
expect('killed', { right: 1, options: { minutes: .1 }, more: (r, at) => { late(r, at); assert.equal(r.tokens, 3e6); assert.deepEqual([r.score.tokens.total, r.score.tokens.charged, r.score.tokens.estimated], [spent(r, at.folder), 3e6, true]); } });
expect('crashed', { right: 1, stop: 'unknown token spend', more: r => assert.deepEqual([r.late, r.tokens, r.tokensPartial, r.estimated], [false, 3e6, true, 3e6]) });
// These end within a second or two, long before the clock, and the report names them.
const named = (r, { folder }) => { assert.ok(r.seconds < 10 && r.tokens < 3e5, `${r.seconds} s, ${r.tokens} tokens`); assert.match(fs.readFileSync(path.join(folder, 'report.md'), 'utf8'), /Not counted\. The campaign stopped/); };
expect('noHelpers', { invalid: /^the session was offered no helpers$/, more: (r, at) => { named(r, at); assert.equal(spent(r, at.folder), 0, 'stopped before the first reply'); } });
expect('helperRefused', { invalid: /^the first helper did not start: .*Nothing came of it/, more: named });
expect('wrongHelper', { invalid: /^a helper started on claude-opus-5-5$/, more: named });
expect('cutByClock', { right: 1, options: { minutes: .1 }, more: late });
// Its total also holds 28% that no file shows, the most seen in a saved session.
expect('heavyHelpers', { right: 1, options: { ceiling: 2e6 }, more: (r, at) => {
  late(r, at);
  assert.ok(r.tokens > 1.25 * spent(r, at.folder), 'the unseen part is charged');
  assert.ok(r.over && r.crew.helpers > 5 * r.crew.lead);
  assert.ok(r.crew.lead + r.crew.helpers < 2e6 && r.tokens <= worker.reserve(2e6), 'used more than it reserved');
} });

together('a stopped session is charged for the lead and every helper');
