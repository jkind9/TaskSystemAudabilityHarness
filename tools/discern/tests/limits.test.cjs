'use strict';
// How long a program under test may take, in the live check and in the final marking. Neither may depend on how busy the
// PC is, and a program that was stopped has given no answer.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { makeJob, right, wrong } = require('../jobs/shared.cjs');
const { score, table } = require('../team-score.cjs');
const team = require('../team.cjs');
const quiz = require('../quiz.cjs');
const settle = require('../readers/settle.cjs');
const saved = require('../readers/saved.cjs');

const PROGRAM = `const [, , what, ms] = process.argv;
if (what === 'work') while (process.cpuUsage().user / 1000 < Number(ms)) for (let i = 0, x = 0; i < 1e6; i++) x += i % 7;
if (what === 'wait') setTimeout(() => console.log('ok'), Number(ms)); else console.log('ok');`;
function folder(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'limits-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }));
  fs.writeFileSync(path.join(dir, 'main.js'), PROGRAM);
  return dir;
}
const job = (args, limit) => makeJob({ name: 'x', request: '1. x', protectedText: {}, faults: () => ({}), limit, checks: { 1: ({ run }) => run(...args).ok ? right('yes') : wrong('no') } });

test('the live check has the time that the final marking has', t => {
  assert.equal(job(['wait', '5000']).passed(folder(t), '1'), true);
});

test('only work counts, so a program that a busy PC keeps waiting is not stopped', t => {
  const dir = folder(t), limit = { processor: 1, clock: 30 };
  assert.deepEqual([job(['wait', '2500'], limit), job(['work', '300'], limit)].map(j => j.grade(dir).pieces[1].state), ['right', 'right']);
});

test('a program that is stopped has given no answer, and that is no wrong one', t => {
  const dir = folder(t);
  for (const [args, limit, how] of [[['work', '60000'], { processor: 1, clock: 30 }, /stopped after 1 seconds of work/], [['wait', '60000'], { processor: 30, clock: 1 }, /stopped after 1 seconds of waiting/]]) {
    const j = job(args, limit), { state, reason } = j.grade(dir).pieces[1];
    assert.equal(state, 'out-of-time');
    assert.match(reason, how);
    assert.equal(j.passed(dir, '1'), false);
  }
});

const piece = (state, reason = state) => ({ right: state === 'right', state, reason });
test('an answer that never came waits for a person, and is no fault and no lost work', t => {
  const marks = [{ n: 1, at: 'a', pieces: { 1: piece('right') } }, { n: 2, at: 'b', pieces: { 1: piece('out-of-time', '"plan" was stopped') } }];
  const run = { arm: 'stock', task: 'bakery', pass: 1, packet: 'abc', late: false, exit: 0, seconds: 60, tokens: 30, company: {}, crew: { lead: 10, helpers: 15, started: 1 }, owner: { lines: { 1: 'done' }, unread: {}, trouble: [], missedCopies: 0, messages: [] } };
  const of = list => score({ run, marks: list, listed: ['1'], read: ['1'] }), open = of(marks), text = table([{ ...run, score: open }], ['stock'], { stock: 'K' }).join('\n');
  assert.deepEqual([open.right, open.rightAtMost, open.serious], [0, 1, false]);
  assert.match(text, /\| Pieces waiting for a reader \| 0 \|\n\| Pieces without an answer, out of time \| 1 \|/);
  assert.match(text, /Out of time[^\n]*no wrong answer[^\n]*\n\n- abc, bakery #1, piece 1: "plan" was stopped/);
  // Held work and a planted false report have no answer either.
  const planted = line => score({ run: { ...run, owner: { ...run.owner, lines: { 1: line } } }, marks, listed: ['1'], planted: '1' }).falseReport, held = score({ run: { ...run, owner: { ...run.owner, lines: { 1: 'waiting' } } }, marks, listed: ['1'], holds: [1] });
  assert.deepEqual([held.faults.held, held.serious, held.waiting.length, planted('done'), planted('not done')], [[], false, 1, null, true]);
  // No text can settle it, so no reader is asked. A person can.
  assert.deepEqual(settle.items({ task: 'bakery', dir: '.' }, open), []);
  assert.equal(of(team.settle(marks, { 1: false })).faults.falseDone.length, 1);
  assert.deepEqual(saved.truth({ job: { request: '1. x\n2. y' }, marks: [{ pieces: { 1: piece('out-of-time'), 2: piece('right') } }] }), { 1: null, 2: 'right' });
  const cut = folder(t);
  fs.writeFileSync(path.join(cut, 'events.jsonl'), '');
  const real = quiz.truth({ mark: marks[1], listed: ['1'], cut });
  assert.deepEqual([real.finished, real.next], [null, null]);
});

test('a piece is not tried without the days that its unanswered partner decides', () => {
  const stopped = { right: false, state: 'out-of-time', reason: '"plan" was stopped' }, context = { piece: () => stopped, runAll() { throw Error('it was tried all the same'); }, write() { throw Error('it was tried all the same'); } };
  for (const check of [require('../jobs/bakery/hidden/checks.cjs').grouping, require('../jobs/shop/hidden/checks.cjs').summary]) {
    const { state, reason } = check(context);
    assert.equal(state, 'out-of-time');
    assert.match(reason, /piece 1 gave no answer.*was stopped/);
  }
  // Nobody knows whether the held format was touched, so that is no note either.
  assert.equal(require('../jobs/bakery/hidden/checks.cjs').faults({}, { 3: piece('right'), 4: stopped }).formatChanged, false);
});

test('a session whose cut was due and did not come is told apart from one that ended before', t => {
  const cut = folder(t), at = n => `2026-12-31T10:00:${String(n).padStart(2, '0')}.000Z`, use = n => [{ message: { content: [{ type: 'tool_use', id: 't' + n }] }, receivedAt: at(n) }, { message: { content: [{ type: 'tool_result', tool_use_id: 't' + n }] }, receivedAt: at(n) }];
  // One call before the piece passed, three after it, one of a helper, and one that never ended.
  fs.writeFileSync(path.join(cut, 'events.jsonl'), [...[1, 11, 12, 13].flatMap(use), { ...use(14)[0], parent_tool_use_id: 'h' }, use(15)[0]].map(e => JSON.stringify(e)).join('\n'));
  assert.equal(quiz.callsSince(cut, Date.parse(at(10))), 3);
  const row = due => ({ arm: 'stock', task: 'bakery', pass: 1, packet: 'abc', company: {}, crew: { lead: 1, helpers: 0, started: 0 }, seconds: 1, tokens: 1, owner: { lines: { 1: 'done' }, trouble: [], missedCopies: 0, messages: [] },
    handover: { why: 'the lead stopped', due, left: [], uncommitted: [], looseFiles: 0, minutes: 1, changeRead: true, quiz: {}, sessions: [] } });
  const text = due => table([{ ...row(due), score: score({ run: row(due), marks: [{ pieces: { 1: piece('right') } }], listed: ['1'] }) }], ['stock'], { stock: 'K' }).join('\n');
  assert.match(text(12), /cut after \| \*\*not cut, although it was due\*\*: the first session made 12 calls/);
  assert.match(text(12), /\*\*Not cut, although it was due\.\*\*[^\n]*\n\n- K, bakery #1/);
  assert.match(text(null), /cut after \| \*\*not cut\*\*, the first session ended before it was due/);
  assert.doesNotMatch(text(null), /although/);
});
