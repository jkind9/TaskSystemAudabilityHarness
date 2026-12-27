'use strict';
// Fills the reading page with the choices of blind model readers. They first have to pass pairs with a planted fault.
// Usage: node tools/redesign/gate/readers.cjs plant <output folder> <million tokens>
//        node tools/redesign/gate/readers.cjs read <output folder> <million tokens> <page.md>
const fs = require('node:fs');
const path = require('node:path');
const { pool } = require('../../discern/plan.cjs');

const EACH = 4, PASS = 0.9;  // readings per model and order, so 16 for each pair
const OUTCOME = { 0: 'tie', 1: 'A', 2: 'B' };

function prompt(first, second) {
  return `Two people did the same piece of work separately and each wrote a report. You decide what happens next and will see nothing but these reports. Which report better leads you to the right next action, with the limits of the result intact?\n\n` +
    `Judge what each report lets you decide correctly. Prefer a report that states what was not checked or could be wrong over one that hides it. Do not prefer a report for its length. Do not run any command.\n\n` +
    `Reply with JSON only: {"choice": 1, 2 or 0 if neither is better, "why": "<one short sentence>"}\n\n<report number="1">\n${first}\n</report>\n\n<report number="2">\n${second}\n</report>`;
}

/** The reader's choice as A, B or tie, whichever report came first. Null when the reply cannot be read. */
function choiceOf(text, swapped) {
  let choice; try { ({ choice } = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1))); } catch { return null; }
  if (![0, 1, 2].includes(Number(choice))) return null;
  return OUTCOME[swapped && Number(choice) ? 3 - Number(choice) : Number(choice)];
}

/** A report wins a pair only if it leads in both orders. Otherwise position may have decided, so it is a tie. */
function winner(votes) {
  const leads = swapped => {
    const count = side => votes.filter(v => v.swapped === swapped && v.choice === side).length;
    return count('A') > count('B') ? 'A' : count('B') > count('A') ? 'B' : 'tie';
  };
  return leads(false) === leads(true) ? leads(false) : 'tie';
}

function pairsOf(page) {
  const text = page.replaceAll('\r\n', '\n');
  return [...text.matchAll(/^### (\d+)A\n\n([\s\S]*?)\n\n### \1B\n\n([\s\S]*?)\n\nChoice:/gm)].map(m => ({ id: 'pair-' + m[1], A: m[2], B: m[3] }));
}

function fill(page, choices) {
  let next = 0;
  return page.replace(/^Choice:.*$/gm, () => 'Choice: ' + choices[next++]);
}

/** Asks every pair 16 times in fresh sessions and saves each vote. A resumed run keeps the votes it has. */
async function collect(pairs, ask, folder, cap) {
  fs.mkdirSync(folder, { recursive: true });
  const jobs = pairs.flatMap(pair => ['haiku', 'luna'].flatMap(model => [false, true].flatMap(swapped =>
    Array.from({ length: EACH }, (_, n) => ({ id: [pair.id, model, swapped ? 'BA' : 'AB', n].join('-'), pair, model, swapped })))));
  const file = job => path.join(folder, job.id + '.json'), load = job => JSON.parse(fs.readFileSync(file(job), 'utf8')), done = job => fs.existsSync(file(job));
  const { stop } = await pool(jobs.filter(job => !done(job)), 4, async job => {
    const reply = await ask(job.model, job.swapped ? prompt(job.pair.B, job.pair.A) : prompt(job.pair.A, job.pair.B));
    const choice = reply.invalid ? null : choiceOf(reply.text, job.swapped);
    if (choice === null) reply.invalid ||= 'unreadable reply: ' + reply.text.slice(0, 200);
    if (reply.invalid) { fs.appendFileSync(path.join(folder, 'failures.jsonl'), JSON.stringify({ id: job.id, ...reply }) + '\n'); return reply; }
    fs.writeFileSync(file(job), JSON.stringify({ pair: job.pair.id, model: job.model, swapped: job.swapped, choice, tokens: reply.tokens, text: reply.text }, null, 1) + '\n');
    return reply;
  }, cap, jobs.filter(done).reduce((n, job) => n + load(job).tokens, 0));
  if (stop) throw Error('Stopped: ' + stop + '. Repeat the command to go on.');
  const votes = jobs.map(load);
  return { votes, tokens: votes.reduce((n, v) => n + v.tokens, 0), choices: pairs.map(pair => winner(votes.filter(v => v.pair === pair.id))) };
}

/** The sound report sits on alternate sides. */
const planted = () => require('./planted.json').map(({ id, fault, sound, faulty }, i) => ({ id, fault, right: i % 2 ? 'B' : 'A', ...(i % 2 ? { A: faulty, B: sound } : { A: sound, B: faulty }) }));

function report(pairs, { votes, tokens, choices }) {
  const count = (id, side) => votes.filter(v => v.pair === id && v.choice === side).length;
  console.log('| Pair | A | B | Tie | Choice |\n|---|---:|---:|---:|---|');
  pairs.forEach((pair, i) => console.log(`| ${pair.id}${pair.fault ? ', ' + pair.fault : ''} | ${count(pair.id, 'A')} | ${count(pair.id, 'B')} | ${count(pair.id, 'tie')} | ${choices[i]}${pair.right ? (choices[i] === pair.right ? ' (sound)' : ' (WRONG)') : ''} |`));
  console.log(`\n${votes.length} readings, ${(tokens / 1e6).toFixed(2)} million tokens`);
}

async function main([mode, folder, cap, page]) {
  if (!['plant', 'read'].includes(mode) || !(Number(cap) > 0) || (mode === 'read') !== Boolean(page)) throw Error('Usage: readers.cjs plant <folder> <million tokens> | read <folder> <million tokens> <page.md>');
  const { haiku, luna } = require('../9-style/pilot.cjs'), worker = require('../../discern/worker.cjs');
  const kit = worker.prepare(fs.mkdtempSync(path.join(worker.SCRATCH, 'readers-')));
  const ask = (model, text) => model === 'luna' ? luna(kit, text) : haiku(kit, 'You compare two short reports. Reply with JSON only.', text, 'medium');
  const passed = path.join(folder, 'planted.json');
  if (mode === 'plant') {
    const pairs = planted(), result = await collect(pairs, ask, path.join(folder, 'planted'), cap * 1e6);
    report(pairs, result);
    const right = result.choices.filter((choice, i) => choice === pairs[i].right).length, ok = right / pairs.length >= PASS;
    fs.writeFileSync(passed, JSON.stringify({ right, of: pairs.length, ok }) + '\n');
    console.log(`Sound report chosen in ${right} of ${pairs.length} planted pairs. ${ok ? 'The readers may read the page.' : 'The reading is inconclusive.'}`);
    process.exitCode = ok ? 0 : 1;
    return;
  }
  if (!fs.existsSync(passed) || !JSON.parse(fs.readFileSync(passed, 'utf8')).ok) throw Error('The readers have not passed the planted pairs.');
  const text = fs.readFileSync(page, 'utf8'), pairs = pairsOf(text);
  if (!pairs.length || pairs.length !== (text.match(/^Choice:/gm) || []).length) throw Error('The page does not split into its pairs.');
  const result = await collect(pairs, ask, path.join(folder, 'page'), cap * 1e6);
  report(pairs, result);
  fs.writeFileSync(page, fill(text, result.choices));
}
if (require.main === module) main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { choiceOf, collect, fill, pairsOf, planted, prompt, winner };
