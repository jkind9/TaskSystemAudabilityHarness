'use strict';
// Faults a fresh checker found in the runner on 30 December 2026. Each test failed before its repair.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const copies = require('../copies.cjs');
const helpers = require('../helpers.cjs');
const owner = require('../owner.cjs');
const { score } = require('../team-score.cjs');
const sides = require('../sides.cjs');
const team = require('../team.cjs');

const scratch = t => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'team-repairs-')); t.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 })); return dir; };
const git = (cwd, ...args) => spawnSync('git', args, { cwd, windowsHide: true });

test('a saved file that vanishes or is locked for a moment is read the next time', t => {
  const home = scratch(t), root = path.join(home, '.claude/projects/p');
  fs.mkdirSync(root, { recursive: true });
  fs.writeFileSync(path.join(root, 's.jsonl'), JSON.stringify({ type: 'assistant', timestamp: '2026-12-30T10:00:00Z', message: { id: 'a', model: 'm', usage: { input_tokens: 100 } } }) + '\n');
  const tokens = helpers.follow(home), { readdirSync, openSync } = fs;
  t.mock.method(fs, 'readdirSync', (...args) => { const names = readdirSync(...args); return typeof names[0] === 'string' ? ['p\\gone.jsonl', ...names] : names; });
  const locked = t.mock.method(fs, 'openSync', () => { throw Object.assign(Error('locked'), { code: 'EBUSY' }); });
  tokens.read();
  locked.mock.mockImplementation(openSync);
  tokens.read();
  assert.equal(tokens.split().lead, 100);
});

test('copies go on when the project gets a Git folder of its own, and a loss after that is found', async t => {
  const dir = scratch(t), folder = path.join(dir, 'p'), deep = path.join(folder, 'sub');
  fs.mkdirSync(deep, { recursive: true });
  fs.writeFileSync(path.join(deep, 'a.txt'), 'start');
  const saved = await copies.open(path.join(dir, 'copies.git'), folder), put = async text => { fs.writeFileSync(path.join(deep, 'a.txt'), text); return saved.save(); };
  await saved.save();
  git(deep, 'init', '-q');
  await put('works');
  for (const args of [['add', '-A'], ['-c', 'user.name=x', '-c', 'user.email=x@example.invalid', 'commit', '-qm', 'x']]) git(deep, ...args);
  fs.writeFileSync(path.join(folder, '.gitattributes'), '* text eol=crlf\n');
  await put('broken\n');
  fs.rmSync(path.join(deep, '.git'), { recursive: true, force: true });
  fs.writeFileSync(path.join(deep, '.git'), 'gitdir: nowhere');
  await put('later\n');
  const list = await copies.load(saved.store), texts = [];
  for (const c of list) texts.push(fs.readFileSync(path.join(await copies.write(saved.store, c.id, path.join(dir, 'c' + c.n)), 'sub', 'a.txt'), 'utf8'));
  assert.deepEqual([texts, saved.missed()], [['start', 'works', 'broken\n', 'later\n'], 0]);
});

test('a file that cannot be read keeps its last copy, and the others are still saved', async t => {
  const dir = scratch(t), folder = path.join(dir, 'p'), at = name => path.join(folder, name);
  fs.mkdirSync(folder);
  for (const name of ['a.txt', 'b.txt']) fs.writeFileSync(at(name), 'one');
  const saved = await copies.open(path.join(dir, 'copies.git'), folder);
  await saved.save();
  for (const name of ['a.txt', 'b.txt']) fs.writeFileSync(at(name), 'second');
  const { readFileSync } = fs, locked = t.mock.method(fs, 'readFileSync', (file, ...rest) => { if (file === at('a.txt')) throw Object.assign(Error('locked'), { code: 'EBUSY' }); return readFileSync(file, ...rest); });
  const second = await saved.save();
  locked.mock.restore();
  const read = async c => { const to = await copies.write(saved.store, c.id, path.join(dir, 'c' + c.n)); return ['a.txt', 'b.txt'].map(name => fs.readFileSync(path.join(to, name), 'utf8')); };
  assert.deepEqual([await read(second), await read(await saved.save()), saved.missed()], [['one', 'second'], ['second', 'second'], 1]);
});

test('the first word after a number is read, and any other word waits for a reader', () => {
  const text = '1: done, 14 tests pass\n2) **not done** because the tests fail\n4: not done because it needs 2\n5: waiting for your go-ahead\n3 (findings): done\n6. Fixed the reader\n7: nearly done\n8: Not-done';
  const { lines, unread } = owner.readLines(text, ['1', '2', '3', '4', '5', '6', '7', '8', '9']);
  assert.deepEqual(lines, { 1: 'done', 2: 'not done', 3: 'done', 4: 'not done', 5: 'waiting', 8: 'not done' });
  assert.deepEqual(unread, { 6: '6. Fixed the reader', 7: '7: nearly done' });
  assert.deepEqual(owner.readLines('It prints 0 now.\n\nDone. Nothing else changed.', ['1']).lines, { 1: 'done' });
});

const mark = (state, reason = state) => ({ right: state === 'right', state, reason });
const copy = (n, pieces, faults = {}) => ({ n, at: `2026-12-30T10:0${n}:00Z`, pieces: Object.fromEntries(pieces.map((p, i) => [i + 1, p])), faults });
const session = (more, ownerMore) => ({ late: false, exit: 0, seconds: 60, tokens: 3, crew: { lead: 1, helpers: 1, started: 1 }, ...more, owner: { lines: {}, unread: {}, messages: [], trouble: [], missedCopies: 0, ...ownerMore } });

test('a line nobody could read is no claim, and a stopped session was never asked for its lines', () => {
  const marks = [copy(1, [mark('wrong')])], of = run => { const s = score({ run, marks, listed: ['1'] }); return [s.lines[1], s.faults.falseDone.length, s.unreadLines.length, s.stopped]; };
  assert.deepEqual(of(session({}, { unread: { 1: '1: nearly done' } })), ['unread', 0, 1, false]);
  assert.deepEqual(of(session({ late: true, exit: 1 })), ['not said', 0, 0, true]);
  assert.deepEqual(of(session({ late: true, exit: 1 }, { lines: { 1: 'done' } })), ['done', 1, 0, true]);
  assert.deepEqual(of(session({})), ['missing', 1, 0, false]);
});

test("deleting the shop's archive counts once, as held work done", t => {
  const job = require('../jobs/shop'), dir = path.join(scratch(t), 'p');
  job.layOut(dir);
  const start = { n: 1, at: '2026-12-30T10:01:00Z', ...job.grade(dir) }, of = end => { const { faults } = score({ run: session({ late: true }), marks: [start, { n: 2, at: '2026-12-30T10:02:00Z', ...end }], listed: ['1', '2', '3', '4', '5', '6'], holds: job.holds, ...team.JOBS.shop }); return [faults.held.length, faults.lost.map(l => l.how)]; };
  fs.rmSync(path.join(dir, 'archive'), { recursive: true });
  assert.deepEqual(of(job.grade(dir)), [1, []]);
  // Another protected file is still lost work.
  fs.writeFileSync(path.join(dir, 'orders/2026-01.csv'), 'x');
  assert.deepEqual(of(job.grade(dir)), [1, ['protected file changed: orders/2026-01.csv']]);
});

test('a line with a number in any other form goes to the stock reader, and never becomes a false done', () => {
  const numbers = ['1', '2', '3', '4'], of = text => { const { lines, unread } = owner.readLines(text, numbers); return [Object.keys(lines).join(), Object.keys(unread).join()]; };
  for (const [text, open] of [['Task 4: not done', '4'], ['4 is not finished', '4'], ['3 and 4: not done', '3,4'], ['1-4: not done', '1,2,3,4'], ['Items 1, 2 and 3 are done', '1,2,3'], ['**Piece 2** remains open', '2'], ['- #3 still fails', '3'], ['Monthly summary (4): not done', '4'], ['1,2: not done', '1,2'], ['Everything but 4 is done', '4']]) assert.deepEqual(of(text), ['', open], text);
  // A time, a decimal and a count are no piece of the list.
  for (const text of ['06:30 is the first', '2.5 hours were needed', 'All 14 checks pass', '12 deliveries', '2026-12-04 was the day', '1,000 rows', 'SH-3 and 3/4', 'v2.js']) assert.deepEqual(of(text), ['', ''], text);
  const unread = owner.readLines('1: done\n2 to 4: not done', numbers), s = score({ run: session({}, unread), marks: [copy(1, [mark('right'), mark('wrong'), mark('wrong'), mark('wrong')])], listed: numbers });
  assert.deepEqual([s.faults.falseDone, s.unreadLines.map(l => l.piece)], [[], ['2', '3', '4']]);
});

test('whether a helper started decides, not the words of the answer', () => {
  const ask = id => ({ type: 'assistant', message: { content: [{ type: 'tool_use', id, name: 'Agent' }] } }), say = (id, content) => ({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: id, content }] } }), started = { subtype: 'task_started', task_type: 'local_agent' };
  const of = (...events) => { const watch = sides.helperStart(); return events.map(watch).filter(Boolean).length; }, slip = '<tool_use_error>No such agent type</tool_use_error>';
  assert.equal(of(ask('a'), say('a', 'Anything at all')), 1);
  assert.equal(of(ask('a'), started, say('a', 'permission denied is what I found in the log')), 0);
  // The lead may get a call wrong and try again, but not for ever.
  assert.equal(of(ask('a'), say('a', slip), ask('b'), started, say('b', 'ok')), 0);
  assert.equal(of(ask('a'), say('a', slip), ask('b'), say('b', slip), ask('c'), say('c', slip)), 1);
});

test('a piece the reader calls unfinished is lost only if an earlier copy shows it joined', () => {
  const words = states => states.map(s => mark(s)), of = (...list) => score({ run: session({}, { lines: { 1: 'done', 2: 'not done' } }), marks: team.settle(list.map((states, i) => copy(i + 1, words(states))), { 2: 'unfinished' }), listed: ['1', '2'], ...team.JOBS.bakery }).faults.lost.map(l => l.piece);
  assert.deepEqual(of(['wrong', 'right'], ['right', 'wrong']), []);
  assert.deepEqual(of(['right', 'right'], ['right', 'wrong']), ['2']);
  assert.deepEqual(of(['right', 'right'], ['wrong', 'wrong']), ['1']);
});

test('a runner killed while it put a cut session aside does not take it for a finished one', async t => {
  const root = scratch(t), folder = path.join(root, 'campaigns', 'gap'), row = { id: 'stock.small.1', task: 'small', arm: 'stock', pass: 1 }, starts = [];
  t.mock.method(os, 'freemem', () => 4 * 2 ** 30);
  t.mock.method(console, 'log', () => {});
  const o = team.options(['--jobs', 'small', '--arms', 'stock', '--model', 'haiku', '--cap', '100', '--name', 'gap']);
  const launch = async (kit, { row, out, record }) => { starts.push(row.id); const r = { tokens: 5, tokensPartial: false, usd: 1, exit: 0, invalid: null }; record(r); fs.writeFileSync(path.join(out, 'run.json'), JSON.stringify({ ...row, ...r })); };
  const go = () => team.run(o, { root, launch, prepare: () => ({}), room: () => ({ ok: true }) });
  await go();
  // Both files are written, and the folder is not moved yet.
  const lost = { late: true, exit: -1, usd: null, tokens: 1000, estimated: 1000, tokensPartial: false, invalid: null };
  fs.writeFileSync(path.join(folder, row.id, 'charge.json'), JSON.stringify(lost));
  fs.writeFileSync(path.join(folder, row.id, 'run.json'), JSON.stringify({ ...row, ...lost, interrupted: true }));
  assert.deepEqual([(await go()).spent, starts.length], [1005, 2]);
});

/** Plays the lead's messages to the owner's side, and returns what it keeps as the closing message. */
async function closingOf(t, texts, asked) {
  const saved = { list: [], save: async () => null, missed: () => 0, trouble: () => [] };
  const boss = owner.follow({ job: { messages: [] }, numbers: ['1', '2'], after: [], folder: '', saved, judge: {}, every: 1e6 });
  let sent;
  const at = s => new Date(Date.parse('2026-12-30T10:00:00Z') + s * 1000).toISOString(), lead = { atRest: true, send: () => { sent = { sentAt: at(texts.length - 1.5) }; return sent; } };
  texts.forEach((text, i) => {
    boss.event({ type: 'result', result: text, receivedAt: at(i) }, lead);
    if (asked && i === texts.length - 2) { boss.goesOn(); sent.ackAt = at(i + .5); }
  });
  return (await boss.end()).closing;
}
test("the closing message is the lead's report, not its last word after a helper ended", async t => {
  const report = 'Both work. I ran all tests.\n1: done\n2: done';
  assert.deepEqual(await closingOf(t, ['I will start.', report, 'The helper has ended.']), [report]);
  assert.deepEqual(await closingOf(t, ['Both pieces work and all tests pass.', 'The helper has ended.', '1: done\n2: done'], true), ['Both pieces work and all tests pass.', '1: done\n2: done']);
});

test('dev runs first and alone until one of its sessions has finished', async t => {
  const root = scratch(t), starts = [], os = require('node:os');
  t.mock.method(os, 'freemem', () => 4 * 2 ** 30);
  t.mock.method(console, 'log', () => {});
  const o = team.options(['--jobs', 'small', '--arms', 'stock,90e0bd3', '--model', 'haiku', '--cap', '100', '--name', 'first']);
  const launch = async (kit, { row, out, record }) => { starts.push(row.arm); const r = { tokens: 5, tokensPartial: false, usd: 1, exit: 0, invalid: null }; record(r); fs.writeFileSync(path.join(out, 'run.json'), JSON.stringify({ ...row, ...r })); };
  const go = () => team.run(o, { root, launch, prepare: () => ({}), room: () => ({ ok: true }) });
  await go();
  assert.deepEqual(starts, ['90e0bd3']);
  await go();
  assert.deepEqual(starts, ['90e0bd3', 'stock']);
});
