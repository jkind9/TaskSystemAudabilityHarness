'use strict';
// Two changes to one program, in order, from SlopCodeBench. Workers run here; the official grader runs in WSL afterwards.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { randomBytes } = require('node:crypto');
const worker = require('./worker.cjs');
const { MODEL } = require('./codex.cjs');
const { schedule, sides } = require('./plan.cjs');
const { dry, status } = require('./run.cjs');
const company = require('./company.cjs');
const allowance = require('./allowance.cjs');
const { dispatch } = require('./meter.cjs');
const { writePlan, prompt, closed } = require('./queue.cjs');
const { functionComplexity, complexityShare } = require('./checks/complexity.cjs');
const { windows, clean } = require('./checks/duplicates.cjs');

const store = path.resolve(__dirname, '../../private/discern/coding'), PROBLEMS = ['dag_execution', 'etl_pipeline', 'database_migration', 'file_backup'];
const usage = 'Usage: node tools/discern/coding.cjs run --name <name> --arms <baseline,other,...> [--model haiku|sonnet | --client codex] [--problems <a,b>] [--passes <n>] [--width <n>] [--cap <million tokens>] [--budget <shared name>] [--first <set-up>] [--dry]\n' +
  '       node tools/discern/coding.cjs grade <name>\n       node tools/discern/coding.cjs check <build>...';
const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const wsl = file => file.replace(/^([A-Za-z]):/, (_, d) => '/mnt/' + d.toLowerCase()).replaceAll('\\', '/');
// The two file_backup sessions saved on Haiku used 2.5 and 4.2 million.
const CEILING = 6e6;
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

async function work(kit, { row, revision, out, client, record, model }) {
  const dir = path.join(kit.root, 'runs', randomBytes(6).toString('hex')), started = Date.now();
  fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(out, { recursive: true });
  const profile = worker.installBuild(kit, dir, revision), { folder, prompt: text } = project(kit, dir, row.task, profile, client);
  // A Claude launch first proves that it cannot open a file outside its run. The saved request serves as that file.
  const turn = { profile, folder, dir, prompt: text, items: 2, answers: path.join(store, 'inputs', row.task, 'prompts', 'part_2.md'), model, ceiling: CEILING };
  const r = client === 'codex' ? await worker.codexTurn(turn) : await worker.claudeTurn(kit, turn);
  record(r);
  const events = fs.readFileSync(path.join(dir, 'worker.events.jsonl'), 'utf8');
  fs.writeFileSync(path.join(out, 'events.jsonl'), events);
  fs.cpSync(folder, path.join(out, 'source'), { recursive: true, filter: f => !SKIP.has(path.basename(f)) && !['.agents', '.codex'].includes(path.basename(f)) });
  const seen = worker.trace(events), kept = path.join(out, 'source');
  const receipt = { ...row, revision, model: model?.id || MODELS[client], folder: dir, ...r, ...seen, finishRefused: profile.task ? seen.finishRefused : null, answers: [...seen.answers, ...worker.pointers(kept)], seconds: Math.round((Date.now() - started) / 1000), finished: closed(profile.kind, folder, events, 2), outside: worker.outside(events, dir), quality: quality(sources(folder)) };
  fs.writeFileSync(path.join(out, 'run.json'), JSON.stringify(receipt, null, 1) + '\n');
  return receipt;
}

function options(args) {
  const o = { passes: '1', width: '4', problems: PROBLEMS.join(',') };
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i].replace(/^--/, '');
    if (args[i] === '--dry') { o.dry = true; i--; continue; }
    if (!['name', 'arms', 'client', 'model', 'problems', 'passes', 'width', 'cap', 'budget', 'first'].includes(key) || args[i] === key || !args[i + 1]) throw Error(usage);
    o[key] = args[i + 1];
  }
  if (o.model && (o.client || !Object.hasOwn(worker.MODELS, o.model))) throw Error(usage);
  o.client ||= 'claude';
  if (!o.name || !o.arms || !MODELS[o.client]) throw Error(usage);
  if (o.model && !o.cap) throw Error('Name a token cap with --cap');
  return o;
}

async function run(o, { root = store, launch, prepare } = {}) {
  const problems = o.problems.split(',');
  // Windows accepts alternate spellings of the same input directory.
  if (problems.some(id => !/^[a-z0-9][a-z0-9_-]*$/.test(id))) throw Error('Expected a lowercase problem ID, without a path');
  const arms = Object.fromEntries(o.arms.split(',').map(a => [a, worker.resolve(a)])), rows = schedule(problems.map(id => ({ id })), Object.keys(arms), Number(o.passes));
  const model = o.client === 'claude' ? worker.MODELS[o.model || 'haiku'] : undefined, id = model?.id || MODELS[o.client];
  // A simulated launcher spends nothing, so only a real Claude run needs room on the account.
  const room = model && !launch ? () => allowance.check(o.model || 'haiku') : undefined;
  if (o.dry) return dry(id, o, arms, rows, CEILING, room);
  const folder = path.join(root, 'campaigns', o.name), campaign = { name: o.name, model: id, arms, rows };
  return dispatch({ folder, campaign, arms, options: o, launch: launch || ((kit, job) => work(kit, { ...job, model })), prepare, room,
    bound: o.model && CEILING + worker.LIMIT.overshoot, stores: [path.join(root, '../campaigns'), path.join(root, 'campaigns')],
    hold: room && (kit => worker.signIn(kit, 2) || allowance.high(o.model || 'haiku')) });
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

function runGrader(folder, dirs) {
  const list = path.join(folder, 'jobs.json');
  fs.writeFileSync(list, JSON.stringify(dirs.map(d => ({ source: wsl(path.join(d, 'source')), problem: json(path.join(d, 'run.json')).task, checkpoint: 2, out: wsl(path.join(d, 'grade.json')) }))));
  const p = spawnSync('wsl.exe', ['-d', 'Ubuntu', '--exec', 'bash', '-lc', `~/scbench/runner/.venv/bin/python '${wsl(path.join(__dirname, 'coding_grade.py'))}' grade '${wsl(list)}'`], { encoding: 'utf8', windowsHide: true });
  if (p.status !== 0) throw Error('Grading failed: ' + p.stderr.slice(-800));
  console.log(p.stdout);
}

const timedOut = file => fs.existsSync(file) && json(file).error === 'grader timeout';
const hangs = dir => timedOut(path.join(dir, 'grade.json')) && timedOut(path.join(dir, 'grade-first.json'));

/**
 * A program that hangs twice, the second time graded alone, scores 0 of its checks. The grader itself could also hang,
 * so this needs another session's valid grade on the same problem. Without one, the session stays ungraded.
 */
function settle(rows) {
  return rows.map(({ hung, ...r }) => {
    const peer = hung && rows.find(p => p.task === r.task && p.grade.valid && Object.keys(p.grade.tests || {}).length);
    return peer ? { ...r, hung: true, grade: { ...r.grade, valid: true, tests: Object.fromEntries(Object.keys(peer.grade.tests).map(name => [name, 'failed'])) } } : r;
  });
}

function grade(name, { root = store, grader = runGrader } = {}) {
  const folder = path.join(root, 'campaigns', name), campaign = json(path.join(folder, 'campaign.json')), gate = name === 'gate-coding';
  const rows = campaign.rows.filter(r => fs.existsSync(path.join(folder, r.id, 'run.json'))), dirs = rows.map(r => path.join(folder, r.id));
  const jobs = dirs.filter(dir => gate ? needsGrade(dir) : !hangs(dir) && (!fs.existsSync(path.join(dir, 'grade.json')) || !json(path.join(dir, 'grade.json')).valid));
  if (jobs.length) grader(folder, jobs);
  // The gate keeps its own rule for a second try.
  if (!gate) for (const dir of jobs.filter(d => timedOut(path.join(d, 'grade.json')) && !hangs(d))) {
    fs.renameSync(path.join(dir, 'grade.json'), path.join(dir, 'grade-first.json'));
    grader(folder, [dir]);
  }
  report(folder, campaign, settle(rows.map((r, i) => ({ ...json(path.join(dirs[i], 'run.json')), company: company.load(dirs[i]), hung: !gate && hangs(dirs[i]), grade: json(path.join(dirs[i], 'grade.json')) }))));
}

/** Checkpoint 2's suite repeats checkpoint 1's checks, so failures there are requirements the second change broke or the first never met. */
function score(g) {
  const names = Object.entries(g.tests || {}), first = names.filter(([n]) => n.startsWith('checkpoint_1') || /regression/i.test(n.split('/')[0]));
  const count = list => list.filter(([, v]) => v === 'passed').length;
  return { passed: count(names), all: names.length, first: count(first), firstAll: first.length };
}

function report(folder, campaign, rows) {
  const arms = Object.keys(campaign.arms), of = arm => rows.filter(r => r.arm === arm && r.grade.valid), sum = (arm, f) => of(arm).reduce((n, r) => n + f(r), 0), mean = (arm, f) => sum(arm, f) / of(arm).length;
  const evenly = company.comparable(rows);
  const line = (label, f) => `| ${label} | ${arms.map(f).join(' | ')} |`, part = (a, b) => arm => { const x = sum(arm, r => score(r.grade)[a]), y = sum(arm, r => score(r.grade)[b]); return `${x} of ${y} (${(100 * x / y).toFixed(0)}%)`; };
  const text = ['# ' + campaign.name, '', `${rows.length} of ${campaign.rows.length} sessions, two changes each, ${campaign.model}.`, '', '| | ' + arms.join(' | ') + ' |', '|---|' + '---:|'.repeat(arms.length),
    line('Official checks passed', part('passed', 'all')), line('...of the first change, after the second', part('first', 'firstAll')), line('Sessions graded', a => of(a).length), line('Sessions that ran out of time', a => sum(a, r => Number(r.late && !r.over))),
    line('Complexity in functions over 10, mean share', a => (100 * mean(a, r => r.quality.share || 0)).toFixed(0) + '%'), line('Repeated lines per 100', a => (100 * sum(a, r => r.quality.repeated) / sum(a, r => r.quality.lines)).toFixed(1)),
    line('Program lines, mean', a => mean(a, r => r.quality.lines).toFixed(0)), line('Raw tokens, millions', a => (sum(a, r => r.tokens) / 1e6).toFixed(1)), line('Mean minutes, with equal company', a => { const list = of(a).filter(evenly); return list.length ? (list.reduce((n, r) => n + r.seconds, 0) / list.length / 60).toFixed(1) : '-'; }), '',
    '| Problem | ' + arms.join(' | ') + ' |', '|---|' + '---|'.repeat(arms.length),
    ...[...new Set(rows.map(r => r.task + ' #' + r.pass))].map(k => `| ${k} | ` + arms.map(a => { const r = rows.find(x => x.arm === a && x.task + ' #' + x.pass === k); if (!r) return '-'; const s = score(r.grade); return r.grade.valid ? `${s.passed} of ${s.all}` + (r.hung ? ', program hung' : r.over ? ', token ceiling' : r.late ? ', timed out' : '') : 'not graded'; }).join(' | ') + ' |')].join('\n');
  const all = rows.map(r => { const { passed, all } = score(r.grade); return { ...r, invalid: r.invalid || (r.grade.valid ? null : 'not graded'), part: all ? passed / all : 0, full: all > 0 && passed === all }; });
  const whole = [text, '', ...sides(all, arms, campaign.rows, status(folder))].join('\n');
  fs.writeFileSync(path.join(folder, 'report.md'), whole + '\n');
  fs.writeFileSync(path.join(folder, 'result.json'), JSON.stringify(rows.map(r => ({ ...r, ...score(r.grade), grade: undefined })), null, 1) + '\n');
  console.log(whole);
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
    .then(result => { if (result?.stop) throw Error('Stopped early: ' + result.stop); })
    .catch(e => { console.error(e.message); process.exitCode = 1; });
}
module.exports = { quality, score, sources, needsGrade, grade, run, options };
