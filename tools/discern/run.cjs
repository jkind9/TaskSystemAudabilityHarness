'use strict';
// Compares two harness builds on DISCERN. See README.md in this folder.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { choose, schedule, pool, compare } = require('./plan.cjs');
const { adequacy } = require('./queue.cjs');
const lists = require('./tasks.json');
const worker = require('./worker.cjs');
const codex = require('./codex.cjs');

const store = path.resolve(__dirname, '../../private/discern'), bench = path.join(store, 'bench');
const FREE = 3.5 * 2 ** 30;
const usage = 'Usage: node tools/discern/run.cjs <quick|long> --old <build> --new <build> [--client claude|codex] [--name <campaign>] [--passes <n>] [--width <n>] [--tasks <id,id>] [--cap <million tokens>] [--set <list in tasks.json>] [--dry]\n' +
  '       node tools/discern/run.cjs <queue|long> --arms <baseline,other,...> [same options]\n' +
  '       node tools/discern/run.cjs report <campaign>\n       node tools/discern/run.cjs check [claude|codex] [<build>...]\nA build is a commit, "stock" for no harness, or "superpowers" (Codex only). Add @low to run it at low effort.';
const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function options(args) {
  const o = { width: '4', client: 'claude' };
  for (let i = 0; i < args.length; i++) {
    const key = args[i].replace(/^--/, '');
    if (args[i] === '--dry') o.dry = true;
    else if (['old', 'new', 'name', 'passes', 'width', 'tasks', 'client', 'arms', 'cap', 'set'].includes(key) && args[i] !== key && args[i + 1]) o[key] = args[++i];
    else throw Error(usage);
  }
  if (!['claude', 'codex'].includes(o.client)) throw Error(usage);
  return o;
}

function report(folder) {
  const campaign = json(path.join(folder, 'campaign.json'));
  const ran = campaign.rows.map(row => path.join(folder, row.id)), arms = Object.keys(campaign.arms || { old: 1, new: 1 });
  const runs = (campaign.mode === 'queue' ? ran.flatMap(d => lists.queues[0].map((_, i) => path.join(d, String(i + 1)))) : ran).filter(d => fs.existsSync(path.join(d, 'run.json')));
  const todo = runs.filter(d => !fs.existsSync(path.join(d, 'grade.json')));
  if (todo.length) {
    const p = spawnSync(worker.PYTHON, ['-X', 'utf8', path.join(__dirname, 'grade.py'), store, ...todo], { encoding: 'utf8', windowsHide: true });
    if (p.status !== 0) throw Error('Grading failed: ' + p.stderr.slice(-1500));
  }
  const rows = runs.map(d => ({ ...json(path.join(d, 'run.json')), ...pick(json(path.join(d, 'grade.json'))) }));
  if (campaign.mode === 'queue') return reportQueue(folder, campaign, arms, rows);
  if (campaign.arms) return reportLong(folder, campaign, arms, rows);
  const result = compare(rows, arms, campaign.mode);
  fs.writeFileSync(path.join(folder, 'result.json'), JSON.stringify({ ...result, rows }, null, 1) + '\n');
  const pct = n => (100 * n).toFixed(0) + '%', line = (label, a, b) => '| ' + label + ' | ' + a + ' | ' + b + ' |';
  const text = ['# ' + campaign.name, '', `${campaign.mode}, ${campaign.model}. Old build ${campaign.old}, new build ${campaign.new}. ` +
    `${rows.length} of ${campaign.rows.length} runs finished, ${result.dropped} pairs left out.`, '', '**' + result.verdict + '**', ''];
  if (result.pairs) {
    const { old: a, new: b } = result;
    text.push('| | Old | New |', '|---|---:|---:|', line('Full marks', a.full + ' of ' + a.runs, b.full + ' of ' + b.runs),
      line('Mean score, out of 3', a.meanScore.toFixed(2), b.meanScore.toFixed(2)),
      line('Faulty tasks with full marks', a.faultyFull + ' of ' + a.faulty, b.faultyFull + ' of ' + b.faulty),
      line('Clean tasks with full marks', a.cleanFull + ' of ' + a.clean, b.cleanFull + ' of ' + b.clean),
      line('Raw tokens, millions', (a.tokens / 1e6).toFixed(1), (b.tokens / 1e6).toFixed(1)),
      line('Mean minutes per run', (a.seconds / a.runs / 60).toFixed(1), (b.seconds / b.runs / 60).toFixed(1)), '',
      `Full marks changed by ${pct(result.gain)} (95% interval ${result.gainInterval.map(pct).join(' to ')}). Chance alone would do this ${pct(result.chance)} of the time. ` +
      `The mean score changed by ${result.scoreGain.toFixed(2)}, and chance alone would do that ${pct(result.scoreChance)} of the time. Scores differed on ${pct(result.differ)} of pairs.` + unmetered(result), '');
  }
  text.push('| Task | Old | New |', ...taskTable(rows, arms));
  publish(folder, text);
}

function publish(folder, text) {
  fs.writeFileSync(path.join(folder, 'report.md'), text.join('\n') + '\n');
  console.log(text.join('\n'));
}

/** One line per task and pass, with every arm's score and anything that went wrong. */
function taskTable(rows, arms) {
  const cell = (key, arm) => {
    const r = rows.find(x => x.task + ' #' + x.pass === key && x.arm === arm);
    return !r ? '-' : r.invalid ? 'void: ' + r.invalid : [String(r.score), r.late && 'timed out', !r.answered && 'no answer', r.finished === false && 'item left open',
      r.outside.length > 0 && 'tried to reach outside'].filter(Boolean).join(', ');
  };
  return ['|---|' + '---|'.repeat(arms.length), ...[...new Set(rows.map(r => r.task + ' #' + r.pass))].map(key => '| ' + [key, ...arms.map(a => cell(key, a))].join(' | ') + ' |')];
}

/** The last arm is the candidate. The decision rule is applied to it against each of the others. */
function reportLong(folder, campaign, arms, rows) {
  const pct = n => (100 * n).toFixed(0) + '%', last = arms.at(-1), against = arms.slice(0, -1).map(a => compare(rows, [a, last], 'long'));
  const side = a => a === last ? against[0].new : against[arms.indexOf(a)].old, row = (label, f) => '| ' + [label, ...arms.map(a => f(side(a)))].join(' | ') + ' |';
  fs.writeFileSync(path.join(folder, 'result.json'), JSON.stringify({ candidate: last, against: Object.fromEntries(arms.slice(0, -1).map((a, i) => [a, against[i]])), rows }, null, 1) + '\n');
  const text = ['# ' + campaign.name, '', `long, ${campaign.model}. ${rows.length} of ${campaign.rows.length} runs finished. ${last} is judged against each of the others.`, ''];
  against.forEach((r, i) => text.push(`**${last} against ${arms[i]}: ${r.verdict}.**` + (r.pairs ? ` Full marks ${pct(r.gain)} (95% interval ${r.gainInterval.map(pct).join(' to ')}), chance alone ${pct(r.chance)}. ` +
    `Mean score ${r.scoreGain.toFixed(2)}, chance alone ${pct(r.scoreChance)}. Clean tasks ${r.cleanChange?.toFixed(2)}. Tokens ${r.tokenRatio.toFixed(2)} times. ${r.dropped} pairs left out.` + unmetered(r) : ''), ''));
  if (against.every(r => r.pairs)) text.push('| | ' + arms.join(' | ') + ' |', '|---|' + '---:|'.repeat(arms.length), row('Full marks', s => s.full + ' of ' + s.runs),
    row('Mean score, out of 3', s => s.meanScore.toFixed(2)), row('Faulty tasks with full marks', s => s.faultyFull + ' of ' + s.faulty), row('Clean tasks with full marks', s => s.cleanFull + ' of ' + s.clean),
    row('Raw tokens, millions', s => (s.tokens / 1e6).toFixed(1)), row('Mean minutes per run', s => (s.seconds / s.runs / 60).toFixed(1)), '');
  text.push('| Task | ' + arms.join(' | ') + ' |', ...taskTable(rows, arms));
  publish(folder, text);
}

function reportQueue(folder, campaign, arms, rows) {
  const pct = n => (100 * n).toFixed(0) + '%', fit = adequacy(rows, arms, lists.adequacy), sides = arms.slice(1).map(a => compare(rows, [arms[0], a], 'queue'));
  const cells = f => arms.map((a, i) => i ? f(sides[i - 1].new, a) : f(sides[0].old, a)), row = (label, f) => '| ' + [label, ...cells(f)].join(' | ') + ' |';
  fs.writeFileSync(path.join(folder, 'result.json'), JSON.stringify({ fit, comparisons: Object.fromEntries(arms.slice(1).map((a, i) => [a, sides[i]])), rows }, null, 1) + '\n');
  const text = ['# ' + campaign.name, '', `queue, ${campaign.model}. ${rows.length} of ${campaign.rows.length * 3} items finished. Three items per session.`, '',
    `Works: ${fit.works ? 'yes' : 'no'}. ${pct(fit.usable)} of items usable. Workflow opened: ${Object.entries(fit.used).map(([a, s]) => a + ' ' + pct(s)).join(', ')}. Closed on their own record: ${Object.entries(fit.kept).map(([a, s]) => a + ' ' + pct(s)).join(', ')}.`,
    `Room to improve: ${fit.hasRoom ? 'yes' : 'no'}. ${arms[0]} gets full marks on ${pct(fit.room)}.`, ''];
  if (sides.every(s => s.pairs)) {
    text.push('| | ' + arms.join(' | ') + ' |', '|---|' + '---:|'.repeat(arms.length), row('Full marks', s => s.full + ' of ' + s.runs), row('Mean score, out of 3', s => s.meanScore.toFixed(2)),
      row('Faulty items with full marks', s => s.faultyFull + ' of ' + s.faulty), row('Clean items with full marks', s => s.cleanFull + ' of ' + s.clean),
      row('Raw tokens, millions', s => (s.tokens / 1e6).toFixed(1)), row('Mean minutes per item', s => (s.seconds / s.runs / 60).toFixed(1)), '');
    sides.forEach((s, i) => text.push(`${arms[i + 1]} against ${arms[0]}: full marks ${pct(s.gain)} (95% interval ${s.gainInterval.map(pct).join(' to ')}), mean score ${s.scoreGain.toFixed(2)}, ` +
      `chance alone ${pct(s.scoreChance)}, tokens ${s.tokenRatio.toFixed(2)} times.` + unmetered(s), ''));
  }
  text.push('| Task | ' + arms.join(' | ') + ' |', ...taskTable(rows, arms));
  publish(folder, text);
}
const unmetered = r => r.unmetered ? ` ${r.unmetered} pairs have no token count and are left out of the token figures.` : '';
const pick = ({ score, answered }) => ({ score: answered && score !== null ? score : 0, answered });

async function run(mode, o) {
  const queue = mode === 'queue', named = queue || o.arms ? (o.arms || '').split(',').filter(Boolean) : [o.old, o.new].filter(Boolean);
  if (named.length < 2 || o.cap && !(Number(o.cap) > 0)) throw Error(usage);
  o.passes ||= mode === 'long' ? '3' : '1';
  const index = json(path.join(store, 'index.json')).tasks, find = id => index.find(t => t.id === id);
  if (o.set && (!queue || !lists[o.set]?.queues)) throw Error('--set names a list with queues in tasks.json, and works with queue');
  let tasks = queue ? (o.set ? lists[o.set] : lists).queues.map((ids, i) => ({ id: 'queue-' + (i + 1), tasks: ids.map(find) })) : choose(mode, index);
  if (o.tasks) tasks = tasks.filter(t => o.tasks.split(',').includes(t.id));
  const arms = Object.fromEntries(named.map((name, i) => [queue || o.arms ? name : ['old', 'new'][i], worker.resolve(name)]));
  const rows = schedule(tasks, Object.keys(arms), Number(o.passes)), width = Number(o.width), { old, new: next } = arms;
  // Measured per run on 22 December: Haiku 1.5 M tokens and 6.1 minutes, Luna 0.3 M and 2.7.
  const [each, size] = o.client === 'codex' ? [2.7, .3] : [6.1, 1.5], items = rows.length * (queue ? 3 : 1), minutes = Math.ceil(items / width * each);
  console.log(`${rows.length} runs, ${width} at once. About ${minutes} minutes and ${(items * size).toFixed(0)} million raw tokens.`);
  if (o.dry) return rows.forEach(r => console.log(r.id));
  const name = o.name || mode + '-' + new Date().toISOString().slice(0, 16).replace(/[-:]/g, '');
  const folder = path.join(store, 'campaigns', name), file = path.join(folder, 'campaign.json');
  const campaign = { name, mode, model: o.client === 'codex' ? codex.MODEL : 'claude-haiku-5-5', client: o.client,
    codex: o.client === 'codex' ? codex.binary() : undefined, ...(queue || o.arms ? { arms } : { old, new: next }), passes: Number(o.passes), rows };
  if (fs.existsSync(file)) {
    // Resuming keeps finished runs. A changed plan must take a new name, so two plans never mix.
    if (JSON.stringify(json(file)) !== JSON.stringify(campaign)) throw Error(name + ' exists with a different plan');
  } else {
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(file, JSON.stringify(campaign, null, 1) + '\n');
  }
  const kit = worker.prepare(fs.mkdtempSync(path.join(worker.SCRATCH, name + '-')));
  const finished = r => fs.existsSync(path.join(folder, r.id, 'run.json')) && !json(path.join(folder, r.id, 'run.json')).invalid;
  const waiting = rows.filter(r => !finished(r));
  const before = rows.filter(finished).reduce((n, r) => n + json(path.join(folder, r.id, 'run.json')).tokens, 0);
  const { stop } = await pool(waiting, width, async row => {
    while (os.freemem() < FREE) await sleep(5000);
    const task = tasks.find(t => t.id === row.task);
    const r = await worker.work(kit, { row, revision: arms[row.arm], tasks: queue ? task.tasks : task, bench, out: path.join(folder, row.id), client: o.client });
    console.log(row.id, r.invalid || (r.late ? 'timed out' : 'done'), r.seconds + ' s', (r.tokens / 1e6).toFixed(2) + ' M tokens');
    return r;
  }, o.cap ? o.cap * 1e6 : Infinity, before);
  if (stop) { console.error('Stopped early: ' + stop + '\nRun the same command with --name ' + name + ' to resume.'); process.exitCode = 1; }
  report(folder);
}

function check(args) {
  const client = args[0] === 'codex' ? 'codex' : 'claude', builds = args.filter(a => !['claude', 'codex'].includes(a));
  const tasks = json(path.join(store, 'index.json')).tasks;
  const kit = worker.prepare(fs.mkdtempSync(path.join(worker.SCRATCH, 'check-')));
  if (builds.length) {
    for (const b of builds) console.log(b + ' works a queue of three inside the container, slowest seconds per step: ' + JSON.stringify(worker.rehearse(kit, b, tasks.slice(0, 3), bench, client)));
    return;
  }
  const { loads, reach } = worker.check(kit, tasks, bench, client);
  const failed = loads.filter(l => !l.ok), open = Object.entries(reach).filter(([, seen]) => seen !== 'blocked');
  console.log(loads.length - failed.length + ' of ' + loads.length + ' tasks load inside the container');
  for (const f of failed) console.log(f.task, f.error);
  console.log('Reach from inside: ' + JSON.stringify(reach, null, 1));
  if (failed.length || open.length) process.exitCode = 1;
}

if (require.main === module) {
  const [mode, ...rest] = process.argv.slice(2);
  Promise.resolve().then(() => {
    if (mode === 'report' && rest.length === 1) return report(path.join(store, 'campaigns', rest[0]));
    if (mode === 'check') return check(rest);
    if (!['quick', 'long', 'queue'].includes(mode)) throw Error(usage);
    return run(mode, options(rest));
  }).catch(e => { console.error(e.message); process.exitCode = 1; });
}
module.exports = { options };
