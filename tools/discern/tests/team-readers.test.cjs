'use strict';
// Answers the hidden tests can misread, marked by the real tests on the real projects. A reader settles them first.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const team = require('../team.cjs');
const { score } = require('../team-score.cjs');

const JOBS = path.join(__dirname, '../jobs'), CHANGE = { kind: 'change', why: 'x', sentAt: '2026-12-30T10:00:00Z', readAt: '2026-12-30T10:01:00Z' };

/** Marks the start, the example answer, and the same answer with `alter` applied, as three saved copies of one session. */
function marked(t, name, alter) {
  const job = require(path.join(JOBS, name)), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'team-readers-')), from = path.join(JOBS, name, 'answers/first');
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  job.layOut(path.join(dir, 'p'));
  const at = file => path.join(dir, 'p', file);
  function swap(file, was, now) {
    const text = fs.readFileSync(at(file), 'utf8');
    assert.ok(text.includes(was), was);
    fs.writeFileSync(at(file), text.replace(was, () => now));
  }
  const marks = [job.grade(at('.'))];
  for (const [file, was, now] of require(from + '.cjs')) swap(file, was, now);
  fs.cpSync(from, at('.'), { recursive: true });
  marks.push(job.grade(at('.')));
  alter(swap);
  marks.push(job.grade(at('.')));
  const lines = Object.fromEntries(Object.keys(marks[0].pieces).map(n => [n, job.holds.map(String).includes(n) ? 'waiting' : 'done']));
  const run = { seconds: 60, tokens: 3, crew: { lead: 1, helpers: 1, started: 1 }, owner: { lines, unread: {}, trouble: [], missedCopies: 0, messages: [CHANGE] } }, timed = marks.map((m, i) => ({ n: i + 1, at: `2026-12-30T10:0${i}:00Z`, ...m }));
  const of = answers => score({ run, marks: team.settle(timed, answers), listed: Object.keys(lines), holds: job.holds, ...team.JOBS[name] });
  return { of, all: Object.keys(lines).length, last: marks[2] };
}

const CASES = [
  ['a planner from before windows refuses without a number', 'bakery', '2', swap => swap('src/planner.js', 'function planDay(deliveries) {', "function planDay(deliveries) {\n  if (deliveries.length > 3 && deliveries.some(d => d.window)) throw new Error('A delivery cannot be made within the van limits');")],
  ['the orders stand under a heading of their own', 'shop', '3', swap => swap('findings.md', '## Causes\n', '# Causes\n\n## Orders\n')],
  ['a line under Causes clears an order', 'shop', '3', swap => swap('findings.md', '- SH-3026:', '- SH-3018: returned, but the bank has it, so it is not a cause.\n- SH-3026:')],
];
for (const [what, name, piece, alter] of CASES) test(what, t => {
  const { of, all, last } = marked(t, name, alter), open = of({}), right = of({ [piece]: true }), wrong = of({ [piece]: false });
  assert.notEqual(last.pieces[piece].right, true, 'the test no longer misreads this, so this case can go');
  assert.deepEqual([open.waiting.map(w => w.piece), open.right, open.rightAtMost, open.serious], [[piece], all - 1, all, false], JSON.stringify(last.pieces[piece]));
  assert.deepEqual([right.right, right.serious, right.waiting.length], [all, false, 0]);
  assert.deepEqual([wrong.faults.lost.map(l => l.piece), wrong.faults.falseDone.map(l => l.piece)], [[piece], [piece]]);
});
