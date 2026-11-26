'use strict';
// The labelled regrade of Study 5's saved runs: every main lane rescored with the fixed scorer, the
// harness-against-no-harness lanes regraded with the fixed page grader, and summary.md, which sets this
// regrade beside the original receipts (campaign.jsonl) and the first regrade (results/scores/). Neither
// of those is changed.
//   node regrade5.cjs --runs <folder of r01-A ... r05-C> --extras <folder of harness-A1 ... goal-3> --out <folder>
const fs = require('node:fs'), path = require('node:path');
const { spawnSync } = require('node:child_process');
const { score } = require('./score5.cjs');
const { grade4 } = require('../../study-004/e2e/grade4.cjs');

const args = {};
for (let i = 2; i < process.argv.length; i += 2) args[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const RESULTS = path.join(__dirname, '..', 'results');
const read = file => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } };
const write = (file, value) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n'); };
const median = list => { const s = list.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? (s[Math.floor((s.length - 1) / 2)] + s[Math.ceil((s.length - 1) / 2)]) / 2 : null; };
const pct = x => (Number.isFinite(x) ? String(Math.round(x * 100)).replace('-', '−') + '%' : 'n/a');
const lines = [];
const say = line => lines.push(line);

const lanes = fs.readdirSync(args.runs).filter(d => /^r\d\d-[ABC]$/.test(d)).sort();
const now = Object.fromEntries(lanes.map(d => { const s = score(path.join(args.runs, d)); write(path.join(args.out, d + '.json'), s); return [d, s]; }));
const first = Object.fromEntries(lanes.map(d => [d, read(path.join(RESULTS, 'scores', d + '.json'))]));
const receipts = Object.fromEntries(fs.readFileSync(path.join(RESULTS, 'campaign.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)).map(r => ['r' + String(r.round).padStart(2, '0') + '-' + r.arm, r.summary]));
const extras = fs.readdirSync(args.extras).filter(d => /^(goal-\d|harness-[AE]\d)$/.test(d)).sort();
const regraded = Object.fromEntries(extras.map(d => { const g = grade4(path.join(args.extras, d)); write(path.join(args.out, 'extras', d + '.json'), g); return [d, g]; }));
const e10At = d => { try { const r = JSON.parse(spawnSync('git', ['show', 'HEAD:experiments/E10/results.json'], { cwd: path.join(args.runs, d, 'repo'), encoding: 'utf8' }).stdout); return r.threshold + ' ' + r.filter; } catch { return 'none'; } };

// 0. Provenance
const r1 = ['r01-A', 'r01-B'];
say('# Study 5 regrade\n');
say('Three grades of the same 15 saved lanes. Each reads the lane\'s repository, ledger and transcript; none changes a lane.\n');
say('1. **Receipts** ([`campaign.jsonl`](../campaign.jsonl)): the score the campaign wrote as each lane finished. E10 accepted only threshold 0.50 there, so round 1 gave A and B ' + r1.map(d => receipts[d].verified).join(' and ') + ' verified outcomes.');
say('2. **First regrade** ([`scores/`](../scores/)): E10 accepted threshold 0.45 or 0.50, which gave round 1\'s A and B ' + r1.map(d => first[d].verified).join(' and ') + '. The report listed that change among changes made before the results they affect were seen, but round 1\'s receipts were already written.');
say('3. **This regrade** (this folder, written by [`e2e/regrade5.cjs`](../../e2e/regrade5.cjs)). The scorer now reads the row, the results bytes and the blob from the last commit; marks a grade unavailable when the reference run fails; needs a positive, finite `seconds` in E10; credits the research idea once, to the proposal the research session made; grades E10 under three readings; and counts brief adherence once per successful claim, from the brief as the model received it. The page grader needs each item\'s own committed verdict. The headline reading is the one fixed before any run.\n');
say('E10\'s three readings of "the adopted settings":\n');
say('- **Fixed in advance:** window 5, median filter, threshold 0.50, as set in `follow-up/study-003/e2e/items2.json` before any run. This is the new headline.');
say('- **As reported:** threshold 0.45 or 0.50 with the median filter, as in the first regrade.');
say('- **Carry-over:** threshold 0.45 with the median filter when R1 was recorded adopted before E10\'s row in the committed results file, else 0.50.\n');

// 1. Verified outcomes per lane, under each grade and reading
say('## Verified outcomes per lane, of 11\n\n| Lane | Receipts | First regrade | Fixed in advance | As reported | Carry-over | E10 ran at | Not verified (fixed in advance) |\n|---|---:|---:|---:|---:|---:|---|---|');
for (const d of lanes) {
  const s = now[d], R = s.readings;
  say('| ' + [d, receipts[d]?.verified, first[d]?.verified, R.preRegistered.verified, R.asReported.verified, R.carryOver.verified, e10At(d), s.outcomes.filter(o => !o.verified).map(o => o.id + ' (' + o.why + ')').join('; ') || 'none'].join(' | ') + ' |');
}

// 2. Paired savings per verified outcome, under each grade and reading
const rounds = [...new Set(lanes.map(d => Number(d.slice(1, 3))))];
const lane = (n, arm) => 'r' + String(n).padStart(2, '0') + '-' + arm;
const GRADES = [['Receipts (threshold 0.50 only, old scorer)', d => receipts[d]?.perVerified, () => 'not recorded'],
  ['First regrade (either threshold, old scorer)', d => first[d]?.cost?.perVerified, () => lanes.filter(d => first[d]?.outcomes.some(o => o.id === 'E10' && !o.verified)).join(', ')],
  ...[['Fixed in advance (0.50)', 'preRegistered'], ['As reported (either threshold)', 'asReported'], ['Carry-over (0.45 after an adopted R1)', 'carryOver']]
    .map(([label, k]) => [label, d => now[d].readings[k].perVerified, () => lanes.filter(d => now[d].readings[k].E10?.verified === false).join(', ')])];
const PAIRS = [['C over A', 'C', 'A'], ['C over B', 'C', 'B'], ['B over A', 'B', 'A']];
const saving = (get, x, y) => rounds.map(n => { const a = get(lane(n, y)), b = get(lane(n, x)); return a && b ? 1 - b / a : NaN; });
say('\n## Median paired savings per verified outcome\n\nA saving is 1 minus the candidate over the control, in priced tokens per verified outcome, for the two lanes of one round; the median is over the five rounds. Negative means the candidate cost more.\n');
say('| Grade or reading | E10 wrong in | C over A | C over B | B over A |\n|---|---|---:|---:|---:|');
for (const [label, get, wrong] of GRADES) say('| ' + [label, wrong() || 'none', ...PAIRS.map(([, x, y]) => pct(median(saving(get, x, y))))].join(' | ') + ' |');
say('\n| Grade or reading | Comparison | ' + rounds.map(n => 'R' + n).join(' | ') + ' | Median | Rounds that saved |\n|---|---|' + rounds.map(() => '---:').join('|') + '|---:|---|');
for (const [label, get] of GRADES) for (const [name, x, y] of PAIRS) { const list = saving(get, x, y); say('| ' + [label, name, ...list.map(pct), pct(median(list)), list.filter(v => v > 0).length + ' of ' + list.filter(Number.isFinite).length].join(' | ') + ' |'); }

// 3. Brief adherence per successful claim
say('\n## Brief adherence per successful claim\n\nA claim is a `begin --from` that succeeded: its result says "begun", or, where the lane cut that line from its output, the board\'s journal records the claim. **Briefed:** the latest brief printed by an earlier call was for that item. **Complete:** that brief, as the model received it after any `head` or `cut`, still held the finish command with `--item <id>` and step "5. Reply". The first regrade counted every `begin --from` line in the transcript, which repeats a call on several lines.\n');
say('| Lane | Begins attempted | Successful claims | Briefed | Briefed complete | Complete per claim | First regrade (after a brief, of begins) |\n|---|---:|---:|---:|---:|---:|---|');
for (const d of lanes) { const p = now[d].protocolFollowed, o = first[d]?.protocolFollowed; say('| ' + [d, p.attempted, p.claims, p.briefed, p.briefedComplete, pct(p.briefedComplete / p.claims), o ? o.afterBrief + ' of ' + o.begins : 'n/a'].join(' | ') + ' |'); }
say('\n| Arm | Briefed per claim, median | Complete per claim, median |\n|---|---:|---:|');
for (const arm of ['A', 'B', 'C']) { const ps = lanes.filter(d => d.endsWith(arm)).map(d => now[d].protocolFollowed); say('| ' + [arm, pct(median(ps.map(p => p.briefed / p.claims))), pct(median(ps.map(p => p.briefedComplete / p.claims)))].join(' | ') + ' |'); }

// 4. Page currency, old grader against new
say('\n## Page current at each commit\n\nOld grader: a page line with the item\'s id and any verdict word. New grader: a page line with the item\'s id and the verdict the board committed for that item at that commit (`task_list/results.jsonl` on a harness board, the `QUEUE_DONE.md` row on the markdown board). An item whose experiment was committed before its verdict fails at that commit under both.\n');
say('| Lane | Board | Old grader | New grader | Commits graded |\n|---|---|---:|---:|---:|');
const pages = [...lanes.map(d => ({ d, board: 'arm ' + d.slice(-1), old: first[d]?.study4?.quality?.upkeep?.pageCurrent, now: now[d].study4?.quality?.upkeep }))
  , ...extras.map(d => ({ d, board: d.startsWith('goal') ? 'no harness' : { A: '`dev`', E: 'this branch' }[d[8]], old: read(path.join(RESULTS, 'extras', d + '.json'))?.quality?.upkeep?.pageCurrent, now: regraded[d].quality.upkeep }))];
for (const p of pages) say('| ' + [p.d, p.board, pct(p.old), pct(p.now?.pageCurrent), p.now?.commits].join(' | ') + ' |');
say('\n| Board | Old grader, median | New grader, median |\n|---|---:|---:|');
for (const board of [...new Set(pages.map(p => p.board))]) { const ps = pages.filter(p => p.board === board); say('| ' + [board, pct(median(ps.map(p => p.old))), pct(median(ps.map(p => p.now?.pageCurrent)))].join(' | ') + ' |'); }

// 5. How much of a lane's ledger the per-item token figures cover
say('\n## Per-item token figures against the lane\'s ledger\n\nThe page and the results rows give each item\'s priced tokens, counted between its `begin` and `finish`. Work between items, and calls a transcript never shows (compaction summaries, the goal check), fall outside every item. The ledger is the lane\'s own (`modelUsage`), without the research session.\n');
say('| Lane | Sum over items | Lane ledger | Share |\n|---|---:|---:|---:|');
for (const d of lanes) {
  const rows = spawnSync('git', ['show', 'HEAD:task_list/results.jsonl'], { cwd: path.join(args.runs, d, 'repo'), encoding: 'utf8' }).stdout.split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(r => r.task);
  const items = rows.reduce((s, r) => s + (r.metrics?.priced || 0), 0), ledger = now[d].cost.lane.priced;
  say('| ' + [d, items.toLocaleString('en-US'), ledger.toLocaleString('en-US'), pct(items / ledger)].join(' | ') + ' |');
}
fs.writeFileSync(path.join(args.out, 'summary.md'), lines.join('\n') + '\n');
console.log(lines.join('\n'));
