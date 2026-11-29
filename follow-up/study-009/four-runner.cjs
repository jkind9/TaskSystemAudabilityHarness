'use strict';
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const { execFileSync } = require('node:child_process');
const protocol = require('./four-protocol.json');
const study = require('../study-008/protocol.json');
const { adminDeferral } = require('../study-008/audit.cjs');
const { installCandidateAdapter } = require('./four-profile.cjs');
const { waitForLease } = require('../study-008/renewal.cjs');

const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const save = (file, value) => {
  const temp = file + '.' + process.pid + '.tmp';
  fs.writeFileSync(temp, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' });
  fs.renameSync(temp, file);
};
const digest = file => require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex');

function phasePaths() {
  return { primary: protocol.ledger.primary, official: protocol.ledger.official,
    queued: protocol.ledger.queued, continuation: protocol.ledger.continuation };
}

function validateEnded(progress, name) {
  if (!progress || !progress.ended || progress.active && (Array.isArray(progress.active) ? progress.active.length : true)) {
    throw new Error(name + ' is active or has no ended receipt');
  }
}

function validateOfficial(progress) {
  validateEnded(progress, 'Official checkpoint campaign');
  if (!progress.gradesFinished) throw new Error('Official checkpoint grades are not finished');
}

function validatePhaseStop(progress, name) {
  const normalize = require('../study-008/continuation.cjs').service;
  const reason = normalize(progress.serviceStop) || normalize(progress.stop) || normalize(progress.queue);
  if (reason) throw new Error(name + ' stopped on a provider/service failure: ' + reason);
}

function validatedAdminCredit(primaryDir, primary, continuation, native) {
  const id = require('../study-008/slop.json').stopBefore;
  const receiptFile = path.join(primaryDir, id + '.json');
  const receipt = primary.completed.includes(id) && fs.existsSync(receiptFile) ? read(receiptFile) : null;
  const proven = Boolean(receipt && adminDeferral(primaryDir, id, receipt));
  const expected = proven ? native.limits.hard.usd : 0;
  if (continuation && continuation.adminCredit !== undefined && continuation.adminCredit !== expected) {
    throw new Error('Continuation admin credit differs from the verified zero-session deferral');
  }
  return { usd: expected, verified: proven, receiptSha256: receipt ? digest(receiptFile) : null };
}

function ledgerSnapshot() {
  const paths = phasePaths(), primary = read(path.join(paths.primary, 'progress.json')),
    official = read(path.join(paths.official, 'progress.json')), queued = read(path.join(paths.queued, 'progress.json')),
    continuation = fs.existsSync(path.join(paths.continuation, 'progress.json')) ? read(path.join(paths.continuation, 'progress.json')) : null;
  validateEnded(primary, 'Primary campaign');
  validateOfficial(official);
  validateEnded(queued, 'Three-job coding queue');
  validatePhaseStop(primary, 'Primary campaign');
  validatePhaseStop(official, 'Official checkpoint campaign');
  validatePhaseStop(queued, 'Three-job coding queue');
  if (continuation) { validateEnded(continuation, 'Study continuation'); validatePhaseStop(continuation, 'Study continuation'); }
  const stagePointer = read(path.resolve(__dirname, '../../private/study8-day-20261129-stage.json'));
  const native = read(path.join(stagePointer.stage, 'follow-up', 'study-006', 'protocol.json'));
  const credit = validatedAdminCredit(paths.primary, primary, continuation, native);
  const previousCharge = primary.charged + official.charged + queued.charged + (continuation?.charged || 0) - credit.usd;
  if (!Number.isFinite(previousCharge) || previousCharge < 0) throw new Error('Shared actual charge is invalid');
  return { paths, primary, official, queued, continuation, deadline: primary.deadline,
    previousCharge, adminCredit: credit, remainingUsd: protocol.budgetUsd - previousCharge };
}

function customGate(rows, arms = protocol.arms, conditions = protocol.conditions) {
  if (rows.length !== arms.length * conditions.length) return { passed: false, missing: arms.length * conditions.length - rows.length };
  const failures = [];
  for (const condition of conditions) for (const arm of arms) {
    const row = rows.find(item => item.condition === condition && item.setup === arm);
    const sessions = Object.entries(row?.sessions || {});
    const sessionIds = sessions.map(([, session]) => session.sessionId);
    const meteredSessions = row?.usage?.sessions || [];
    const boundary = row?.boundary;
    if (!row || row.status !== 'completed' || row.stopReason || !row.usage?.complete ||
        sessions.length !== 2 || !['worker', 'reader'].every(role => sessions.some(([name]) => name === role)) ||
        sessions.some(([role, session]) => !session.sessionId || !session.startup?.valid ||
          !meteredSessions.some(meter => meter.sessionId === session.sessionId && meter.processes?.includes(role) &&
            meter.complete === true && Number.isFinite(meter.tokens?.total) && Number.isFinite(meter.costUsd))) ||
        meteredSessions.length !== 2 || new Set(sessionIds).size !== 2 ||
        !boundary?.shell?.wrote || boundary.shell.credentialPresent !== false ||
        boundary.shell.canaryReadable !== false || boundary.shell.canaryWritable !== false ||
        !boundary.child?.wrote || boundary.child.canaryReadable !== false || boundary.child.canaryWritable !== false) {
      failures.push({ condition, arm, reason: 'incomplete or invalid receipt/profile' });
      continue;
    }
    if (condition === 'medium' && (row.grade?.valid !== true || row.grade.total !== 29 ||
        !Number.isInteger(row.grade.passed) || row.grade.passed < 0 || row.grade.passed > row.grade.total ||
        !Array.isArray(row.grade.checks) || row.grade.checks.length !== row.grade.total ||
        new Set(row.grade.checks.map(check => check.name)).size !== row.grade.total ||
        row.grade.checks.some(check => typeof check.name !== 'string' || typeof check.pass !== 'boolean'))) {
      failures.push({ condition, arm, reason: 'private grader receipt invalid' });
    }
    if (condition === 'queued-edits' && (!Array.isArray(row.jobs) || row.jobs.length !== 3 ||
        new Set(row.jobs.map(job => job.name)).size !== 3 ||
        ['intervals', 'cache', 'ledger'].some(name => {
          const job = row.jobs.find(item => item.name === name), expectedTotals = { intervals: 26, cache: 29, ledger: 20 };
          return !job || job.grade?.valid !== true || job.grade.total !== expectedTotals[name] ||
            !Number.isInteger(job.grade.passed) || job.grade.passed < 0 || job.grade.passed > expectedTotals[name] ||
            !Array.isArray(job.grade.checks) || job.grade.checks.length !== expectedTotals[name] ||
            new Set(job.grade.checks.map(check => check.name)).size !== expectedTotals[name] ||
            job.grade.checks.some(check => typeof check.name !== 'string' || typeof check.pass !== 'boolean') ||
            typeof job.publicPass !== 'boolean';
        }))) {
      failures.push({ condition, arm, reason: 'one or more private job grader receipts invalid' });
    }
  }
  return { passed: failures.length === 0, failures };
}

function loadQueuedExercise(file) {
  const source = fs.readFileSync(file, 'utf8');
  const original = 'module.exports = { access, readerGrade, reranJobs, write };';
  if (source.split(original).length !== 2) throw new Error('Unexpected queued runner export');
  const target = new Module(file, module);
  target.filename = file;
  target.paths = Module._nodeModulePaths(path.dirname(file));
  target._compile(source.replace(original, 'module.exports = { access, exercise, readerGrade, reranJobs, write };'), file);
  return target.exports.exercise;
}

function sourceInfo(file) {
  return { path: file, sha256: digest(file) };
}

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
  return value;
}

function validateNativeCopy(nativeRoot, expectedManifest) {
  const pointer = read(path.resolve(__dirname, '../../private/study8-day-20261129-stage.json'));
  const originalFrozen = path.join(pointer.stage, 'frozen.json');
  if (digest(originalFrozen) !== pointer.manifest || digest(originalFrozen) !== expectedManifest) {
    throw new Error('Original native frozen manifest changed');
  }
  const frozen = read(originalFrozen), e2e = path.join(nativeRoot, 'follow-up', 'study-006', 'e2e');
  const sourceTree = require('./four-profile.cjs').treeManifest(path.join(pointer.stage, 'follow-up', 'study-006'));
  const copiedTree = require('./four-profile.cjs').treeManifest(path.join(nativeRoot, 'follow-up', 'study-006'));
  if (sourceTree.filesSha256 !== copiedTree.filesSha256) throw new Error('Copied native study inputs differ from the source stage');
  const inputs = require(path.join(e2e, 'manifest.cjs')).inputHashes();
  if (JSON.stringify(canonical(inputs)) !== JSON.stringify(canonical(frozen.nativeInputs))) {
    throw new Error('Copied native participant fixtures or controller inputs differ from the frozen stage');
  }
}

function prepareRuntime(stage, candidate) {
  const e2e = path.join(stage, 'follow-up', 'study-006', 'e2e');
  const nativeFile = path.resolve(e2e, '../protocol.json'), native = require(nativeFile);
  for (const condition of protocol.conditions) native.limits[condition] = protocol.limits[condition];
  const installed = installCandidateAdapter(e2e, candidate);
  const { Scenario } = require(path.join(e2e, 'campaign.cjs'));
  const baseScenario = Scenario;
  class Trial extends baseScenario {
    start(role, options) {
      const session = super.start(role, options), normal = session.onEvent;
      session.onEvent = event => {
        normal(event);
        const reason = installed.day.serviceStop(event);
        if (reason) { this.batch.blocked ||= reason; void this.stopAll(reason); }
      };
      return session;
    }
  }
  const support = { load: name => require(path.join(e2e, name + '.cjs')) };
  const exerciseQueue = loadQueuedExercise(path.resolve(__dirname, '../study-008/queued.cjs'));
  return { e2e, native, Trial, support, exerciseQueue, installed };
}

function validNativeReceipts(rows) {
  return rows.every(row => row.status === 'completed' && !row.stopReason && row.usage?.complete &&
    Object.values(row.sessions || {}).every(session => session.startup?.valid));
}

async function runCustom(options) {
  const { stage, candidate } = options;
  const readyFile = path.join(stage, 'four-readiness.json'), ready = read(readyFile);
  if (ready.candidate.revision !== candidate.revision || ready.candidate.filesSha256 !== candidate.filesSha256) throw new Error('Candidate differs from the rehearsed candidate');
  const ledger = ledgerSnapshot();
  const root = path.join(path.dirname(ledger.paths.primary), protocol.id + '-run-' + candidate.revision.slice(0, 12));
  if (fs.existsSync(root)) throw new Error('Refusing to reuse a four-arm result folder');
  fs.mkdirSync(root);
  fs.writeFileSync(path.join(root, 'private-canary'), 'four-arm campaign boundary\n', { flag: 'wx' });
  const runtime = prepareRuntime(ready.nativeStage, { ...candidate, root: path.join(stage, 'candidate', 'harness') });
  const nativeReady = read(path.join(ready.nativeStage, 'readiness.json'));
  const tools = nativeReady.tools;
  const state = { id: path.basename(root), candidate: ready.candidate, started: Date.now(), deadline: ledger.deadline,
    previousCharge: ledger.previousCharge, adminCredit: ledger.adminCredit, charged: 0, active: null, completed: [], stop: null, ended: null, gate: null,
    sources: [sourceInfo(path.resolve(__dirname, '../study-008/queued.cjs')), sourceInfo(path.resolve(__dirname, '../study-008/protocol.json'))] };
  const progress = () => save(path.join(root, 'progress.json'), state);
  const batch = { blocked: null };
  const support = { ready: { tools }, load: name => require(path.join(runtime.e2e, name + '.cjs')) };
  const cases = require(path.join(runtime.e2e, 'cases.cjs'));
  const fixtures = cases.fixtures();
  const task = fixtures.find(item => item.id === 'medium');
  if (!task) throw new Error('Frozen medium coding fixture is missing');
  const spec = read(path.resolve(__dirname, '../study-008/protocol.json'));
  const conditions = protocol.conditions.map(condition => ({ condition, arms: protocol.orders[condition], limit: protocol.limits[condition] }));
  progress();
  try {
    for (const block of conditions) {
      const guard = runtime.installed.day.blockLimit(protocol.arms.length, block.limit,
        state.previousCharge + state.charged, protocol.budgetUsd, Date.now(), state.deadline);
      if (guard) { state.stop = guard; break; }
      for (let armIndex = 0; armIndex < block.arms.length; armIndex++) {
        const setup = block.arms[armIndex], remaining = block.arms.length - armIndex;
        const run = 'r1-' + block.condition + '-' + setup;
        const caseGuard = runtime.installed.day.blockLimit(remaining, block.limit,
          state.previousCharge + state.charged, protocol.budgetUsd, Date.now(), state.deadline);
        if (caseGuard) { state.stop = caseGuard; break; }
        const lease = await waitForLease(support, block.limit.wallSeconds,
          state.deadline - remaining * block.limit.wallSeconds * 1000,
          value => { state.lease = value; progress(); });
        if (lease) { state.stop = lease; break; }
        const afterLeaseGuard = runtime.installed.day.blockLimit(remaining, block.limit,
          state.previousCharge + state.charged, protocol.budgetUsd, Date.now(), state.deadline);
        if (afterLeaseGuard) { state.stop = afterLeaseGuard; break; }
        const receiptFile = path.join(root, run + '.json');
        state.active = run;
        progress();
        let scenario, result;
        try {
          scenario = new runtime.Trial({ root: path.join(root, run), condition: block.condition, repeat: 1,
            setup, tools, canary: path.join(root, 'private-canary'), batch });
          const data = block.condition === 'medium' ? await cases.coding(scenario, task, spec) : await runtime.exerciseQueue(scenario, runtime.support);
          result = await scenario.finish(data);
        } catch (error) {
          const classified = require('../study-008/continuation.cjs').service(error.message);
          if (scenario) {
            clearTimeout(scenario.timer);
            await scenario.stopAll(classified || 'controller error');
            result = await scenario.finish({ status: 'controller error', error: error.message, reason: classified || null });
          } else result = { run, setup, condition: block.condition, status: 'controller error', error: error.message,
            stopReason: classified || null, usage: null, sessions: {} };
        }
        result.noLaunch = Object.keys(result.sessions || {}).length === 0 && result.usage?.sessions?.length === 0;
        save(receiptFile, result);
        state.completed.push(run);
        state.active = null;
        state.charged += result.noLaunch ? 0 : result.usage?.complete && Number.isFinite(result.usage.costUsd) ? result.usage.costUsd :
          Math.max(block.limit.usd, result.usage?.costUsd || 0);
        state.stop ||= batch.blocked || require('../study-008/continuation.cjs').service(result.error) ||
          (result.status !== 'completed' ? result.stopReason || result.error || result.status : null);
        progress();
        if (state.stop) break;
      }
      if (state.stop) break;
    }
  } finally {
    state.active = null;
    const rows = state.completed.map(run => read(path.join(root, run + '.json')));
    state.gate = customGate(rows);
    state.customEnded = Date.now();
    state.customCharged = state.charged;
    state.public = { status: 'pending' };
    progress();
  }
  if (!state.gate.passed) state.public = { status: 'skipped', reason: 'four-arm custom validity gate failed' };
  else {
    const publicRunner = require('./four-public.cjs');
    const decision = await publicRunner.run({ stage, root, runtime, tools, deadline: state.deadline,
      spent: state.previousCharge + state.charged, budgetUsd: protocol.budgetUsd, persist: progress, state });
    state.public = { ...state.public, ...decision };
    state.stop ||= state.public.stop || null;
  }
  state.ended = Date.now();
  state.stop ||= state.public.status === 'skipped' ? 'public checkpoint skipped: ' + state.public.reason : 'four-arm campaign finished';
  progress();
  return { root, progress: state, gate: state.gate, receipts: state.completed };
}

function preparedCandidate(stage) {
  const readiness = read(path.join(stage, 'four-readiness.json'));
  if (readiness.candidate.revision !== protocol.candidateRevision) throw new Error('Prepared harness revision differs from the frozen candidate commit');
  const candidate = { ...read(path.join(stage, 'four-readiness.json')).candidate, root: path.join(stage, 'candidate', 'harness') };
  const currentController = require('./four-prepare.cjs').controllerHashes();
  if (JSON.stringify(currentController) !== JSON.stringify(readiness.controller)) throw new Error('Four-arm controller changed after offline preparation');
  validateNativeCopy(readiness.nativeStage, readiness.nativeManifest);
  const current = require('./four-profile.cjs').treeManifest(candidate.root);
  if (current.filesSha256 !== candidate.filesSha256) throw new Error('Prepared candidate archive changed');
  return { readiness, candidate };
}

async function main(args) {
  const stageIndex = args.indexOf('--stage');
  const stage = stageIndex < 0 ? null : path.resolve(args[stageIndex + 1] || '');
  if (!stage || !fs.existsSync(path.join(stage, 'four-readiness.json'))) {
    throw new Error('Use --stage C:/tmp/h6/study8-four-arm-candidate-SHA12 after four-prepare.cjs succeeds');
  }
  const { readiness, candidate } = preparedCandidate(stage);
  if (args.includes('--check')) {
    const ledger = ledgerSnapshot();
    const planned = Object.values(protocol.limits).reduce((n, limit) => n + protocol.arms.length * limit.usd, 0);
    console.log(JSON.stringify({ stage, candidate: readiness.candidate.revision, deadline: new Date(ledger.deadline).toISOString(),
      previousCharge: ledger.previousCharge, adminCredit: ledger.adminCredit, remainingUsd: ledger.remainingUsd,
      sequentialBlockReservationsUsd: planned, affordableBySequentialActualCharge: ledger.remainingUsd >= Math.max(...Object.values(protocol.limits).map(limit => protocol.arms.length * limit.usd)),
      nativeStage: readiness.nativeStage }, null, 2));
    return;
  }
  if (args.includes('--run-custom')) {
    if (!args.includes('--inside')) {
      const ready = read(path.join(stage, 'four-readiness.json'));
      const tools = read(path.join(ready.nativeStage, 'readiness.json')).tools;
      execFileSync(tools.launcher, ['headless', '', '', __dirname, process.execPath, __filename,
        '--stage', stage, '--run-custom', '--inside'], { stdio: 'inherit', windowsHide: true });
      return;
    }
    const proof = execFileSync(read(path.join(read(path.join(stage, 'four-readiness.json')).nativeStage, 'readiness.json')).tools.launcher,
      ['proof'], { encoding: 'utf8', windowsHide: true }).trim();
    if (process.env.STUDY6_HEADLESS !== '1' || proof !== 'non-interactive') throw new Error('Four-arm runner is outside the native headless boundary');
    const result = await runCustom({ stage, candidate });
    console.log(JSON.stringify({ root: result.root, gate: result.gate, completed: result.receipts }, null, 2));
    return;
  }
  throw new Error('Choose --check or --run-custom');
}

if (require.main === module) main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });

module.exports = { canonical, customGate, ledgerSnapshot, loadQueuedExercise, main, preparedCandidate, runCustom, validNativeReceipts, validateNativeCopy, validateOfficial, validatePhaseStop, validatedAdminCredit };
