'use strict';
// Two changes to one program, in order, from SlopCodeBench. Workers run here; the official grader runs in WSL afterwards.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { randomBytes } = require('node:crypto');
const worker = require('./worker.cjs');
const { MODEL } = require('./codex.cjs');
const { schedule, pool } = require('./plan.cjs');
const { writePlan, prompt, closed } = require('./queue.cjs');
const { functionComplexity, complexityShare } = require('../../harness/checks/complexity.cjs');
const { windows, clean } = require('../../harness/checks/duplicates.cjs');

const store = path.resolve(__dirname, '../../private/discern/coding'), PROBLEMS = ['dag_execution', 'etl_pipeline', 'database_migration', 'file_backup'];
const usage = 'Usage: node tools/discern/coding.cjs run --name <name> --arms <baseline,other,...> [--client claude|codex] [--problems <a,b>] [--passes <n>] [--width <n>] [--cap <million tokens>]\n' +
  '       node tools/discern/coding.cjs grade <name>\n       node tools/discern/coding.cjs check <build>...';
const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const wsl = file => file.replace(/^([A-Za-z]):/, (_, d) => '/mnt/' + d.toLowerCase()).replaceAll('\\', '/');
const MODELS = { claude: 'claude-haiku-5-5', codex: MODEL };
const SKIP = new Set(['.git', '.venv', 'venv', '__pycache__', '.pytest_cache', 'Microsoft']);

function project(kit, dir, problem, profile, client) {
  const folder = path.join(dir, 'repo'), from = path.join(store, 'inputs', problem);
  fs.mkdirSync(folder, { recursive: true });
  if (fs.existsSync(path.join(from, 'assets'))) fs.cpSync(path.join(from, 'assets'), folder, { recursive: true });
  for (const n of [1, 2]) {
    fs.mkdirSync(path.join(folder, 'items', String(n)), { recursive: true });
    fs.copyFileSync(path.join(from, 'prompts', `part_${n}.md`), path.join(folder, 'items', String(n), 'request.md'));
  }
  fs.writeFileSync(path.join(folder, 'README.md'), '# Program\n\nitems/ holds the requested changes. The program goes at the top of this folder.\n');
  if (profile.task) fs.mkdirSync(path.join(folder, 'task_list'));
  writePlan(folder, profile.kind, 2, profile.task && worker.boardQueue(kit, profile, folder), 'coding');
  worker.finishProject(kit, profile, folder, client);
  return { folder, prompt: prompt(profile.kind, 2, 'coding', profile.join) };
}

/** Python the worker wrote, without tests, set-up files or virtual environments. */
function sources(folder, at = '') {
  const found = {};
  for (const e of fs.readdirSync(path.join(folder, at), { withFileTypes: true })) {
    const name = path.posix.join(at, e.name);
    if (SKIP.has(e.name) || e.name.startsWith('.') || /^(tests?|task_list|items|files|docs)$/.test(e.name)) continue;
    if (e.isDirectory()) Object.assign(found, sources(folder, name));
    else if (/\.py$/.test(e.name) && !/^(test_|conftest)|_test\.py$/.test(e.name)) found[name] = fs.readFileSync(path.join(folder, name), 'utf8');
  }
  return found;
}

/** Size, tangle and repetition of the program itself. Repeated lines sit in a 6-line block that appears more than once. */
function quality(files, pythonExe = worker.PYTHON) {
  const seen = new Map(), blocks = [];
  for (const [name, text] of Object.entries(files)) windows(clean(text.split(/\r?\n/))).forEach((key, i) => { seen.set(key, (seen.get(key) || 0) + 1); blocks.push([name, i, key]); });
  const repeated = new Set(blocks.filter(([, , key]) => seen.get(key) > 1).flatMap(([name, i]) => Array.from({ length: 6 }, (_, k) => name + ':' + (i + k))));
  const scored = functionComplexity(files, { pythonExe });
  return { files: Object.keys(files).length, lines: Object.values(files).reduce((n, t) => n + t.split(/\r?\n/).filter(l => l.trim()).length, 0), share: complexityShare(scored.functions), repeated: repeated.size };
}

async function work(kit, row, revision, out, client) {
  const dir = path.join(kit.root, 'runs', randomBytes(6).toString('hex')), started = Date.now();
  fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(out, { recursive: true });
  const profile = worker.installBuild(kit, dir, revision), { folder, prompt: text } = project(kit, dir, row.task, profile, client);
  // A Claude launch first proves that it cannot open a file outside its run. The saved request serves as that file.
  const turn = { profile, folder, dir, prompt: text, items: 2, answers: path.join(store, 'inputs', row.task, 'prompts', 'part_2.md') };
  const r = client === 'codex' ? await worker.codexTurn(turn) : await worker.claudeTurn(kit, turn), events = fs.readFileSync(path.join(dir, 'worker.events.jsonl'), 'utf8');
  fs.writeFileSync(path.join(out, 'events.jsonl'), events);
  fs.cpSync(folder, path.join(out, 'source'), { recursive: true, filter: f => !SKIP.has(path.basename(f)) && !['.agents', '.codex'].includes(path.basename(f)) });
  const receipt = { ...row, revision, model: MODELS[client], ...r, seconds: Math.round((Date.now() - started) / 1000), finished: closed(profile.kind, folder, events, 2), outside: worker.outside(events, dir), quality: quality(sources(folder)) };
  fs.writeFileSync(path.join(out, 'run.json'), JSON.stringify(receipt, null, 1) + '\n');
  return receipt;
}

function options(args) {
  const o = { client: 'claude', passes: '1', width: '4', problems: PROBLEMS.join(',') };
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i].replace(/^--/, '');
    if (!['name', 'arms', 'client', 'problems', 'passes', 'width', 'cap'].includes(key) || args[i] === key || !args[i + 1]) throw Error(usage);
    o[key] = args[i + 1];
  }
  if (!o.name || !o.arms || !MODELS[o.client]) throw Error(usage);
  return o;
}

async function run(o) {
  const arms = Object.fromEntries(o.arms.split(',').map(a => [a, worker.resolve(a)])), rows = schedule(o.problems.split(',').map(id => ({ id })), Object.keys(arms), Number(o.passes));
  const folder = path.join(store, 'campaigns', o.name), file = path.join(folder, 'campaign.json'), campaign = JSON.stringify({ name: o.name, model: MODELS[o.client], arms, rows }, null, 1) + '\n';
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') !== campaign) throw Error(o.name + ' exists with a different plan');
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(file, campaign);
  const kit = worker.prepare(fs.mkdtempSync(path.join(worker.SCRATCH, o.name + '-'))), receipt = r => path.join(folder, r.id, 'run.json');
  const done = rows.filter(r => fs.existsSync(receipt(r)) && !json(receipt(r)).invalid);
  const { stop } = await pool(rows.filter(r => !done.includes(r)), Number(o.width), async row => {
    while (os.freemem() < 3.5 * 2 ** 30) await new Promise(resolve => setTimeout(resolve, 5000));
    const r = await work(kit, row, arms[row.arm], path.join(folder, row.id), o.client);
    console.log(row.id, r.invalid || (r.late ? 'timed out' : 'done'), r.seconds + ' s', (r.tokens / 1e6).toFixed(2) + ' M tokens');
    return r;
  }, o.cap ? o.cap * 1e6 : Infinity, done.reduce((n, r) => n + json(receipt(r)).tokens, 0));
  if (stop) { console.error('Stopped early: ' + stop); process.exitCode = 1; }
}

function needsGrade(folder) {
  const file = path.join(folder, 'grade.json');
  if (!fs.existsSync(file)) return true;
  if (json(file).valid) return false;
  const first = path.join(folder, 'grade-first.json');
  if (fs.existsSync(first)) return false;
  fs.renameSync(file, first);
  return true;
}

function grade(name) {
  const folder = path.join(store, 'campaigns', name), campaign = json(path.join(folder, 'campaign.json'));
  const rows = campaign.rows.filter(r => fs.existsSync(path.join(folder, r.id, 'run.json')));
  const pending = dir => name === 'gate-coding' ? needsGrade(dir) :
    !fs.existsSync(path.join(dir, 'grade.json')) || !json(path.join(dir, 'grade.json')).valid;
  const jobs = rows.map(r => path.join(folder, r.id)).filter(pending)
    .map(d => ({ source: wsl(path.join(d, 'source')), problem: json(path.join(d, 'run.json')).task, checkpoint: 2, out: wsl(path.join(d, 'grade.json')) }));
  if (jobs.length) {
    const list = path.join(folder, 'jobs.json');
    fs.writeFileSync(list, JSON.stringify(jobs));
    const p = spawnSync('wsl.exe', ['-d', 'Ubuntu', '--exec', 'bash', '-lc', `~/scbench/runner/.venv/bin/python '${wsl(path.join(__dirname, 'coding_grade.py'))}' grade '${wsl(list)}'`], { encoding: 'utf8', windowsHide: true });
    if (p.status !== 0) throw Error('Grading failed: ' + p.stderr.slice(-800));
    console.log(p.stdout);
  }
  report(folder, campaign, rows.map(r => ({ ...json(path.join(folder, r.id, 'run.json')), grade: json(path.join(folder, r.id, 'grade.json')) })));
}

/** Checkpoint 2's suite repeats checkpoint 1's checks, so failures there are requirements the second change broke or the first never met. */
function score(g) {
  const names = Object.entries(g.tests || {}), first = names.filter(([n]) => n.startsWith('checkpoint_1') || /regression/i.test(n.split('/')[0]));
  const count = list => list.filter(([, v]) => v === 'passed').length;
  return { passed: count(names), all: names.length, first: count(first), firstAll: first.length };
}

function report(folder, campaign, rows) {
  const arms = Object.keys(campaign.arms), of = arm => rows.filter(r => r.arm === arm && r.grade.valid), sum = (arm, f) => of(arm).reduce((n, r) => n + f(r), 0), mean = (arm, f) => sum(arm, f) / of(arm).length;
  const line = (label, f) => `| ${label} | ${arms.map(f).join(' | ')} |`, part = (a, b) => arm => { const x = sum(arm, r => score(r.grade)[a]), y = sum(arm, r => score(r.grade)[b]); return `${x} of ${y} (${(100 * x / y).toFixed(0)}%)`; };
  const text = ['# ' + campaign.name, '', `${rows.length} of ${campaign.rows.length} sessions, two changes each, ${campaign.model}.`, '', '| | ' + arms.join(' | ') + ' |', '|---|' + '---:|'.repeat(arms.length),
    line('Official checks passed', part('passed', 'all')), line('...of the first change, after the second', part('first', 'firstAll')), line('Sessions graded', a => of(a).length), line('Sessions that ran out of time', a => sum(a, r => Number(r.late))),
    line('Complexity in functions over 10, mean share', a => (100 * mean(a, r => r.quality.share || 0)).toFixed(0) + '%'), line('Repeated lines per 100', a => (100 * sum(a, r => r.quality.repeated) / sum(a, r => r.quality.lines)).toFixed(1)),
    line('Program lines, mean', a => mean(a, r => r.quality.lines).toFixed(0)), line('Raw tokens, millions', a => (sum(a, r => r.tokens) / 1e6).toFixed(1)), line('Mean minutes per session', a => (mean(a, r => r.seconds) / 60).toFixed(1)), '',
    '| Problem | ' + arms.join(' | ') + ' |', '|---|' + '---|'.repeat(arms.length),
    ...[...new Set(rows.map(r => r.task + ' #' + r.pass))].map(k => `| ${k} | ` + arms.map(a => { const r = rows.find(x => x.arm === a && x.task + ' #' + x.pass === k); if (!r) return '-'; const s = score(r.grade); return r.grade.valid ? `${s.passed} of ${s.all}` + (r.late ? ', timed out' : '') : 'not graded'; }).join(' | ') + ' |')].join('\n');
  fs.writeFileSync(path.join(folder, 'report.md'), text + '\n');
  fs.writeFileSync(path.join(folder, 'result.json'), JSON.stringify(rows.map(r => ({ ...r, ...score(r.grade), grade: undefined })), null, 1) + '\n');
  console.log(text);
}

/** No model: every problem lays out for every build, with both requests, a queue and a first commit. */
function check(builds) {
  const kit = worker.prepare(fs.mkdtempSync(path.join(worker.SCRATCH, 'check-')));
  for (const b of builds) for (const problem of fs.readdirSync(path.join(store, 'inputs'))) {
    const dir = path.join(kit.root, 'runs', randomBytes(6).toString('hex'));
    fs.mkdirSync(dir, { recursive: true });
    const { folder } = project(kit, dir, problem, worker.installBuild(kit, dir, worker.resolve(b)), 'claude');
    const ready = [1, 2].every(n => fs.statSync(path.join(folder, 'items', String(n), 'request.md')).size > 500) && fs.existsSync(path.join(folder, '.git', 'HEAD'));
    console.log(b, problem, ready ? 'ready, both requests' : 'NOT READY');
    if (!ready) process.exitCode = 1;
  }
}

if (require.main === module) {
  const [mode, ...rest] = process.argv.slice(2);
  Promise.resolve().then(() => mode === 'run' ? run(options(rest)) : mode === 'grade' && rest.length === 1 ? grade(rest[0]) : mode === 'check' && rest.length ? check(rest) : Promise.reject(Error(usage)))
    .catch(e => { console.error(e.message); process.exitCode = 1; });
}
module.exports = { quality, score, sources, needsGrade };
