'use strict';
// Compares two harness builds on DISCERN. See README.md in this folder.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { choose, schedule, compare, complete, sides } = require('./plan.cjs');
const { dispatch } = require('./meter.cjs');
const { adequacy } = require('./queue.cjs');
const lists = require('./tasks.json');
const worker = require('./worker.cjs');
const codex = require('./codex.cjs');
const allowance = require('./allowance.cjs');
const container = require('./container-check.cjs');
const company = require('./company.cjs');

const store = path.resolve(__dirname, '../../private/discern'), bench = path.join(store, 'bench');
const usage = 'Usage: node tools/discern/run.cjs <quick|long> --old <build> --new <build> [--model haiku|sonnet | --client codex] [--name <campaign>] [--passes <n>] [--width <n>] [--tasks <id,id>] [--cap <million tokens>] [--set <list in tasks.json>] [--budget <shared name>] [--first <set-up>] [--dry]\n' +
  '       node tools/discern/run.cjs <queue|long> --arms <baseline,other,...> [same options]\n' +
  '       node tools/discern/run.cjs report <campaign>\n       node tools/discern/run.cjs check [claude|codex] [<build>...]\nA build is a commit, "stock" for no harness, or "superpowers" (Codex only). Add @low to run it at low effort.';
const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));

function options(args) {
  const o = { width: '4' };
  for (let i = 0; i < args.length; i++) {
    const key = args[i].replace(/^--/, '');
    if (args[i] === '--dry') o.dry = true;
    else if (['old', 'new', 'name', 'passes', 'width', 'tasks', 'client', 'model', 'arms', 'cap', 'set', 'budget', 'first'].includes(key) && args[i] !== key && args[i + 1]) o[key] = args[++i];
    else throw Error(usage);
  }
  if (o.model && (o.client || !Object.hasOwn(worker.MODELS, o.model))) throw Error(usage);
  o.client ||= 'claude';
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
  const rows = runs.map(d => ({ ...json(path.join(d, 'run.json')), ...pick(json(path.join(d, 'grade.json'))), company: company.load(d) }));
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
      line('Mean minutes per run', minutes(a), minutes(b)), '',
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
    return !r ? '-' : r.invalid ? 'void: ' + r.invalid : [String(r.score), r.over ? 'token ceiling' : r.late && 'timed out', !r.answered && 'no answer', r.finished === false && 'item left open',
      r.outside.length > 0 && 'tried to reach outside'].filter(Boolean).join(', ');
  };
  return ['|---|' + '---|'.repeat(arms.length), ...[...new Set(rows.map(r => r.task + ' #' + r.pass))].map(key => '| ' + [key, ...arms.map(a => cell(key, a))].join(' | ') + ' |')];
}

/** The last arm is the candidate. The decision rule is applied to it against each of the others. */
function reportLong(folder, campaign, arms, rows) {
  // Older campaigns keep the pairs they were first reported with.
  const paired = campaign.bound ? complete(rows, arms) : rows;
  const pct = n => (100 * n).toFixed(0) + '%', last = arms.at(-1), against = arms.slice(0, -1).map(a => compare(paired, [a, last], 'long'));
  const side = a => a === last ? against[0].new : against[arms.indexOf(a)].old, row = (label, f) => '| ' + [label, ...arms.map(a => f(side(a)))].join(' | ') + ' |';
  fs.writeFileSync(path.join(folder, 'result.json'), JSON.stringify({ candidate: last, against: Object.fromEntries(arms.slice(0, -1).map((a, i) => [a, against[i]])), rows }, null, 1) + '\n');
  const text = ['# ' + campaign.name, '', `long, ${campaign.model}. ${rows.length} of ${campaign.rows.length} runs finished. ${last} is judged against each of the others.`, ''];
  against.forEach((r, i) => text.push(`**${last} against ${arms[i]}: ${r.verdict}.**` + (r.pairs ? ` Full marks ${pct(r.gain)} (95% interval ${r.gainInterval.map(pct).join(' to ')}), chance alone ${pct(r.chance)}. ` +
    `Mean score ${r.scoreGain.toFixed(2)}, chance alone ${pct(r.scoreChance)}. Clean tasks ${r.cleanChange?.toFixed(2)}. Tokens ${r.tokenRatio.toFixed(2)} times${r.estimated ? ', or ' + r.tokenRatioAll.toFixed(2) + ' with the ' + r.estimated + ' partly estimated pairs' : ''}. ${r.dropped} pairs left out.` + unmetered(r) : ''), ''));
  if (against.every(r => r.pairs)) text.push('| | ' + arms.join(' | ') + ' |', '|---|' + '---:|'.repeat(arms.length), row('Full marks', s => s.full + ' of ' + s.runs),
    row('Mean score, out of 3', s => s.meanScore.toFixed(2)), row('Faulty tasks with full marks', s => s.faultyFull + ' of ' + s.faulty), row('Clean tasks with full marks', s => s.cleanFull + ' of ' + s.clean),
    row('Raw tokens, millions', s => (s.tokens / 1e6).toFixed(1)), row('Mean minutes per run', minutes), '');
  text.push(...sides(rows.map(r => ({ ...r, part: r.score / 3, full: r.score >= 3 })), arms, campaign.rows, status(folder)), '| Task | ' + arms.join(' | ') + ' |', ...taskTable(rows, arms));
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
      row('Raw tokens, millions', s => (s.tokens / 1e6).toFixed(1)), row('Mean minutes per item', minutes), '');
    sides.forEach((s, i) => text.push(`${arms[i + 1]} against ${arms[0]}: full marks ${pct(s.gain)} (95% interval ${s.gainInterval.map(pct).join(' to ')}), mean score ${s.scoreGain.toFixed(2)}, ` +
      `chance alone ${pct(s.scoreChance)}, tokens ${s.tokenRatio.toFixed(2)} times.` + unmetered(s), ''));
  }
  text.push('| Task | ' + arms.join(' | ') + ' |', ...taskTable(rows, arms));
  publish(folder, text);
}
/** Pairs without equal company are left out, so there may be none. */
const minutes = side => side.minutes === null ? '-' : side.minutes.toFixed(1);
/** What the campaign's last command left behind. Older campaigns have no such file. */
const status = folder => fs.existsSync(path.join(folder, 'status.json')) ? json(path.join(folder, 'status.json')) : undefined;
const unmetered = r => r.unmetered ? ` ${r.unmetered} pairs have no token count and are left out of the token figures.` : '';
const pick = ({ score, answered }) => ({ score: answered && score !== null ? score : 0, answered });

/** Prints what a real run would start, without starting it. */
function dry(model, o, arms, rows, ceiling, room) {
  const ready = room?.();
  console.log(`Model ${model}. Cap ${o.cap ? o.cap + ' million tokens' : 'none'}${o.budget ? ', shared as ' + o.budget : ''}.` + (o.model ? ` Each session is stopped by ${ceiling / 1e6} million.` : '') + (ready ? ` ${ready.ok ? 'Would start.' : 'Would refuse to start.'} ${ready.text}` : ''));
  for (const [name, commit] of Object.entries(arms)) console.log(name + ' is ' + commit);
  for (const r of o.first ? rows.filter(r => r.arm === o.first).slice(0, 1) : rows) console.log(r.id);
}

async function run(mode, o, { root = store, launch, prepare } = {}) {
  const queue = mode === 'queue', named = queue || o.arms ? (o.arms || '').split(',').filter(Boolean) : [o.old, o.new].filter(Boolean);
  if (named.length < 2 || o.cap && !(Number(o.cap) > 0)) throw Error(usage);
  if (o.model && !o.cap) throw Error('Name a token cap with --cap');
  const chosen = worker.MODELS[o.model || 'haiku'];
  o.passes ||= mode === 'long' ? '3' : '1';
  const index = json(path.join(root, 'index.json')).tasks, find = id => index.find(t => t.id === id);
  if (o.set && !lists[o.set]?.[queue ? 'queues' : 'tasks']) throw Error('--set names a list in tasks.json: one with queues for queue, or with tasks for long and quick');
  let tasks = queue ? (o.set ? lists[o.set] : lists).queues.map((ids, i) => ({ id: 'queue-' + (i + 1), tasks: ids.map(find) })) : o.set ? lists[o.set].tasks.map(find) : choose(mode, index);
  if (tasks.includes(undefined)) throw Error('index.json lacks tasks of ' + o.set + '. Run prepare.py with held-back.');
  if (o.tasks) tasks = tasks.filter(t => o.tasks.split(',').includes(t.id));
  const arms = Object.fromEntries(named.map((name, i) => [queue || o.arms ? name : ['old', 'new'][i], worker.resolve(name)]));
  const rows = schedule(tasks, Object.keys(arms), Number(o.passes)), width = Number(o.width), { old, new: next } = arms;
  // Measured per run on 22 December: Haiku 1.5 M tokens and 6.1 minutes, Luna 0.3 M and 2.7.
  const [each, size] = o.client === 'codex' ? [2.7, .3] : [6.1, 1.5], items = rows.length * (queue ? 3 : 1), minutes = Math.ceil(items / width * each);
  console.log(`${rows.length} runs, ${width} at once. About ${minutes} minutes and ${(items * size).toFixed(0)} million raw tokens.` + (o.model === 'sonnet' ? " That is Haiku's figure. Sonnet has not been measured here." : ''));
  const ceiling = worker.LIMIT.tokens * (queue ? 3 : 1);
  // A simulated launcher spends nothing, so only a real Claude run needs room on the account.
  const room = o.client === 'claude' && !launch ? () => allowance.check(o.model || 'haiku') : undefined;
  if (o.dry) return dry(o.client === 'claude' ? chosen.id : codex.MODEL, o, arms, rows, ceiling, room);
  const name = o.name || mode + '-' + new Date().toISOString().slice(0, 16).replace(/[-:]/g, '');
  const folder = path.join(root, 'campaigns', name);
  const campaign = { name, mode, model: o.client === 'codex' ? codex.MODEL : chosen.id, client: o.client,
    codex: o.client === 'codex' ? codex.binary() : undefined, ...(queue || o.arms ? { arms } : { old, new: next }), passes: Number(o.passes), rows };
  function work(kit, job) {
    const task = tasks.find(t => t.id === job.row.task);
    return worker.work(kit, { ...job, tasks: queue ? task.tasks : task, bench, model: o.client === 'claude' ? chosen : undefined });
  }
  const result = await dispatch({ folder, campaign, arms, options: o, launch: launch || work, prepare, room, bound: o.model && ceiling + worker.LIMIT.overshoot, stores: [path.join(root, 'campaigns'), path.join(root, 'coding/campaigns')],
    hold: room && (kit => worker.signIn(kit, queue ? 3 : 1) || allowance.high(o.model || 'haiku')) });
  return { ...result, folder };
}

async function check(args) {
  const client = args[0] === 'codex' ? 'codex' : 'claude', builds = args.filter(a => !['claude', 'codex'].includes(a));
  const tasks = json(path.join(store, 'index.json')).tasks;
  const kit = worker.prepare(fs.mkdtempSync(path.join(worker.SCRATCH, 'check-')));
  if (builds.length) {
    let clean = true;
    for (const b of builds) {
      if (client === 'claude') {
        const { faults } = await container.check(kit, b, tasks[0], bench);
        console.log(b + (faults.length ? ': ' + faults.length + ' faults in the container\n  ' + faults.join('\n  ') : ' can delete, move and rename its files, use Python temporary folders, and reach nothing outside its run'));
        clean &&= !faults.length;
      }
      if (b !== 'stock') console.log(b + ' works a queue of three inside the container, slowest seconds per step: ' + JSON.stringify(worker.rehearse(kit, b, tasks.slice(0, 3), bench, client)));
    }
    if (clean) fs.rmSync(kit.root, { recursive: true, force: true });
    else { console.log('Kept for inspection: ' + kit.root); process.exitCode = 1; }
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
    return run(mode, options(rest)).then(result => {
      if (!result) return;
      if (result.stop) { console.error('Stopped early: ' + result.stop); process.exitCode = 1; }
      if (fs.existsSync(path.join(result.folder, 'campaign.json'))) report(result.folder);
    });
  }).catch(e => { console.error(e.message); process.exitCode = 1; });
}
module.exports = { options, run, dry, status };
