'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFile, execFileSync } = require('node:child_process');
const { promisify } = require('node:util');
const later = promisify(setTimeout);
const exec = promisify(execFile);
const { access, write } = require('./queued.cjs');
const { blockLimit, reservation, serviceStop } = require('./day.cjs');
const { hash, manifest, scratch, verified } = require('./scbench-tools.cjs');
const { observeSource, omitted, readEvents, telemetry } = require('./telemetry.cjs');
const { waitForLease } = require('./renewal.cjs');
const main = require('./protocol.json'), queue = require('./queued.json'), plan = require('./slop.json');
const root = path.join(scratch, plan.id), inputs = path.join(scratch, plan.id + '-inputs');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const progress = id => read(path.join(scratch, id, 'progress.json'));
const readiness = path.join(scratch, plan.id + '-ready.json');
const key = (problem, n, arm) => [problem, n, arm].join('-');
const graderFile = path.join(__dirname, 'scbench_grade.py').replace(/^([A-Za-z]):/, (_, drive) => '/mnt/' + drive.toLowerCase()).replaceAll('\\', '/');
const graderArgs = ['-d', 'Ubuntu', '--exec', '/tmp/harness-scbench-20261128/runner/.venv/bin/python', graderFile];
const excluded = new Set([...omitted].filter(e => e !== '.git' && e !== '.claude' && e !== 'task_list'));

function copy(source, dest, preserveGit) {
  fs.cpSync(source, dest, { recursive: true, filter: file => {
    const name = path.basename(file);
    return !excluded.has(name) && (preserveGit || name !== '.git') && !fs.lstatSync(file).isSymbolicLink();
  } });
}

function schedule() {
  const entries = [];
  for (let checkpoint = 1; checkpoint <= Math.max(...Object.values(plan.problems)); checkpoint++) {
    for (const [problem, count] of Object.entries(plan.problems)) if (checkpoint <= count) {
      const offset = entries.length % plan.arms.length;
      entries.push({ problem, checkpoint, arms: [...plan.arms.slice(offset), ...plan.arms.slice(0, offset)] });
    }
  }
  return entries;
}

function sign() {
  const names = ['slop.json', 'slop.cjs', 'telemetry.cjs', 'scbench_grade.py', 'scbench-environment.yaml', 'scbench-tools.cjs', 'renewal.cjs'];
  return Object.fromEntries([...names.map(n => [n, path.join(__dirname, n)]), ['tools', manifest],
    ['publicInputs', path.join(inputs, 'manifest.json')]].map(([n, f]) => [n, hash(f)]));
}

function controlsOkay() {
  const all = read(path.join(inputs, 'controls.json'));
  return Object.keys(plan.problems).every(p => {
    const ref = all[p + '/1/reference'], empty = all[p + '/1/empty'];
    return ref?.valid && empty?.valid && ref.total_tests === empty.total_tests && ref.strict_pass_rate === 1 &&
      empty.passed_tests < ref.passed_tests;
  });
}

function seed(s, support, problem, checkpoint, arm) {
  fs.mkdirSync(s.repo);
  execFileSync(s.tools.python, ['-I', '-m', 'venv', '--system-site-packages', '--without-pip', path.join(s.repo, '.venv')],
    { cwd: path.dirname(s.tools.python), timeout: 30000, windowsHide: true });
  if (checkpoint > 1) {
    copy(path.join(root, key(problem, checkpoint - 1, arm), 'repo'), s.repo, true);
    return;
  }
  copy(path.join(inputs, problem, 'assets'), s.repo, false);
  const { git } = support.load('profile');
  git(s.repo, 'init', '-q');
  git(s.repo, 'config', 'user.name', 'Study Owner');
  git(s.repo, 'config', 'user.email', 'owner@example.invalid');
  git(s.repo, 'config', 'core.autocrlf', 'false');
  fs.appendFileSync(path.join(s.repo, '.git/info/exclude'), '\n.venv/\n__pycache__/\n.pytest_cache/\n');
  git(s.repo, 'add', '-A');
  git(s.repo, 'commit', '--allow-empty', '-qm', 'Initial public benchmark workspace');
}

function verifyMaterials() {
  const description = read(path.join(inputs, 'manifest.json'));
  if (description.runner !== plan.runner || description.catalog !== plan.catalog || description.image !== plan.gradeImage ||
      description.dagPilotPromptsMatched !== 3) throw new Error('Pinned public inputs differ');
  for (const [problem, files] of Object.entries(description.files)) {
    for (const [file, digest] of Object.entries(files)) if (hash(path.join(inputs, problem, file)) !== digest) throw new Error('Public input changed');
  }
}

async function prepare(support, tools) {
  verifyMaterials();
  if (!controlsOkay()) throw new Error('First-checkpoint grader controls missing or failed');
  const test = fs.mkdtempSync(path.join(scratch, 'study8-scb-rehearse-'));
  const caseDir = path.join(test, 'case');
  const paths = support.load('study7-support').casePaths(caseDir);
  const guard = support.load('isolation').boundary(caseDir, tools, paths.canary);
  try {
    const repo = path.join(caseDir, 'repo');
    seed({ tools, repo }, support, 'file_backup', 1, 'stock');
    const venv = path.join(repo, '.venv/Scripts/python.exe');
    const args = guard.command(venv, ['-I', '-c', 'import yaml,pytest,duckdb,sqlglot,jsonschema,ruamel.yaml;print("imports verified")'], repo);
    const env = support.load('profile').cleanEnv({ ...support.load('profile').isolatedEnv(repo), PATH: guard.toolPath });
    const proof = execFileSync(args[0], args.slice(1), { encoding: 'utf8', env, windowsHide: true, timeout: 20000 }).trim();
    if (proof !== 'imports verified' || !fs.existsSync(path.join(repo, 'files'))) throw new Error('Worker environment differs');
    write(readiness, { signature: sign(), passed: true, inputs: read(path.join(inputs, 'manifest.json')), boundary: guard.evidence, imports: proof });
    console.log('All five first-checkpoint controls and the offline worker virtual environment passed.');
  } finally { guard.dispose(); }
}

async function trial(support, tools, batch, problem, checkpoint, arm) {
  const id = key(problem, checkpoint, arm), directory = path.join(root, id);
  const { Scenario } = support.load('campaign');
  let s, observer, timing, reason = null, error = null;
  try {
    s = new Scenario({ root: directory, condition: 'scbench', repeat: checkpoint, setup: arm, tools, batch });
    seed(s, support, problem, checkpoint, arm);
    observer = observeSource(s.repo);
    const worker = s.start('worker');
    const normal = worker.onEvent;
    worker.onEvent = event => {
      normal(event);
      const failure = serviceStop(event);
      if (failure) { batch.blocked ||= failure; void s.stopAll(failure); }
    };
    const prompt = fs.readFileSync(path.join(inputs, problem, 'prompts', 'part_' + checkpoint + '.md'), 'utf8');
    s.send(worker, prompt, 'official checkpoint');
    await s.wait(() => worker.atRest || worker.exited);
    await s.close(worker);
    reason = s.stopReason || (!worker.lastResult ? 'worker returned no result' :
      worker.lastResult.is_error || worker.lastResult.subtype !== 'success' ? worker.lastResult.subtype : null);
  } catch (e) {
    error = e.message;
    if (!s?.sessions.size || /containment|AppContainer|canary|boundary|access token has/i.test(error)) batch.blocked ||= error;
  } finally {
    if (observer) timing = observer();
  }
  const result = s ? await s.finish({ problem, checkpoint, reason, error, timing, verifiedOutcomes: null }) :
    { run: id, problem, checkpoint, setup: arm, status: 'controller error', error, usage: null };
  if (result.status === 'invalid startup') batch.blocked ||= result.error || 'invalid startup';
  if (s && fs.existsSync(s.repo)) {
    copy(s.repo, path.join(root, 'snapshots', id), false);
    result.telemetry = telemetry(readEvents(path.join(s.log, 'worker.events.jsonl')), s.started, timing?.firstEditAt, s.repo);
  }
  if (s && !s.sessions.size) result.noLaunch = true;
  write(path.join(root, id + '.json'), result);
  console.log(id + ' returned ' + (result.reason || result.error || result.status) + ', ' + (result.usage?.tokens.total ?? 'unknown') + ' raw tokens');
  return result;
}

async function grade(problem, checkpoint, arm) {
  const id = key(problem, checkpoint, arm);
  if (!fs.existsSync(path.join(root, 'snapshots', id))) return;
  try {
    const { stdout } = await exec('wsl.exe', [...graderArgs, 'grade', problem, String(checkpoint), arm],
      { windowsHide: true, timeout: 520000, maxBuffer: 1 << 20 });
    console.log('Graded ' + stdout.trim());
  } catch (error) {
    write(path.join(root, 'grades', id + '.json'), { valid: false, error: String(error.message).slice(-800) });
  }
}

function queueState() {
  const file = path.join(scratch, queue.id, 'progress.json');
  return fs.existsSync(file) ? read(file) : { charged: 0 };
}

async function run(support, tools) {
  const primary = progress(main.id);
  if (!primary.ended || primary.active) throw new Error('The primary controller is still running');
  if (serviceStop({ type: 'result', is_error: true, result: primary.stop }) || /access token has/i.test(primary.stop)) throw new Error(primary.stop);
  const ready = read(readiness);
  if (!ready.passed || JSON.stringify(ready.signature) !== JSON.stringify(sign())) throw new Error('Inputs changed after the offline check');
  verifyMaterials();
  fs.mkdirSync(root);
  for (const dir of ['snapshots', 'grades', 'replays']) fs.mkdirSync(path.join(root, dir));
  const limit = { wallSeconds: plan.checkpointSeconds, usd: plan.usdPerCheckpoint, slots: { worker: plan.workerUsd } };
  require(path.join(support.receipt.stage, 'follow-up/study-006/protocol.json')).limits.scbench = limit;
  const state = { started: Date.now(), deadline: primary.deadline, charged: 0, completed: [], active: [], abandoned: {}, stop: null };
  const persist = () => write(path.join(root, 'progress.json'), state);
  const batch = { blocked: null };
  const grades = [];
  let previous = 1;
  try {
    for (const { problem, checkpoint, arms } of schedule()) {
      if (checkpoint !== previous && previous === 1) {
        const cost = primary.charged + state.charged;
        state.queue = blockLimit(queue.arms.length, queue.limit, cost, main.budgetUsd, Date.now(), primary.deadline);
        if (!state.queue && !queueState().ended) {
          console.log('Starting matched three-job coding queues.');
          persist();
          const { stdout } = await exec(process.execPath, [path.join(__dirname, 'queued.cjs'), 'run'],
            { windowsHide: true, timeout: Math.max(1, primary.deadline - Date.now() + 180000), maxBuffer: 1 << 20 });
          console.log(stdout.trim());
          const q = queueState();
          state.queue = q.stop;
          if (serviceStop({ type: 'result', is_error: true, result: q.stop }) || /token has|invalid startup/i.test(q.stop)) batch.blocked ||= q.stop;
        }
      }
      previous = checkpoint;
      if (batch.blocked) break;
      const eligible = arms.filter(arm => !state.abandoned[problem + '/' + arm]);
      if (!eligible.length) continue;
      const spent = primary.charged + state.charged + queueState().charged;
      if (spent + eligible.length * plan.usdPerCheckpoint > main.budgetUsd) { state.stop = 'shared dollar reservation'; break; }
      const latestStart = primary.deadline - 1000 * (plan.checkpointSeconds + (eligible.length - 1) * plan.staggerSeconds + 30);
      if (Date.now() > latestStart) {
        state.stop = 'shared six-hour deadline'; break;
      }
      const lease = await waitForLease(support, plan.checkpointSeconds, latestStart, event => { state.lease = event; persist(); });
      if (lease) { state.stop = lease; break; }
      state.active = eligible.map(arm => key(problem, checkpoint, arm));
      persist();
      const results = await Promise.all(eligible.map(async (arm, i) => {
        if (i) await later(i * plan.staggerSeconds * 1000);
        if (batch.blocked) return null;
        return trial(support, tools, batch, problem, checkpoint, arm);
      }));
      for (const row of results.filter(Boolean)) {
        state.completed.push(row.run);
        state.charged += row.noLaunch ? 0 : reservation(row.usage, plan.usdPerCheckpoint);
        if (row.reason || row.stopReason || row.error || row.status !== 'completed') state.abandoned[problem + '/' + row.setup] = row.reason || row.stopReason || row.error || row.status;
        if (!row.noLaunch) grades.push(grade(problem, checkpoint, row.setup));
      }
      state.active = [];
      persist();
    }
  } catch (e) { state.stop = 'controller error: ' + e.message; }
  state.serviceStop = batch.blocked;
  state.stop ||= batch.blocked || 'eligible schedule finished';
  state.ended = Date.now();
  persist();
  await Promise.all(grades);
  state.gradesFinished = Date.now();
  persist();
  console.log('Official schedule ended: ' + state.stop);
}

function start(args) {
  const [mode, marker] = args;
  if (!['prepare', 'run'].includes(mode) || args.length > 2 || (marker && marker !== '--inside')) throw new Error('Use prepare or run');
  const support = access(), { tools } = verified();
  if (marker) {
    if (execFileSync(tools.launcher, ['proof'], { encoding: 'utf8', windowsHide: true }).trim() !== 'non-interactive') throw new Error('Interactive desktop');
    return mode === 'prepare' ? prepare(support, tools) : run(support, tools);
  }
  execFileSync(tools.launcher, ['headless', '', '', __dirname, process.execPath, __filename, mode, '--inside'],
    { stdio: 'inherit', windowsHide: true });
}

module.exports = { controlsOkay, copy, schedule };
if (require.main === module) Promise.resolve().then(() => start(process.argv.slice(2))).catch(e => { console.error(e.message); process.exitCode = 1; });
