'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const { dispatch } = require('../meter.cjs');
const { reading, readReports } = require('../reader.cjs');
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

async function stage(folder, first) {
  const results = {};
  for (const [label, fault] of Object.entries({ quota: { invalid: 'quota' }, partial: { tokensPartial: true } })) {
    const run = (fn, name) => fn(path.join(folder, label, name), first && fault);
    const group = results[label] = {};
    for (const name of names) {
      group[name] = await campaign(path.join(folder, label, name), name, first && fault);
    }
    group.readers = await run(readers, 'readers');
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
    assert.deepEqual(again.quota[name], [0, 3, 'quota']);
    assert.deepEqual(first.partial[name], [1, 3, 'unknown token spend']);
    assert.deepEqual(again.partial[name], [0, 3, 'unknown token spend']);
  }
  // The gate reader still forgets a stop and a charge. These counts record that fault, not a repair.
  assert.deepEqual(first.quota.readers, [4, 'Stopped: quota']);
  assert.deepEqual(again.quota.readers, [13, 48]);
  assert.deepEqual(first.partial.readers, [4, 'Stopped: unknown token spend']);
  assert.deepEqual(again.partial.readers, [12, 48]);
}

// The simulated first job ends with one of these. Real clients cannot supply a clearance.
const faults = { quota: { invalid: 'quota' }, partial: { tokensPartial: true } };
const five = ['a', 'b', 'c', 'd', 'e'];

/** Counts each start outside the controller. A crash waits for the other jobs, then ends this process. */
function simulate(folder, fault) {
  const job = { starts: 0, crashing: false, exit: () => process.exit(9) };
  job.turn = async () => {
    const first = job.starts++ === 0;
    fs.appendFileSync(folder + '.starts', 'start\n');
    if (first && fault?.startsWith('crash')) {
      await new Promise(resolve => setTimeout(resolve, 200));
      if (fault === 'crash before the charge') job.exit();
      job.crashing = true;
    }
    return { ...ok, ...(first && faults[fault]) };
  };
  return job;
}

/** The trial exports no dispatch entry. Its own run() and session() work here on a replaced plan, worker, project and grader. */
async function conductor(folder, job, { version = 'one', verifyAllowance }) {
  const script = require.resolve('../../redesign/8-conductor/trial.cjs');
  const load = require('node:module').createRequire(script);
  const claudeTurn = async (_, { dir }) => { save(path.join(dir, 'worker.events.jsonl'), {}); return job.turn(); };
  const stubs = {
    '../../discern/worker.cjs': { SCRATCH: folder, prepare: () => ({}), outside: () => [], claudeTurn },
    './grade.cjs': { grade: () => job.crashing ? job.exit() : { accepted: false, reasons: ['fixture'] } },
  };
  const context = { __dirname: path.join(folder, 'tools/redesign/8-conductor'), module: {}, process: {}, console, require: id => stubs[id] || load(id) };
  require('node:vm').runInNewContext(fs.readFileSync(script, 'utf8'), context);
  context.fixed = () => ({ workers: 4, versions: [{ name: 'fixture', commit: version }], rows: five.map(id => ({ id, version: 'fixture' })) });
  context.prepare = () => { const dir = fs.mkdtempSync(path.join(folder, 'job-')); return { dir, folder: fs.mkdtempSync(path.join(dir, 'repo-')) }; };
  context.session.verifyAllowance = verifyAllowance;
  // A rehearsal deletes the runs folder, so it must refuse once that folder holds charges.
  if (fs.existsSync(path.join(folder, 'private/conductor-trial/runs'))) assert.throws(() => context.rehearse(), /Runs exist/);
  const result = await context.run('0.000024');
  return { ...result, exit: context.process.exitCode ?? 0 };
}

async function reportReader(folder, job, { version = 'one', verifyAllowance }) {
  const reports = five.map(id => ({ id, text: version, truths: [] }));
  const launch = reading(reports, async () => {
    const { tokensPartial, exit, ...turn } = await job.turn();
    // Saving the reply comes after the charge, so a reply that ends the process stands for a crash between the two.
    return { ...turn, code: exit, complete: !tokensPartial, reply: job.crashing ? { toJSON: job.exit } : {} };
  });
  launch.verifyAllowance = verifyAllowance;
  try { return { stop: null, spent: await readReports(reports, 1, folder, launch) }; }
  catch (error) { if (!error.stop) throw error; return error; }
}
const controllers = { conductor, reportReader };

/** One command in its own process: a controller, a folder and what is simulated. Prints the starts and the result. */
async function command(name, folder, { fault, hold, version }) {
  os.freemem = () => 4 * 2 ** 30;
  console.log = console.error = () => {};
  const job = simulate(folder, fault), verifyAllowance = hold && (() => ({ hold, evidence: 'simulated allowance check' }));
  const result = await controllers[name](folder, job, { version, verifyAllowance }).catch(error => ({ error: error.message }));
  process.stdout.write(JSON.stringify({ starts: job.starts, stop: result.stop, spent: result.spent, hold: result.hold, exit: result.exit, error: result.error }));
}

/** Runs commands against one folder, and checks the reported total against the starts counted outside the controller. */
function campaignOf(name, folder) {
  fs.mkdirSync(folder, { recursive: true });
  const run = (options = {}, status = 0) => {
    const p = spawnSync(process.execPath, [__filename, '--command', name, folder, JSON.stringify(options)], { encoding: 'utf8', windowsHide: true, timeout: 30000 });
    assert.equal(p.status, status, p.stderr);
    if (status) return null;
    const result = JSON.parse(p.stdout);
    // The Conductor command must exit 1 whenever it stopped, on the first run and on every restart.
    if (name === 'conductor' && !result.error) assert.equal(result.exit, result.stop ? 1 : 0);
    return result;
  };
  const counted = () => fs.readFileSync(folder + '.starts', 'utf8').trim().split('\n').length;
  /** Three bare restarts, each of which must start nothing and report the same total. */
  const held = (stop, spent) => {
    let last;
    for (let n = 0; n < 3; n++) {
      last = run();
      assert.equal(last.starts, 0);
      assert.match(String(last.stop), stop);
      assert.equal(last.spent, spent);
    }
    return last;
  };
  return { run, held, counted };
}

function refusal(name, folder) {
  const { run, held, counted } = campaignOf(name, path.join(folder, 'main')), other = campaignOf(name, path.join(folder, 'other'));
  const first = run({ fault: 'quota' });
  assert.deepEqual([first.starts, first.stop, first.spent], [4, 'quota', 12]);
  const { hold } = held(/^quota$/, 12);

  other.run({ fault: 'quota', version: 'two' });
  const foreign = other.run({ version: 'two' }).hold;
  assert.ok(hold && foreign && hold !== foreign);
  assert.equal(run({ hold: foreign }).starts, 0, 'a clearance for another campaign');
  assert.equal(other.run({ version: 'two', hold }).starts, 0, 'an old clearance on a changed plan in a new folder');
  const changed = run({ version: 'two', hold });
  assert.equal(changed.starts, 0);
  assert.match(changed.error, /different plan/);

  // The refused job and the waiting fifth job both start. The refusal comes back once more.
  const retry = run({ hold, fault: 'quota' });
  assert.deepEqual([retry.starts, retry.stop, retry.spent], [2, 'quota', 18]);
  const second = held(/^quota$/, 18);
  assert.equal(run({ hold }).starts, 0, 'a clearance already used');
  const done = run({ hold: second.hold });
  assert.deepEqual([done.starts, done.stop, done.spent], [1, null, 21]);
  held(/^null$/, 21);
  assert.equal(counted() * ok.tokens, 21);
}

function partial(name, folder) {
  const { run, held, counted } = campaignOf(name, folder), first = run({ fault: 'partial' });
  assert.deepEqual([first.starts, first.stop, first.spent], [4, 'unknown token spend', 12]);
  assert.equal(held(/^unknown token spend$/, 12).hold, undefined, 'an incomplete charge offers nothing to clear');
  assert.equal(counted() * ok.tokens, 12);
}

function crash(name, folder, fault, spent) {
  const { run, held, counted } = campaignOf(name, folder);
  run({ fault }, 9);
  assert.equal(counted(), 5);
  const locked = run();
  assert.equal(locked.starts, 0);
  assert.match(locked.error, /controller\.lock/);
  const [lock] = fs.readdirSync(folder, { recursive: true }).filter(file => path.basename(file) === 'controller.lock');
  fs.unlinkSync(path.join(folder, lock));
  held(/missing or inconsistent receipt/, spent);
  assert.equal(counted(), 5);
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
} else if (process.argv[2] === '--command') {
  const [name, folder, options] = process.argv.slice(3);
  command(name, folder, JSON.parse(options));
} else {
  const test = require('node:test');
  test('team bill and independent grade using invented charges', team);
  test('DISCERN stays stopped on a restart and the gate reader still does not', restart);
  for (const name of Object.keys(controllers)) {
    const folder = label => {
      fs.mkdirSync(scratch, { recursive: true });
      return path.join(fs.mkdtempSync(path.join(scratch, 'restart-')), label);
    };
    test(name + ' stays stopped after a quota refusal until its own clearance', () => refusal(name, folder('quota')));
    test(name + ' stays stopped after incomplete usage', () => partial(name, folder('partial')));
    test(name + ' stays stopped when a crash loses a charge', () => crash(name, folder('crash'), 'crash before the charge', 12));
    test(name + ' counts a charge saved just before a crash', () => crash(name, folder('crash'), 'crash after the charge', 15));
  }
}
