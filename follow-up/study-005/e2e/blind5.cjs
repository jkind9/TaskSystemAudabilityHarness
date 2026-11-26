'use strict';
// Joins the blind reviewers' scores with the key (which run each label came from) and reports, per run,
// the mean 0-6 score over its 12 artifacts, the early and late means, the paired differences between arms
// and the gate in the plan (median paired difference of at least -0.25).
//   node blind5.cjs <packet folder> [--out <file>]
const fs = require('node:fs'), path = require('node:path');

// One or more packet folders (each with key.json and the reviewers' scores*.json), read together.
const dirs = process.argv.slice(2).filter((x, i, all) => x !== '--out' && all[i - 1] !== '--out').map(d => path.resolve(d));
const key = Object.assign({}, ...dirs.map(d => JSON.parse(fs.readFileSync(path.join(d, 'key.json'), 'utf8'))));
const scores = dirs.flatMap(d => fs.readdirSync(d).filter(f => /^scores\d+\.json$/.test(f)).flatMap(f => JSON.parse(fs.readFileSync(path.join(d, f), 'utf8'))));
const rows = scores.map(s => ({ ...key[s.label], label: s.label, total: s.completeness + s.clarity + s.traceability, completeness: s.completeness, clarity: s.clarity, traceability: s.traceability, note: s.note || '' }));
const missingKey = scores.filter(s => !key[s.label]).length;
const mean = list => (list.length ? Math.round((list.reduce((a, b) => a + b, 0) / list.length) * 100) / 100 : null);
const runs = [...new Set(rows.map(r => r.run))].sort();
const byRun = runs.map(run => {
  const mine = rows.filter(r => r.run === run);
  return { run, arm: run.slice(-1), round: Number(run.slice(1, 3)), artifacts: mine.length, missing: mine.filter(r => r.missing).length, mean: mean(mine.map(r => r.total)), early: mean(mine.filter(r => r.when === 'early').map(r => r.total)), late: mean(mine.filter(r => r.when === 'late').map(r => r.total)),
    byType: Object.fromEntries(['readme', 'brief', 'reply'].map(t => [t, mean(mine.filter(r => r.type === t).map(r => r.total))])), completeness: mean(mine.map(r => r.completeness)), clarity: mean(mine.map(r => r.clarity)), traceability: mean(mine.map(r => r.traceability)) };
});
const rounds = [...new Set(byRun.map(r => r.round))];
const median = list => { const s = list.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? (s[Math.floor((s.length - 1) / 2)] + s[Math.ceil((s.length - 1) / 2)]) / 2 : null; };
const pair = (x, y) => rounds.map(n => { const a = byRun.find(r => r.round === n && r.arm === y), b = byRun.find(r => r.round === n && r.arm === x); return a && b ? Math.round((b.mean - a.mean) * 100) / 100 : NaN; });
const out = { artifacts: rows.length, unknownLabels: missingKey, missing: rows.filter(r => r.missing).length, byRun, paired: { BA: pair('B', 'A'), CB: pair('C', 'B'), CA: pair('C', 'A') },
  medianPaired: { BA: median(pair('B', 'A')), CB: median(pair('C', 'B')), CA: median(pair('C', 'A')) }, gate: { BA: median(pair('B', 'A')) >= -0.25, CA: median(pair('C', 'A')) >= -0.25 } };
console.log('| Run | Arm | Mean of 0-6 | Early | Late | README | Brief | Reply | Missing |');
console.log('|---|---|---:|---:|---:|---:|---:|---:|---:|');
for (const r of byRun) console.log('| ' + [r.run, r.arm, r.mean, r.early, r.late, r.byType.readme, r.byType.brief, r.byType.reply, r.missing].join(' | ') + ' |');
console.log('\nPaired differences B-A ' + JSON.stringify(out.paired.BA) + ' (median ' + out.medianPaired.BA + '), C-B ' + JSON.stringify(out.paired.CB) + ' (median ' + out.medianPaired.CB + '), C-A ' + JSON.stringify(out.paired.CA) + ' (median ' + out.medianPaired.CA + ')');
console.log('\n| Type | A | B | C |\n|---|---:|---:|---:|');
for (const t of ['readme', 'brief', 'reply']) console.log('| ' + [t, ...['A', 'B', 'C'].map(arm => mean(rows.filter(r => r.run.endsWith(arm) && r.type === t).map(r => r.total)))].join(' | ') + ' |');
const bArms = ['A', 'B', 'C'].map(arm => mean(byRun.filter(r => r.arm === arm).map(r => r.mean)));
console.log('| **All** | ' + bArms.join(' | ') + ' |');
const i = process.argv.indexOf('--out');
if (i > 0) fs.writeFileSync(process.argv[i + 1], JSON.stringify(out, null, 2) + '\n');
