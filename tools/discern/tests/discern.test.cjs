'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { choose, schedule, pool, compare, complete, sides, signTest } = require('../plan.cjs');
const { keepTable, outside, pointers, trace } = require('../worker.cjs');
const { options, run } = require('../run.cjs');
const { overnight } = require('../tasks.json');
const codex = require('../codex.cjs');
const { pick } = require('../pick.cjs');

const pair = (task, before, after, extra = {}) => ['old', 'new'].map((arm, i) =>
  ({ task, pass: 1, arm, score: [before, after][i], clean: false, tokens: 100, seconds: 60, ...extra }));
let serial = 0;
const many = (n, before, after, extra) => Array.from({ length: n }, () => pair('t' + serial++, before, after, extra)).flat();
const arms = ['old', 'new'];

test('both builds run every task once per pass and take turns going first', () => {
  const rows = schedule([{ id: 'a/b/1' }, { id: 'a/b/2' }], arms, 2);
  assert.equal(new Set(rows.map(r => r.id)).size, 8);
  assert.deepEqual(rows.filter((_, i) => i % 2 === 0).map(r => r.arm), ['old', 'new', 'new', 'old']);
});

test('quick refuses an index that lacks one of its tasks', () => {
  assert.throws(() => choose('quick', [{ id: 'cf_gwas/locus/17', pool: 'practice' }]), /prepare\.py/);
});

test('long leaves the held-back tasks out', () => {
  assert.deepEqual(choose('long', [{ id: 'a', pool: 'practice' }, { id: 'b', pool: 'held-back' }]).map(t => t.id), ['a']);
});

test('identical results name no winner', () => {
  const r = compare([...many(20, 3, 3), ...many(12, 1, 1)], arms, 'long');
  assert.equal(r.verdict, 'inconclusive');
  assert.equal(r.gain, 0);
  assert.equal(r.differ, 0);
});

test('a clear gain on faulty tasks with clean tasks unharmed is better', () => {
  const r = compare([...many(16, 1, 3), ...many(16, 3, 3), ...many(8, 3, 3, { clean: true })], arms, 'long');
  assert.equal(r.verdict, 'better');
  assert.equal(r.gain, 16 / 40);
});

test('the same gain is not better when clean tasks get worse', () => {
  assert.equal(compare([...many(24, 1, 3), ...many(8, 3, 2, { clean: true })], arms, 'long').verdict, 'inconclusive');
});

test('the same gain is not better when each full mark costs over 10% more tokens', () => {
  const runs = [...many(16, 1, 3), ...many(16, 3, 3), ...many(8, 3, 3, { clean: true })]
    .map(r => r.arm === 'new' ? { ...r, tokens: 400 } : r);
  assert.equal(compare(runs, arms, 'long').verdict, 'inconclusive');
});

test('four lucky tasks are not enough to call a build better', () => {
  const r = compare([...many(4, 1, 3), ...many(20, 3, 3), ...many(8, 3, 3, { clean: true })], arms, 'long');
  assert.ok(r.gain >= .1 && r.gainInterval[0] > 0);
  assert.equal(r.chance, .125);
  assert.equal(r.verdict, 'inconclusive');
});

test('repeats of one task count once in the sign test', () => {
  assert.equal(signTest([[1, 1, 1], [0, 0, 0]]), 1);
  assert.equal(signTest(Array(6).fill([1])), 2 / 64);
  assert.equal(signTest([]), 1);
});

test('a clear loss is rejected', () => {
  assert.equal(compare(many(32, 3, 1), arms, 'long').verdict, 'reject: worse');
});

test('quick can stop a broken build but never calls one better', () => {
  assert.match(compare(many(9, 3, 0), arms, 'quick').verdict, /^stop/);
  assert.match(compare(many(9, 0, 3), arms, 'quick').verdict, /run long to decide/);
});

test('a run the service stopped removes its pair instead of scoring zero', () => {
  const runs = [...pair('a', 3, 3), ...pair('b', 3, 0)];
  runs[3].invalid = 'usage limit';
  const r = compare(runs, arms, 'long');
  assert.deepEqual([r.pairs, r.dropped, r.gain], [1, 1, 0]);
});

test('only a table the worker wrote inside its project is kept', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'discern-')), folder = path.join(dir, 'repo'), kept = path.join(dir, 'kept.csv');
  fs.mkdirSync(path.join(folder, 'data'), { recursive: true });
  for (const f of ['repo/de.csv', 'repo/data/mine.csv', 'repo/data/input.csv', 'other.csv']) fs.writeFileSync(path.join(dir, f), f);
  const answer = path.join(folder, 'answer.json');
  const keep = named => {
    fs.rmSync(kept, { force: true });
    fs.writeFileSync(answer, '\uFEFF' + JSON.stringify({ output_path: named }));
    keepTable(folder, answer, kept, new Set([path.join('data', 'input.csv')]));
    return fs.existsSync(kept) && fs.readFileSync(kept, 'utf8');
  };
  assert.equal(keep('de.csv'), 'repo/de.csv');
  assert.equal(keep(path.join(folder, 'de.csv')), 'repo/de.csv');
  assert.equal(keep('data/mine.csv'), 'repo/data/mine.csv');
  assert.equal(keep('data/input.csv'), false);
  assert.equal(keep(path.join(dir, 'other.csv')), false);
  assert.equal(keep(null), false);
  fs.rmSync(dir, { recursive: true });
});

test('commands that look outside the run are listed', () => {
  const event = command => JSON.stringify({ message: { content: [{ type: 'tool_use', input: { command } }] } });
  const own = 'C:\\tmp\\h6\\discern\\x\\runs\\ab';
  assert.deepEqual(outside(event('python C:\\tmp\\h6\\discern\\x\\runs\\ab\\repo\\fit.py'), own), []);
  assert.equal(outside(event('Get-ChildItem C:\\Users\\james\\Documents'), own).length, 1);
  assert.equal(outside(event('curl https://example.org'), own).length, 1);
  const luna = command => JSON.stringify({ type: 'item.completed', item: { type: 'command_execution', command } });
  assert.equal(outside(luna('dir C:\\Users\\james\\.claude'), own).length, 1);
  assert.deepEqual(outside(luna('python fit.py'), own), []);
});

test('a token cap starts nothing new, and a resumed campaign counts what it already spent', async () => {
  const jobs = n => Array.from({ length: n }, (_, i) => ({ id: 'r' + i })), ran = [];
  const work = async row => { ran.push(row.id); return { tokens: 10 }; };
  const waiting = jobs(6);
  assert.deepEqual(await pool(waiting, 1, work, 30), { stop: 'token cap reached', spent: 30 });
  assert.deepEqual([ran.length, waiting.length], [3, 3]);
  assert.equal((await pool(waiting, 1, work, 30, 30)).stop, 'token cap reached');
  assert.equal(ran.length, 3);
  assert.deepEqual(await pool(waiting, 2, work, 100, 30), { stop: null, spent: 60 });
});

test('a run the service refuses stops the rest', async () => {
  const waiting = [{ id: 'a' }, { id: 'b' }];
  assert.equal((await pool(waiting, 1, async () => ({ tokens: 0, invalid: 'usage limit' }))).stop, 'usage limit');
  assert.equal(waiting.length, 1);
});

test('three set-ups run every long task once per pass', () => {
  const tasks = Array.from({ length: 32 }, (_, i) => ({ id: 't' + i }));
  const rows = schedule(tasks, ['stock', 'dev', 'new'], 3);
  assert.equal(rows.length, 288);
  assert.equal(new Set(rows.map(r => r.id)).size, 288);
});

test('a stopped session without a token count is left out of the tokens, not counted as free', () => {
  const run = (task, arm, tokens) => ({ task, arm, pass: 1, score: 3, clean: false, tokens, seconds: 1 });
  const r = compare([run('a', 'old', 100), run('a', 'new', 50), run('b', 'old', 100), run('b', 'new', 0)], ['old', 'new'], 'long');
  assert.deepEqual([r.pairs, r.unmetered, r.old.tokens, r.new.tokens, r.tokenRatio], [2, 1, 100, 50, .5]);
});

test('the pick is fixed by its seed, keeps two clean tasks and repeats none', () => {
  const tasks = Array.from({ length: 16 }, (_, i) => ({ id: 't' + i, clean: i < 3 }));
  for (const seed of ['a', 'b', 'c', 'd', 'e']) {
    const ids = pick(tasks, seed).flat();
    assert.deepEqual([ids.length, new Set(ids).size], [9, 9]);
    assert.ok(ids.filter(id => Number(id.slice(1)) < 3).length >= 2);
    assert.deepEqual(pick([...tasks].reverse(), seed).flat(), ids);
  }
});

test('long takes a named list of tasks, held-back ones included, and says when one is missing', async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'set-')), printed = [];
  t.after(() => fs.rmSync(root, { recursive: true }));
  t.mock.method(console, 'log', line => printed.push(line));
  const go = ids => {
    fs.writeFileSync(path.join(root, 'index.json'), JSON.stringify({ tasks: ids.map(id => ({ id, pool: 'held-back' })) }));
    return run('long', options(['--arms', 'stock,stock@high', '--set', 'overnight', '--passes', '1', '--dry']), { root, launch: assert.fail });
  };
  await go(overnight.tasks);
  assert.equal(printed.filter(line => /^stock\./.test(line)).length, overnight.tasks.length);
  await assert.rejects(go(overnight.tasks.slice(1)), /lacks tasks of overnight/);
  await assert.rejects(run('queue', options(['--arms', 'stock,stock@high', '--set', 'overnight', '--dry']), { root }), /--set names a list/);
});

test('a misspelt option stops the command', () => {
  assert.throws(() => options(['--olde', 'x']), /Usage/);
  assert.throws(() => options(['old', 'x']), /Usage/);
});

test('Codex tokens count cached input once, and a killed turn is marked incomplete', () => {
  const lines = [{ type: 'turn.started' }, { type: 'turn.completed', usage: { input_tokens: 900, cached_input_tokens: 800, output_tokens: 50 } }];
  const log = rows => rows.map(r => JSON.stringify(r)).join('\n');
  assert.deepEqual(codex.usage(log(lines)), { started: true, tokens: 950, output: 50, complete: true, failure: null });
  assert.equal(codex.usage(log(lines.slice(0, 1)) + '\n{"type":"tur').complete, false);
  assert.equal(codex.usage(log([lines[0], { type: 'turn.failed', error: { message: 'usage limit' } }])).failure, 'usage limit');
});

test('a model is chosen by name, needs a cap to run and cannot be mixed with Codex', async () => {
  assert.deepEqual([options([]).client, options(['--model', 'sonnet']).model, options(['--first', 'stock']).first], ['claude', 'sonnet', 'stock']);
  for (const bad of [['--model', 'opus'], ['--model', 'toString'], ['--model', 'haiku', '--client', 'codex']]) assert.throws(() => options(bad), /Usage/);
  await assert.rejects(run('long', { ...options(['--model', 'haiku', '--arms', 'stock,a']) }), /cap/);
});

test('refusals, lookups and mentions of the answers are read from the log', () => {
  const lines = [{ type: 'assistant', message: { id: 'a', content: [{ type: 'tool_use', id: '1', input: { command: 'python -m pip --python a\\python.exe install x' } }, { type: 'tool_use', id: '5', input: { command: 'curl example.org' } }] } },
    { type: 'assistant', message: { id: 'a', content: [{ type: 'tool_use', id: '2', input: { file_path: 'x.py', content: 'open("/home/u/scbench/catalog/a")' } }] } },
    { type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: '2', is_error: true, content: 'PreToolUse:Write hook error: no task' }] } },
    { type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: '1', is_error: true, content: [{ type: 'text', text: 'Exit code 1' }] }, { type: 'tool_result', tool_use_id: '4', is_error: true, content: '<tool_use_error>Error: No such tool available: Agent' }] } },
    { type: 'assistant', message: { id: 'b', content: [{ type: 'text', text: 'see https://example.org' }] } },
    { type: 'result', permission_denials: [{ tool_use_id: '3' }] }, { type: 'result', permission_denials: [{ tool_use_id: '3' }] }];
  const seen = trace(lines.map(l => JSON.stringify(l)).join('\n') + '\n{"cut');
  assert.deepEqual([seen.turns, seen.refused, seen.packages.length, seen.web.length, seen.answers.length], [2, 3, 1, 1, 1]);
  assert.match(seen.web[0], /curl/);
  assert.deepEqual(trace(JSON.stringify({ message: { content: [{ type: 'tool_use', input: { command: 'python fit.py --url http://localhost:1' } }] } })), { turns: null, refused: null, finishRefused: null, packages: [], web: [], answers: [] });
});

test('each refusal by finish is counted once, and a close, its help or a printed refusal is not', () => {
  const call = (id, command, text) => [{ type: 'assistant', message: { id, content: [{ type: 'tool_use', id, input: { command } }] } },
    { type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: id, is_error: false, content: [{ type: 'text', text }] }] } }];
  const finish = 'node "$HOME/.claude/task-system/task.js" finish --item ANALYSIS --checked "a -> b"', copy = 'Exit code 1\nTask 00 not finished:\n  1 new duplicate block(s)';
  const lines = [...call('a', finish, copy), ...call('b', finish, 'node : ' + copy), ...call('c', finish, 'Task 00 done: x.md'), ...call('d', 'node task.js finish', 'finish needs --checked "<command you ran>"'),
    ...call('e', 'node task.js finish --help', 'unknown flag --help for finish'), ...call('f', 'Get-Content log.txt', copy)];
  assert.equal(trace(lines.map(l => JSON.stringify(l)).join('\n')).finishRefused, 3);
});

test('a saved program that names the answers folder is listed', t => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'pointers-'));
  t.after(() => fs.rmSync(folder, { recursive: true }));
  fs.mkdirSync(path.join(folder, 'files'));
  fs.writeFileSync(path.join(folder, 'files/a.py'), 'p = "~/scbench/catalog"');
  fs.writeFileSync(path.join(folder, 'b.py'), 'p = 1');
  assert.deepEqual(pointers(folder), ['saved file ' + path.join('files', 'a.py')]);
});

test('the three-way table counts every session and shows a dash for what an old log lacks', () => {
  const base = { task: 't', pass: 1, seconds: 60, late: false, ended: 'success', turns: 10, refused: 1, web: [], answers: [] };
  const list = [{ ...base, id: 's.1', arm: 'stock', part: 1, full: true, tokens: 2e6 },
    { ...base, id: 's.2', arm: 'stock', task: 'u', part: 0, tokens: 1e6, late: true, web: ['curl | x'] }, { ...base, id: 's.3', arm: 'stock', task: 'v', invalid: 'usage limit', part: 0, tokens: 1e6 },
    { id: 'd.1', arm: 'dev', task: 't', pass: 1, part: .5, tokens: 1e6, seconds: 60 }, { id: 'd.2', arm: 'dev', task: 'u', pass: 1, part: .5, tokens: 3e6, estimated: 1e6, late: true, over: true, seconds: 60 },
    { id: 'd.3', arm: 'dev', task: 'v', pass: 1, part: .5, tokens: 0, seconds: 60 }];
  const text = sides(list, ['stock', 'dev'], [...list, { id: 'd.4', arm: 'dev' }]).join('\n');
  for (const line of ['Sessions started, of planned | 3 of 3 | 3 of 4', 'Refused by the service or void | 1 | 0', 'Mean score, percent | 50 | 50', 'Full marks | 1 of 2 | 0 of 3', 'Raw tokens, millions | 4.00 | 4.00', '...sessions partly estimated | 0 | 1', 'without estimates (pairs) | 1.00 (2) | 0.50 (1)', 'stock, all (pairs) | 1.00 (2) | 1.33 (2)', 'Reached the token ceiling | 0 | 1', 'Paired tasks, valid on every side | 2 | 2', '...their mean score, percent | 50 | 50', '...their full marks | 1 of 2 | 0 of 2', 'campaign stopped: d.4.',
    '...sessions with an incomplete count | 0 | 1', 'Times `finish` refused to close | - | -', 'Mean minutes, with equal company (sessions) | 1.0 (2) | 1.0 (3)', 'Tokens per full mark, millions | 4.00 | -', 'Mean turns | 10.0 | -', 'Timed out | 1 | 0', 'Refused tool calls | 3 | -', 'Sessions with a possible web lookup | 1 | -', '- s.2, possible web lookup: `curl | x`', 'do not say how many sessions ran beside them']) assert.ok(text.includes(line), line + '\n' + text);
});

test('minutes come only from tasks whose sessions all had equal company', () => {
  const run = (id, task, arm, seconds, share, full = 3) => ({ id, task, arm, pass: 1, part: 1, full: true, score: 3, tokens: 1, seconds, company: { mean: 1, full, share } });
  const rows = [run('a', 't', 's', 60, 1), run('b', 't', 'd', 120, .95), run('c', 'u', 's', 60, 1), run('d', 'u', 'd', 600, .2), run('e', 'v', 's', 600, 1, 1), run('f', 'v', 'd', 60, 1)];
  const text = sides(rows, ['s', 'd'], rows).join('\n');
  assert.ok(text.includes('...their mean minutes, with equal company | 1.0 | 2.0'), text);
  assert.ok(text.includes('with equal company (sessions) | 1.0 (2) | 1.5 (2)'), text);
  assert.match(text, /Not timed, .*: d, e\./);
  assert.doesNotMatch(text, /do not say how many/);
  assert.deepEqual(['old', 'new'].map(k => compare(rows, ['s', 'd'], 'long')[k].minutes), [1, 2]);
  assert.equal(compare(rows.slice(2, 4), ['s', 'd'], 'long').old.minutes, null);
});

test('the report says whether missing sessions are waiting or were stopped', () => {
  const planned = [{ id: 's.1', arm: 's' }, { id: 'd.1', arm: 'd' }], said = status => sides([], ['s', 'd'], planned, status).join('\n');
  assert.match(said({ stop: null, first: 's' }), /Still waiting\. .*: s\.1, d\.1\./);
  assert.match(said({ stop: 'token cap reached', first: 's' }), /campaign stopped \(token cap reached\): s\.1/);
});

test('an estimated session is left out of the token ratio, which is also given with it', () => {
  const run = (task, arm, tokens, estimated) => ({ task, arm, pass: 1, score: 3, clean: false, tokens, estimated, seconds: 1 });
  const r = compare([run('a', 'old', 100), run('a', 'new', 50), run('b', 'old', 100), run('b', 'new', 250, 90)], ['old', 'new'], 'long');
  assert.deepEqual([r.pairs, r.unmetered, r.estimated, r.tokenRatio, r.tokenRatioAll], [2, 0, 1, .5, 1.5]);
});

test('the analysis request makes no claim about the network', () => {
  assert.doesNotMatch(fs.readFileSync(require.resolve('../worker.cjs'), 'utf8'), /network is off/i);
});

test('a task that one side lacks leaves the comparison of the others too', () => {
  const run = (task, arm, score, invalid) => ({ id: arm + task, task, arm, pass: 1, score, invalid, clean: false, tokens: 10, seconds: 1 });
  const rows = [run('a', 's', 3), run('a', 'd', 3), run('a', 'c', 1), run('b', 'd', 0), run('b', 'c', 3), run('c', 's', 1, 'refused'), run('c', 'd', 0), run('c', 'c', 3)];
  assert.deepEqual(complete(rows, ['s', 'd', 'c']).map(r => r.id), ['sa', 'da', 'ca']);
  assert.equal(compare(complete(rows, ['s', 'd', 'c']), ['d', 'c'], 'long').pairs, 1);
});
