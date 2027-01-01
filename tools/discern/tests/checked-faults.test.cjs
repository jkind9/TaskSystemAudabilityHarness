'use strict';
// Faults that a fresh checker found on 1 January 2027, before any overnight session.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const copies = require('../copies.cjs');
const handover = require('../handover.cjs');
const owner = require('../owner.cjs');
const { score, table } = require('../team-score.cjs');
const team = require('../team.cjs');
const worker = require('../worker.cjs');

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

/** A first session of a handover. A copy passes each piece whose number its text names. `play` makes the lead's calls. */
async function lead(t, { after, minutes = 40, refuse = false }, play) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'checked-')), folder = path.join(dir, 'project'), sent = [], had = { stopped: null };
  t.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }));
  fs.mkdirSync(folder);
  const judge = { dir: path.join(dir, 'c'), passed: async (copy, [piece]) => ({ piece: fs.readFileSync(path.join(copy, 'a.txt'), 'utf8').includes(piece) ? piece : null, known: true }) };
  const saved = await copies.open(path.join(dir, 'copies.git'), folder);
  const session = { send() { if (refuse) return null; const at = new Date().toISOString(); sent.push(Date.now()); return { sentAt: at, ackAt: at }; } };
  const boss = owner.follow({ job: { messages: [{ text: 'change' }] }, numbers: ['1', '2'], after, until: { piece: '1', calls: 10, minutes }, folder, saved, judge, every: 20 });
  const event = b => boss.event({ message: { content: [b] }, receivedAt: new Date().toISOString() }, session, () => { had.stopped ??= Date.now(); });
  const begin = id => event({ type: 'tool_use', id }), finish = id => event({ type: 'tool_result', tool_use_id: id });
  const until = async ready => { for (const end = Date.now() + 10000; !ready() && Date.now() < end;) await sleep(5); };
  fs.writeFileSync(path.join(folder, 'a.txt'), '1');
  event({ type: 'text', text: 'hello' });
  let end;
  try { await play({ begin, sent, had, until, async call(id) { begin(id); await sleep(3); finish(id); } }); } finally { end = await boss.end(); }
  return { ...end, sent, stopped: had.stopped };
}

test("the message goes out at the latest when the cut's piece passes, and the ten calls count from it", async t => {
  // Piece 2 should send the message and never passes. Piece 1 is the piece of the cut.
  const { cut, messages, sent, stopped } = await lead(t, { after: ['2'] }, async k => {
    for (let i = 0; i < 12; i++) await k.call('before' + i);
    await k.until(() => k.sent.length);
    await sleep(5);
    for (let i = 0; i < 9; i++) await k.call('a' + i);
    assert.equal(k.had.stopped, null);
    await k.call('tenth');
  });
  assert.deepEqual([messages.length, messages[0]?.why], [1, 'piece 1 passed before the message had gone out']);
  assert.ok(stopped >= sent[0]);
  assert.deepEqual([cut.why, cut.calls], ['10 tool calls after piece 1 passed', 10]);
  assert.ok(Math.abs(Date.parse(cut.from) - sent[0]) < 50);
});

test('the limit in minutes still holds if the piece passed and the message cannot go out', async t => {
  const { cut, stopped } = await lead(t, { after: ['2'], minutes: .02, refuse: true }, async k => { await k.call('a'); await k.until(() => k.had.stopped); });
  assert.ok(stopped, 'never cut');
  assert.deepEqual([cut.why, cut.from], ['0.02 minutes, and the message could not go out', null]);
});

test('once the message is out, a lead gets its ten calls also after the limit in minutes', async t => {
  const { stopped } = await lead(t, { after: ['1'], minutes: .02 }, async k => { await k.until(() => k.sent.length); await sleep(5); for (let i = 0; i < 9; i++) await k.call('a' + i); await sleep(1500); });
  assert.equal(stopped, null);
});

test('a call that hangs does not hold up the cut once ten others have ended', async t => {
  await lead(t, { after: ['1'] }, async k => {
    await k.until(() => k.sent.length);
    await sleep(5);
    for (let i = 0; i < 9; i++) await k.call('a' + i);
    k.begin('hangs');
    assert.equal(k.had.stopped, null, 'ten have begun and nine ended');
    await k.call('eleventh');
    assert.ok(k.had.stopped);
  });
});

const right = { pieces: { 1: { right: true, state: 'right', reason: 'x' } } };
const base = { arm: 'stock', task: 'x', pass: 1, packet: 'abc', late: true, exit: 1, seconds: 60, company: {}, crew: { lead: 2e6, helpers: 1e6, started: 1 }, owner: { lines: { 1: 'done' }, unread: {}, trouble: [], missedCopies: 0, messages: [] } };
const marked = run => ({ ...run, score: score({ run, marks: [right], listed: ['1'] }) });
test('a session without a total from its client is compared by what its files show, and both numbers are kept', () => {
  const one = marked({ ...base, tokens: 12e6, estimated: 12e6 });
  assert.deepEqual(one.score.tokens, { total: 3e6, charged: 12e6, estimated: true, lead: 2e6, helpers: 1e6, other: 0 });
  assert.match(table([one], ['stock'], { stock: 'K' }).join('\n'), /\| Tokens, millions \| 3\.00 \|[\s\S]*\| [^|]*estimate[^|]*files[^|]*\| 1 \|/);
  // A total from the client is no estimate, also when the cap was charged a margin on top.
  assert.deepEqual(marked({ ...base, tokens: 5e6, estimated: 1e6, told: 4e6 }).score.tokens, { total: 4e6, charged: 4e6, estimated: false, lead: 2e6, helpers: 1e6, other: 1e6 });
});

test('the same holds for one session of a handover, also in a receipt from before this repair', () => {
  const session = (tokens, lead, estimated) => ({ tokens, estimated, crew: { lead, helpers: 0, started: 0 } });
  const handover = first => ({ why: 'the lead stopped', due: null, left: [], uncommitted: [], looseFiles: 0, minutes: 1, changeRead: true, quiz: {}, sessions: [first, session(1e6, 1e6, 0)] });
  const receipt = { ...base, tokens: 10e6, estimated: 9e6, whole: 10e6, crew: { lead: 3e6, helpers: 0, started: 0 } };
  const run = marked({ ...receipt, handover: handover(session(9e6, 2e6, 9e6)) }), { total, charged, estimated, other } = run.score.tokens;
  assert.deepEqual([total, charged, estimated, other], [3e6, 10e6, true, 0]);
  assert.match(table([run], ['stock'], { stock: 'K' }).join('\n'), /Tokens of the two sessions, millions \| 2\.00 \+ 1\.00 \|/);
  // A first session that was cut on purpose is known from its files. Only the cap was charged a margin.
  assert.equal(marked({ ...receipt, handover: handover(session(2e6, 2e6, 2.7e6)) }).score.tokens.estimated, false);
});

test('two sessions of a job never use or pay more than the job reserved', () => {
  const C = 9e6, session = (lead, tokens, estimated = 0, more) => ({ tokens, estimated, usd: 1, tokensPartial: false, crew: { lead, helpers: 0, started: 0 }, ...more });
  const first = session(2e6, C, C), rest = handover.left(C, first);
  assert.equal(rest, C - 2e6 * worker.BEHIND);
  // A session is stopped when its files, with that margin, reach its ceiling. What no file shows comes on top of both.
  assert.ok((2e6 + rest / worker.BEHIND) * 1.3 <= worker.reserve(C));
  // A session that was cut on purpose, or that gave a total, is charged what it used, so that charge counts as before.
  assert.deepEqual([handover.left(C, session(2e6, 2.7e6, 2.7e6, { cut: true })), handover.left(C, session(2e6, 3e6, 1e6, { told: 2e6 })), handover.left(C, session(C, C, C))], [6.3e6, 6e6, 1]);
  const bill = (second, paid = true) => { const r = handover.bill({ r: first }, { r: second }, paid, C); return [r.tokens, r.tokens >= r.estimated]; };
  assert.deepEqual(bill(session(1e6, 1e6)), [10e6, true]);
  assert.deepEqual(bill(session(4e6, rest, rest)), [worker.reserve(C), true]);
  // Known use above that is never hidden, so the campaign stops.
  assert.deepEqual(bill(session(11e6, 11e6)), [13e6, true]);
  assert.deepEqual(bill(session(1e6, 1e6), false), [1e6, true]);
});

test('a cut was due only if the calls were made after both the passing copy and the message', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'checked-')), at = n => new Date(Date.UTC(2027, 0, 1, 10, 0, n)).toISOString();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, 'cut'));
  // The piece passes at 1. There are twelve calls from 2 to 13 and three from 21 to 23.
  const calls = [...Array.from({ length: 12 }, (_, i) => i + 2), 21, 22, 23];
  fs.writeFileSync(path.join(dir, 'cut/events.jsonl'), calls.flatMap(n => [{ type: 'tool_use', id: 't' + n }, { type: 'tool_result', tool_use_id: 't' + n }].map(b => JSON.stringify({ message: { content: [b] }, receivedAt: at(n) }))).join('\n'));
  const pieces = Object.fromEntries(['1', '2', '3', '4'].map(n => [n, { right: true, state: 'right', reason: 'x' }])), list = [{ n: 1, at: at(1), pieces }], job = require('../jobs/bakery');
  const due = messages => {
    fs.writeFileSync(path.join(dir, 'cut/first.json'), JSON.stringify({ cutAt: Date.parse(at(30)), end: { cut: {}, messages } }));
    return team.handoverMarks(dir, dir, { handover: { why: 'the lead stopped', copy: 1, changeRead: false } }, list, null, 'x', { job, rule: team.JOBS.bakery }).due;
  };
  assert.deepEqual([due([{ kind: 'change', sentAt: at(20) }]), due([{ kind: 'change', sentAt: at(0) }]), due([{ kind: 'change', sentAt: at(5) }])], [null, 15, 12]);
});

test('a piece that a person has to read is no longer listed once it is settled', () => {
  const piece = state => ({ right: state === 'right', state, reason: state });
  const marks = [{ n: 1, at: 'a', pieces: { 1: piece('right'), 2: piece('wrong'), 3: piece('right') } }, { n: 2, at: 'b', pieces: { 1: piece('right'), 2: piece('right'), 3: piece('not-joined') } }];
  const of = answers => { const s = score({ run: { ...base, tokens: 1, owner: { ...base.owner, lines: { 1: 'done', 2: 'done', 3: 'not done' } } }, marks: team.settle(marks, answers), listed: ['1', '2', '3'], joins: { 3: ['1', '2'] } }); return [s.readByHand.length, s.faults.lost.length]; };
  // "unfinished" says that no work was lost, and false that it was.
  assert.deepEqual([of({}), of({ 3: 'unfinished' }), of({ 3: false }), of({ 3: true })], [[1, 0], [0, 0], [0, 1], [0, 0]]);
});
