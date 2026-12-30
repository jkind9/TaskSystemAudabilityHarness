'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { dispatch } = require('../meter.cjs');
const { collect } = require('../../redesign/gate/readers.cjs');
const { rates, request, receipt } = require('../../redesign/practice/rehearse.cjs');
const { reserve, reconcile } = require('../../redesign/practice/meter.cjs');
const { language } = require('../../redesign/practice/grade.cjs');

const scratch = path.resolve(__dirname, '../../../private/cost-rehearsal');
const names = ['practice-again', 'second-look-2', 'gate-answers', 'gate-coding'];
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const save = (file, data) => fs.writeFileSync(file, JSON.stringify(data));
const ok = { tokens: 3, tokensPartial: false, exit: 0, usd: 0.01, seconds: 1, invalid: null };

async function campaign(folder, name, fault) {
  let starts = 0;
  const rows = ['a', 'b'].map(id => ({ id, arm: 'base' }));
  const launch = async (_, { row, record, out }) => {
    const result = { ...ok, ...(starts === 0 && fault) };
    starts++;
    record(result);
    save(path.join(out, 'run.json'), { ...row, ...result });
  };
  const options = { width: 1, cap: 0.000006, client: 'claude' };
  const { spent, stop } = await dispatch({ folder, campaign: { name, rows }, arms: { base: 'fixture' },
    options, launch, prepare: () => ({}) });
  return [starts, spent, stop];
}

async function readers(folder, fault) {
  let starts = 0;
  const ask = async () => ({ tokens: 3, text: '{"choice":1}', ...(starts++ === 0 && fault) });
  try {
    const result = await collect([{ id: 'one', A: 'a', B: 'b' }], ask, folder, 48);
    return [starts, result.tokens];
  } catch (error) {
    assert.match(error.message, /^Stopped: (quota|unknown token spend)/);
    return [starts, error.message.split('.')[0]];
  }
}

// The trial exports no dispatch entry. Keep its run() and pool, replace the plan and paid session in memory.
async function trial(folder, fault) {
  fs.mkdirSync(folder, { recursive: true });
  const script = require.resolve('../../redesign/8-conductor/trial.cjs');
  const load = require('node:module').createRequire(script);
  const context = { __dirname: path.join(folder, 'tools/redesign/8-conductor'), module: {}, process: {}, console,
    require: id => id.endsWith('/worker.cjs') ? { SCRATCH: folder, prepare: () => ({}) } : load(id) };
  require('node:vm').runInNewContext(fs.readFileSync(script, 'utf8'), context);
  const rows = ['a', 'b', 'c', 'd', 'e'].map(id => ({ id, version: 'fixture' }));
  context.fixed = () => ({ rows, versions: [{ name: 'fixture' }] });
  let starts = 0;
  context.session = async (_, { id }) => {
    const dir = path.join(folder, 'private/conductor-trial/runs', id);
    fs.mkdirSync(dir, { recursive: true });
    const result = { ...ok, grade: { accepted: false, reasons: ['fixture'] }, helpers: [], ...(starts === 0 && fault) };
    starts++;
    save(path.join(dir, 'run.json'), result);
    return result;
  };
  await context.run(15);
  return [starts, context.process.exitCode ?? 0];
}

async function stage(folder, first) {
  const results = {};
  for (const [label, fault] of Object.entries({ quota: { invalid: 'quota' }, partial: { tokensPartial: true } })) {
    const run = (fn, name) => fn(path.join(folder, label, name), first && fault);
    const group = results[label] = {};
    for (const name of names) {
      group[name] = await campaign(path.join(folder, label, name), name, first && fault);
    }
    group.readers = await run(readers, 'readers');
    group.trial = await run(trial, 'trial');
  }
  save(path.join(folder, first ? 'first.json' : 'restart.json'), results);
}

function restart() {
  fs.mkdirSync(scratch, { recursive: true });
  const folder = fs.mkdtempSync(path.join(scratch, 'probe-'));
  for (const phase of ['first', 'restart']) {
    const p = spawnSync(process.execPath, [__filename, '--stage', folder, phase], { encoding: 'utf8', windowsHide: true, timeout: 30000 });
    assert.equal(p.status, 0, p.stderr);
  }
  const first = read(path.join(folder, 'first.json')), again = read(path.join(folder, 'restart.json'));
  console.log(JSON.stringify({ first, again }));
  for (const name of names) {
    assert.deepEqual(first.quota[name], [1, 3, 'quota']);
    assert.deepEqual(again.quota[name], [1, 6, 'token cap reached']);
    assert.deepEqual(first.partial[name], [1, 3, 'unknown token spend']);
    assert.deepEqual(again.partial[name], [0, 3, 'unknown token spend']);
  }
  assert.deepEqual(first.quota.readers, [4, 'Stopped: quota']);
  assert.deepEqual(again.quota.readers, [13, 48]);
  assert.deepEqual(first.partial.readers, [4, 'Stopped: unknown token spend']);
  assert.deepEqual(again.partial.readers, [12, 48]);
  assert.deepEqual(first.quota.trial, [4, 1]);
  assert.deepEqual(again.quota.trial, [2, 0]);
  assert.deepEqual(first.partial.trial, [4, 1]);
  assert.deepEqual(again.partial.trial, [1, 0]);
}

function team() {
  const jobs = [request('lead', 'H'), request('child', 'L'), request('reader', 'H'), request('second-reader', 'L')];
  const limits = { tokens: 80, H: 40, L: 40, cost: 200, seconds: 32, freeGiB: 4 };
  const remaining = reserve(jobs.slice(0, 2), limits);
  assert.equal(reserve(jobs.slice(2), remaining).tokens, 0);
  assert.throws(() => reserve(jobs.slice(2), { ...remaining, L: 19 }), /insufficient L/);
  const failed = [request('timeout', 'H'), request('refusal', 'L'), request('excluded', 'L')];
  const attempts = [...failed, ...jobs];
  const host = attempts.map(receipt);
  host[0].state = 'timeout';
  host[1].state = 'refused';
  host[2].state = 'invalid';
  const prior = reconcile(failed, host.slice(0, 3), rates);
  const spent = prior.H.tokens + prior.L.tokens;
  assert.throws(() => reserve(jobs, { ...limits, tokens: 102 - spent }), /insufficient tokens/);
  const bill = list => reconcile(attempts, list, rates);
  const { H, L } = bill(host);
  assert.deepEqual(bill([...host].reverse()), { H, L });
  assert.throws(() => bill(host.slice(1)));
  assert.throws(() => bill([...host, host[0]]));
  assert.throws(() => bill(host.with(3, { ...host[3], billed: 42 })));
  assert.throws(() => bill(host.with(4, { ...host[4], effort: 'low' })));
  assert.throws(() => bill(host.with(4, { ...host[4], model: 'other' })));
  assert.throws(() => bill(host.with(4, { ...host[4], handle: host[3].handle })));
  const pair = [request('parent', 'H'), request('helper', 'H')];
  const [parent, child] = pair.map(receipt);
  const counts = parent.events[0].modelUsage[parent.model];
  for (const key of Object.keys(counts)) counts[key] *= 2;
  parent.billed *= 2;
  parent.includes = [child.handle];
  const overlap = reconcile(pair, [parent, child], rates).H;
  assert.deepEqual([overlap.tokens, overlap.cost], [21, 51]);
  const facts = { baseline: 'fail', outcome: 'missing', limit: 'no check', next: 'repeat the check' };
  const grade = report => language({ before: 'fail', checks: [], limit: 'no check' }, report, { H: facts, L: facts });
  const tokens = H.tokens + L.tokens, cost = H.cost + L.cost;
  const score = reports => {
    const accepted = reports.filter(report => {
      try { grade(report); return true; }
      catch (error) { assert.equal(error.code, 'ERR_ASSERTION'); return false; }
    }).length;
    return [accepted, accepted ? tokens / accepted : null, accepted ? cost / accepted : null];
  };
  const wrong = { ...facts, outcome: 'pass' };
  const result = { H, L, correct: score([facts]), zero: score([wrong]), overlap };
  console.log(JSON.stringify(result));
  assert.deepEqual(result.correct, [1, 57, 151]);
  assert.deepEqual(result.zero, [0, null, null]);
}

if (process.argv[2] === '--stage') {
  assert.equal(path.dirname(process.argv[3]), scratch);
  stage(process.argv[3], process.argv[4] === 'first').catch(error => { console.error(error); process.exitCode = 1; });
} else {
  const test = require('node:test');
  test('team bill and independent grade using invented charges', team);
  test('reproduce current restart gaps without launching any client', restart);
}
