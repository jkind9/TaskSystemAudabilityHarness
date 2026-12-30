'use strict';
// Which tasks can show a difference, from grades that existed before the comparison. A task that nearly every earlier
// run solved, or nearly none did, looks the same on every side. No model. It never opens a task or its answers.
// Usage: node tools/discern/room.cjs <analysis task>...   or   node tools/discern/room.cjs coding <practice problem>...
const fs = require('node:fs');
const path = require('node:path');
const { adequacy } = require('./tasks.json');

const store = path.resolve(__dirname, '../../private/discern'), [LOW, HIGH] = adequacy.room;
// The trial of 30 December 2026 compared the same builds, so its grades may not choose the tasks.
const TRIAL = /^trial-/;
const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const mean = list => list.reduce((a, b) => a + b, 0) / list.length;

/** `sources` holds each source's shares from 0 to 1. Every source with four or more grades must leave room both ways. */
function roomy(sources) {
  const used = Object.values(sources).filter(list => list.length >= 4).map(mean);
  return used.length > 0 && used.every(share => share >= LOW && share <= HIGH);
}

/** Saved grades of earlier campaigns, one row per run. */
function saved(campaigns) {
  return fs.readdirSync(campaigns).filter(name => !TRIAL.test(name)).flatMap(name => fs.readdirSync(path.join(campaigns, name), { recursive: true })
    .filter(f => path.basename(f) === 'grade.json').map(f => path.join(campaigns, name, path.dirname(f)))
    .map(dir => ({ ...json(path.join(dir, 'run.json')), grade: json(path.join(dir, 'grade.json')) }))).filter(r => !r.invalid);
}

/** The authors published answers from nine models. Two scorings exist: theirs, and this PC's run of their graders. */
function analysis(task) {
  const full = score => Number((score ?? 0) >= 3), given = json(path.join(store, 'published.json')).filter(([id]) => id === task);
  // Only a Claude session has a dollar figure, and every one before the trial ran on Haiku.
  const own = saved(path.join(store, 'campaigns')).filter(r => r.task === task && r.usd != null);
  return { "authors' score": given.map(r => full(r[2])), 'same answers, scored here': given.map(r => full(r[3])), 'earlier Haiku sessions': own.map(r => full(r.grade.answered ? r.grade.score : 0)) };
}

function coding(problem) {
  const { score } = require('./coding.cjs'), rows = saved(path.join(store, 'coding/campaigns')).filter(r => r.task === problem && r.grade.valid);
  return { 'earlier sessions': rows.map(r => { const s = score(r.grade); return s.passed / s.all; }) };
}

if (require.main === module) {
  const code = process.argv[2] === 'coding', names = process.argv.slice(code ? 3 : 2);
  if (!names.length) { console.error('Usage: node tools/discern/room.cjs <analysis task>... or coding <practice problem>...'); process.exitCode = 1; }
  for (const name of names) {
    const sources = (code ? coding : analysis)(name), shares = Object.entries(sources).filter(([, list]) => list.length);
    console.log([roomy(sources) ? 'room   ' : 'no room', name, ...shares.map(([what, list]) => `${what} ${(100 * mean(list)).toFixed(0)}% (${list.length})`)].join(' | '));
  }
}
module.exports = { roomy, saved };
