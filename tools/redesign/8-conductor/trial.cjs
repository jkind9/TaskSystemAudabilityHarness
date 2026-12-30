'use strict';
// Runs the 15 cases on the four versions, one Haiku session each, in the benchmark's container, and applies the keep rule.
// Usage: node tools/redesign/8-conductor/trial.cjs plan              no model: writes the schedule and the hash of every input
//        node tools/redesign/8-conductor/trial.cjs rehearse          no model: lays out and grades every case inside a run folder
//        node tools/redesign/8-conductor/trial.cjs run <million tokens>
//        node tools/redesign/8-conductor/trial.cjs report
const fs = require('node:fs');
const path = require('node:path');
const { createHash, randomBytes } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const worker = require('../../discern/worker.cjs');
const { dispatch } = require('../../discern/meter.cjs');
const { compare } = require('../1-change-or-luck/compare.cjs');
const { hashPart } = require('../gate/freeze.cjs');
const { CASES, layOut } = require('./cases/lay-out.cjs');
const { grade } = require('./grade.cjs');

const TOP = path.resolve(__dirname, '../../..'), OUT = path.join(TOP, 'private/conductor-trial'), RUNS = path.join(OUT, 'runs'), PLAN = path.join(OUT, 'trial.json');
const PARTS = ['tools/redesign/8-conductor', 'tools/discern/worker.cjs', 'tools/discern/meter.cjs', 'tools/discern/plan.cjs', 'tools/redesign/1-change-or-luck/compare.cjs'];
// An addition has to finish this many more cases, or use this share of the tokens per finished case.
const KEEP = { moreCases: 3, tokenRatio: 0.8 };
const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const digest = text => createHash('sha256').update(text).digest('hex');

/** All four versions of a case run together, in an order drawn from a fixed seed. */
function schedule(versions) {
  const draw = (list, seed) => [...list].sort((a, b) => digest(seed + a).localeCompare(digest(seed + b)));
  return draw(CASES.map(test => test.id), 'case order ').flatMap(id => draw(versions.map(v => v.name), id + ' ').map(version => ({ id: id + '.' + version.replace(' ', '-'), case: id, version })));
}

function plan() {
  const versions = json(path.join(OUT, 'versions.json')), rows = schedule(versions);
  const made = { model: 'claude-haiku-5-5', effort: 'high', secondsPerSession: worker.LIMIT.seconds, workers: 4, keep: KEEP, versions, inputs: Object.fromEntries(PARTS.map(part => [part, hashPart(path.join(TOP, part))])), rows };
  if (fs.existsSync(PLAN) && JSON.stringify(json(PLAN)) !== JSON.stringify(made) && fs.existsSync(RUNS)) throw Error('Runs exist for a different plan.');
  fs.writeFileSync(PLAN, JSON.stringify(made, null, 1) + '\n');
  return made;
}
/** The plan as it was fixed. Stops if anything it depends on has changed since. */
function fixed() {
  const made = json(PLAN), now = Object.fromEntries(PARTS.map(part => [part, hashPart(path.join(TOP, part))])), changed = PARTS.filter(part => now[part] !== made.inputs[part]);
  if (changed.length) throw Error('Changed since the plan was fixed: ' + changed.join(', '));
  return made;
}

/** One version installed for one case, with the project as the worker will see it. `start` is an untouched copy. */
function prepare(kit, row, commit) {
  const dir = path.join(kit.root, 'runs', randomBytes(6).toString('hex')), test = CASES.find(c => c.id === row.case), folder = path.join(dir, 'repo');
  fs.mkdirSync(folder, { recursive: true });
  const profile = worker.installBuild(kit, dir, commit);
  const { prompt } = layOut(test, folder, profile.task, kit.study.cleanEnv(kit.study.isolatedEnv(profile.home)));
  for (const [key, value] of [['user.name', 'Study Owner'], ['user.email', 'owner@example.invalid'], ['core.autocrlf', 'false']]) spawnSync('git', ['config', key, value], { cwd: folder });
  const start = path.join(RUNS, row.id, 'start');
  fs.rmSync(start, { recursive: true, force: true });
  fs.cpSync(folder, start, { recursive: true, filter: at => path.basename(at) !== '.git' });
  return { dir, folder, profile, prompt, test, start };
}

/** Helpers the session started, by the kind it asked for. */
function helpers(events) {
  return events.split('\n').filter(Boolean).map(line => { try { return JSON.parse(line); } catch { return {}; } }).filter(e => e.type === 'assistant')
    .flatMap(e => e.message?.content || []).filter(part => part.type === 'tool_use' && ['Task', 'Agent'].includes(part.name)).map(part => part.input?.subagent_type || 'unnamed');
}

async function session(kit, { row, out, revision: commit, record }) {
  const { dir, folder, profile, prompt, test, start } = prepare(kit, row, commit), started = Date.now();
  // Each launch first proves that the grader cannot be opened from inside.
  const turn = await worker.claudeTurn(kit, { profile, folder, dir, prompt, answers: path.join(__dirname, 'grade.cjs'), items: 1 });
  // Save the charge before anything that can fail, such as the copy or the grade.
  record(turn);
  const events = fs.readFileSync(path.join(dir, 'worker.events.jsonl'), 'utf8');
  fs.writeFileSync(path.join(out, 'events.jsonl'), events);
  fs.cpSync(folder, path.join(out, 'final'), { recursive: true, filter: at => path.basename(at) !== '.git' });
  const receipt = { ...row, commit, folder: dir, seconds: Math.round((Date.now() - started) / 1000), ...turn, helpers: helpers(events), outside: worker.outside(events, dir), grade: grade(path.join(out, 'final'), start, test) };
  fs.writeFileSync(path.join(out, 'run.json'), JSON.stringify(receipt, null, 1) + '\n');
  if (!receipt.invalid) console.log(row.id, (receipt.grade.accepted ? 'accepted' : 'not accepted: ' + receipt.grade.reasons.join('; ')).slice(0, 160), receipt.helpers.length ? receipt.helpers.length + ' helpers' : '');
}

/** The DISCERN controller keeps every attempt, its charge and any stop, so a repeated command cannot forget them. */
async function run(millions) {
  const made = fixed(), rows = made.rows.map(row => ({ ...row, arm: row.version })), arms = Object.fromEntries(made.versions.map(v => [v.name, v.commit]));
  const prepareKit = () => worker.prepare(fs.mkdtempSync(path.join(worker.SCRATCH, 'trial-')));
  const result = await dispatch({ folder: RUNS, campaign: { ...made, name: 'conductor', rows }, arms,
    options: { width: made.workers, cap: millions, client: 'claude' }, launch: session, prepare: prepareKit });
  console.log(`${result.spent} raw tokens recorded over every attempt`);
  if (result.stop) { console.error('Stopped early: ' + result.stop); process.exitCode = 1; }
  return result;
}

function summary(rows) {
  const of = f => rows.filter(f).length, tokens = rows.reduce((n, r) => n + r.tokens, 0), accepted = of(r => r.grade.accepted);
  return { runs: rows.length, accepted, ended: of(r => r.grade.rejected), late: of(r => r.late), unmetered: of(r => r.tokensPartial), tokens, perCase: accepted ? tokens / accepted : Infinity, perMillion: accepted / (tokens / 1e6), helpers: rows.reduce((n, r) => n + r.helpers.length, 0), seconds: rows.reduce((n, r) => n + r.seconds, 0) };
}

/** Whether the later of two versions earned its addition, and why. Every case must have run and been metered on both. */
function judge(before, after) {
  const a = summary(before), b = summary(after), matched = before.map(r => [r, after.find(x => x.case === r.case)]);
  if (matched.some(([, x]) => !x) || a.unmetered || b.unmetered || a.runs !== CASES.length || b.runs !== CASES.length) return { keep: false, why: 'incomplete runs or meters' };
  if (b.ended) return { keep: false, why: b.ended + ' cases with a fault that ends a version' };
  if (b.accepted < a.accepted) return { keep: false, why: `fewer cases finished correctly, ${b.accepted} against ${a.accepted}` };
  if (b.accepted - a.accepted >= KEEP.moreCases) return { keep: true, why: `${b.accepted - a.accepted} more cases finished correctly` };
  const direction = compare(matched.map(([r]) => r.tokens), matched.map(([, x]) => x.tokens), 'lower'), ratio = b.perCase / a.perCase;
  return { keep: ratio <= KEEP.tokenRatio && direction === 'better', why: `${b.accepted - a.accepted} more cases, ${ratio.toFixed(2)} times the tokens per finished case, sign test says ${direction}` };
}

function report() {
  const { versions, rows } = json(PLAN), ran = rows.map(row => path.join(RUNS, row.id, 'run.json')).filter(fs.existsSync).map(json).filter(r => !r.invalid), of = v => ran.filter(r => r.version === v.name);
  const line = (label, f) => console.log(`| ${label} | ${versions.map(v => f(summary(of(v)))).join(' | ')} |`);
  console.log(`| | ${versions.map(v => v.name).join(' | ')} |\n|---|${'---:|'.repeat(versions.length)}`);
  line('Cases finished correctly', s => `${s.accepted} of ${s.runs}`);
  line('Cases with a fault that ends a version', s => s.ended);
  line('Tokens, millions', s => (s.tokens / 1e6).toFixed(1));
  line('Correct cases per million tokens', s => s.perMillion.toFixed(2));
  line('Helpers started', s => s.helpers);
  line('Sessions that ran out of time', s => s.late);
  line('Minutes, all sessions', s => (s.seconds / 60).toFixed(0));
  console.log('\n| Case | ' + versions.map(v => v.name).join(' | ') + ' |\n|---|' + '---|'.repeat(versions.length));
  for (const { id } of CASES) console.log(`| ${id} | ${versions.map(v => { const r = ran.find(x => x.case === id && x.version === v.name); return !r ? '-' : (r.grade.accepted ? 'correct' : r.grade.rejected ? 'ENDS' : 'wrong') + ', ' + (r.tokens / 1e6).toFixed(2) + ' M'; }).join(' | ')} |`);
  console.log('');
  versions.slice(1).forEach((v, i) => { const { keep, why } = judge(of(versions[i]), of(v)); console.log(`${v.name} (adds ${v.added}) against ${versions[i].name}: ${keep ? 'KEEP' : 'DROP'}. ${why}.`); });
}

/** Everything but the model: each case is laid out on the last version and its untouched start is graded. */
function rehearse() {
  // The last line deletes this folder. After a paid run it holds the charges and any stop.
  if (fs.existsSync(RUNS)) throw Error('Runs exist. Rehearse before the first run, or move ' + RUNS + ' away.');
  const { versions, rows } = fixed(), kit = worker.prepare(fs.mkdtempSync(path.join(worker.SCRATCH, 'trial-rehearsal-')));
  for (const row of rows.filter(r => r.version === versions.at(-1).name)) {
    const { folder, test, start } = prepare(kit, row, versions.at(-1).commit), result = grade(folder, start, test);
    console.log(row.case, 'laid out, ' + (result.accepted ? 'WRONGLY ACCEPTED untouched' : 'rejected untouched'));
    if (result.accepted) process.exitCode = 1;
  }
  fs.rmSync(RUNS, { recursive: true, force: true });
}

if (require.main === module) {
  const [mode, cap] = process.argv.slice(2);
  const work = { report, rehearse, run: () => run(cap), plan: () => { const { rows, versions } = plan(); for (const row of rows) console.log(row.id); console.log(`${rows.length} sessions: ${CASES.length} cases on ${versions.length} versions`); } }[mode];
  if (!work || (mode === 'run' && !(Number(cap) > 0))) { console.error('Usage: trial.cjs plan | rehearse | run <million tokens> | report'); process.exitCode = 1; }
  else Promise.resolve().then(work).catch(error => { console.error(error.message); process.exitCode = 1; });
}
module.exports = { judge, schedule, summary };
