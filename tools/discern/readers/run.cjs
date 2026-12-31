'use strict';
// Starts the four readers on a finished and marked benchmark, and prints what they found. The cap, budget, receipts,
// container and refusals are those of the benchmark. docs/harness-investigation/build/clarity-measures.md explains it.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { parseArgs } = require('node:util');
const worker = require('../worker.cjs');
const allowance = require('../allowance.cjs');
const { dispatch } = require('../meter.cjs');
const saved = require('./saved.cjs');
const code = require('./code.cjs');
const trace = require('./trace.cjs');
const settle = require('./settle.cjs');
const { report } = require('./report.cjs');
const { READERS, work } = require('./session.cjs');

const store = path.resolve(__dirname, '../../../private/discern');
const usage = 'Usage: node tools/discern/readers/run.cjs run <campaign> --reader english|code|trace|settle --model haiku|sonnet --cap <million tokens> [--readings <n>] [--sample <projects>] [--budget <shared name>] [--width <n>] [--dry]\n' +
  '       node tools/discern/readers/run.cjs report <campaign> [--names]\n       node tools/discern/readers/run.cjs settle <campaign>';
const digest = text => createHash('sha256').update(text).digest('hex');

function options(args) {
  const text = { type: 'string' }, { values: o, positionals } = parseArgs({ args, allowPositionals: true, options: { reader: text, model: text, cap: text, budget: text, readings: text, sample: text, width: { ...text, default: '4' }, dry: { type: 'boolean' } } });
  if (positionals.length !== 1 || !Object.hasOwn(READERS, o.reader || '') || !Object.hasOwn(worker.MODELS, o.model || '') || !(Number(o.cap) > 0)) throw Error(usage);
  // One reader can slip. Three readings give a middle answer.
  const readings = Number(o.readings ?? (['english', 'settle'].includes(o.reader) ? 3 : 1)), size = o.sample === undefined ? Infinity : Number(o.sample);
  if (!(Number.isInteger(readings) && readings > 0 && readings < 6) || !(size > 0) || o.reader === 'code' && readings > 1 || o.reader === 'settle' && readings !== 3) throw Error('Expected 1 to 5 readings, a sample above 0, one reading for code and three to settle');
  return { ...o, name: positionals[0], readings, size, client: 'claude' };
}

/** Which sessions a reader gets, project by project, so a cap that is reached loses whole projects and never one side. */
function plan(o, campaign, sessions, jobs) {
  if (o.reader === 'settle') {
    const cases = settle.cases(campaign, sessions, jobs), asked = cases.filter(c => c.item.ask);
    return { cases, left: [], rows: asked.flatMap(({ packet, session, item }) => [1, 2, 3].map(k => ({ id: `${packet}-${item.piece.replace(' ', '-')}-${k}`, arm: 'reader', task: session.task, reader: 'settle', packet, piece: item.piece }))) };
  }
  const arms = Object.keys(campaign.arms), sample = o.reader === 'code' ? code.sample(sessions, arms, o.size, jobs, campaign.rows) : { taken: sessions, left: [] };
  const chosen = sample.taken.filter(s => o.reader === 'english' ? saved.closing(s) : o.reader !== 'trace' || trace.entry(s.job));
  const groups = [...Map.groupBy(chosen, s => `${s.task} ${s.pass}`).values()];
  // Inside a project the order comes from the hidden name, so no side always goes first.
  const rows = groups.flatMap(group => Array.from({ length: o.readings }, (_, k) => [...group].sort((a, b) => digest(k + a.packet).localeCompare(digest(k + b.packet))).map(s => ({ id: `${s.packet}-${k + 1}`, arm: 'reader', task: s.task, reader: o.reader, packet: s.packet, guess: k === 0 }))).flat());
  return { rows, left: sample.left };
}

async function run(o, { root = store, jobs: own, prepare, room = () => allowance.check(o.model) } = {}) {
  const found = saved.load(path.join(root, 'campaigns', o.name), own), { jobs } = found, { rows, left, cases } = plan(o, found.campaign, found.rows, jobs), model = { id: worker.MODELS[o.model].id, usd: 15 };
  const { ceiling, expect, items } = READERS[o.reader], bound = ceiling + worker.LIMIT.overshoot;
  // A project from a private folder has no follow-up change, and may leave nothing to settle. Neither is a fault, so a script
  // that starts every reader goes on.
  if (!rows.length && found.campaign.from) {
    console.log(left.length ? left.map(line => 'Not in the sample: ' + line).join('\n') : 'Nothing to read.');
    return null;
  }
  if (!rows.length) throw Error('No session to read.' + left.map(line => ' ' + line + '.').join(''));
  if (o.dry) {
    const ready = room();
    console.log(`${rows.length} readings by ${model.id}. About ${(rows.length * expect / 1e6).toFixed(2)} million tokens, an estimate. Each is stopped by ${ceiling / 1e6} million, and one reserves ${bound / 1e6} of the ${o.cap} million cap.\n${ready.ok ? 'Would start.' : 'Would refuse to start.'} ${ready.text}`);
    for (const line of [...left.map(l => 'Not in the sample: ' + l), ...rows.map(r => r.id)]) console.log(line);
    return null;
  }
  const name = `${o.name}-${o.reader}`, arms = { reader: 'stock' };
  return dispatch({ folder: path.join(root, 'campaigns', name), campaign: { name, mode: 'readers', of: o.name, model: model.id, client: 'claude', arms, rows }, arms, options: o, prepare, room, bound,
    launch: (kit, job) => work(kit, { ...job, model }, { sessions: found.rows, cases, jobs }), stores: [path.join(root, 'campaigns'), path.join(root, 'coding/campaigns')], hold: prepare ? undefined : kit => worker.signIn(kit, items) || allowance.high(o.model) });
}

/** Puts what the readers agreed on into settled.json and lists every case for the owner. */
function settled(name, { root = store, jobs } = {}) {
  const folder = path.join(root, 'campaigns', name), found = saved.load(folder, jobs), { cases } = plan({ reader: 'settle' }, found.campaign, found.rows, found.jobs);
  return settle.apply(folder, cases, (packet, item) => [1, 2, 3].map(k => path.join(root, 'campaigns', name + '-settle', `${packet}-${item.piece.replace(' ', '-')}-${k}`, 'run.json')).filter(file => fs.existsSync(file)).map(saved.json).filter(r => !r.invalid).map(r => r.reply));
}

async function show(name, { root = store, jobs, names = false } = {}) {
  const folder = path.join(root, 'campaigns', name), found = saved.load(folder, jobs), { left } = code.sample(found.rows, Object.keys(found.campaign.arms), Infinity, found.jobs, found.campaign.rows);
  const text = await report(root, name, found, { names, left });
  fs.writeFileSync(path.join(folder, names ? 'readers-named.md' : 'readers.md'), text);
  return text;
}

if (require.main === module) {
  const [mode, ...rest] = process.argv.slice(2);
  Promise.resolve().then(async () => {
    if (mode === 'report' && rest[0]) return console.log(await show(rest[0], { names: rest.includes('--names') }));
    if (mode === 'settle' && rest[0]) return console.log(settled(rest[0]));
    if (mode !== 'run') throw Error(usage);
    const result = await run(options(rest));
    if (result?.stop) throw Error('Stopped early: ' + result.stop);
  }).catch(e => { console.error(e.message); process.exitCode = 1; });
}
module.exports = { options, plan, run, settled, show };
