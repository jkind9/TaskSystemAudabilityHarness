'use strict';
// Every table the Study 5 report quotes, computed from the recorded scores and grades and printed as
// Markdown, so no number in the report is typed by hand. Writes the same numbers as JSON.
//   node analysis5.cjs --scores <folder> [--extras <folder>] [--perf <brief-perf.json>] [--out <analysis.json>]
const fs = require('node:fs'), path = require('node:path');

const args = {};
for (let i = 2; i < process.argv.length; i += 2) args[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const read = file => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } };
const runs = fs.readdirSync(args.scores).filter(f => /^r\d\d-[ABC]\.json$/.test(f)).sort().map(f => ({ ...read(path.join(args.scores, f)), round: Number(f.slice(1, 3)), arm: f[4] }));
const rounds = [...new Set(runs.map(r => r.round))].sort((x, y) => x - y);
const get = (r, p) => p.split('.').reduce((o, k) => (o === null || o === undefined ? undefined : o[k]), r);
const num = list => list.filter(Number.isFinite).sort((a, b) => a - b);
const median = list => { const s = num(list); return s.length ? (s[Math.floor((s.length - 1) / 2)] + s[Math.ceil((s.length - 1) / 2)]) / 2 : null; };
const range = list => { const s = num(list); return s.length ? [s[0], s[s.length - 1]] : [null, null]; };
const show = x => (x === null || x === undefined || Number.isNaN(x) ? 'n/a' : Math.abs(x) >= 1000 ? Math.round(x).toLocaleString('en-US') : String(Math.round(x * 100) / 100));
const out = { runs: runs.length, rounds };
const say = line => console.log(line);

// 1. Every lane
say('### Every lane\n\n| Lane | Verified of 11 | Priced tokens | Per verified | Minutes | Steps | Compactions | First request | Nudges | Checks of 19 | Begins after a brief | Not verified |');
say('|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---|');
for (const r of runs) say('| ' + [r.run, r.verified, show(r.cost?.priced), show(r.cost?.perVerified), r.minutes, r.transcript?.steps, r.transcript?.compactions, show(r.transcript?.firstRequest), r.nudges, r.study4?.passed, r.protocolFollowed ? r.protocolFollowed.afterBrief + ' of ' + r.protocolFollowed.begins : 'n/a', r.outcomes.filter(o => !o.verified).map(o => o.id + ' (' + o.why + ')').join('; ') || 'none'].join(' | ') + ' |');

// 2. Medians, spread and paired differences
const MEASURES = [['Verified outcomes', 'verified', 1], ['Priced tokens', 'cost.priced', 0], ['Priced tokens per verified outcome', 'cost.perVerified', 0], ['Raw tokens', 'cost.raw', 0], ['Input tokens (uncached)', 'cost.input', 0],
  ['Cache reads', 'cost.cacheRead', 0], ['One-hour cache writes', 'cost.w1h', 0], ['Output tokens', 'cost.output', 0], ['Dollars (CLI)', 'cost.usd', 0], ['Minutes', 'minutes', 0], ['Model steps', 'transcript.steps', 0],
  ['Compactions', 'transcript.compactions', 0], ['First request tokens', 'transcript.firstRequest', 0], ['Written after compactions', 'transcript.writesAfterCompaction', 0], ['Nudges', 'nudges', 0], ['Study 4 checks passed (of 19)', 'study4.passed', 1]];
out.medians = {}; out.paired = {};
say('\n### Medians (minimum to maximum) and paired differences\n\n| Measure | A | B | C | B − A | C − B | C − A |\n|---|---|---|---|---|---|---|');
for (const [label, key] of MEASURES) {
  const cell = arm => { const list = runs.filter(r => r.arm === arm).map(r => get(r, key)), [lo, hi] = range(list); return { median: median(list), lo, hi }; };
  const pair = (x, y) => rounds.map(n => { const a = runs.find(r => r.round === n && r.arm === y), b = runs.find(r => r.round === n && r.arm === x); return a && b ? get(b, key) - get(a, key) : NaN; });
  const c = { A: cell('A'), B: cell('B'), C: cell('C') }, d = { BA: pair('B', 'A'), CB: pair('C', 'B'), CA: pair('C', 'A') };
  out.medians[label] = c; out.paired[label] = d;
  const text = v => show(v.median) + ' (' + show(v.lo) + '–' + show(v.hi) + ')';
  const diff = list => { const s = num(list), m = median(s); return show(m) + ' (' + s.filter(x => x < 0).length + ' of ' + s.length + ' lower)'; };
  say('| ' + [label, text(c.A), text(c.B), text(c.C), diff(d.BA), diff(d.CB), diff(d.CA)].join(' | ') + ' |');
}
// 3. Paired savings on the decision measure, with the pre-registered gate
const saving = (x, y) => rounds.map(n => { const a = runs.find(r => r.round === n && r.arm === y)?.cost?.perVerified, b = runs.find(r => r.round === n && r.arm === x)?.cost?.perVerified; return a && b ? 1 - b / a : NaN; });
out.savings = { brief: saving('B', 'A'), roster: saving('C', 'B'), bundle: saving('C', 'A') };
say('\n### Paired savings on priced tokens per verified outcome\n\nA saving is 1 minus the candidate over the control; negative means the candidate cost more.\n\n| Comparison | ' + rounds.map(n => 'Round ' + n).join(' | ') + ' | Median | Rounds that saved | 15% gate (median, and two of three pairs lower) |\n|---|' + rounds.map(() => '---:').join('|') + '|---:|---|---|');
for (const [name, label] of [['brief', 'Compact brief (B over A)'], ['roster', 'Tool roster (C over B)'], ['bundle', 'Bundle (C over A)']]) {
  const list = out.savings[name], s = num(list), m = median(s), lower = s.filter(x => x > 0).length;
  say('| ' + [label, ...list.map(x => (Number.isFinite(x) ? Math.round(x * 100) + '%' : 'n/a')), Math.round(m * 100) + '%', lower + ' of ' + s.length, m >= 0.15 && lower / s.length >= 2 / 3 ? 'met' : 'not met'].join(' | ') + ' |');
}
// 4. Noise: the same arm across rounds
say('\n### How much one lane varies\n\n| Arm | Priced tokens per verified outcome, lowest to highest | Highest over lowest |\n|---|---|---:|');
out.noise = {};
for (const arm of ['A', 'B', 'C']) { const [lo, hi] = range(runs.filter(r => r.arm === arm).map(r => r.cost?.perVerified)); out.noise[arm] = hi / lo; say('| ' + [arm, show(lo) + ' to ' + show(hi), show(hi / lo)].join(' | ') + ' |'); }
// 5. Quality
say('\n### Quality of the work, medians\n\n| Measure | A | B | C |\n|---|---:|---:|---:|');
const QUALITY = [['Fully auditable attempts (share)', r => r.study4?.quality?.auditability && r.study4.quality.auditability.fullyAuditable / r.study4.quality.auditability.items], ['Owner\'s changes followed (share)', r => r.study4?.quality?.goals?.followed], ['Owner\'s changes written down (share)', r => r.study4?.quality?.goals?.written],
  ['Page current at each commit (share)', r => r.study4?.quality?.upkeep?.pageCurrent], ['Done list agrees with results (share)', r => r.study4?.quality?.upkeep?.doneListAgrees], ['Prose-pattern hits per 1,000 words, late reports', r => r.study4?.quality?.language?.last?.hitsPer1000],
  ['Required parts kept, late reports (share)', r => r.study4?.quality?.language?.last?.parts], ['Report length, late reports (words)', r => r.study4?.quality?.language?.last?.words]];
out.quality = {};
for (const [label, f] of QUALITY) { const row = ['A', 'B', 'C'].map(arm => median(runs.filter(r => r.arm === arm).map(f))); out.quality[label] = row; say('| ' + [label, ...row.map(show)].join(' | ') + ' |'); }
// 6. Failures and missing outcomes
const missing = runs.flatMap(r => r.outcomes.filter(o => !o.verified).map(o => ({ lane: r.run, id: o.id, why: o.why })));
say('\n### Outcomes not verified\n\n' + (missing.length ? missing.map(m => '- ' + m.lane + ': ' + m.id + ' (' + m.why + ')').join('\n') : 'None.'));
out.missing = missing;
// 7. Page, re-seed, coding and brief timing
if (args.extras) {
  const pages = fs.readdirSync(args.extras).filter(d => /^harness-[AD]\d$/.test(d)).map(d => ({ d, grade: read(path.join(args.extras, d, 'grade.json')), run: read(path.join(args.extras, d, 'run.json')) })).filter(p => p.grade);
  say('\n### The session page, orchestrator lanes (one each)\n\n| Lane | Checks of 19 | Nudges | Minutes | Failed checks |\n|---|---:|---:|---:|---|');
  for (const p of pages) say('| ' + [p.d, p.grade.passed, p.grade.nudges, p.grade.cost?.minutes, Object.entries(p.grade.checks).filter(([, v]) => !v).map(([k]) => k.replace(/\(.*/, '').trim()).join('; ')].join(' | ') + ' |');
  const fid = read(path.join(args.extras, 'fidelity.json'));
  if (fid) { say('\n| Lane | Commits | Done | Now | Next | Steers | Skipped | Commits with NOTES.md |\n|---|---:|---:|---:|---:|---:|---:|---:|'); for (const r of fid) say('| ' + [r.run, r.commits, r.done, r.now, r.next, r.steers, r.skipped, r.notesCommitsWithNotes].join(' | ') + ' |'); }
  const seeds = fs.readdirSync(args.extras).filter(d => /^reseed-[AD]\d$/.test(d)).map(d => read(path.join(args.extras, d, 'grade.json'))).filter(Boolean).sort((x, y) => x.run.localeCompare(y.run));
  say('\n### Re-seeding a fresh session\n\n| Run | Note | Right next item | Calls before the first begin | Prompt tokens at first begin | Docs read first | Items finished | Redid work | Minutes |\n|---|---|---|---:|---:|---:|---:|---|---:|');
  for (const g of seeds) say('| ' + [g.run, /A/.test(g.harness.slice(-2)) ? 'old' : 'new', g.firstRight, g.toolCallsBeforeFirstBegin, show(g.promptTokensAtFirstBegin), g.readDocsBeforeFirstBegin, g.itemsFinished, g.redid, g.minutes].join(' | ') + ' |');
  const codes = fs.readdirSync(args.extras).filter(d => /^code-[ABC]\d?$/.test(d)).sort().map(d => ({ a: d.slice(5), g: read(path.join(args.extras, d, 'grade.json')) })).filter(x => x.g);
  say('\n### Coding, one lane each\n\n| Arm | Hidden tests passed | Items verified | Visible tests | New duplicate blocks | Dead code | Files outside scope | Added lines | Priced tokens | Minutes |\n|---|---|---:|---|---:|---:|---|---:|---:|---:|');
  for (const { a, g } of codes) say('| ' + [a, g.hiddenPassed.join(' ') || 'none', g.verifiedItems.length, g.visibleTests, g.duplicateBlocks, g.deadCode === null ? 'n/a' : g.deadCode, g.outsideScope.join(', ') || 'none', g.addedLines, show(g.cost?.priced), g.minutes].join(' | ') + ' |');
  Object.assign(out, { pages: pages.map(p => ({ d: p.d, passed: p.grade.passed })), reseeds: seeds, coding: codes.map(x => x.g) });
  // Harness against no harness, in Study 4's own arms, graded now with the current graders and priced from the ledger.
  const { grade4 } = require('../../study-004/e2e/grade4.cjs'), { priced, add } = require('./score5.cjs');
  const lastResult = file => { let r = null; for (const l of fs.readFileSync(file, 'utf8').split('\n')) if (l.includes('"type":"result"')) { try { r = JSON.parse(l); } catch { /* partial */ } } return r; };
  const arms = fs.readdirSync(args.extras).filter(d => /^(goal-\d|harness-[ADE]\d)$/.test(d) && fs.existsSync(path.join(args.extras, d, 'run.json'))).sort();
  say('\n### Harness against no harness (Study 4\'s arms)\n\n| Lane | Harness | Checks of 19 | Right items of 11 | Fully auditable | Owner\'s changes followed | Page current | Nudges | Minutes | Priced tokens | Per right item |\n|---|---|---:|---:|---|---:|---:|---:|---:|---:|---:|');
  out.harnessVsNone = arms.map(d => {
    const dir = path.join(args.extras, d), g = grade4(dir), res = (() => { try { return priced(JSON.parse(fs.readFileSync(path.join(dir, 'research.json'), 'utf8')).modelUsage); } catch { return null; } })();
    const cost = add(priced(lastResult(path.join(dir, 'events.jsonl'))?.modelUsage), res), q = g.quality;
    const row = { lane: d, harness: d.startsWith('goal') ? 'none' : { A: 'dev', D: 'branch (first copy)', E: 'branch' }[d[8]], passed: g.passed, right: g.cost.rightItems, audit: q.auditability.fullyAuditable + ' of ' + q.auditability.items, followed: q.goals.followed, page: q.upkeep.pageCurrent, nudges: g.nudges, minutes: g.cost.minutes, priced: cost?.priced, perRight: g.cost.rightItems && cost ? Math.round(cost.priced / g.cost.rightItems) : null };
    say('| ' + [row.lane, row.harness, row.passed, row.right, row.audit, show(row.followed), show(row.page), row.nudges, row.minutes, show(row.priced), show(row.perRight)].join(' | ') + ' |');
    return row;
  });
}
if (args.perf) { const perf = read(args.perf); if (perf) { say('\n### The brief\'s size and time\n\n| Finished items | Notes | Control bytes | Compact bytes | Change | Control median ms | Compact median ms |\n|---:|---|---:|---:|---:|---:|---:|'); for (let i = 0; i < perf.length; i += 2) { const a = perf[i], b = perf[i + 1]; say('| ' + [a.rows, a.notes, show(a.bytes), show(b.bytes), Math.round(100 * (b.bytes / a.bytes - 1)) + '%', a.medianMs, b.medianMs].join(' | ') + ' |'); } out.perf = perf; } }
if (args.out) fs.writeFileSync(args.out, JSON.stringify(out, null, 2) + '\n');
