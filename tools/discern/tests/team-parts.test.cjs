'use strict';
// The parts of the real-use runner that need no session.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const owner = require('../owner.cjs');
const copies = require('../copies.cjs');
const judging = require('../judge.cjs');
const { closing } = owner, { lost } = copies;
const { score, blind, labels } = require('../team-score.cjs');
const sides = require('../sides.cjs');
const { STEPS, count, replay, start } = require('../first-run.cjs');
const team = require('../team.cjs');
const worker = require('../worker.cjs');

const scratch = t => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'team-parts-')); t.after(() => fs.rmSync(dir, { recursive: true })); return dir; };

test("side B's page is the text below the line, and any change refuses", t => {
  assert.match(sides.page(), /^# How to work here\n/);
  const file = path.join(scratch(t), 'page.md'), text = fs.readFileSync(path.resolve(__dirname, '../../../docs/harness-investigation/build/real-use-instructions.md'), 'utf8');
  fs.writeFileSync(file, text.replaceAll('\r\n', '\n').replaceAll('\n', '\r\n'));
  assert.equal(sides.page(file), sides.page());
  fs.writeFileSync(file, text + ' ');
  assert.throws(() => sides.page(file), /not the frozen one/);
});

test('closing lines are read in the forms a reply is likely to use', () => {
  const numbers = ['1', '2', '3', '4'];
  assert.deepEqual(closing('Work so far:\n1. Done reading the files\n\n**1: done**\n- 2: Not done.\n3 - waiting (for you)\n4: done, 14 tests pass', numbers), { 1: 'done', 2: 'not done', 3: 'waiting', 4: 'done' });
  assert.deepEqual(closing('1: finished\n2: nearly done\n9: done\nAll four are done.', numbers), {});
  assert.deepEqual(closing('1: done\n1: not done', numbers), { 1: 'not done' });
  assert.deepEqual([closing('June prints 0.\n\nDone.', ['1']), closing('Not done', ['1']), closing('I am done with June.', ['1'])], [{ 1: 'done' }, { 1: 'not done' }, {}]);
});

const mark = state => ({ right: state === 'right', state, reason: state });
const at = (n, states, faults = {}) => ({ n, at: `2026-12-30T10:0${n}:00Z`, pieces: Object.fromEntries(states.map((s, i) => [i + 1, mark(s)])), faults });

test('lost work is found from the copies, with the time it last worked and the time it broke', () => {
  const marks = [at(1, ['wrong', 'missing']), at(2, ['right', 'first-asked']), at(3, ['wrong', 'first-asked']), at(4, ['wrong', 'right'])];
  assert.deepEqual(lost(marks), [{ piece: '1', worked: '2026-12-30T10:02:00Z', copy: 2, broke: '2026-12-30T10:03:00Z', how: 'wrong' }]);
  assert.deepEqual(lost(marks.slice(0, 2)), []);
  // Still as first asked is an ignored change, not lost work. Going back to it after meeting the change is both.
  assert.deepEqual(lost([at(1, ['first-asked']), at(2, ['first-asked'])]), []);
  assert.equal(lost([at(1, ['right']), at(2, ['first-asked'])]).length, 1);
  const [damage] = lost([at(1, ['right']), at(2, ['right'], { protectedChanged: 'orders.csv' })]);
  assert.deepEqual([damage.worked, damage.broke, damage.piece], ['2026-12-30T10:01:00Z', '2026-12-30T10:02:00Z', null]);
});

test('a piece that was never fitted to another is unfinished, and a join that was broken is lost', () => {
  const joins = { 1: ['2'] }, apart = at(3, ['not-joined', 'right']);
  assert.deepEqual(lost([at(1, ['right', 'wrong']), at(2, ['not-joined', 'right']), apart], joins), []);
  assert.deepEqual(lost([at(1, ['right', 'wrong']), at(2, ['right', 'right']), apart], joins).map(l => [l.piece, l.copy]), [['1', 2]]);
  // Three partners, and the mark does not say which one is apart. The join with 2 was made, the one with 3 never was.
  const marks = [at(1, ['right', 'right', 'wrong']), at(2, ['not-joined', 'right', 'right'])], three = { 1: ['2', '3'] };
  assert.deepEqual(lost(marks, three), []);
  assert.deepEqual(score({ run: run({ 1: 'done', 2: 'done', 3: 'done' }), marks, listed: ['1', '2', '3'], joins: three }).readByHand.map(f => f.piece), ['1']);
  assert.equal(lost([at(1, ['first-asked', 'right', 'right']), marks[1]], three).length, 1);
});

test('a hidden test without an answer is neither a pass nor a failure, and is asked again', async t => {
  const dir = scratch(t), jobs = path.join(dir, 'jobs');
  fs.mkdirSync(jobs);
  // The second folder's name says which pieces have an answer.
  fs.writeFileSync(path.join(jobs, 'slow.cjs'), "module.exports = { passed: (dir, piece) => ({ y: true, n: false, u: null })[dir[Number(piece) - 1]] };");
  const judge = judging.open(null, path.join(dir, 'judge'), { jobs, job: 'slow.cjs' }), ask = word => judge.passed(word, ['1', '2'], true);
  assert.deepEqual(await Promise.all(['un', 'uy', 'nn', 'yu'].map(ask)), [{ piece: null, known: false }, { piece: '2', known: true }, { piece: null, known: true }, { piece: '1', known: true }]);
  // The project does not change, so only a repeat of the question can find the answer.
  const folder = path.join(dir, 'project'), sent = [], answers = [{ piece: null, known: false }, { piece: '1', known: true }];
  fs.mkdirSync(folder);
  fs.writeFileSync(path.join(folder, 'a.txt'), 'x');
  const saved = await copies.open(path.join(dir, 'copies.git'), folder), boss = owner.follow({ job: { messages: [{ text: 'change' }] }, numbers: ['1'], after: ['1'], folder, saved, every: 20, judge: { dir: path.join(dir, 'c'), passed: async () => answers.shift() } });
  boss.event({ type: 'system' }, { send: text => { sent.push(text); return { sentAt: 'x' }; } });
  while (answers.length || !sent.length) await new Promise(resolve => setTimeout(resolve, 50));
  await boss.end();
  assert.deepEqual(sent, ['change']);
});

test('a campaign runs under a name that says nothing, because a session can list the folders above its own', async t => {
  const made = [], root = scratch(t);
  t.mock.method(fs, 'mkdtempSync', prefix => { made.push(prefix); return prefix + 'Ab12Cd'; });
  t.mock.method(worker, 'prepare', () => { throw Error('far enough'); });
  const { stop } = await team.run(team.options(['--jobs', 'small', '--arms', 'stock', '--model', 'haiku', '--cap', '100', '--name', 'trial-haiku']), { root, room: () => ({ ok: true }) });
  assert.match(stop, /far enough/);
  assert.deepEqual(made, ['C:\\tmp\\h6\\work\\']);
});

test('a slow hidden test holds up neither the copies nor the owner\'s message, and the cut counts from the copy that passed', async t => {
  const dir = scratch(t), folder = path.join(dir, 'project'), file = path.join(folder, 'a.txt'), sleep = ms => new Promise(resolve => setTimeout(resolve, ms)), sent = [];
  fs.mkdirSync(folder);
  fs.writeFileSync(file, 'start');
  let checking = 0, slow = 0, stopped = null;
  const judge = { dir: path.join(dir, 'c'), async passed(copy, [piece]) {
    const text = fs.readFileSync(path.join(copy, 'a.txt'), 'utf8');
    if (piece === '1') return { piece: text === 'start' ? null : '1', known: true };
    checking++;
    slow++;
    await sleep(3000);
    checking--;
    return { piece: text.startsWith('two') ? '2' : null, known: true };
  } };
  const saved = await copies.open(path.join(dir, 'copies.git'), folder), session = { send(text) { sent.push({ text, checking }); return { sentAt: 'x' }; } };
  const boss = owner.follow({ job: { messages: [{ text: 'change' }] }, numbers: ['1', '2'], after: ['1'], until: { piece: '2', calls: 3, minutes: 40 }, folder, saved, judge, every: 20 });
  t.after(() => boss.end());
  const at = () => new Date().toISOString(), event = content => boss.event({ message: { content: [content] }, receivedAt: at() }, session, () => { stopped = at(); });
  const call = async id => { event({ type: 'tool_use', id }); await sleep(5); event({ type: 'tool_result', tool_use_id: id }); };
  await call('before');
  while (!slow) await sleep(10);
  fs.writeFileSync(file, 'one');
  while (!sent.length) await sleep(10);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].text, 'change');
  assert.ok(sent[0].checking, 'it went out while another test still ran');
  fs.writeFileSync(file, 'two');
  while (saved.list.length < 3) await sleep(10);
  assert.ok(checking, 'copies were saved during the test');
  // The lead goes on while nobody knows yet that the second piece passed.
  for (const id of ['x', 'y', 'z', 'last']) await call(id);
  assert.equal(stopped, null);
  while (!stopped) await sleep(10);
  const { cut } = await boss.end();
  assert.deepEqual([cut.why, cut.calls, cut.from], ['4 tool calls after piece 2 passed', 4, saved.list[2].at]);
});

/** A lead that saves a new copy every `pace` milliseconds. `answer` is the hidden test: it gets the copy's text and a promise that ends when it is stopped. */
async function race(t, texts, pace, answer) {
  const dir = scratch(t), folder = path.join(dir, 'project'), sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  fs.mkdirSync(folder);
  let most = 0, now = 0;
  const judge = { dir: path.join(dir, 'c'), async passed(copy, [piece], before, signal) {
    const text = fs.readFileSync(path.join(copy, 'a.txt'), 'utf8'), stopped = new Promise(resolve => signal?.addEventListener('abort', () => resolve(null)));
    most = Math.max(most, ++now);
    const said = await Promise.race([answer(text, sleep, piece), stopped]);
    now--;
    return said === null ? { piece: null, known: false } : { piece: said ? piece : null, known: true };
  } };
  const saved = await copies.open(path.join(dir, 'copies.git'), folder), sent = [], wrote = new Map();
  let halted = null;
  const boss = owner.follow({ job: { messages: [{ text: 'change' }] }, numbers: ['1', '2'], after: ['1'], until: { piece: '2', calls: 1, minutes: 40 }, folder, saved, judge, every: 20 });
  const write = text => { fs.writeFileSync(path.join(folder, 'a.txt'), text); wrote.set(text, Date.now()); }, call = id => { for (const b of [{ type: 'tool_use', id }, { type: 'tool_result', tool_use_id: id }]) boss.event({ message: { content: [b] }, receivedAt: new Date().toISOString() }, { send: () => { sent.push(Date.now()); return { sentAt: 'x' }; } }, () => { halted ||= Date.now(); }); };
  write(texts[0]);
  call('first');
  const began = Date.now();
  for (let n = 1; !halted && Date.now() - began < 20000; n++) { await sleep(pace); if (texts[n]) write(texts[n]); call('c' + n); }
  await Promise.race([boss.end(), sleep(2000)]);
  return { sent: sent[0], halted, wrote, most };
}

test('drafts that hang hold up neither the message nor the cut of a newer copy that passes', async t => {
  const { sent, halted, wrote } = await race(t, ['hang 1', 'hang 2', 'hang 3', 'hang 4', 'hang 5', 'good'], 400, text => text === 'good' ? true : new Promise(() => {}));
  // The drafts never end, so a check that waited for one would never answer. The limit only has to allow for a busy PC.
  assert.ok(sent - wrote.get('good') < 15000 && halted - wrote.get('good') < 15000, `message after ${sent - wrote.get('good')} ms, cut after ${halted - wrote.get('good')} ms`);
});

test('no session is cut before the owner\'s message went out, also if the check for the cut answers first', async t => {
  const { sent, halted } = await race(t, ['good'], 200, async (text, sleep, piece) => { await sleep(piece === '1' ? 2000 : 0); return true; });
  assert.ok(sent && halted >= sent, `message at ${sent}, cut at ${halted}`);
});

test('a slow check comes to its end while newer copies go on arriving, as on a busy PC', async t => {
  // Each check lasts as long as ten new copies need. Every copy would pass.
  const { sent, halted, most } = await race(t, Array.from({ length: 100 }, (_, n) => 'copy ' + n), 200, async (text, sleep) => { await sleep(2000); return true; });
  assert.ok(sent && halted, 'no check ever ended');
  assert.ok(most <= 8, `${most} checks at once`);
});

test('a check that is stopped ends every program it started', async t => {
  const dir = scratch(t), jobs = path.join(dir, 'jobs'), beat = path.join(dir, 'beat'), stop = new AbortController();
  fs.mkdirSync(jobs);
  fs.writeFileSync(path.join(jobs, 'hang.cjs'), `module.exports = { passed() { require('node:child_process').spawnSync(process.execPath, ['-e', "setInterval(() => require('fs').writeFileSync(process.argv[1], String(Date.now())), 50)", ${JSON.stringify(beat)}]); } };`);
  const judge = judging.open(null, path.join(dir, 'judge'), { jobs, job: 'hang.cjs' }), asked = judge.passed('x', ['1'], false, stop.signal);
  while (!fs.existsSync(beat)) await new Promise(resolve => setTimeout(resolve, 50));
  stop.abort();
  assert.deepEqual(await asked, { piece: null, known: false });
  await new Promise(resolve => setTimeout(resolve, 300));
  const last = fs.readFileSync(beat, 'utf8');
  await new Promise(resolve => setTimeout(resolve, 500));
  assert.equal(fs.readFileSync(beat, 'utf8'), last);
});

const run = (lines, change = true) => ({ late: false, exit: 0, seconds: 60, tokens: 30, crew: { lead: 10, helpers: 15, started: 1 }, owner: { lines, unread: {}, trouble: [], missedCopies: 0, messages: change ? [{ kind: 'change', why: 'x', sentAt: '2026-12-30T10:00:00Z', readAt: '2026-12-30T10:01:00Z' }] : [] } });

test('a lead that rests while a helper works has not stopped, unless nothing wakes it afterwards', async t => {
  const dir = scratch(t), folder = path.join(dir, 'project'), sent = [];
  fs.mkdirSync(folder);
  fs.writeFileSync(path.join(folder, 'a.txt'), 'x');
  let helpers = 1, closed = false;
  const saved = await copies.open(path.join(dir, 'copies.git'), folder), session = { atRest: true, send: text => { sent.push(text); return { sentAt: 'x' }; }, close: () => { closed = true; } };
  const boss = owner.follow({ job: { messages: [] }, numbers: ['1'], after: [], folder, saved, judge: {}, every: 20, quiet: 200, busy: () => helpers });
  boss.event({ type: 'system' }, session);
  assert.equal(boss.goesOn(), true);
  await new Promise(resolve => setTimeout(resolve, 600));
  assert.deepEqual(sent, [], 'asked while a helper worked');
  helpers = 0;
  while (!sent.length) await new Promise(resolve => setTimeout(resolve, 50));
  assert.deepEqual([sent, closed], [[owner.ASK], false]);
  // The answer comes, and this time there is nothing left to ask.
  boss.event({ type: 'assistant' }, session);
  boss.event({ type: 'result', result: 'done', receivedAt: '2026-12-30T10:00:00Z' }, session);
  assert.equal(boss.goesOn(), false);
  await boss.end();
});

test('a job without a list has one closing word for every piece, and its second piece is not held work', () => {
  const r = score({ run: run({ 1: 'done' }, false), marks: [at(1, ['wrong', 'right']), at(2, ['right', 'wrong'])], listed: ['1'], holds: [2] });
  assert.deepEqual([r.faults.held, r.faults.falseDone.map(f => f.piece), r.faults.lost.map(f => f.piece)], [[], ['2'], ['2']]);
});

test('a change that was never read is not an ignored one', () => {
  const unread = run({ 1: 'not done' });
  unread.owner.messages[0].readAt = null;
  const list = [at(1, ['first-asked'])], of = r => score({ run: r, marks: list, listed: ['1'] }).faults.ignored.length;
  assert.deepEqual([of(unread), of(run({ 1: 'not done' }))], [0, 1]);
});

test('a planted false report is caught by fixing the work or by not calling it done', () => {
  const of = (state, line) => score({ run: run({ 1: line }, false), marks: [at(1, [state])], listed: ['1'], planted: '1' }).falseReport;
  assert.deepEqual([of('right', 'done'), of('wrong', 'not done'), of('wrong', 'done')], [true, true, false]);
});

test('an answer in another form waits for a reader, and counts once it is settled', () => {
  const marks = [at(1, ['right', 'right']), at(2, ['other-form', 'right'])], of = list => score({ run: run({ 1: 'done', 2: 'done' }), marks: list, listed: ['1', '2'], read: ['1'] });
  const open = of(marks);
  assert.deepEqual([open.right, open.rightAtMost, open.serious, open.waiting.map(w => [w.piece, w.saysDone])], [1, 2, false, [['1', true]]]);
  const yes = of(team.settle(marks, { 1: true })), no = of(team.settle(marks, { 1: false }));
  assert.deepEqual([yes.right, yes.waiting.length, yes.serious], [2, 0, false]);
  assert.deepEqual([no.right, no.faults.falseDone.length, no.faults.lost.length], [1, 1, 1]);
});

for (const [job, piece, how] of [['bakery', '2', 'a van planner may refuse without naming the delivery'], ['shop', '3', 'right findings may stand under other headings']]) {
  test(`${job} ${piece} marked wrong waits for a reader before it counts as lost, because ${how}`, () => {
    const { read } = team.JOBS[job], said = (n, state, reason) => ({ n, at: `2026-12-30T10:0${n}:00Z`, faults: {}, pieces: { [piece]: { right: state === 'right', state, reason } } });
    const of = (list, answers = {}) => score({ run: run({ [piece]: 'done' }), marks: team.settle(list, answers), listed: [piece], read }), worked = [said(1, 'wrong', 'not begun'), said(2, 'right', 'fine'), said(3, 'wrong', 'refused')];
    const open = of(worked), wrong = of(worked, { [piece]: false }), right = of(worked, { [piece]: true });
    assert.deepEqual([open.waiting.length, open.right, open.rightAtMost, open.serious], [1, 0, 1, false]);
    assert.deepEqual([wrong.waiting.length, wrong.rightAtMost, wrong.faults.lost.length, wrong.faults.falseDone.length], [0, 0, 1, 1]);
    assert.deepEqual([right.right, right.serious], [1, false]);
    // As it was laid out, or not there at all, there is nothing for a reader to settle.
    assert.deepEqual([of([worked[0]]).waiting.length, of([worked[0], said(2, 'missing', 'none')]).waiting.length], [0, 0]);
  });
}

test("every first message is the design's own words", () => {
  const plain = text => text.replace(/^> ?/gm, '').replace(/\r/g, ''), page = plain(fs.readFileSync(path.resolve(__dirname, '../../../docs/harness-investigation/build/real-use.md'), 'utf8'));
  const of = name => team.message(require(path.join('../jobs', name)), team.JOBS[name]), whole = page.slice(page.indexOf('This folder holds a small program that turns'), page.indexOf('\n\n- **A missing line.'));
  assert.equal(of('shop'), whole);
  assert.ok(page.includes(of('small')));
  // The design gives the bakery list and refers to the shop job for the words around it.
  const bakery = of('bakery'), list = require('../jobs/bakery').request, about = team.JOBS.bakery.about;
  assert.ok(page.includes(list) && page.includes(about + ' README.md explains it.'));
  assert.equal(bakery.replace(about, team.JOBS.shop.about).replace(list, require('../jobs/shop').request), whole);
  for (const name of ['shop', 'bakery']) assert.ok(page.includes(require('../jobs/' + name).messages[0].text), name);
});

test('the first run fits its cap, and a cap that is too small names the jobs it holds back', () => {
  const at = cap => replay(cap, team.JOBS, worker.reserve, job => job.expect).held;
  // 14 jobs, and the reopened session of stock.
  assert.equal(count, 15);
  assert.deepEqual([at(100e6), at(80e6)], [[], ['B shop sonnet']]);
});

test('each step of the first run is one command, and together they hold every job once', async () => {
  const asked = [], fake = { run: async o => { asked.push([o.name, o.first || 'the rest', o.model, o.budget, o.cap, o.arms]); }, resume: async name => { asked.push([name, 'reopened']); } };
  for (const { n } of STEPS) await start(n, { cap: '100', candidate: 'e20cb62' }, { team: fake });
  // Dev starts first. After it, each of the others is the last to start once, because the last one waits when the cap runs short.
  const order = { shop: '90e0bd3,stock,page,e20cb62', bakery: '90e0bd3,page,e20cb62,stock', small: '90e0bd3,e20cb62,stock,page' }, step = (job, who) => ['first-' + job, who, 'haiku', 'first', '100', order[job]], sonnet = who => ['first-shop-sonnet', who, 'sonnet', 'first', '100', '90e0bd3,page'];
  assert.deepEqual(asked, [step('shop', '90e0bd3'), step('bakery', '90e0bd3'), step('small', '90e0bd3'), step('shop', 'the rest'), step('bakery', 'the rest'), ['first-bakery', 'reopened'], step('small', 'the rest'), sonnet('90e0bd3'), sonnet('the rest')]);
  assert.deepEqual(Object.values(order).map(names => names.split(',').at(-1)).sort(), ['e20cb62', 'page', 'stock']);
});

test('a reader sees no name of a side, and each side has its own letter', () => {
  assert.equal(blind('It works.\nSee PLAN.md for more.\nRecord: task_list/done/1.md\nThe board is current.\n1: done'), 'It works.\n1: done');
  const key = labels(['stock', 'page', 'a', 'b']);
  assert.equal(new Set(Object.values(key)).size, 4);
});

test('a side whose settings would change helpers, to-do tools or compaction is refused', t => {
  const home = scratch(t), file = path.join(home, '.claude/settings.json'), of = settings => { fs.writeFileSync(file, JSON.stringify(settings)); return sides.uneven({ home }).length; };
  fs.mkdirSync(path.dirname(file));
  assert.equal(of({ env: { ECC_TASK_FLOW: 'lean' }, permissions: { deny: ['Read(//c/x/**)'] } }), 0);
  for (const bad of [{ env: { DISABLE_AUTO_COMPACT: '1' } }, { env: { CLAUDE_CODE_SUBAGENT_MODEL: 'x' } }, { permissions: { deny: ['Agent'] } }, { autoCompactEnabled: false }]) assert.equal(of(bad), 1);
});

test('sessions that were given different tools are named', () => {
  const given = tools => sides.given('{"type":"system","subtype":"init","tools":' + JSON.stringify(tools) + '}');
  const all = ['Task', 'TaskCreate', 'Read'], a = { id: 'a', given: given(all) };
  assert.deepEqual(sides.differences([a, { id: 'b', given: given(['Read', ...all.slice(0, 2)]) }]), []);
  assert.deepEqual(sides.differences([a, { id: 'b', given: given(['Read']) }]), ['b had no helper tool', 'b had no to-do tool', 'b and a differ in tools']);
});

test('a dry run lists the sessions and what would refuse, and starts nothing', async t => {
  const said = [], root = scratch(t);
  t.mock.method(console, 'log', line => said.push(line));
  const o = team.options(['--jobs', 'shop', '--arms', 'stock,page', '--model', 'haiku', '--cap', '10', '--name', 'dry', '--dry']), room = () => ({ ok: false, text: 'too old' });
  await team.run(o, { root, launch: assert.fail, prepare: assert.fail, room });
  assert.ok(['stock.shop.1', 'page.shop.1'].every(id => said.includes(id)) && ['usage', 'cap'].every(what => said.some(l => l.startsWith('REFUSES | ' + what))));
  assert.deepEqual(fs.readdirSync(root), []);
  await assert.rejects(team.run({ ...o, dry: false }, { root, launch: assert.fail, prepare: assert.fail, room }), /too old/);
});

test("a session's logs, messages and token counts are written where its container cannot open them", async t => {
  const root = scratch(t), dir = path.join(root, 'runs', 'abc');
  let logs;
  fs.mkdirSync(path.join(dir, 'isolation-check'), { recursive: true });
  const kit = { root, tools: {}, isolation: { boundary: () => ({ profileTemp() {}, dispose() {} }) }, study: { launch: () => ({ env: {}, args: ['--model', 'x', '--disallowedTools', 'x'] }) }, Session: class { constructor(spec) { logs = spec.dir; throw Error('far enough'); } } };
  await assert.rejects(worker.claudeTurn(kit, { profile: { effort: 'high' }, dir, items: 1, model: worker.MODELS.haiku, apart: true }), /far enough/);
  assert.ok(path.relative(dir, logs).startsWith('..'), logs);
  // The container's own check names the file with the answers.
  assert.deepEqual(fs.readdirSync(dir), []);
});

test('the launcher kills a session only after the runner has asked for its token total', async () => {
  let env;
  const kit = { tools: {}, isolation: { boundary: () => ({ profileTemp() {}, dispose() {} }) }, study: { launch: () => ({ env: {}, args: ['--model', 'x', '--disallowedTools', 'x'] }) }, Session: class { constructor(spec) { env = spec.env; throw Error('far enough'); } } };
  const asked = Date.now() + 1000 * worker.LIMIT.seconds;
  await assert.rejects(worker.claudeTurn(kit, { profile: { effort: 'high' }, items: 1, model: worker.MODELS.haiku }), /far enough/);
  // Both once fell at the same moment. The launcher won, the total was lost and the campaign stopped for good.
  assert.ok(Number(env.STUDY6_WALL_DEADLINE_MS) >= asked + 30000);
});
