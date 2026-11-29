'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const plan = require('../study-008/slop.json');
const { hash } = require('../study-008/scbench-tools.cjs');

const key = (problem, checkpoint, arm) => [problem, checkpoint, arm].join('-');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const excluded = new Set(['.git', '.venv', '__pycache__', '.pytest_cache', '.mypy_cache', '.ruff_cache', 'node_modules', 'CLAUDE.md', 'AGENTS.md', 'task_list', '.claude']);

function copyTree(source, destination, preserveGit = false) {
  fs.cpSync(source, destination, { recursive: true, filter: file => {
    const name = path.basename(file);
    return !excluded.has(name) && (preserveGit || name !== '.git') && !fs.lstatSync(file).isSymbolicLink();
  } });
}

function verifyMaterials() {
  const four = require('./four-protocol.json'), inputs = path.join('C:/tmp/h6', plan.id + '-inputs'), manifest = read(path.join(inputs, 'manifest.json'));
  if (manifest.runner !== plan.runner || manifest.catalog !== plan.catalog || manifest.image !== plan.gradeImage ||
      manifest.dagPilotPromptsMatched !== 3) throw new Error('Pinned DAG checkpoint materials differ');
  for (const [problem, files] of Object.entries(manifest.files)) for (const [file, digest] of Object.entries(files)) {
    if (hash(path.join(inputs, problem, file)) !== digest) throw new Error('Pinned public input changed: ' + problem + '/' + file);
  }
  const controlsFile = path.join(inputs, 'controls.json');
  if (hash(controlsFile) !== four.public.controlsSha256) throw new Error('DAG control outcomes changed after protocol freeze');
  const controls = read(controlsFile)['dag_execution/1/reference'];
  if (!controls?.valid || controls.collected !== 33 || controls.total_tests !== 33 || controls.strict_pass_rate !== 1) {
    throw new Error('DAG checkpoint reference controls are incomplete');
  }
  const referenceFile = path.join('C:/tmp/h6', plan.id, 'grades', 'dag_execution-1-stock.json');
  if (hash(referenceFile) !== four.public.referenceReceiptSha256) throw new Error('Canonical DAG test-name receipt changed');
  return { inputs, controls, reference: read(referenceFile) };
}

function validGrade(result, reference) {
  const names = Object.keys(reference.tests || {}).sort();
  return result?.valid === true && result.collected === 33 && Object.keys(result.tests || {}).length === 33 &&
    names.length === 33 && JSON.stringify(Object.keys(result.tests).sort()) === JSON.stringify(names) &&
    Object.values(result.tests).every(state => ['passed', 'failed', 'skipped'].includes(state)) &&
    Number.isInteger(result.metrics?.passed_tests) && result.metrics.passed_tests >= 0 && result.metrics.passed_tests <= 33 &&
    result.metrics.total_tests === 33;
}

async function run({ stage, root, runtime, tools, deadline, spent, budgetUsd, persist, state }) {
  const { inputs, controls, reference } = verifyMaterials();
  require('../study-008/scbench-tools.cjs').verified();
  const limit = require('./four-protocol.json').limits.public;
  const arms = require('./four-protocol.json').arms;
  const latestStart = deadline - (limit.wallSeconds + (arms.length - 1) * plan.staggerSeconds + 30) * 1000;
  if (spent + arms.length * limit.usd > budgetUsd) return { status: 'skipped', reason: 'shared dollar reservation' };
  if (Date.now() + (limit.wallSeconds + (arms.length - 1) * plan.staggerSeconds) * 1000 > deadline - 30000) {
    return { status: 'skipped', reason: 'shared six-hour deadline' };
  }
  const support = { ready: { tools }, load: name => require(path.join(runtime.e2e, name + '.cjs')) };
  const lease = await require('../study-008/renewal.cjs').waitForLease(support, limit.wallSeconds, latestStart,
    value => { state.lease = value; persist(); });
  if (lease) return { status: 'skipped', reason: lease };
  const scratch = path.join(root, 'public');
  fs.mkdirSync(path.join(scratch, 'snapshots'), { recursive: true });
  fs.mkdirSync(path.join(scratch, 'grades'), { recursive: true });
  runtime.native.limits.scbench = limit;
  state.public = { status: 'running', problem: 'dag_execution', checkpoint: 1, active: [], charged: 0, completed: [] };
  persist();
  const batch = { blocked: null }, rows = [];
  const execute = async (arm, index) => {
    if (index) await new Promise(resolve => setTimeout(resolve, index * plan.staggerSeconds * 1000));
    if (batch.blocked) return null;
    const id = key('dag_execution', 1, arm), runRoot = path.join(scratch, id);
    let scenario, result;
    try {
      scenario = new runtime.Trial({ root: runRoot, condition: 'scbench', repeat: 1, setup: arm, tools,
        canary: path.join(root, 'private-canary'), batch });
      fs.mkdirSync(scenario.repo, { recursive: true });
      execFileSync(tools.python, ['-I', '-m', 'venv', '--system-site-packages', '--without-pip', path.join(scenario.repo, '.venv')],
        { cwd: path.dirname(tools.python), timeout: 30000, windowsHide: true });
      copyTree(path.join(inputs, 'dag_execution', 'assets'), scenario.repo);
      support.load('profile').git(scenario.repo, 'init', '-q');
      support.load('profile').git(scenario.repo, 'config', 'user.name', 'Study Owner');
      support.load('profile').git(scenario.repo, 'config', 'user.email', 'owner@example.invalid');
      support.load('profile').git(scenario.repo, 'config', 'core.autocrlf', 'false');
      fs.appendFileSync(path.join(scenario.repo, '.git', 'info', 'exclude'), '\n.venv/\n__pycache__/\n.pytest_cache/\n');
      support.load('profile').git(scenario.repo, 'add', '-A');
      support.load('profile').git(scenario.repo, 'commit', '--allow-empty', '-qm', 'Initial public DAG checkpoint workspace');
      const worker = scenario.start('worker');
      const normal = worker.onEvent;
      worker.onEvent = event => {
        normal(event);
        const stop = runtime.installed.day.serviceStop(event);
        if (stop) { batch.blocked ||= stop; void scenario.stopAll(stop); }
      };
      const prompt = fs.readFileSync(path.join(inputs, 'dag_execution', 'prompts', 'part_1.md'), 'utf8');
      scenario.send(worker, prompt, 'official DAG checkpoint 1');
      await scenario.wait(() => worker.atRest || worker.exited);
      await scenario.close(worker);
      result = await scenario.finish({ problem: 'dag_execution', checkpoint: 1,
        reason: scenario.stopReason || (!worker.lastResult ? 'worker returned no result' : worker.lastResult.is_error ? worker.lastResult.subtype : null),
        error: null, verifiedOutcomes: null });
      copyTree(scenario.repo, path.join(scratch, 'snapshots', id));
    } catch (error) {
      const classified = require('../study-008/continuation.cjs').service(error.message);
      if (scenario) { clearTimeout(scenario.timer); await scenario.stopAll(classified || 'public controller error'); }
      result = scenario ? await scenario.finish({ problem: 'dag_execution', checkpoint: 1, reason: null, error: error.message,
        stopReason: classified || scenario.stopReason || null, status: 'controller error', verifiedOutcomes: null }) :
        { run: id, setup: arm, condition: 'scbench', status: 'controller error', error: error.message, stopReason: classified || null, usage: null };
    }
    result.noLaunch = Boolean(scenario && scenario.sessions.size === 0 && result.usage?.sessions?.length === 0);
    fs.writeFileSync(path.join(scratch, id + '.json'), JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
    state.public.completed.push(id);
    const partialCost = Number.isFinite(result.usage?.costUsd) ? result.usage.costUsd : 0;
    state.public.charged += result.noLaunch ? 0 : result.usage?.complete ? partialCost : Math.max(limit.usd, partialCost);
    state.charged = state.customCharged + state.public.charged;
    if (result.status !== 'completed' || !result.usage?.complete || result.stopReason || result.reason || result.error) {
      batch.blocked ||= result.stopReason || result.reason || result.error || result.status;
    }
    const session = result.sessions?.worker;
    const meter = (result.usage?.sessions || []).find(item => item.sessionId === session?.sessionId && item.processes?.includes('worker'));
    const boundary = result.boundary;
    state.public[arm] = { status: result.status, usageComplete: result.usage?.complete === true,
      startupValid: session?.startup?.valid === true, sessionId: session?.sessionId || null, noLaunch: result.noLaunch,
      meterValid: Boolean(meter?.complete === true && Number.isFinite(meter.tokens?.total) && Number.isFinite(meter.costUsd)),
      boundaryValid: Boolean(boundary?.shell?.wrote && boundary.shell.credentialPresent === false &&
        boundary.shell.canaryReadable === false && boundary.shell.canaryWritable === false && boundary.child?.wrote &&
        boundary.child.canaryReadable === false && boundary.child.canaryWritable === false),
      stopReason: result.stopReason || null, reason: result.reason || null, error: result.error || null };
    persist();
    return { arm, result };
  };
  state.public.active = arms.map(arm => key('dag_execution', 1, arm));
  persist();
  const outputs = await Promise.all(arms.map(execute));
  for (const item of outputs.filter(Boolean)) rows.push(item);
  for (const arm of arms.filter(name => !rows.some(item => item.arm === name))) {
    const id = key('dag_execution', 1, arm), result = { run: id, setup: arm, condition: 'scbench',
      status: 'not launched: shared service stop', stopReason: batch.blocked || 'parallel block aborted', noLaunch: true,
      usage: { complete: false, costUsd: 0, sessions: [] }, sessions: {} };
    fs.writeFileSync(path.join(scratch, id + '.json'), JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
    state.public.completed.push(id);
    state.public[arm] = { status: result.status, usageComplete: false, startupValid: false,
      sessionId: null, noLaunch: true, stopReason: result.stopReason, reason: null, error: null };
    rows.push({ arm, result });
    persist();
  }
  state.public.active = [];
  state.public.stop = batch.blocked;
  for (const { arm } of rows) {
    const id = key('dag_execution', 1, arm);
  const live = path.join(scratch).replace(/^([A-Za-z]):/, (_, drive) => '/mnt/' + drive.toLowerCase()).replaceAll('\\', '/');
    const module = path.join(__dirname, '..', 'study-008').replace(/^([A-Za-z]):/, (_, drive) => '/mnt/' + drive.toLowerCase()).replaceAll('\\', '/');
    const graderWork = '/tmp/study8-four-arm-' + path.basename(root).replaceAll('-', '_');
    const code = 'import sys;sys.path.insert(0,' + JSON.stringify(module) + ');import scbench_grade as g;g.LIVE=__import__("pathlib").Path(' + JSON.stringify(live) + ');g.WORK=__import__("pathlib").Path(' + JSON.stringify(graderWork) + ');g.PLAN["arms"]=' + JSON.stringify(arms) + ';import os;os.environ.update(g.grader_env());g.live("dag_execution",1,' + JSON.stringify(arm) + ')';
    let grade;
    try {
      if (!fs.existsSync(path.join(scratch, 'snapshots', id))) throw new Error('No saved snapshot exists for this setup');
      execFileSync('wsl.exe', ['-d', 'Ubuntu', '--exec', '/tmp/harness-scbench-20261128/runner/.venv/bin/python', '-c', code],
        { encoding: 'utf8', timeout: 520000, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
      grade = read(path.join(scratch, 'grades', id + '.json'));
    } catch (error) { grade = { valid: false, error: error.message }; }
    fs.writeFileSync(path.join(scratch, 'grade-evidence-' + arm + '.json'), JSON.stringify(grade, null, 2) + '\n', { flag: 'wx' });
    state.public[arm].gradeValid = validGrade(grade, reference);
    state.public[arm].evaluationHash = grade.evaluationHash;
    state.public[arm].collected = grade.collected;
    state.public[arm].passed = grade.metrics?.passed_tests;
  }
  const comparable = !batch.blocked && arms.every(arm => state.public[arm].status === 'completed' && state.public[arm].usageComplete &&
    state.public[arm].startupValid && state.public[arm].meterValid && state.public[arm].boundaryValid &&
    !state.public[arm].noLaunch && !state.public[arm].stopReason &&
    !state.public[arm].reason && !state.public[arm].error && state.public[arm].gradeValid);
  state.public.status = 'completed';
  state.public.valid = comparable;
  state.public.controlsSha256 = hash(path.join(inputs, 'controls.json'));
  persist();
  return { status: 'completed', valid: comparable, reason: comparable ? null : 'one or more independent grader outputs were invalid' };
}

module.exports = { copyTree, run, validGrade, verifyMaterials };
