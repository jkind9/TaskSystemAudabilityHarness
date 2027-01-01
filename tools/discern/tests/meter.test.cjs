'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pool } = require('../plan.cjs');
const { dispatch } = require('../meter.cjs');
const coding = require('../coding.cjs');
const analysis = require('../run.cjs');
const worker = require('../worker.cjs');
const codex = require('../codex.cjs');
const helpers = require('../helpers.cjs');
const { READERS } = require('../readers/session.cjs');
const { quick } = require('../tasks.json');

const ok = { tokens: 3, tokensPartial: false, usd: 0.01, exit: 0, invalid: null };
const rows = () => Array.from({ length: 5 }, (_, id) => ({ id }));
const tick = () => new Promise(resolve => setImmediate(resolve));

test('a reservation includes every running lane and releases unused tokens', async () => {
  for (const width of [1, 4]) {
    const waiting = rows();
    assert.deepEqual(await pool(waiting, width, assert.fail, 10, 9, { bound: 3 }),
      { stop: 'insufficient token allowance', spent: 9 });
    assert.equal(waiting.length, 5);
  }
  let starts = 0;
  const running = pool(rows(), 4, async () => { starts++; await tick(); return { tokens: 2 }; }, 10, 4, { bound: 3 });
  assert.equal(starts, 2);
  assert.deepEqual(await running, { stop: 'insufficient token allowance', spent: 8 });
  assert.equal(starts, 2);
  assert.deepEqual(await pool(rows(), 4, async () => ({ tokens: 1 }), 7, 0, { bound: 3 }), { stop: null, spent: 5 });
});

test('a lane waiting for RAM rechecks the stop before taking a row', async () => {
  for (const stop of [{ invalid: 'quota' }, { invalid: 'authentication' }, { tokensPartial: true }, { exit: 1 }, { usd: null }, {}]) {
    let starts = 0, waits = 0;
    const delay = () => starts && ++waits === 1 && tick();
    const waiting = rows(), cap = Object.keys(stop).length ? 10 : 3;
    const result = await pool(waiting, 2, async () => { starts++; return { ...ok, ...stop }; }, cap, 0, { delay, client: 'claude' });
    assert.ok(result.stop);
    assert.deepEqual([waits, starts, waiting.length, result.spent], [1, 1, 4, 3]);
  }
});

test('missing or malformed counts cannot become NaN, savings or further launches', async () => {
  for (const first of [null, {}, ...[undefined, -1, 0, 2.5, Infinity, '2'].map(tokens => ({ tokens })), { ...ok, helpers: ['review'] }]) {
    const waiting = rows(), result = await pool(waiting, 1, async () => first, 10, 1);
    assert.match(result.stop, /unknown/);
    assert.deepEqual([waiting.length, result.spent], [4, first?.helpers ? 4 : 1]);
  }
  assert.equal((await pool(rows(), 1, assert.fail, 10, NaN)).stop, 'unknown prior spend');
  assert.equal((await pool(rows(), 1, assert.fail, 10, 0, { bound: -1 })).stop, 'no verified token bound');
});

function fixture(t, codingMode) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'discern-meter-'));
  t.after(() => fs.rmSync(root, { recursive: true }));
  const revisions = { base: 'c423e6bfdc340fa17f584050b0f4f4b2425f33fe', next: '2f06f5cd0857e5f37552b48ea1f1263aea61d006' };
  t.mock.method(worker, 'resolve', name => revisions[name] || name);
  t.mock.method(os, 'freemem', () => 4 * 2 ** 30);
  fs.writeFileSync(path.join(root, 'index.json'), JSON.stringify({ tasks: quick.map(id => ({ id, pool: 'practice' })) }));
  const o = codingMode ? coding.options(['--name', 'practice-again', '--arms', 'base,next', '--problems', 'file_backup,etl_pipeline']) :
    analysis.options(['--name', 'second-look-2', '--old', 'base', '--new', 'next']);
  const run = (changes, launch) => {
    const options = { ...o, width: '1', cap: '0.000010', ...changes };
    const deps = { root, launch, prepare: launch ? () => ({}) : assert.fail };
    return codingMode ? coding.run(options, deps) : analysis.run(changes.mode || 'quick', options, deps);
  };
  return { run, root, folder: path.join(root, 'campaigns', o.name) };
}

function fake(...results) {
  const starts = [];
  async function launch(kit, { row, record, out }) {
    starts.push(row.id);
    const result = results.shift() || ok;
    record(result);
    if (result.interrupt) throw Error('copy failed');
    const receipt = { ...row, ...result, seconds: 1 };
    fs.writeFileSync(path.join(out, 'run.json'), JSON.stringify(receipt));
    return receipt;
  }
  return Object.assign(launch, { maxTokens: 3, starts });
}

function unbounded(...results) {
  const launch = fake(...results);
  delete launch.maxTokens;
  return launch;
}

function clear(launch, hold) {
  launch.verifyAllowance = () => ({ hold, evidence: 'simulated allowance check' });
}

test('a renamed coding run rejects Windows path aliases before any launch', async t => {
  const { run } = fixture(t, true), launch = unbounded();
  for (const problems of ['FILE_BACKUP,ETL_PIPELINE', './file_backup,./etl_pipeline', 'file_backup.', 'x\\..\\etl_pipeline', 'FILE_B~1']) {
    await assert.rejects(run({ name: 'renamed', cap: '25', problems }, launch), /problem ID/);
  }
  assert.deepEqual(launch.starts, []);
});

for (const mode of ['coding', 'quick']) {
  const setup = t => fixture(t, mode === 'coding');
  test(mode + ' still requires an explicit practice cap, including after renaming', async t => {
    const { run, root } = setup(t);
    for (const plan of [{}, { name: 'another-name' }]) {
      for (const cap of [undefined, '36', 'Infinity', '-1']) await assert.rejects(run({ ...plan, cap }), /cap|Usage/);
    }
    if (mode === 'coding') await assert.rejects(run({ cap: '35', name: 'second-look-2' }), /cap/);
    const bad = fake();
    bad.maxTokens = 0;
    assert.equal((await run({}, bad)).stop, 'no verified token bound');
    assert.equal(fs.existsSync(path.join(root, 'campaigns')), false);
  });

  test(mode + ' accepts the documented cap without a per-job maximum and reports final charges', async t => {
    const { run } = setup(t), cap = mode === 'coding' ? '25' : '35', count = mode === 'coding' ? 4 : 18;
    const warnings = [];
    t.mock.method(console, 'warn', text => warnings.push(text));
    const launch = unbounded(), result = await run({ cap, width: '4' }, launch);
    assert.deepEqual([result.stop, result.spent, launch.starts.length], [null, 3 * count, count]);
    assert.match(warnings[0], new RegExp(cap + '000000.*new starts'));
    assert.match(warnings[1], new RegExp(3 * count + ' raw tokens'));
  });

  test(mode + ' stops new starts at the cutoff and counts work already running, even on resume', async t => {
    const { run } = setup(t), launch = unbounded(), warnings = [];
    t.mock.method(console, 'warn', text => warnings.push(text));
    const plan = { name: 'another-name', cap: '0.000003', width: '2' };
    for (let pass = 0; pass < 2; pass++) {
      const r = await run(plan, launch);
      assert.deepEqual([r.stop, r.spent, launch.starts.length], ['token cap reached', 6, 2]);
      assert.match(warnings.at(-1), /6 raw tokens.*3 above the cutoff/);
    }
  });

  test(mode + ' holds unbounded work across restarts on quota and incomplete charges', async t => {
    const { run } = setup(t);
    for (const [i, change] of [{ invalid: 'quota' }, { invalid: 'service refused the request' },
      { tokensPartial: true }, { usd: null }, { invalid: 'quota', tokens: undefined }].entries()) {
      const launch = unbounded({ ...ok, ...change });
      const plan = { name: 'fault-' + i };
      await run(plan, launch);
      launch.verifyAllowance = change.tokensPartial || change.usd === null || 'tokens' in change ? assert.fail : undefined;
      const r = await run(plan, launch);
      assert.match(r.stop, /quota|refused|unknown/);
      assert.deepEqual([r.spent, launch.starts.length], ['tokens' in change ? 0 : 3, 1]);
    }
  });

  test(mode + ' charges a refusal once across explicit retries and keeps each receipt', async t => {
    const { run, folder } = setup(t);
    const refusal = { ...ok, invalid: 'quota', tokens: 1 };
    const launch = fake(refusal, refusal);
    assert.equal((await run({}, launch)).spent, 1);
    const first = await run({}, launch);
    assert.deepEqual([first.stop, first.spent, launch.starts.length], ['quota', 1, 1]);
    const other = fake(refusal), plan = { name: 'other' };
    await run(plan, other);
    clear(launch, (await run(plan, other)).hold);
    assert.equal((await run({}, launch)).stop, 'quota');
    assert.equal(launch.starts.length, 1);
    clear(launch, first.hold);
    assert.equal((await run({}, launch)).spent, 2);
    const second = await run({}, launch);
    assert.deepEqual([second.stop, second.spent, launch.starts.length], ['quota', 2, 2]);
    assert.notEqual(first.hold, second.hold);
    clear(launch, second.hold);
    await assert.rejects(run({ cap: '1' }, launch), /different plan/);
    assert.equal((await run({}, launch)).spent, 8);
    assert.equal((await run({}, launch)).spent, 8);
    const [id] = launch.starts;
    assert.deepEqual(launch.starts.slice(0, 3), [id, id, id]);
    assert.equal(launch.starts.length, 4);
    const read = (n, file) => JSON.parse(fs.readFileSync(path.join(folder, 'attempts', id, String(n), file)));
    for (const [index, result] of [first, second].entries()) {
      assert.equal(read(index + 1, 'run.json').invalid, 'quota');
      assert.deepEqual(read(index + 1, 'charge.json'), refusal);
      assert.equal(read(index + 1, 'clearance.json').hold, result.hold);
    }
  });

  test(mode + ' counts one refusal and one cleared retry at the exact cutoff', async t => {
    const { run } = setup(t), plan = { cap: '0.000006' };
    const launch = unbounded({ ...ok, invalid: 'quota' });
    await run(plan, launch);
    const { hold } = await run(plan, launch);
    launch.verifyAllowance = () => ({ hold, evidence: ' ' });
    assert.equal((await run(plan, launch)).stop, 'quota');
    assert.equal(launch.starts.length, 1);
    clear(launch, hold);
    for (let pass = 0; pass < 2; pass++) {
      const { stop, spent } = await run(plan, launch);
      assert.deepEqual([stop, spent], ['token cap reached', 6]);
    }
    assert.deepEqual(launch.starts, [launch.starts[0], launch.starts[0]]);
  });

  test(mode + ' holds incomplete attempts through restart, including a failed file copy', async t => {
    const { run } = setup(t);
    for (const [i, bad] of [{ tokensPartial: true }, { usd: undefined }, { interrupt: true }, { tokens: 4 }].entries()) {
      const launch = fake({ ...ok, ...bad }), plan = { name: 'probe-' + i };
      for (let n = 0; n < 2; n++) {
        const r = await run(plan, launch);
        assert.ok(r.stop);
        assert.equal(r.spent, bad.tokens || 3);
      }
      assert.equal(launch.starts.length, 1);
    }
  });

  test(mode + ' enforces the remaining allowance on resume with four lanes', async t => {
    const { run } = setup(t);
    const launch = fake({ ...ok, tokens: 1, invalid: 'quota' }), plan = { cap: '0.000003', width: '4' };
    assert.equal((await run(plan, launch)).stop, 'quota');
    clear(launch, (await run(plan, launch)).hold);
    assert.equal((await run(plan, launch)).stop, 'insufficient token allowance');
    assert.equal(launch.starts.length, 1);
  });

  test(mode + ' rechecks after a memory wait and prevents a second controller', async t => {
    const { run } = setup(t), launch = fake({ ...ok, invalid: 'quota' });
    os.freemem.mock.mockImplementationOnce(() => 0, 1);
    t.mock.method(global, 'setTimeout', (resolve, ms) => { assert.equal(ms, 5000); setImmediate(resolve); });
    const first = run({ width: '2' }, launch);
    await assert.rejects(run({}, launch), /controller\.lock/);
    assert.equal((await first).stop, 'quota');
    assert.deepEqual([os.freemem.mock.callCount(), launch.starts.length], [2, 1]);
  });

  test(mode + ' holds a missing receipt and leaves an earlier plan intact', async t => {
    const { folder, run } = setup(t), launch = fake();
    await run({}, launch);
    const dir = path.join(folder, launch.starts[0]);
    fs.renameSync(path.join(dir, 'run.json'), path.join(dir, 'missing.json'));
    const next = await run({}, launch);
    assert.match(next.stop, /missing/);
    assert.deepEqual([launch.starts.length, next.spent], [3, 9]);
    const file = path.join(folder, 'campaign.json'), legacy = JSON.parse(fs.readFileSync(file));
    delete legacy.cap;
    delete legacy.bound;
    fs.writeFileSync(file, JSON.stringify(legacy));
    await assert.rejects(run({}, launch), /different plan/);
    assert.equal(fs.readFileSync(file, 'utf8'), JSON.stringify(legacy));
  });

  test(mode + ' never trusts an edited refusal when its independent charge disappears', async t => {
    const { folder, run } = setup(t), launch = fake({ ...ok, invalid: 'quota' });
    assert.equal((await run({}, launch)).spent, 3);
    const dir = path.join(folder, launch.starts[0]), file = path.join(dir, 'run.json');
    fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file)), tokens: 1 }));
    assert.match((await run({}, launch)).stop, /inconsistent/);
    fs.renameSync(path.join(dir, 'charge.json'), path.join(dir, 'missing.json'));
    assert.match((await run({}, launch)).stop, /missing/);
    fs.renameSync(dir, dir + '-missing');
    assert.match((await run({}, launch)).stop, /missing/);
    assert.equal(launch.starts.length, 1);
  });

  test(mode + ' stops on an unrecorded return before another dispatch', async t => {
    const { run } = setup(t), worker = fake();
    const launch = (kit, job) => worker(kit, { ...job, record() {} });
    launch.maxTokens = worker.maxTokens;
    assert.match((await run({}, launch)).stop, /missing/);
    assert.equal(worker.starts.length, 1);
  });
}

test('new uncapped campaigns require both receipts, old uncapped plans can still resume', async t => {
  const { root, run } = fixture(t, false), launch = fake({ ...ok, invalid: 'quota' });
  const options = { cap: undefined, name: 'ordinary', arms: 'stock,other', tasks: quick[0] };
  await run(options, launch);
  const folder = path.join(root, 'campaigns', options.name), dir = path.join(folder, launch.starts[0]);
  fs.renameSync(path.join(dir, 'charge.json'), path.join(dir, 'missing.json'));
  assert.match((await run(options, launch)).stop, /missing/);
  const old = path.join(root, 'campaigns', 'legacy');
  const plan = JSON.parse(fs.readFileSync(path.join(folder, 'campaign.json')));
  delete plan.meter;
  fs.mkdirSync(old);
  fs.cpSync(dir, path.join(old, launch.starts[0]), { recursive: true });
  fs.writeFileSync(path.join(old, 'campaign.json'), JSON.stringify({ ...plan, name: 'legacy' }));
  clear(launch, (await run({ ...options, name: 'legacy' }, launch)).hold);
  assert.equal((await run({ ...options, name: 'legacy' }, launch)).spent, 9);
  assert.equal(launch.starts.length, 3);
});

test('ordinary quick, long and queue campaigns retain their completed-spend rule', async t => {
  const { run } = fixture(t, false);
  for (const mode of ['quick', 'long', 'queue']) {
    const launch = unbounded();
    const r = await run({ mode, name: mode, arms: 'stock,other', cap: '0.000005' }, launch);
    assert.deepEqual([r.stop, r.spent, launch.starts.length], ['token cap reached', 6, 2]);
  }
});

test('Codex retains completed charges and holds incomplete or failed turns', () => {
  const start = { type: 'turn.started' }, end = { type: 'turn.completed', usage: { input_tokens: 7, output_tokens: 1 } };
  const read = (...events) => codex.usage([start, end, ...events].map(e => JSON.stringify(e)).join('\n'));
  for (const tail of [[start], [start, { type: 'turn.completed' }], [{ type: 'error', message: 'authentication failed' }]]) {
    const result = read(...tail);
    assert.deepEqual([result.tokens, result.complete], [8, false]);
  }
  assert.equal(read(start, end).tokens, 16);
});

test('Claude checks the final usage fields, outstanding messages, helper coverage and service errors', async () => {
  const usage = { inputTokens: 1, cacheCreationInputTokens: 2, cacheReadInputTokens: 3, outputTokens: 4 };
  async function turn(change = {}, extra, pending = []) {
    const result = { type: 'result', modelUsage: { haiku: usage }, total_cost_usd: 0.01, ...change };
    class Session {
      constructor({ onEvent }) {
        this.init = true;
        this.lastResult = result;
        this.results = 1;
        this.exited = { code: 0 };
        this.unmetered = new Map(pending);
        if (extra) onEvent(extra);
        onEvent(result);
      }
      start() { return this; }
      send() {}
      close() {}
    }
    const guard = { profileTemp() {}, dispose() {} };
    const kit = { Session, tools: {}, isolation: { boundary: () => guard }, study: { launch: () => ({ env: {} }) } };
    return worker.claudeTurn(kit, { profile: { effort: 'high' }, items: 1 });
  }
  const first = await turn();
  assert.deepEqual([first.tokens, first.tokensPartial, first.invalid], [10, false, null]);
  for (const modelUsage of [undefined, {}, { haiku: { ...usage, inputTokens: null } }]) assert.ok((await turn({ modelUsage })).tokensPartial);
  const message = { type: 'assistant', message: { id: 'a', usage: { input_tokens: 6 } } };
  assert.equal((await turn({ modelUsage: null }, message)).tokens, 6);
  assert.equal((await turn({}, message)).tokens, 10);
  const pending = await turn({}, null, [['id', { input_tokens: 3 }]]);
  assert.deepEqual([pending.tokens, pending.tokensPartial], [13, true]);
  assert.ok((await turn({}, { parent_tool_use_id: 'helper' })).tokensPartial);
  assert.ok((await turn({ is_error: true })).invalid);
  assert.ok((await turn({}, { type: 'assistant', error: 'authentication_failed' })).invalid);
  assert.equal((await turn({ is_error: true, subtype: 'error_max_budget_usd' })).invalid, null);
});

for (const mode of ['coding', 'quick']) {
  test(mode + ' can run one session alone, and the same command then finishes the rest', async t => {
    const { run } = fixture(t, mode === 'coding'), launch = unbounded(), plan = { name: 'trial', cap: '0.001', width: '4' }, side = mode === 'coding' ? 'next' : 'new';
    const alone = await run({ ...plan, first: side }, launch);
    assert.deepEqual([alone.stop, alone.spent, launch.starts.length, launch.starts[0].split('.')[0]], [null, 3, 1, side]);
    await assert.rejects(run({ ...plan, first: 'absent' }, launch), /No session of absent/);
    const all = mode === 'coding' ? 4 : 18, rest = await run(plan, launch);
    assert.deepEqual([rest.stop, rest.spent, new Set(launch.starts).size, launch.starts.length], [null, 3 * all, all, all]);
  });
}

test('a metered timeout goes on, but an unmetered one or a failed exit stops', async () => {
  const go = async change => (await pool(rows(), 1, async () => ({ ...ok, ...change }), 100, 0, { client: 'claude' })).stop;
  assert.equal(await go({ late: true, exit: 1 }), null);
  assert.equal(await go({ late: true, tokensPartial: true }), 'unknown token spend');
  assert.equal(await go({ late: true, estimated: 2, usd: null, exit: null }), null);
  assert.equal(await go({ estimated: 2, usd: null }), 'unknown USD spend');
  assert.equal(await go({ exit: 1 }), 'worker failed');
});

const haiku = worker.MODELS.haiku.id;
const usage = n => ({ inputTokens: n, cacheCreationInputTokens: 0, cacheReadInputTokens: 0, outputTokens: 0 });

/** One simulated Claude session. `script` sends events, and `interrupted` answers the clock. */
function session(t, { script = () => {}, interrupted, model = worker.MODELS.haiku, ceiling, crew }) {
  const spec = { env: {}, args: ['-p', '--model', 'old', '--disallowedTools', 'Bash,WebSearch'] }, budgets = [];
  class Session {
    constructor({ onEvent, ...made }) {
      Object.assign(this, { made, results: 0, init: true, unmetered: new Map(), exited: null });
      this.done = new Promise(resolve => { this.finish = resolve; });
      this.emit = e => {
        if (e.type === 'assistant') this.unmetered.set(e.message.id, e.message.usage);
        if (e.type === 'result') { this.results++; this.lastResult = e; this.unmetered.clear(); }
        onEvent(e);
      };
      this.child = { stdin: { write: text => { assert.equal(JSON.parse(text).request.subtype, 'interrupt'); interrupted?.(this); } } };
    }
    start() { return this; }
    send() { script(this); }
    close() { this.exited ||= { code: 0 }; this.finish(); }
    kill() { this.exited ||= { code: null }; this.finish(); }
  }
  const kit = { Session, tools: {}, isolation: { boundary: () => ({ profileTemp() {}, dispose() {} }) }, study: { launch: (_, o) => { budgets.push(o.budgetUsd); return spec; } } };
  return { spec, budgets, turn: () => worker.claudeTurn(kit, { profile: { effort: 'high' }, items: 1, model, ceiling, crew }) };
}

test('the chosen model reaches the session and its helpers, and helpers are off for every set-up', async t => {
  for (const [name, budget] of [['haiku', .6], ['sonnet', 15]]) {
    const model = worker.MODELS[name];
    const s = session(t, { model, script: x => x.emit({ type: 'result', subtype: 'success', total_cost_usd: 1, modelUsage: { [model.id]: usage(5) } }) }), r = await s.turn();
    assert.deepEqual(s.spec.args, ['-p', '--model', model.id, '--disallowedTools', 'Bash,WebSearch,Agent,Task,Workflow']);
    assert.deepEqual([s.spec.env.CLAUDE_CODE_SUBAGENT_MODEL, s.budgets[0], r.invalid, r.ran, r.ended], [model.id, budget, null, [model.id], 'success']);
  }
});

test('a session answered by another model does not count', async t => {
  const r = await session(t, { script: x => x.emit({ type: 'result', total_cost_usd: 1, modelUsage: { [haiku]: usage(5), 'claude-opus-5-5': usage(1) } }) }).turn();
  assert.equal(r.invalid, 'answered by claude-opus-5-5');
});

test('paid extra usage stops the campaign', async t => {
  const r = await session(t, { script: x => { x.emit({ type: 'rate_limit_event', rate_limit_info: { status: 'allowed', isUsingOverage: true } });
    x.emit({ type: 'result', total_cost_usd: 1, modelUsage: { [haiku]: usage(5) } }); } }).turn();
  assert.equal(r.invalid, 'service refused the request');
});

test('a session that reports a running total twice is counted once, from the last', async t => {
  const r = await session(t, { script: x => { for (const n of [5, 9]) x.emit({ type: 'result', total_cost_usd: 1, modelUsage: { [haiku]: usage(n) } }); } }).turn();
  assert.deepEqual([r.tokens, r.tokensPartial], [9, false]);
});

const reply = (id, tokens) => ({ type: 'assistant', message: { id, usage: { input_tokens: tokens } } });
const total = tokens => ({ type: 'result', subtype: 'error_during_execution', is_error: true, total_cost_usd: 1, modelUsage: { [haiku]: usage(tokens) } });

/** Runs a session until the clock stops it, and then for as long as it is given to answer. */
async function late(t, options) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const running = session(t, options).turn();
  t.mock.timers.tick(worker.LIMIT.seconds * 1000);
  t.mock.timers.tick(20000);
  return running;
}

test('a timed-out session is charged the high end of whatever its client did not report', async t => {
  const script = x => { x.emit(reply('a', 3000)); x.emit(reply('b', 4000)); }, ceiling = 3e6, spare = 54000;
  const told = await late(t, { script, ceiling, interrupted: x => x.emit(total(8000)) });
  assert.deepEqual([told.late, told.over, told.tokens, told.estimated, told.tokensPartial, told.invalid], [true, false, 8000 + spare, spare, false, null]);
  t.mock.timers.reset();
  const silent = await late(t, { script, ceiling });
  assert.deepEqual([silent.tokens, silent.estimated, silent.tokensPartial, silent.usd], [7561 + spare, 7561 + spare, false, null]);
  t.mock.timers.reset();
  const mute = await late(t, { ceiling });
  assert.deepEqual([mute.tokens, mute.estimated], [ceiling, ceiling]);
  t.mock.timers.reset();
  assert.equal((await late(t, { script })).tokensPartial, true, 'without a ceiling there is nothing to charge');
});

test('a session is stopped before its ceiling, and is charged no more than that', async t => {
  let asked = 0;
  const script = x => { for (let n = 1; !asked; n++) x.emit(reply('r' + n, 100000)); };
  const interrupted = x => { asked = x.unmetered.size; x.emit(total(asked * 100000 * 1.05)); };
  const r = await session(t, { script, interrupted, ceiling: 3e6 }).turn();
  assert.equal(asked, 26);
  assert.deepEqual([r.late, r.over, r.invalid, r.tokensPartial], [true, true, null, false]);
  assert.ok(r.tokens > 2.73e6 && r.tokens <= 3e6, String(r.tokens));
});

for (const kind of ['coding', 'analysis']) {
  test('campaigns on one budget share its cap, starting from ' + kind, async t => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'budget-')), stores = [path.join(root, 'campaigns'), path.join(root, 'coding/campaigns')];
    t.after(() => fs.rmSync(root, { recursive: true }));
    t.mock.method(os, 'freemem', () => 4 * 2 ** 30);
    const at = kind === 'coding' ? [stores[1], stores[0]] : stores;
    const go = (folder, name, launch, { cap = '0.00002', budget = 'trial', bound = 5 } = {}) => dispatch({ folder: path.join(folder, name), campaign: { name, rows: ['a', 'b'].map(id => ({ id, arm: 'x' })) },
      arms: { x: 'x' }, options: { width: 1, client: 'claude', cap, budget }, launch, prepare: () => ({}), bound, stores });
    assert.equal((await go(at[0], 'one', unbounded())).spent, 6);
    // A refused session with no count is charged its whole ceiling, and does not stop the other campaigns.
    assert.equal((await go(at[1], 'two', unbounded({ ...ok, tokens: 0, tokensPartial: true, invalid: 'service refused the request' }))).stop, 'service refused the request');
    assert.equal((await go(at[1], 'aside', unbounded(), { budget: 'other' })).spent, 6);
    const last = unbounded();
    assert.deepEqual([(await go(at[0], 'three', last)).spent, last.starts.length], [17, 2]);
    const none = unbounded();
    assert.deepEqual([(await go(at[1], 'four', none)).stop, none.starts.length], ['insufficient token allowance', 0]);
    await assert.rejects(go(at[0], 'five', none, { cap: '0.00003' }), /another cap/);
    await assert.rejects(go(at[1], 'seven', none, { bound: null }), /needs --model/);
    assert.equal(none.starts.length, 0);
  });
}

test('a hold stops before a job is taken, and the campaign can go on afterwards', async t => {
  const { folder } = fixture(t, false), launch = unbounded(), jobs = [{ id: 'a', arm: 'x' }, { id: 'b', arm: 'x' }];
  const go = hold => dispatch({ folder, campaign: { name: 'held', rows: jobs }, arms: { x: 'x' }, options: { width: 1, client: 'claude' }, launch, prepare: () => ({}), hold });
  let calls = 0;
  assert.deepEqual(await go(() => calls++ ? 'sign-in short' : null), { stop: 'sign-in short', spent: 3 });
  assert.deepEqual(launch.starts, ['a']);
  assert.deepEqual(await go(() => null), { stop: null, spent: 6 });
  assert.deepEqual(launch.starts, ['a', 'b']);
});

test('a sign-in that could end before the session refuses the start', () => {
  const kit = left => ({ study: { token: () => ({ minutesLeft: left }) } });
  assert.deepEqual([worker.signIn(kit(41), 1), worker.signIn(kit(55), 2)], [null, null]);
  assert.match(worker.signIn(kit(39), 1), /39 minutes left and a session needs 40/);
});

test('of two starts at the same moment on one budget, only one goes on', async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'budget-')), stores = [path.join(root, 'campaigns'), path.join(root, 'coding/campaigns')];
  t.after(() => fs.rmSync(root, { recursive: true }));
  t.mock.method(os, 'freemem', () => 4 * 2 ** 30);
  const launch = unbounded(), slow = Object.assign(async (kit, job) => { await tick(); return launch(kit, job); }, {});
  const go = (store, name, run = slow) => dispatch({ folder: path.join(store, name), campaign: { name, rows: [{ id: 'a', arm: 'x' }] }, arms: { x: 'x' },
    options: { width: 1, client: 'claude', cap: '0.000009', budget: 'trial' }, launch: run, prepare: () => ({}), bound: 5, stores });
  // The second start arrives after the first has counted the budget and before it has saved its own plan.
  const save = fs.writeFileSync;
  let second;
  const mock = t.mock.method(fs, 'writeFileSync', (file, ...rest) => {
    if (!second && String(file).endsWith(path.join('one', 'campaign.json'))) second = go(stores[1], 'two');
    return save(file, ...rest);
  });
  const first = go(stores[0], 'one'), both = await Promise.allSettled([first, second]);
  mock.mock.restore();
  assert.deepEqual(both.map(r => r.status), ['fulfilled', 'rejected']);
  assert.match(both[1].reason.message, /Another campaign is using this budget/);
  assert.equal(launch.starts.length, 1);
  assert.equal((await go(stores[1], 'two')).spent, 6, 'the lock is released');
  await assert.rejects(dispatch({ folder: path.join(root, 'x'), campaign: { name: 'x', rows: [] }, arms: {}, options: { width: 1, cap: '1', budget: '../x' }, launch, bound: 5, stores }), /lowercase/);
});

test('a session past its ceiling and its reservation counts as a ceiling stop, now and on a restart', async t => {
  const { folder } = fixture(t, false), launch = unbounded({ ...ok, tokens: 9, over: true });
  const go = () => dispatch({ folder, campaign: { name: 'over', rows: [{ id: 'a', arm: 'x' }, { id: 'b', arm: 'x' }] }, arms: { x: 'x' }, options: { width: 1, client: 'claude', cap: '0.00002' }, launch, prepare: () => ({}), bound: 5 });
  assert.deepEqual(await go(), { stop: null, spent: 12 });
  assert.deepEqual(await go(), { stop: null, spent: 12 });
  assert.equal(launch.starts.length, 2);
});

test('a session starts only if the cap holds its ceiling and one likely overshoot', async t => {
  const { ceiling, overshoot } = { ceiling: worker.LIMIT.tokens, overshoot: worker.LIMIT.overshoot };
  assert.ok(overshoot >= 2 * 119779);
  for (const [cap, starts] of [[ceiling + overshoot, 1], [ceiling + overshoot - 1, 0]]) {
    const { run } = fixture(t, false), launch = unbounded(), r = await run({ name: 'room-' + starts, mode: 'long', arms: 'stock,b', tasks: quick[0], model: 'haiku', cap: String(cap / 1e6) }, launch);
    assert.deepEqual([launch.starts.length, r.stop], [starts, 'insufficient token allowance']);
  }
});

test('a much larger last reply is reported as reaching the ceiling', async t => {
  const script = x => { x.emit(reply('a', 1000)); x.emit({ type: 'result', subtype: 'success', total_cost_usd: 1, modelUsage: { [haiku]: usage(3.4e6) } }); };
  const r = await session(t, { script, ceiling: 3e6 }).turn();
  assert.deepEqual([r.over, r.late, r.tokens, r.tokensPartial, r.invalid], [true, false, 3.4e6, false, null]);
});

/** The end of a session as its client reported it in the night of 1 January 2027, with the text and the counts of that session. */
const thrashing = 'Autocompact is thrashing: the context refilled to the limit within 3 turns of the previous compact, 3 times in a row.';
const ending = more => [{ type: 'assistant', error: 'invalid_request', is_api_error_message: true, message: { id: 'z', model: '<synthetic>', usage: { input_tokens: 0 }, content: [{ type: 'text', text: thrashing }] }, ...more },
  { type: 'result', subtype: 'success', is_error: true, result: thrashing, total_cost_usd: 1.77, modelUsage: { [haiku]: { inputTokens: 28866, outputTokens: 28579, cacheReadInputTokens: 194336, cacheCreationInputTokens: 81766 } }, ...more }];
/** A session with helpers allowed, as in a team or an author's campaign. The client ends with exit code 1. */
function ended(t, events) {
  const tokens = helpers.follow(path.join(os.tmpdir(), 'no-such-home')), crew = { tokens, allowed: [], denied: [], env: {}, event: e => tokens.event(e), goesOn: () => false };
  return session(t, { crew, ceiling: 25e6, script: x => { x.exited = { code: 1 }; for (const e of [reply('a', 103965), reply('b', 80000), ...events]) x.emit(e); } }).turn();
}

test('a client that gives up on a chat that is always full is called that, and pays what it counted with a margin', async t => {
  const r = await ended(t, ending({ api_error: 'autocompact_thrashing' })), margin = 103965 + 50000;
  assert.match(r.invalid, /^the client gave up/);
  assert.deepEqual([r.tokens, r.told, r.estimated, r.tokensPartial, r.over], [333547 + margin, 333547, margin, false, false]);
  const { stop, spent } = await pool(rows(), 1, async () => r, 100e6, 0, { client: 'claude', bound: 25.25e6 });
  assert.deepEqual([stop, spent], [r.invalid, r.tokens], 'it does not count as a session, so the campaign still stops');
});

test('a client that gives up without a total is charged all it was allowed, and a helper that does so ends nothing', async t => {
  const [last] = ending({ api_error: 'autocompact_thrashing' }), mute = await ended(t, [last, { type: 'result', subtype: 'success', api_error: 'autocompact_thrashing', is_error: true }]);
  assert.deepEqual([mute.tokens, mute.tokensPartial, /^the client gave up/.test(mute.invalid)], [25e6, true, true]);
  const r = await ended(t, [{ ...last, parent_tool_use_id: '1' }, { type: 'result', subtype: 'success', is_error: false, total_cost_usd: 1, modelUsage: { [haiku]: usage(200000) } }]);
  assert.equal(r.invalid, null);
});

test('a real refusal is still one, and stops the campaign, whatever the text says', async t => {
  const limit = { type: 'rate_limit_event', rate_limit_info: { status: 'rejected' } }, gaveUp = ending({ api_error: 'autocompact_thrashing' });
  for (const events of [ending({}), ending({ api_error: null, error: 'rate_limit' }), [limit, ...gaveUp]]) {
    const r = await ended(t, events);
    assert.deepEqual([r.invalid, r.tokens, r.tokensPartial], ['service refused the request', 25e6, true]);
    assert.equal((await pool(rows(), 1, async () => r, 100e6, 0, { client: 'claude', bound: 25.25e6 })).stop, 'service refused the request');
  }
});

test('a tracing reading of 14 pieces is not stopped at its work, with the room that two of them lacked', async t => {
  // The replies of the longest of the two readings that were stopped, and the same again for what was still to come.
  const sizes = Array.from({ length: 10 }, () => 82900), largest = 130498;
  const script = x => { [...sizes, ...sizes].forEach((n, i) => x.emit(reply('r' + i, n))); x.emit(reply('last', largest)); x.emit({ ...total(1.9e6), subtype: 'success', is_error: false }); };
  const r = await session(t, { script, interrupted: x => x.emit(total(1e6)), ceiling: READERS.trace.ceiling }).turn();
  assert.deepEqual([r.late, r.over, r.tokens], [false, false, 1.9e6]);
});

test('a refused call to a disabled helper costs nothing, and an answered one still leaves the count open', async t => {
  const call = { type: 'assistant', message: { id: 'a', usage: { input_tokens: 1 }, content: [{ type: 'tool_use', id: '1', name: 'Agent', input: {} }] } };
  const answer = is_error => ({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: '1', is_error, content: 'x' }] } });
  const go = events => session(t, { ceiling: 3e6, script: x => { for (const e of [...events, { type: 'result', total_cost_usd: 1, modelUsage: { [haiku]: usage(5) } }]) x.emit(e); } }).turn();
  assert.deepEqual([(await go([call, answer(true)])).tokensPartial, (await go([call, answer(false)])).tokensPartial], [false, true]);
  assert.equal((await go([{ type: 'assistant', parent_tool_use_id: '1', message: { id: 'b', usage: { input_tokens: 1 } } }])).tokensPartial, true);
});
