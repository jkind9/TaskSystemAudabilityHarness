'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pool } = require('../plan.cjs');
const coding = require('../coding.cjs');
const analysis = require('../run.cjs');
const worker = require('../worker.cjs');
const codex = require('../codex.cjs');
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
