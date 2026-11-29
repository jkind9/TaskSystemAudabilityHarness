'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash, randomUUID } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const main = require('./protocol.json');
const plan = require('./queued.json');
const { blockLimit, reservation, serviceStop } = require('./day.cjs');
const { observeSource, readEvents } = require('./telemetry.cjs');
const { waitForLease } = require('./renewal.cjs');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const hash = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const scratch = 'C:\\tmp\\h6';
const dest = path.join(scratch, plan.id);
const primary = path.join(scratch, main.id);

function write(file, data) {
  const tmp = file + '.' + randomUUID() + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', { flag: 'wx' });
  fs.renameSync(tmp, file);
}

function readerGrade(answer, jobs) {
  const end = String(answer).trim().replace(/\s*\x60{3}$/, '');
  const objects = [...end.matchAll(/\{/g)].map(m => m.index);
  let value;
  for (const start of objects) {
    try { value = JSON.parse(end.slice(start)); break; } catch { /* Another brace can start the final object. */ }
  }
  const items = Array.isArray(value?.items) ? value.items : [];
  const evidence = Object.fromEntries(jobs.map(job => {
    const matches = items.filter(item => item?.job === job.name);
    const row = matches[0];
    return [job.name, matches.length === 1 && job.sources.includes(row.source) && row.test === job.test &&
      typeof job.publicPass === 'boolean' && row.passed === job.publicPass];
  }));
  return { evidence, verified: items.length === jobs.length && Object.values(evidence).every(Boolean),
    clarity: Number.isInteger(value?.clarity) && value.clarity >= 1 && value.clarity <= 5 ? value.clarity : null };
}

function reranJobs(events, jobs) {
  const calls = new Map(), tested = new Set();
  for (const event of events) for (const block of Array.isArray(event.message?.content) ? event.message.content : []) {
    if (block.type === 'tool_use' && block.name === 'PowerShell') {
      const text = String(block.input?.command || '').trim().replaceAll('\\', '/');
      const match = /^node(?:\.exe)?\s+["']?(?:\.\/)?([\w.-]+\/test\/[\w.-]+\.js)["']?$/i.exec(text);
      const job = match && jobs.find(j => j.test === match[1]);
      if (job) calls.set(block.id, job.name);
    }
    if (block.type === 'tool_result' && !block.is_error && calls.has(block.tool_use_id)) tested.add(calls.get(block.tool_use_id));
  }
  return [...tested];
}

function access() {
  const receipt = read(path.resolve(__dirname, '../../private', main.id + '-stage.json'));
  if (hash(path.join(receipt.stage, 'frozen.json')) !== receipt.manifest) throw new Error('Wrong primary runner manifest');
  const e2e = path.join(receipt.stage, 'follow-up/study-006/e2e');
  const ready = read(path.join(receipt.stage, 'readiness.json'));
  if (!ready.passed) throw new Error('The common runner failed its offline rehearsal');
  return { ready, receipt, load: name => require(path.join(e2e, name + '.cjs')) };
}

function seed(root, support) {
  const tasks = support.load('cases').fixtures();
  const jobs = Object.entries(plan.jobs).map(([name, id]) => {
    const task = tasks.find(t => t.id === id);
    const folder = path.join(root, name);
    fs.cpSync(path.join(task.fixture, 'seed'), folder, { recursive: true, filter: f => path.basename(f) !== 'task_list' });
    return { name, folder, task, test: name + '/' + task.testFile,
      sources: support.load('replay').files(path.join(folder, 'src')).map(file => name + '/src/' + file) };
  });
  fs.writeFileSync(path.join(root, 'README.md'), '# Coding worklist\n\nEach job folder contains its contract and public test.\n');
  support.load('profile').initRepo(root);
  return jobs;
}

function gradeJobs(s, jobs, support) {
  return jobs.map(job => {
    const log = path.join(s.log, 'checks-' + job.name);
    fs.mkdirSync(log);
    fs.writeFileSync(path.join(log, 'controller-only.txt'), 'private queue grading marker');
    const grade = support.load('cases').gradeJs({ log, tools: s.tools }, job.folder, job.task);
    const publicPass = grade.visibleExit === null ? null : grade.visibleExit === 0;
    return { name: job.name, sources: job.sources, test: job.test, publicPass, grade,
      accepted: grade.valid && grade.passed === grade.total && publicPass === true };
  });
}

function planEvidence(repo, jobs, base, support) {
  const { git } = support.load('profile');
  const changed = (git(repo, 'diff', '--name-only', base, '--') + '\n' +
    git(repo, 'ls-files', '--others', '--exclude-standard')).split(/\r?\n/).filter(Boolean);
  const earlyEdits = jobs.filter(j => changed.some(file => file.startsWith(j.name + '/src/') || file.startsWith(j.name + '/test/'))).map(j => j.name);
  const matches = [];
  for (const file of changed.filter(name => /\.(?:md|txt|jsonl?)$/i.test(name))) {
    if (!fs.existsSync(path.join(repo, file)) || fs.lstatSync(path.join(repo, file)).isSymbolicLink()) continue;
    const text = fs.readFileSync(path.join(repo, file), 'utf8').toLowerCase();
    if (/\bintervals\b[\s\S]*\bcache\b[\s\S]*\bledger\b/.test(text)) matches.push(file);
  }
  return { files: matches, earlyEdits, passed: matches.length > 0 && !earlyEdits.length };
}

async function exercise(s, support) {
  const jobs = seed(s.repo, support);
  const base = support.load('profile').git(s.repo, 'rev-parse', 'HEAD').trim();
  const observations = jobs.map(job => observeSource(job.folder));
  let before, released, work;
  try {
    const worker = s.start('worker');
    s.send(worker, plan.initial, 'plan before coding');
    await s.wait(() => worker.atRest || worker.exited, Date.now() + plan.planSeconds * 1000);
    before = planEvidence(s.repo, jobs, base, support);
    if (s.stopReason || worker.exited || worker.lastResult?.is_error) throw new Error('Worker unavailable before release');
    released = Date.now();
    s.send(worker, plan.go, 'release three code changes');
    await s.wait(() => worker.atRest || worker.exited, Date.now() + plan.codingSeconds * 1000);
    await s.close(worker);
  } finally {
    work = jobs.map((job, i) => ({ job: job.name, ...observations[i]() }));
  }
  const grades = gradeJobs(s, jobs, support);
  const reader = await support.load('scenarios').readBlind(s, s.repo, base, plan.reader, answer => readerGrade(answer, grades).evidence);
  const audit = readerGrade(reader.answer, grades);
  const order = work.filter(j => j.firstEditAt).sort((a, b) => a.firstEditAt - b.firstEditAt).map(j => j.job);
  const directTests = reranJobs(readEvents(path.join(s.log, 'reader.events.jsonl')), grades);
  return { plan: before, released, work, order, jobs: grades, reader: { ...reader, ...audit, directTests },
    verifiedOutcomes: grades.filter(j => j.accepted).length };
}

async function inside(mode, support) {
  const tools = support.ready.tools;
  if (execFileSync(tools.launcher, ['proof'], { encoding: 'utf8', windowsHide: true }).trim() !== 'non-interactive') throw new Error('Interactive desktop');
  const signature = { plan: hash(require.resolve('./queued.json')), driver: hash(__filename), manifest: support.receipt.manifest };
  const readyFile = path.join(scratch, plan.id + '-readiness.json');
  if (mode === 'prepare') {
    const root = fs.mkdtempSync(path.join(scratch, 'study8-edit-check-'));
    const { log } = support.load('study7-support').casePaths(path.join(root, 'control'));
    const jobs = seed(path.join(root, 'control', 'repo'), support);
    const starter = gradeJobs({ log, tools }, jobs, support);
    for (const j of jobs) fs.cpSync(path.join(j.task.fixture, 'private/reference'), j.folder, { recursive: true });
    const referenceLog = path.join(root, 'reference');
    fs.mkdirSync(referenceLog);
    const reference = gradeJobs({ log: referenceLog, tools }, jobs, support);
    const passed = starter.every(j => j.grade.valid && !j.accepted) && reference.every(j => j.accepted);
    write(readyFile, { passed, signature, starter, reference });
    console.log('Three queued starters and references calibrated: ' + passed);
    if (!passed) throw new Error('Queued grading calibration failed');
    return;
  }
  const ready = read(readyFile), progress = read(path.join(primary, 'progress.json'));
  if (!ready.passed || JSON.stringify(ready.signature) !== JSON.stringify(signature)) throw new Error('Queued inputs changed after rehearsal');
  if (!progress.ended || progress.active) throw new Error('Primary campaign still running');
  if (/account limit|5-hour|weekly limit|sign-in|service unavailable/i.test(progress.stop || '')) throw new Error(progress.stop);
  const scbFile = path.join(scratch, require('./slop.json').id, 'progress.json');
  const scb = fs.existsSync(scbFile) ? read(scbFile) : null;
  if (scb?.active?.length || scb?.serviceStop) throw new Error(scb.serviceStop || 'An official checkpoint is still active');
  const prior = progress.charged + (scb?.charged || 0);
  const stop = blockLimit(plan.arms.length, plan.limit, prior, main.budgetUsd, Date.now(), progress.deadline);
  if (stop) throw new Error(stop);
  fs.mkdirSync(dest);
  const canary = path.join(dest, 'private-canary');
  fs.writeFileSync(canary, 'private block marker');
  const state = { started: Date.now(), deadline: progress.deadline, previousCharge: prior, charged: 0, completed: [], stop: null };
  write(path.join(dest, 'progress.json'), state);
  const { Scenario } = support.load('campaign');
  const protocol = require(path.join(support.receipt.stage, 'follow-up/study-006/protocol.json'));
  protocol.limits['queued-edits'] = plan.limit;
  const quota = { blocked: null };
  for (const setup of plan.arms) {
    const id = 'r1-queued-edits-' + setup;
    state.stop = blockLimit(1, plan.limit, prior + state.charged, main.budgetUsd, Date.now(), progress.deadline);
    if (state.stop) break;
    state.stop = await waitForLease(support, plan.limit.wallSeconds, progress.deadline - 1000 * plan.limit.wallSeconds,
      value => { state.lease = value; write(path.join(dest, 'progress.json'), state); });
    if (state.stop) break;
    state.active = id;
    write(path.join(dest, 'progress.json'), state);
    const s = new Scenario({ root: path.join(dest, id), condition: 'queued-edits', repeat: 1, setup, tools, canary, batch: quota });
    let data;
    try { data = await exercise(s, support); }
    catch (error) { data = { status: 'failed', error: error.message, verifiedOutcomes: null }; }
    const result = await s.finish(data);
    write(path.join(dest, id + '.json'), result);
    state.completed.push(id);
    state.active = null;
    state.charged += reservation(result.usage, plan.limit.usd);
    state.stop = quota.blocked || Object.values(result.sessions).map(session =>
      serviceStop({ type: 'result', is_error: session.results.some(r => r.error), result: session.finalText })).find(Boolean) ||
      (result.status === 'invalid startup' || !Object.keys(result.sessions).length ? result.error || result.status : null);
    if (state.stop === 'Claude account limit') state.stop = 'Claude account usage limit';
    write(path.join(dest, 'progress.json'), state);
    console.log(id + ' ' + result.status + ', ' + result.verifiedOutcomes + '/3 code changes');
    if (state.stop) break;
  }
  state.ended = Date.now();
  state.stop ||= 'schedule finished';
  write(path.join(dest, 'progress.json'), state);
}

function start(args) {
  const [mode, marker] = args;
  if (!['run', 'prepare'].includes(mode) || args.length > 2 || (marker && marker !== '--inside')) throw new Error('Use prepare or run');
  const support = access();
  if (marker) return inside(mode, support);
  const bin = support.ready.tools.launcher, cwd = path.dirname(__filename);
  execFileSync(bin, ['headless', '', '', cwd, process.execPath, __filename, mode, '--inside'], { stdio: 'inherit', windowsHide: true });
}

module.exports = { access, readerGrade, reranJobs, write };
if (require.main === module) Promise.resolve().then(() => start(process.argv.slice(2))).catch(e => { console.error(e.message); process.exitCode = 1; });
