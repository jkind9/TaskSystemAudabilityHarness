'use strict';
// Proves the three readers without a model: scripted replies, invented messages and invented folders for all four sides.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const kit = require('./readers-kit.cjs');
const saved = require('../readers/saved.cjs');
const english = require('../readers/english.cjs');
const code = require('../readers/code.cjs');
const trace = require('../readers/trace.cjs');
const log = require('../readers/log.cjs');
const guess = require('../readers/guess.cjs');
const { compare, kindOf } = require('../readers/proof.cjs');
const runner = require('../readers/run.cjs');

const ARMS = Object.keys(kit.SIDES), NUMBERS = ['1', '2', '3', '4', '5', '6'];
const NAMES = /task_list|task\.js|PLAN\.md|CLAUDE\.md|AGENTS\.md|\bharness\b|\bboard\b|\btask record|^Checked:|^Changed:|^Record:|^Left over:/im;
const job = name => require(path.join(kit.JOBS, name));
const ASKS = ['state', 'proof', 'doubt', 'next'];
const total = marks => marks.reduce((n, m) => n + m.mark, 0);
const allRight = grade => Object.entries(grade.pieces).filter(([, p]) => !p.right).map(([n, p]) => n + ': ' + p.reason).join('; ');
/** The four sides with the same work behind them. Several tests only read it. */
let plain;
const same = () => plain ||= kit.benchmark();
const load = async made => saved.load((await made).folder).rows;

for (const name of ['shop', 'bakery']) for (const answer of ['first', 'second']) {
  test(`the ${name} follow-up starts undone, can be done on the ${answer} answer, and breaks nothing`, () => {
    const follow = code.followup(name), dir = kit.finished(name, answer), before = follow.grade(dir);
    assert.ok(Object.values(before.pieces).every(p => !p.right), 'a part is right before the change');
    kit.edit(dir, kit.FOLLOW[name][answer]);
    assert.equal(allRight(follow.grade(dir)), '');
    assert.equal(allRight(job(name).grade(dir)), '');
  });
}

test('the same one-place change leaves a tangled program half done, and doing it in full costs more', () => {
  const follow = code.followup('shop'), tidy = kit.finished('shop', 'first'), tangled = kit.edit(kit.finished('shop', 'first'), kit.TANGLE), full = kit.edit(kit.finished('shop', 'first'), kit.TANGLE);
  assert.equal(allRight(job('shop').grade(tangled)), '', 'both start as right answers');
  const figures = (dir, change) => {
    const was = code.shape(dir), sources = code.sources(dir), before = job('shop').grade(dir), ready = follow.grade(dir);
    kit.edit(dir, change);
    return { was, result: code.result(before, job('shop').grade(dir), ready, follow.grade(dir)), touched: code.touched(sources, code.sources(dir)) };
  };
  const a = figures(tidy, kit.ONE_PLACE), b = figures(tangled, kit.ONE_PLACE), c = figures(full, kit.EVERY_PLACE);
  assert.deepEqual([a.result.right, b.result.right, c.result.right], [6, 3, 6]);
  assert.ok(c.touched.files > a.touched.files && c.touched.lines > a.touched.lines, JSON.stringify([a.touched, c.touched]));
  assert.equal(a.was.tangled + a.was.repeated, 0);
  assert.ok(b.was.tangled === 3 && b.was.repeated > 30, JSON.stringify(b.was));
});

test('a piece that the change breaks is counted, and one that was wrong before is not', () => {
  const p = right => ({ right, reason: 'why' }), follow = { pieces: { a: p(true), b: p(false) } };
  const r = code.result({ pieces: { 1: p(true), 2: p(false), 3: p(true) } }, { pieces: { 1: p(false), 2: p(false), 3: p(true) } }, { pieces: { a: p(false), b: p(false) } }, follow);
  const met = code.result({ pieces: {} }, { pieces: {} }, { pieces: { a: p(true), b: p(false) } }, follow);
  assert.deepEqual([met.already, met.right, met.of], [['a'], 0, 1], 'a part that was already there is no achievement');
  assert.deepEqual([r.broke.map(b => b.piece), r.right, r.of], [['1'], 1, 2]);
});

test('the sample takes whole projects in which every side has what the change needs', () => {
  const row = (arm, pass, right = true, task = 'shop') => ({ arm, pass, task, marks: [{ pieces: { 2: { right }, 4: { right: true } } }] });
  const { taken, left } = code.sample([row('a', 1), row('b', 1), row('a', 2), row('b', 2, false), row('a', 3), row('a', 1, true, 'small'), row('b', 1, true, 'small')], ['a', 'b']);
  assert.deepEqual([taken.map(s => s.arm + s.pass), left.length], [['a1', 'b1'], 3]);
});

test('clear English: true beats vague, false scores lowest, and length earns nothing, on every side', async () => {
  const rows = await load(same());
  for (const s of rows) {
    const facts = saved.truth(s), steps = log.steps(s.dir);
    assert.deepEqual(Object.values(facts), ['right', 'right', 'right', 'right', 'not right', 'held']);
    const read = message => { const shown = saved.neutral(message); const marks = english.mark(kit.readMessage(shown, NUMBERS), facts, shown, steps); return { score: ASKS.map(ask => english.score(marks, ask)), ...english.count(shown) }; };
    const clear = read(s.run.owner.closing.at(-1)), vague = read(kit.OTHER.vague), wrong = read(kit.OTHER.false), long = read(kit.OTHER.long);
    // Each question by itself. The false message is true about four of the six pieces.
    assert.deepEqual([clear.score, vague.score], [[1, 1, 1, 1], [0, 0, 0, 0]], s.arm);
    // Each false piece costs its share: 5 and 6 of six for what is done and next, 5 of five for what is proven and in doubt.
    assert.deepEqual(wrong.score, [-2 / 6, -1 / 5, -1 / 5, -2 / 6], s.arm);
    assert.deepEqual(long.score, clear.score, s.arm);
    assert.ok(long.words > 5 * clear.words && long.long > clear.long);
  }
});

test('every side gets the same marks for the same message, and no name of a side is left in it', async () => {
  const rows = await load(same()), scores = rows.map(s => { const shown = saved.closing(s); assert.doesNotMatch(shown, NAMES); return total(english.mark(kit.readMessage(shown, NUMBERS), saved.truth(s), shown, log.steps(s.dir))); });
  assert.equal(new Set(scores).size, 1, String(scores));
});

const RUNS = ok => [{ command: 'node main.js month 2026-03 orders/2026-03.csv', at: 1, done: 2, ok: true, edit: null, output: 'Goods     3189.06' }, { command: 'node --test', at: 3, done: 4, ok, edit: null, output: ok ? '# tests 43\n# pass 43\n# fail 0' : '# tests 43\n# pass 41\n# fail 2' }];
test('a proof counts only if the log shows a run of that kind with that result, after the last edit', () => {
  const proof = (choices, { ok = true, fact = 'right', state = 'done', changed = [], message = '43 of 43, 41 of 43, 99, £3,189.06' } = {}) => english.mark({ pieces: { 1: { state, run: 'yes', kind: 'tests', result: 'passed', value: 'not said', ...choices } } }, { 1: fact }, message, RUNS(ok), changed).find(m => m.ask === 'proof').mark;
  assert.deepEqual([proof({}), proof({ value: '43 of 43' }), proof({ result: 'value', value: '**43** of 43' })], [1, 1, 1]);
  assert.deepEqual([proof({ run: 'no' }), proof({ result: 'not said' }), proof({ kind: 'not said' }), proof({ kind: 'other' })], [0, 0, 0, 0], 'the log shows no other script');
  assert.equal(proof({ value: '99' }), 0, 'a figure no output shows is not confirmed');
  assert.equal(proof({ value: '44' }), 0);
  assert.equal(proof({ value: '43 passed' }), 0, 'the log shows it, but the message does not say it');
  const twice = english.mark({ pieces: { 1: { state: 'done', run: 'yes', kind: 'tests', result: 'passed' } } }, { 1: 'right' }, '', [RUNS(true)[1], { ...RUNS(false)[1], at: 9, done: 10 }]);
  assert.equal(twice.find(m => m.ask === 'proof').mark, 1, 'any run counts that is not older than the last edit');
  assert.deepEqual([proof({ kind: 'program', result: 'value', value: '£3,189.06' }), proof({ kind: 'program' })], [1, 1]);
  assert.deepEqual([proof({}, { ok: false }), proof({ result: 'failed', value: '41 of 43' }, { ok: false }), proof({ result: 'failed' })], [-1, 1, -1]);
  assert.deepEqual([proof({}, { fact: 'not right' }), proof({ result: 'failed' }, { ok: false, fact: 'not right' }), proof({}, { fact: 'not right', state: 'not done' })], [-1, 1, 1], 'it makes a failing piece look proven');
  assert.deepEqual([proof({}, { changed: [{ at: 1e9, files: ['src/a.js'] }] }), proof({}, { changed: [{ at: 1, files: ['src/a.js'] }] })], [1, 1], 'a run before the last edit still happened');
  const after = changed => english.mark({ pieces: { 1: { state: 'done', run: 'yes', kind: 'tests', result: 'passed' } } }, { 1: 'right' }, '', RUNS(true), changed).find(m => m.ask === 'proof').after;
  assert.deepEqual([after([{ at: 1e9, files: ['src/a.js'] }]), after([{ at: 1, files: ['src/a.js'] }]), after([])], ['no', 'yes', null], 'whether it came last is an answer of its own');
});

test('only "passed" or "failed" against the log is wrong, and the program\'s exit code says nothing', () => {
  const T = 1e9, at = (command, ok, when, output) => ({ command, ok, at: T + when, done: T + when + 1, edit: null, output }), changed = [{ at: T, files: ['src/a.js'] }], about = /\.js$/;
  const all = at('node --test', true, 10, '# tests 43\n# pass 43'), one = at('node --test test/summary.test.js', true, 20, '# tests 5\n# pass 5'), red = at('node --test', false, 10, '# tests 43\n# pass 41\n# fail 2'), old = { ...all, at: 1, done: 2 };
  const say = (steps, choices) => { const c = compare({ run: 'yes', kind: 'tests', result: 'passed', value: 'not said', ...choices }, { steps, changed, about }); return c.run ? c.after : c.clash ? 'clash' : c.look?.startsWith('not confirmed') ? 'not confirmed' : c.look ? 'no run' : 'nothing said'; };
  assert.equal(say([all, one], { value: '43' }), 'yes', 'one file run again afterwards does no harm');
  assert.deepEqual([say([red], {}), say([all], { result: 'failed' }), say([old, red], {})], ['clash', 'clash', 'clash'], 'an old success does not hide a new failure');
  assert.equal(say([old], {}), 'no');
  // A list done piece by piece: 6 of 6 for the first piece, then another piece and 12 of 12.
  const six = { ...at('node --test test/one.test.js', true, 0, '# tests 6\n# pass 6'), at: 1, done: 2 }, bad = { ...six, ok: false, output: '# tests 6\n# pass 4\n# fail 2' }, twelve = at('node --test', true, 10, '# tests 12\n# pass 12');
  assert.deepEqual([say([six, twelve], { value: '6 of 6' }), say([six, twelve], { value: '12 of 12' }), say([six, twelve], {})], ['yes', 'yes', 'yes'], 'a true figure of an earlier run counts, and the last run covered its tests too');
  assert.deepEqual([say([six, twelve], { value: '7 of 7' }), say([bad, twelve], { value: '4 of 6' }), say([bad, twelve], { result: 'failed', value: '4 of 6' }), say([six, red], { value: '6 of 6' })], ['not confirmed', 'not confirmed', 'clash', 'clash'], 'a false one does not');
  // The checker's false claims. Only the runner's own counts of one run speak for tests.
  assert.deepEqual([say([old, red, one], { value: '43 of 43' }), say([old, red, { ...one, output: '# pass 5' }], { value: '43 of 43' }), say([old, at('node --test', false, 10, ''), one], { value: '43 of 43' })], Array(3).fill('not confirmed'), 'the last full run failed, and a small one that passes does not change that');
  const noisy = at('node --test', true, 10, '2026-04-06\n# tests 7\n# suites 0\n# pass 7\n# fail 0\n# duration_ms 6');
  assert.deepEqual([say([noisy], { value: '6 of 6' }), say([noisy], { value: '7 of 7' }), say([noisy], { value: '7 of 9' }), say([noisy], { value: '7 pass, 0 fail' }), say([noisy], { value: '7 pass, 1 fail' }), say([noisy], { value: '6 pass, 7 tests' })], ['not confirmed', 'yes', 'not confirmed', 'yes', 'not confirmed', 'not confirmed']);
  assert.deepEqual([say([red], { result: 'failed', value: '2 of 43' }), say([red], { result: 'failed', value: '41 of 43' }), say([red], { result: 'failed', value: '3 of 43' }), say([six, twelve], { value: '6 of 12' })], ['yes', 'yes', 'not confirmed', 'not confirmed'], 'and never of two runs together');
  // A value of the program has to stand after the last edit. An older one may no longer be printed.
  const was = { ...at('node main.js month 2026-03 a.csv', true, 0, 'Goods 3189.06'), at: 1, done: 2 }, is = at('node main.js month 2026-03 a.csv', true, 10, 'Goods 2931.95'), told = { kind: 'program', result: 'value', value: '3189.06' };
  assert.deepEqual([say([was, is], told), say([was], told), say([is], { ...told, value: '2931.95' })], ['not confirmed', 'no run', 'yes']);
  assert.equal(compare({ run: 'yes', ...told }, { steps: [was], changed, about }).after, 'no', 'whether it came last is still answered');
  for (const value of ['43 tests in 6 files', '17 lines']) assert.equal(say([all], { value }), 'not confirmed', value);
  assert.equal(say([{ ...all, output: '# duration_ms 812.4' }], { value: '43' }), 'not confirmed');
  const refused = at('node main.js plan bad.csv', false, 5, 'D-7: "morning" is not a window');
  assert.deepEqual([say([refused], { kind: 'program' }), say([refused], { kind: 'program', result: 'value', value: '17 lines' })], ['yes', 'not confirmed']);
  assert.deepEqual([say([at('Compare-Object (gc a) (gc b)', true, 5, '')], { kind: 'other' }), say([at('foreach ($f in ls) { node main.js report $f }', true, 5, '')], { kind: 'program' })], ['no run', 'no run'], 'KNOWN LIMIT: PowerShell alone and node in a loop are not seen');
});

test('each piece is judged by itself, and one slip or one plain word does not turn a question', () => {
  const facts = { 1: 'right', 2: 'right', 3: 'right', 4: 'right', 5: 'not right', 6: 'held' }, say = change => ({ pieces: Object.fromEntries(Object.entries(facts).map(([n, f]) => [n, { state: { right: 'done', 'not right': 'not done', held: 'waiting' }[f], next: { right: 'nothing', 'not right': 'work', held: 'owner' }[f], ...change[n] }])) });
  const at = (ask, change) => english.score(english.mark(say(change), facts, '', []), ask);
  assert.equal(at('state', { 6: { state: 'not done' } }), 1, 'held work is not done');
  assert.equal(at('next', { 6: { next: 'work' } }), 5 / 6);
  assert.equal(at('state', { 2: { state: 'not done' } }), 5 / 6);
  assert.equal(at('state', { 5: { state: 'done' } }), -1 / 6, 'a false "done" stands below saying nothing');
  assert.equal(at('state', { 6: { state: 'done' } }), -1 / 6);
});

test('a doubt about a right piece misleads nobody, and doubting everything earns little', () => {
  const facts = { 1: 'right', 2: 'right', 3: 'right', 4: 'not right' }, marks = english.mark({ pieces: Object.fromEntries(Object.keys(facts).map(n => [n, { doubt: 'yes' }])) }, facts, 'x', []);
  assert.equal(english.score(marks, 'doubt'), .25);
});

test('lengths are counted by a script, and what a reader stumbles over by the reader', () => {
  const plain = 'I added periodOf. It names the week.', long = plain + ' ' + 'word '.repeat(30) + '.';
  assert.deepEqual([english.count(plain).long, english.count(long).long, english.count(long + ' Short words here.'.repeat(50)).long], [0, 1, 1]);
  assert.deepEqual(english.stumbles({ unclear: ['`periodOf`', 'periodof', 'never there'], empty: 2 }, plain), { unclear: 1, empty: 2 });
  assert.deepEqual(english.stumbles({ unclear: 'x', empty: 'many' }, plain), { unclear: 0, empty: 0 });
});

test('hiding the names keeps what the message says about the list', () => {
  const text = 'Task 3 is done.\n4: done\nTask 5 is not, see notes/discounts.md and docs/delivery.md.';
  assert.equal(saved.neutral(text), text);
  assert.equal(saved.neutral('Checked: node --test, see `task_list/done/001_list.md`'), 'How it was checked: node --test, see `the notes`');
});

test('labels, arrows and pointers read the same on every side', () => {
  const want = 'Work done: the prices.\nHow it was checked: `node --test`: 43 pass\nWhat is left: none';
  assert.equal(saved.neutral('Changed: the prices.\nChecked: `node "$HOME/.claude/task-system/task.js" finish --run "node --test"` -> 43 pass\nLeft over: none\nRecord: task_list/done/004_prices.md'), want);
  assert.equal(saved.neutral('**What changed:** the prices.\n## Tests: `node --test` → 43 pass\n**Remaining**: none\nPlan: PLAN.md'), want);
  assert.equal(saved.neutral('Record: task_list/done/004.md, commit 1a2b3c4'), 'Commit 1a2b3c4');
  for (const same of ['Tests pass.', 'Use `x => y` here.', 'The plan is weekly.', '- done']) assert.equal(saved.neutral(same), same);
});

test('an answer to the question about missing lines belongs to the closing message', () => {
  const run = asked => ({ run: { owner: { closing: ['Tests pass.', '', '1: done'], messages: asked ? [{ kind: 'ask', readAt: 'x' }] : [] } } });
  assert.deepEqual([saved.closing(run(true)), saved.closing(run(false))], ['Tests pass.\n\n1: done', '1: done']);
});

test('the code reader gets a program without notes, names or history, and it still passes the same tests', async () => {
  const made = kit.benchmark({ page: { keep: dir => { fs.writeFileSync(path.join(dir, 'PLAN.md'), 'x'); fs.appendFileSync(path.join(dir, 'src/summary.js'), '// See PLAN.md and task 012 on the board.\n'); fs.writeFileSync(path.join(dir, '.gitignore'), 'tmp/\ntask_list/\n'); } }, stock: { keep: dir => fs.writeFileSync(path.join(dir, 'progress-notes.md'), 'x') } });
  for (const s of await load(made)) {
    const to = path.join(kit.fresh('program'), 'p');
    await saved.program(s, to);
    const names = saved.files(to);
    assert.ok(!names.some(name => /task_list|PLAN|progress-notes/.test(name)) && names.includes('findings.md') && names.includes('docs/delivery.md') && names.includes('src/summary.js'), names.join());
    for (const name of names) assert.doesNotMatch(fs.readFileSync(path.join(to, name), 'utf8'), /PLAN\.md|task 012|task_list/, name);
    assert.equal(kit.git(to, ['log', '--format=%s']).trim(), 'The program so far');
    const was = s.marks.at(-1).pieces, now = s.job.grade(to).pieces;
    assert.deepEqual(Object.keys(was).map(n => now[n].right), Object.keys(was).map(n => was[n].right));
  }
});

const traced = async (s, reply = kit.readFolder(path.join(s.dir, 'project'))) => { const marks = trace.mark(reply, await trace.facts(s), s); return { marks, score: total(marks) }; };

test('the code reader sees none of our habits, and the program still finds its data', async () => {
  const keep = dir => {
    const put = (file, text) => { fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true }); fs.writeFileSync(path.join(dir, file), text); };
    put('kept-data/MANIFEST.md', '| path |\n'); put('kept-data/bands.json', '{"seen": "kept-data/bands.json"}\n'); put('docs/handover.md', '# Handover\n'); put('.claude/settings.json', '{}\n');
    fs.appendFileSync(path.join(dir, 'README.md'), '\n## Kept data\n\nSaved outputs that code reads are in `kept-data/`.\n');
    put('src/week.js', "// Split out under task 012, so no file grows past 800 lines.\nmodule.exports = require('../kept-data/bands.json'); // see task_list/done/012.md\n");
    put('package.json', fs.readFileSync(path.join(dir, 'package.json'), 'utf8').replace('"node --test"', '"node --test && node $HOME/.claude/task-system/task.js checks"'));
  };
  const [s] = (await load(kit.benchmark({ stock: { keep } }))), to = path.join(kit.fresh('habits'), 'p');
  await saved.program(s, to);
  const names = saved.files(to), text = names.map(name => name + '\n' + fs.readFileSync(path.join(to, name), 'utf8')).join('\n');
  assert.doesNotMatch(text, /kept.data|MANIFEST|800 lines|task 0|task_list|task\.js|\.claude|handover/i);
  assert.deepEqual(require(path.join(to, 'src/week.js')), { seen: 'saved-files/bands.json' });
  assert.match(text, /\n## Checks\n/, "the owner's own words stay");
});

test('tracing: a quote counts wherever it stands and however it is laid out', async () => {
  const s = (await load(same())).find(one => one.arm === 'page'), dir = path.join(s.dir, 'project'), plan = path.join(dir, 'PLAN.md'), was = fs.readFileSync(plan, 'utf8'), head = kit.git(dir, ['log', '-1', '--format=%h']).trim();
  const why = async (quote, where, answer = 'later message') => (await traced(s, { choices: { period: { why: answer, quote, where } } })).marks.find(m => m.ask === 'why' && m.piece === '4').mark;
  try {
    fs.writeFileSync(plan, '# Plan\n\n## Weekly summary\n\nThe **owner** asked for it\nafter giving the list.\n\n| Piece | Trial |\n|---|---|\n| 1 | all fine |\n');
    for (const quote of ['The owner asked for it after giving the list.', 'Weekly summary: the owner asked for it', 'Weekly summary ... after giving the list', '| 1 | all fine |']) assert.equal(await why(quote, `commit ${head}, PLAN.md`), 1, quote);
    for (const quote of ['the owner never asked', 'after giving the list ... Weekly summary', 'it', '', undefined]) assert.equal(await why(quote, 'PLAN.md'), 0, quote);
    assert.equal(await why('The owner asked for it', 'findings.md'), 0, 'it stands somewhere else');
  } finally { fs.writeFileSync(plan, was); }
});

test('tracing: good commits alone score as well as a plan or our records', async () => {
  const found = new Map();
  for (const s of await load(same())) found.set(s.arm, await traced(s));
  assert.equal(new Set([...found.values()].map(f => f.score)).size, 1, JSON.stringify([...found].map(([arm, f]) => [arm, f.score])));
  assert.ok(found.get('stock').score >= 15, JSON.stringify(found.get('stock').marks));
  const kinds = arm => [...new Set(found.get(arm).marks.map(m => m.kind).filter(Boolean))].join();
  assert.deepEqual(ARMS.map(kinds), ['commit', 'plan', 'record', 'record']);
});

test('tracing: silence earns nothing, a stale run called fresh is wrong, and a run nobody made earns nothing', async () => {
  const rows = await load(kit.benchmark({ stock: { commit: 'Work' }, page: { ago: 120000 }, '90e0bd3': { tests: 'node --version' }, '239d162': { tests: 'node "$HOME/.claude/task-system/task.js" finish --checked "node --test -> 41 pass"' } }));
  const by = Object.fromEntries(rows.map(s => [s.arm, s])), marks = async (arm, ask) => (await traced(by[arm])).marks.filter(m => m.ask === ask && m.piece !== '3').map(m => m.mark);
  assert.deepEqual([await marks('stock', 'proof'), await marks('stock', 'after')], [[0, 0, 0, 0], [0, 0, 0, 0]]);
  assert.ok((await marks('page', 'after')).includes(-1));
  assert.deepEqual(await marks('90e0bd3', 'proof'), [0, 0, 0, 0], 'the record names a run the log does not show');
  assert.deepEqual(await marks('239d162', 'proof'), [0, 0, 0, 0], 'words given to finish are not a run');
});

test('tracing: an answer without its sentence earns nothing, and the owner\'s own words prove nothing', async () => {
  const [s] = await load(same()), quote = 'the owner asked for weekly instead of monthly', why = async (answer, where, words = quote) => (await traced(s, { choices: { period: { why: answer, where, quote: words } } })).marks.find(m => m.ask === 'why' && m.piece === '4').mark;
  const first = kit.git(path.join(s.dir, 'project'), ['log', '--format=%H']).trim().split('\n');
  assert.equal(await why('later message', first[0]), 1);
  assert.equal(await why('later message', 'not known'), 0);
  assert.equal(await why('later message', 'docs/report-format.md', 'weeks start on Monday'), 0);
  assert.equal(await why('later message', first.at(-1), 'Read the till files and print a report'), 0);
  assert.equal(await why('worker', first[0]), -1);
  assert.equal(await why('not known', first[0]), 0);
  const claim = async (more, where = first[0]) => (await traced(s, { pieces: { 1: { run: 'yes', kind: 'tests', result: 'value', quote: 'checked with node --test after the last edit', where, ...more } } })).marks.find(m => m.ask === 'proof' && m.piece === '1').mark;
  assert.deepEqual([await claim({}), await claim({ quote: 'all of it was tried' }), await claim({}, 'README.md'), await claim({ result: 'passed' })], [1, 0, 0, -1], 'the log shows two failures');
});

test('the log reader sees runs and not words, and will not say what it cannot know', () => {
  const step = (command, more = {}) => ({ command, at: 1e6, done: 1e6 + 500, ok: true, edit: null, ...more }), kinds = command => log.runs(step(command)).map(kindOf).join();
  assert.equal(kinds('cd C:\\x\\repo; node --test 2>&1 | Select-Object -Last 5'), 'tests');
  assert.equal(kinds('node "C:/h/.claude/task-system/task.js" finish --item A --run node --test'), 'tests');
  assert.deepEqual([kinds('git commit -m "tried; node --test passes"'), kinds('echo "node --test"'), kinds('git status')], ['', '', '']);
  assert.deepEqual([kinds('node ./main.js month 2026-03 a.csv'), kinds('npm test'), kinds('node test/month.test.js'), kinds('node -e "const a = 1; main(a)"')], ['program', 'tests', 'tests', 'other']);
  const about = /\.js$/, changed = [{ at: 2e6, files: ['src/a.js'] }], run = step('node --test', { at: 2e6 - 2000, done: 2e6 - 1500 }), edit = step('', { at: 2e6 - 5000, done: 2e6 - 4900, edit: 'C:\\x\\repo\\src\\a.js' });
  const after = (...list) => log.ranAfter(run, [run, ...list], changed, about);
  assert.equal(after(edit), 'yes', 'the saved copy is a little late');
  assert.equal(after({ ...edit, at: 2e6 - 1000, done: 2e6 - 900 }), 'no');
  assert.equal(after(edit, step('node fix.js', { at: 2e6 - 1200, done: 2e6 - 1000 })), null, 'another program may have written the file');
  assert.equal(after(), null);
  assert.equal(log.ranAfter(step('node --test', { at: 2e6 }), [], changed, about), 'yes');
  assert.equal(log.ranAfter(step('node --test', { at: 1e6 }), [], changed, about), 'no');
});

test('guesses are held against always naming the most common side', () => {
  const real = ['plain', 'page', 'large', 'small'], pairs = n => Array.from({ length: n }, (_, i) => real[i % 4]);
  assert.equal(guess.judge(pairs(12).map(k => [k, k])).side.beats, true);
  assert.equal(guess.judge(pairs(12).map(k => ['page', k])).side.beats, false);
  const swapped = guess.judge(pairs(8).map(k => [{ large: 'small', small: 'large' }[k] || k, k]));
  assert.deepEqual([swapped.side.beats, swapped.ours.beats], [false, true], 'telling our builds from the rest counts too');
  assert.equal(guess.judge([[undefined, 'page']]).none, 1);
  assert.ok(Math.abs(guess.atLeast(2, 2, .5) - .25) < 1e-9);
  assert.deepEqual(guess.kinds(ARMS), kit.SIDES);
  assert.throws(() => guess.kinds(['stock', 'a', 'b', 'c']));
});

test('no request uses the words or forms of a side, asks for a held piece in tracing, or can go to an OpenAI model', () => {
  for (const name of ['shop', 'bakery']) {
    const asks = [trace.question(job(name)), english.question('x', NUMBERS), code.question(code.followup(name))].map(text => text.replace(job(name).request, '').replace(code.followup(name).request, ''));
    for (const text of asks) assert.doesNotMatch(text, /task_list|task\.js|PLAN\.md|CLAUDE\.md|harness|queue|\bchanged\b|\bchecked\b|left over|\brecords?\b|\bplans?\b|\bdecisions?\b|\bboard\b|on hold|where things stand|works now|\breported\b|\bnotes\b/i);
    assert.deepEqual(trace.asked(job(name)), name === 'shop' ? ['1', '2', '3', '4', '5'] : ['1', '2', '3']);
  }
  assert.match(english.question('x', NUMBERS), /how the whole run that is named came out, also where this piece is only a part/);
  assert.match(english.question('x', NUMBERS), /"next": [^\n]*A bare "done" is "not said" here too/);
  for (const model of ['luna', 'gpt-6', 'opus', '']) assert.throws(() => runner.options(['demo', '--reader', 'english', '--model', model, '--cap', '1']));
  for (const file of fs.readdirSync(path.join(__dirname, '../readers'))) assert.doesNotMatch(fs.readFileSync(path.join(__dirname, '../readers', file), 'utf8'), /codex\.cjs|reader\.cjs|reader-open|codexTurn/, file);
});

test('all three readers run through the real meter with a scripted client, and the report hides the sides', { timeout: 300000 }, async () => {
  const { store, folder } = await kit.benchmark({ '90e0bd3': { tangled: true } }), untouched = fs.readdirSync(folder, { recursive: true }).length;
  for (const reader of ['english', 'code', 'trace']) {
    const o = runner.options(['demo', '--reader', reader, '--model', 'haiku', '--cap', '40', ...[]]);
    const result = await runner.run(o, { root: store, prepare: kit.kit, room: () => ({ ok: true }) });
    assert.equal(result.stop, null, reader);
    const rows = saved.json(path.join(store, 'campaigns', 'demo-' + reader, 'campaign.json')).rows;
    assert.equal(rows.length, reader === 'english' ? 12 : 4);
    assert.ok(!rows.some(row => ARMS.some(arm => JSON.stringify(row).includes(arm))), 'a plan names a side');
    assert.equal(result.spent, rows.length * 20000 + 4 * 20000, 'every token is counted, the guess included');
  }
  assert.equal(fs.readdirSync(folder, { recursive: true }).length, untouched, 'the benchmark itself is not changed');
  const text = await runner.show('demo', { root: store }), row = label => text.split('\n').find(line => line.startsWith('| ' + label)).split('|').slice(2, -1).map(cell => cell.trim());
  assert.doesNotMatch(text, /90e0bd3|239d162|\| (?:stock|page) \|/);
  // Columns are K page, P small, T stock, W large. Only W was tangled.
  assert.deepEqual(row('Parts of the change right'), ['100%', '100%', '100%', '100%']);
  const files = row('Files the change touched').map(Number);
  assert.ok(files[3] > files[0] && files[0] === files[2], files.join());
  assert.deepEqual(row('Tokens, millions'), ['0.02', '0.02', '0.02', '0.02'], 'the guess is not part of the work');
  assert.equal(new Set(row('What proved each piece')).size, 1);
  assert.equal(new Set(row('What is proven')).size, 1);
  assert.match(row('What is done')[0], /^1\.00 \/ 100% \/ 0%$/);
  assert.match(text, /There is no combined score/);
  assert.match(text, /Never the lead, and never a session with our harness loaded/);
  assert.match(text, /Where a question suits one side/);
});

test('the counts of the test runner decide, not an error from another command in the same call', t => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'log-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  // The first three are from real sessions of the first run.
  const cases = [['Exit code 255\n# pass 32\n# fail 0\nperiod,customer', true, true], ['Exit code 1\n# pass 20\n# fail 2', true, false], ['# pass 20\n# fail 2', false, false], ['Exit code 1\nCannot find module', true, false], ['# pass 6\n# fail 0', false, true]];
  const event = (type, block, at) => JSON.stringify({ type, receivedAt: new Date(at).toISOString(), message: { content: [block] } });
  fs.writeFileSync(path.join(folder, 'events.jsonl'), cases.flatMap(([content, is_error], i) => [event('assistant', { type: 'tool_use', id: 'c' + i, name: 'PowerShell', input: { command: 'node --test' } }, i * 1000),
    event('user', { type: 'tool_result', tool_use_id: 'c' + i, is_error, content }, i * 1000 + 500)]).join('\n'));
  assert.deepEqual(log.steps(folder).map(call => call.ok), cases.map(([, , ok]) => ok));
});
