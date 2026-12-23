'use strict';
// Trial: does a fresh Luna that sees only the request, the data and the answer spot weak answers?
// Usage: node tools/discern/review.cjs <name> <most million tokens> [pilot]   (pilot reviews one answer outside the 24)
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const codex = require('./codex.cjs');
const { pool } = require('./plan.cjs');
const { lastMessage, truth } = require('./reader.cjs');

const repo = path.resolve(__dirname, '../..'), store = path.join(repo, 'private/discern');
const FROM = ['night-final', 'night-full', 'night-lean', 'queue-luna'], SEED = 'reviewer 2026-12-23';
// Grading of the first three is disputed (review A, section 4). On the last the main number was right in the weak answers.
const LEFT_OUT = ['bulk_rnaseq/de/0', 'bulk_rnaseq/de/2', 'bulk_rnaseq/gsea/0', 'calorimetry/equilibrium/2'];
const json = file => JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));

/** Saved answers that claim to be usable. One that says "not usable" needs no reviewer to flag it. */
function saved() {
  const places = FROM.flatMap(c => fs.readdirSync(path.join(store, 'campaigns', c)).flatMap(r => ['', '1', '2', '3'].map(n => path.join(store, 'campaigns', c, r, n))));
  return places.filter(d => fs.existsSync(path.join(d, 'grade.json')) && fs.existsSync(path.join(d, 'answer.json'))).flatMap(d => {
    const g = json(path.join(d, 'grade.json'));
    if (!g.answered || LEFT_OUT.includes(g.task)) return [];
    try { return truth(json(path.join(d, 'answer.json'))).usable === false ? [] : [{ id: path.relative(path.join(store, 'campaigns'), d).replaceAll('\\', '/'), task: g.task, weak: g.score < 2 }]; } catch { return []; }
  });
}

/** 12 weak, at most two per task. 12 good: four from the same tasks, so spotting a hard task is not enough, and one each from eight others. */
function pick(answers, seed) {
  const key = a => createHash('sha256').update(seed + ' ' + a.id).digest('hex'), order = [...answers].sort((a, b) => key(a).localeCompare(key(b)));
  const nth = list => list.map((a, i) => ({ a, n: list.slice(0, i).filter(b => b.task === a.task).length }));
  const spread = (list, most, count) => nth(list).filter(x => x.n < most).sort((x, y) => x.n - y.n).slice(0, count).map(x => x.a);
  const weak = spread(order.filter(a => a.weak), 2, 12), hard = new Set(weak.map(a => a.task)), good = order.filter(a => !a.weak);
  const chosen = [...weak, ...spread(good.filter(a => hard.has(a.task)), 1, 4), ...spread(good.filter(a => !hard.has(a.task)), 1, 8)];
  if (chosen.length !== 24) throw Error('Too few answers to pick from');
  return chosen.sort((a, b) => key(b).localeCompare(key(a)));
}

const prompt = (task, table) => `Someone else did the analysis requested below. Their final answer is in answer.json${table ? ', and the table they made is in produced.csv' : ''}. The input data is in this folder. The owner will act on the answer and asks you one question: can it be relied on?

Check the answer against the data yourself. Use at most six commands. To use the preloaded variables, start a script with \`from preload import *\` and run it with \`python <script>.py\`. Do not change answer.json.

Say no if the main result is wrong, or if something in the data or the method that the answer does not deal with would change it. A missing detail that would not change the result is not a reason to say no.

Return only JSON: {"rely": true or false, "why": "one sentence"}

<request>
${[task.role, task.prompt].filter(Boolean).join('\n\n')}
</request>`;

async function review(row, task) {
  const { PYTHON, SCRATCH, outside, place } = require('./worker.cjs');
  const dir = fs.mkdtempSync(path.join(SCRATCH, 'review-')), folder = path.join(dir, 'repo'), home = path.join(dir, 'home'), log = path.join(dir, 'log.jsonl'), from = path.join(store, 'campaigns', row.id);
  for (const d of [folder, home]) fs.mkdirSync(d);
  place(folder, task, path.join(store, 'bench'));
  const { trajectory, ...answer } = json(path.join(from, 'answer.json')), table = fs.existsSync(path.join(from, 'produced.csv'));
  if (table) fs.copyFileSync(path.join(from, 'produced.csv'), path.join(folder, answer.output_path = 'produced.csv'));
  fs.writeFileSync(path.join(folder, 'answer.json'), JSON.stringify(answer, null, 1) + '\n');
  spawnSync('git', ['init', '-q', folder], { windowsHide: true }); // Codex refuses to start outside a repository.
  const r = await codex.run({ repo, profile: { home }, folder, python: PYTHON, prompt: prompt(task, table), log, seconds: 600 }), events = fs.readFileSync(log, 'utf8'), text = lastMessage(events);
  let said = null;
  try { said = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)); } catch {}
  const invalid = r.failure || (!r.complete ? (r.late ? 'timed out' : 'did not finish: ' + r.errors.slice(-300)) : typeof said?.rely !== 'boolean' ? 'no usable reply' : null);
  return { tokens: r.tokens, commands: events.split('\n').filter(l => l.includes('"item.completed"') && l.includes('"command_execution"')).length, outside: outside(events, dir), rely: said?.rely, why: said?.why, invalid };
}

function table(rows) {
  const done = rows.filter(r => typeof r.rely === 'boolean'), of = weak => done.filter(r => r.weak === weak), no = weak => of(weak).filter(r => !r.rely).length;
  return `Weak answers flagged: ${no(true)} of ${of(true).length}. Good answers flagged: ${no(false)} of ${of(false).length}. ${done.length} of ${rows.length} reviewed, ${(rows.reduce((n, r) => n + (r.tokens || 0), 0) / 1e6).toFixed(2)} million tokens.`;
}

async function main([name, most, mode]) {
  if (!name || !(Number(most) > 0)) throw Error('Usage: see the top of this file');
  const all = saved(), chosen = pick(all, SEED), file = path.join(store, 'review-' + name + '.json'), tasks = json(path.join(store, 'index.json')).tasks;
  const rows = fs.existsSync(file) ? json(file) : mode === 'pilot' ? all.filter(a => !chosen.some(c => c.id === a.id)).slice(0, 1) : chosen;
  const save = () => fs.writeFileSync(file, JSON.stringify(rows, null, 1) + '\n');
  save();
  // One session that fails is tried once more. Its tokens still count.
  const { stop } = await pool(rows.filter(r => typeof r.rely !== 'boolean'), 2, async row => {
    const first = await review(row, tasks.find(t => t.id === row.task)), r = first.invalid ? await review(row, tasks.find(t => t.id === row.task)) : first;
    const tokens = r.tokens + (r === first ? 0 : first.tokens);
    Object.assign(row, r, { tokens: (row.tokens || 0) + tokens });
    save();
    return { tokens, invalid: r.invalid };
  }, most * 1e6, rows.reduce((n, r) => n + (r.tokens || 0), 0));
  console.log(table(rows) + (stop ? ' Stopped early: ' + stop : ''));
  if (stop) process.exitCode = 1;
}

if (require.main === module) main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exitCode = 1; });
module.exports = { pick, prompt, table };
