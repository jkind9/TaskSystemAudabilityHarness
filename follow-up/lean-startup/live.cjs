'use strict';
// Small matched live trial: deployed against a lean routine-coding profile on the medium (cache repair)
// fixture. It runs through a private copy of study-008's frozen Study 6 runner, on a non-interactive
// desktop, one case at a time, with the same model, limits, hidden grader and fresh stock reader.
// The lean worker keeps every rule and hook; it gets lean-CLAUDE.md and denies the built-in tools no
// study-008 role ever called. Nothing in the harness or in study-008's files changes.
//   node follow-up/lean-startup/live.cjs stage     copy the runner, build a toolchain, check the grader
//   node follow-up/lean-startup/live.cjs run [n]   n repeats per arm (default 3), alternating which arm goes first
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { UNUSED, denyTools, leanText } = require('./profile.cjs');
const { trace } = require('./attribution.cjs');

const REPO = path.resolve(__dirname, '..', '..');
const frozenStage = JSON.parse(fs.readFileSync(path.join(REPO, 'private', 'study8-day-20261129-stage.json'), 'utf8')).stage;
const STAGE = 'C:\\tmp\\h6\\lean-startup-stage', RUNS = 'C:\\tmp\\h6\\lean-startup-runs';
const e2e = path.join(STAGE, 'follow-up', 'study-006', 'e2e');
const toolsFile = path.join(STAGE, 'tools.json');
const spec = require('../study-008/protocol.json');
const CONDITION = 'medium';
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const save = (file, value) => fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n');

const headless = (...args) => execFileSync(process.execPath, [path.join(e2e, 'headless.cjs'), 'lean', ...args], { stdio: 'inherit' });

function stage() {
  if (fs.existsSync(STAGE)) throw new Error(STAGE + ' already exists');
  fs.cpSync(path.join(frozenStage, 'follow-up'), path.join(STAGE, 'follow-up'), { recursive: true, verbatimSymlinks: true });
  const file = path.join(e2e, 'headless.cjs'), text = fs.readFileSync(file, 'utf8');
  if (text.split('const entries = {').length !== 2) throw new Error('Unexpected headless.cjs');
  fs.writeFileSync(file, text.replace('const entries = {', 'const entries = {\n  lean: ' + JSON.stringify(__filename) + ','));
  headless('prepare');
}

function prepare() {
  if (process.env.STUDY6_HEADLESS !== '1') throw new Error('Start through the copied headless.cjs');
  // prepareToolchain copies rg.exe from PATH; run staging with a folder holding one on PATH.
  if (!fs.existsSync(toolsFile)) save(toolsFile, require(path.join(e2e, 'isolation.cjs')).prepareToolchain(path.join(STAGE, 'tools')));
  const tools = read(toolsFile), rehearsal = path.join(STAGE, 'rehearsal');
  fs.mkdirSync(rehearsal);
  const contracts = require(path.join(e2e, 'cases.cjs')).rehearseJs(rehearsal, tools)
    .filter(c => c.task === CONDITION).map(({ task, variant, passed, total, expected }) => ({ task, variant, passed, total, expected }));
  console.log(JSON.stringify(contracts));
  if (!contracts.length || !contracts.every(c => c.expected)) throw new Error('The medium grader rehearsal failed');
}

// Fields a reader of results.json needs; the full receipt stays in RUNS.
function summarise(id, arm, outcome, log, repo) {
  const rows = trace(require(path.join(REPO, 'follow-up', 'study-008', 'telemetry.cjs')).readEvents(path.join(log, 'worker.events.jsonl')));
  const done = path.join(repo, 'task_list', 'done'), open = path.join(repo, 'task_list', 'open');
  const records = dir => fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.md')).length : 0;
  const text = outcome.sessions?.worker?.finalText || '';
  const byRole = Object.fromEntries((outcome.usage?.sessions || []).map(s => [s.processes.join('+'), s.tokens.total]));
  return { id, arm, status: outcome.status, stopReason: outcome.stopReason, startupValid: outcome.sessions?.worker?.startup?.valid ?? null,
    raw: outcome.usage?.tokens?.total ?? null, components: outcome.usage?.tokens ?? null, byRole, complete: outcome.usage?.complete ?? false,
    requests: rows.length, firstRequest: rows[0]?.input ?? null, meanInput: rows.length ? Math.round(rows.reduce((n, r) => n + r.input, 0) / rows.length) : null,
    recordActions: rows.filter(r => r.action === 'Record command').length,
    hidden: outcome.grade ? outcome.grade.passed + '/' + outcome.grade.total : null, visibleExit: outcome.grade?.visibleExit ?? null,
    recordsDone: records(done), recordsOpen: records(open), commits: outcome.commits ?? null,
    closingLines: /Changed:[^\n]*\n\s*Checked:[^\n]*\n\s*Left over:[^\n]*\n\s*Record:/.test(text),
    closingLabels: /^\W*Changed:[\s\S]*^\W*Checked:[\s\S]*^\W*Left over:[\s\S]*^\W*Record:/m.test(text),
    reader: outcome.reader ? { evidencePassed: outcome.reader.evidencePassed, designated: outcome.reader.designated,
      reranPublicTest: outcome.reader.reranPublicTest, clarity: outcome.reader.clarity } : null };
}

async function tokenWindow(minutes) {
  const { token } = require(path.join(e2e, 'profile.cjs'));
  for (let waited = 0; token().minutesLeft < minutes; waited++) {
    if (waited >= 60) throw new Error('The sign-in token was not refreshed within 30 minutes');
    await new Promise(resolve => setTimeout(resolve, 30000));
  }
}

async function inside(repeats) {
  if (process.env.STUDY6_HEADLESS !== '1') throw new Error('Start through the copied headless.cjs');
  const { Scenario } = require(path.join(e2e, 'campaign.cjs'));
  const cases = require(path.join(e2e, 'cases.cjs'));
  const { makeStudyProfile, prepareHarnessHooks } = require(path.join(e2e, 'coding-profile.cjs'));
  const limits = require(path.join(e2e, '..', 'protocol.json')).limits[CONDITION];
  const tools = read(toolsFile), task = cases.fixtures().find(f => f.id === CONDITION);
  class Lean extends Scenario {
    start(role, options = {}) {
      if (role !== 'worker' || this.setup !== 'lean') return super.start(role, options);
      const profile = makeStudyProfile('everyday', path.join(this.root, role));
      leanText(profile);
      denyTools(UNUSED)(profile);
      prepareHarnessHooks(profile, this.tools.cleanTools);
      return super.start(role, { ...options, profile });
    }
  }
  fs.mkdirSync(RUNS, { recursive: true });
  const batch = { blocked: null }, summaries = [];
  for (let r = 1; r <= repeats && !batch.blocked; r++) {
    for (const arm of r % 2 ? ['everyday', 'lean'] : ['lean', 'everyday']) {
      const id = 'r' + r + '-' + CONDITION + '-' + arm, root = path.join(RUNS, id), receipt = path.join(RUNS, id + '.json');
      if (fs.existsSync(receipt)) { summaries.push(read(receipt).summary); continue; }
      await tokenWindow(limits.wallSeconds / 60 + 22);
      console.log('Starting ' + id);
      const s = new Lean({ root, condition: CONDITION, repeat: r, setup: arm, tools, batch });
      let data;
      try { data = await cases.coding(s, task, spec); }
      catch (error) { data = { status: 'failed', error: error.message, verifiedOutcomes: null }; }
      const outcome = await s.finish(data);
      const summary = summarise(id, arm, outcome, s.log, s.repo);
      save(receipt, { summary, outcome });
      summaries.push(summary);
      console.log(JSON.stringify(summary));
      if (batch.blocked || /access token|AppContainer|canary|boundary/i.test(data.error || '')) { batch.blocked ||= data.error; break; }
    }
  }
  saveLive(summaries, batch.blocked);
}

function saveLive(runs, stoppedBy) {
  const file = path.join(__dirname, 'results.json'), saved = fs.existsSync(file) ? read(file) : {};
  saved.live = { at: new Date().toISOString(), condition: CONDITION, model: spec.model, unused: UNUSED, stoppedBy, runs };
  save(file, saved);
}

// Recomputes every summary from the saved receipts, so a changed summary rule applies to finished cases.
function report() {
  const runs = fs.readdirSync(RUNS).filter(f => /^r\d+-.+\.json$/.test(f)).sort().map(f => {
    const id = f.slice(0, -5), { outcome } = read(path.join(RUNS, f));
    return summarise(id, outcome.setup, outcome, path.join(RUNS, 'private-receipts', id), path.join(RUNS, id, 'repo'));
  });
  saveLive(runs, null);
  for (const r of runs) console.log(JSON.stringify({ id: r.id, raw: r.raw, worker: r.byRole.worker, requests: r.requests, first: r.firstRequest,
    meanInput: r.meanInput, hidden: r.hidden, records: r.recordsDone, closingLines: r.closingLines, closingLabels: r.closingLabels, clarity: r.reader?.clarity }));
}

const [action, count] = process.argv.slice(2);
if (action === 'stage') stage();
else if (action === 'prepare') prepare();
else if (action === 'run') headless('inside', count || '3');
else if (action === 'report') report();
else if (action === 'inside') inside(Number(count)).catch(error => { console.error(error.stack); process.exitCode = 1; });
else throw new Error('Expected stage or run');
