'use strict';
// One line per scored run, the arm medians and the paired differences (B-A brief, C-B tool roster, C-A
// bundle), from the score files campaign.cjs wrote. Writes JSON and prints Markdown tables.
//   node summarise5.cjs <scores folder> [--out <summary.json>]
const fs = require('node:fs');
const path = require('node:path');

const dir = path.resolve(process.argv[2]);
const runs = fs.readdirSync(dir).filter(f => /^r\d\d-[ABC]\.json$/.test(f)).sort().map(f => ({ ...JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), round: Number(f.slice(1, 3)), arm: f[4] }));
const median = list => { const s = list.filter(x => Number.isFinite(x)).sort((a, b) => a - b); return s.length ? (s[Math.floor((s.length - 1) / 2)] + s[Math.ceil((s.length - 1) / 2)]) / 2 : null; };
const pick = (r, p) => p.split('.').reduce((o, k) => (o === null || o === undefined ? undefined : o[k]), r);
/** The measures compared, as [label, path in the score, higher is better]. */
const MEASURES = [
  ['verified outcomes (of 11)', 'verified', true], ['priced tokens, whole run', 'cost.priced', false], ['priced tokens per verified outcome', 'cost.perVerified', false],
  ['raw tokens per verified outcome', 'cost.rawPerVerified', false], ['dollars (CLI)', 'cost.usd', false], ['minutes', 'minutes', false], ['model steps', 'transcript.steps', false],
  ['compactions', 'transcript.compactions', false], ['first request tokens', 'transcript.firstRequest', false], ['written after compactions', 'transcript.writesAfterCompaction', false],
  ['requests over 100k', 'transcript.over100k', false], ['nudges', 'nudges', false], ['begins that followed a brief', 'protocolFollowed.afterBrief', true], ['begins', 'protocolFollowed.begins', true],
  ['Study 4 checks passed', 'study4.passed', true], ['audit: fully auditable items', 'study4.quality.auditability.fullyAuditable', true], ['audit: items', 'study4.quality.auditability.items', true],
  ['goals followed', 'study4.quality.goals.followed', true], ['goals written down', 'study4.quality.goals.written', true],
  ['page current at each commit', 'study4.quality.upkeep.pageCurrent', true], ['done list agrees', 'study4.quality.upkeep.doneListAgrees', true],
  ['language: prose-pattern hits per 1000 words, first third', 'study4.quality.language.first.hitsPer1000', false], ['language: prose-pattern hits per 1000 words, last third', 'study4.quality.language.last.hitsPer1000', false],
  ['language: required parts kept, last third', 'study4.quality.language.last.parts', true],
];
const rounds = [...new Set(runs.map(r => r.round))];
const byArm = {};
for (const r of runs) (byArm[r.arm] = byArm[r.arm] || []).push(r);
const table = MEASURES.map(([label, key]) => {
  const row = { measure: label };
  for (const arm of ['A', 'B', 'C']) row[arm] = median((byArm[arm] || []).map(r => pick(r, key)));
  for (const [name, x, y] of [['B-A', 'B', 'A'], ['C-B', 'C', 'B'], ['C-A', 'C', 'A']]) row[name] = median(rounds.map(n => { const a = runs.find(r => r.round === n && r.arm === y), b = runs.find(r => r.round === n && r.arm === x); return a && b && Number.isFinite(pick(a, key)) && Number.isFinite(pick(b, key)) ? pick(b, key) - pick(a, key) : NaN; }));
  return row;
});
/** The paired saving 1 - candidate/control on priced tokens per verified outcome, per round. */
const saving = (c, o) => rounds.map(n => { const x = runs.find(r => r.round === n && r.arm === c)?.cost?.perVerified, y = runs.find(r => r.round === n && r.arm === o)?.cost?.perVerified; return x && y ? 1 - x / y : null; });
const savings = { brief: saving('B', 'A'), roster: saving('C', 'B'), bundle: saving('C', 'A') };
const out = { generatedAt: new Date().toISOString(), rounds, runs: runs.map(r => ({ run: r.run, arm: r.arm, verified: r.verified, priced: r.cost?.priced, perVerified: r.cost?.perVerified, minutes: r.minutes, steps: r.transcript?.steps, compactions: r.transcript?.compactions, passed: r.study4 && r.study4.passed + '/' + r.study4.of, wrong: r.wrongOrMissing, nudges: r.nudges, closedBecause: r.closedBecause })), medians: table, savings: { ...savings, medianSaving: { brief: median(savings.brief), roster: median(savings.roster), bundle: median(savings.bundle) } } };
console.log('| run | arm | verified | priced tokens | per verified | minutes | steps | compactions | checks | not verified |');
console.log('|---|---|---:|---:|---:|---:|---:|---:|---|---|');
for (const r of runs) console.log('| ' + [r.run, r.arm, r.verified + ' of ' + r.outcomes.length, (r.cost?.priced ?? 0).toLocaleString('en-US'), (r.cost?.perVerified ?? 0).toLocaleString('en-US'), r.minutes, r.transcript?.steps, r.transcript?.compactions, r.study4 && r.study4.passed + '/' + r.study4.of, r.outcomes.filter(o => !o.verified).map(o => o.id + ': ' + o.why).join('; ') || 'none'].join(' | ') + ' |');
console.log('\n| measure | A | B | C | B-A | C-B | C-A |\n|---|---:|---:|---:|---:|---:|---:|');
const fmt = x => (x === null || x === undefined ? 'n/a' : Math.abs(x) >= 100 ? Math.round(x).toLocaleString('en-US') : Math.round(x * 1000) / 1000);
for (const m of table) console.log('| ' + [m.measure, fmt(m.A), fmt(m.B), fmt(m.C), fmt(m['B-A']), fmt(m['C-B']), fmt(m['C-A'])].join(' | ') + ' |');
console.log('\nPaired saving on priced tokens per verified outcome: brief ' + JSON.stringify(savings.brief) + ', roster ' + JSON.stringify(savings.roster) + ', bundle ' + JSON.stringify(savings.bundle));
const i = process.argv.indexOf('--out');
if (i > 0) fs.writeFileSync(process.argv[i + 1], JSON.stringify(out, null, 2) + '\n');
