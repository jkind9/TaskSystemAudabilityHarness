'use strict';
// Asks three stock readers what one free answer of each handover quiz says. They are the readers of readers/, with the same
// cap, budget, container and refusals. A script compares what they found with the truth. The quiz never decides.
// Usage: node tools/discern/quiz-read.cjs <campaign> --model haiku|sonnet --cap <million tokens> [--budget <shared name>] [--dry]
const fs = require('node:fs');
const path = require('node:path');
const { parseArgs } = require('node:util');
const worker = require('./worker.cjs');
const allowance = require('./allowance.cjs');
const quiz = require('./quiz.cjs');
const outside = require('./outside.cjs');
const { dispatch } = require('./meter.cjs');
const { store, storesOf } = require('./team.cjs');
const { ORDERS, fence } = require('./readers/fence.cjs');
const { inMessage } = require('./readers/hide.cjs');
const saved = require('./readers/saved.cjs');
const { READERS, work } = require('./readers/session.cjs');

/** Every quiz of a marked campaign with an answer to read. The reader sees the answer alone, without names that show a side. */
function cases(folder, jobs) {
  const { campaign, rows } = saved.load(folder, jobs);
  return rows.flatMap(session => {
    const file = path.join(session.dir, 'answers.json'), said = fs.existsSync(file) ? quiz.read(fs.readFileSync(file, 'utf8')).changed : undefined;
    return quiz.unknown(said) ? [] : [{ packet: session.packet, session, item: { piece: 'changed', get ask() { const text = inMessage(String(said)); return campaign.from ? outside.question(text, session.job.messages[0].text, fence, ORDERS) : quiz.question(text, fence, ORDERS); } } }];
  });
}

async function run(name, o, { root = store, jobs, prepare, room = () => allowance.check(o.model) } = {}) {
  const folder = path.join(root, 'campaigns', name), found = cases(folder, jobs), model = { id: worker.MODELS[o.model].id, usd: 15 }, { ceiling, expect, items } = READERS.settle, bound = ceiling + worker.LIMIT.overshoot;
  const rows = found.flatMap(c => [1, 2, 3].map(k => ({ id: `${c.packet}-${k}`, arm: 'reader', task: c.session.task, reader: 'settle', packet: c.packet, piece: 'changed' })));
  if (!rows.length) throw Error('No answer to read in ' + name);
  if (o.dry) return console.log(`${rows.length} readings by ${model.id}, about ${(rows.length * expect / 1e6).toFixed(2)} million tokens. One reserves ${bound / 1e6} million. ${room().text}`);
  return dispatch({ folder: folder + '-quiz', campaign: { name: name + '-quiz', mode: 'readers', of: name, model: model.id, client: 'claude', arms: { reader: 'stock' }, rows }, arms: { reader: 'stock' }, options: { ...o, name: name + '-quiz', client: 'claude' }, prepare, room, bound,
    launch: (kit, job) => work(kit, { ...job, model }, { sessions: found.map(c => c.session), cases: found, jobs: jobs || saved.json(path.join(folder, 'campaign.json')).from }), stores: storesOf(root), hold: prepare ? undefined : kit => worker.signIn(kit, items) || allowance.high(o.model) });
}

if (require.main === module) {
  const text = { type: 'string' }, { values: o, positionals: [name] } = parseArgs({ allowPositionals: true, options: { model: text, cap: text, budget: text, width: { ...text, default: '4' }, dry: { type: 'boolean' } } });
  Promise.resolve().then(() => name && Object.hasOwn(worker.MODELS, o.model || '') && Number(o.cap) > 0 ? run(name, o) : Promise.reject(Error('Usage: node tools/discern/quiz-read.cjs <campaign> --model haiku|sonnet --cap <million tokens> [--budget <shared name>] [--dry]')))
    .then(result => { if (result?.stop) throw Error('Stopped early: ' + result.stop); }).catch(e => { console.error(e.message); process.exitCode = 1; });
}
module.exports = { cases, run };
