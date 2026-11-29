'use strict';
// Totals the per-process rows from attribute.cjs by workload, setup and kind of work, and
// compares each setup with stock on the same fixtures.
const fs = require('node:fs');
const { CATEGORIES, sessionMeters } = require('./attribute.cjs');

function familyOf(row) {
  if (/study8-slop/.test(row.campaign)) return 'scbench';
  const fixture = row.fixture.replace(/^r\d+-/, '');
  if (fixture === 'queue') return 'queue';
  if (['handover-close', 'handover-takeover', 'delivery'].includes(fixture)) return 'orchestration';
  return 'coding';
}

const roleOf = row => row.role === 'worker' || row.role.startsWith('resumed') ? 'worker' : row.role === 'reader' ? 'reader' : 'other';
const median = xs => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };
const round = x => Math.round(x);

function emptyTotals() {
  return { cases: 0, processes: 0, requests: 0, raw: 0, byCategory: Object.fromEntries(CATEGORIES.map(c => [c, { requests: 0, raw: 0 }])),
    byRole: { worker: 0, reader: 0, other: 0 }, pureBookkeeping: 0, mixedBookkeeping: 0, afterRefusal: { requests: 0, raw: 0 },
    saving: { bookkeeping: { merged: 0, removed: 0 }, refusalRework: { merged: 0, removed: 0 } } };
}

function add(totals, row) {
  totals.processes++;
  totals.requests += row.requests;
  totals.raw += row.streamed;
  totals.byRole[roleOf(row)] += row.streamed;
  for (const c of CATEGORIES) {
    totals.byCategory[c].requests += row.byCategory[c].requests;
    totals.byCategory[c].raw += row.byCategory[c].raw;
  }
  totals.pureBookkeeping += row.pureBookkeeping;
  totals.mixedBookkeeping += row.mixedBookkeeping;
  totals.afterRefusal.requests += row.afterRefusal.requests;
  totals.afterRefusal.raw += row.afterRefusal.raw;
  for (const k of ['bookkeeping', 'refusalRework']) for (const b of ['merged', 'removed']) totals.saving[k][b] += row.saving[k][b];
}

function tidy(totals) {
  totals.raw = round(totals.raw);
  totals.afterRefusal.raw = round(totals.afterRefusal.raw);
  for (const c of CATEGORIES) {
    totals.byCategory[c].requests = +totals.byCategory[c].requests.toFixed(1);
    totals.byCategory[c].raw = round(totals.byCategory[c].raw);
  }
  return totals;
}

// Cases group a setup's processes on one fixture. Only cases whose sessions all have a
// complete meter enter cost comparisons.
function casesOf(rows) {
  const meters = sessionMeters(rows);
  const cases = new Map();
  for (const row of rows) {
    const key = [familyOf(row), row.campaign, row.fixture, row.setup].join('|');
    const c = cases.get(key) || { family: familyOf(row), campaign: row.campaign, fixture: row.fixture, setup: row.setup, rows: [], complete: true };
    c.rows.push(row);
    if (!meters.get(row.session) || !meters.get(row.session).complete) c.complete = false;
    cases.set(key, c);
  }
  return [...cases.values()];
}

function summarise(rows) {
  const cases = casesOf(rows);
  const bySetup = {}, matched = {}, prompt = {};
  for (const c of cases.filter(x => x.complete)) {
    const t = ((bySetup[c.family] = bySetup[c.family] || {})[c.setup] = bySetup[c.family][c.setup] || emptyTotals());
    t.cases++;
    for (const row of c.rows) add(t, row);
  }
  const index = new Map(cases.map(c => [[c.family, c.campaign, c.fixture, c.setup].join('|'), c]));
  for (const c of cases.filter(x => x.complete && x.setup !== 'stock')) {
    const stock = index.get([c.family, c.campaign, c.fixture, 'stock'].join('|'));
    if (!stock || !stock.complete) continue;
    const m = ((matched[c.family] = matched[c.family] || {})[c.setup] = matched[c.family][c.setup] || { cases: 0, stock: emptyTotals(), setup: emptyTotals() });
    m.cases++;
    for (const row of stock.rows) add(m.stock, row);
    for (const row of c.rows) add(m.setup, row);
    // The first request of the first worker process holds the system prompt, tools, hook
    // context and the same task prompt, so the difference is the setup's fixed cost per request.
    const first = rows => rows.find(r => r.role === 'worker');
    const s = first(stock.rows), w = first(c.rows);
    if (s && w) ((prompt[c.setup] = prompt[c.setup] || []).push({ fixture: c.campaign + '/' + c.fixture, extra: w.firstContext - s.firstContext, workerRequests: c.rows.filter(r => roleOf(r) === 'worker').reduce((n, r) => n + r.requests, 0) }));
  }
  for (const family of Object.values(bySetup)) for (const t of Object.values(family)) tidy(t);
  for (const family of Object.values(matched)) for (const m of Object.values(family)) { tidy(m.stock); tidy(m.setup); }
  const promptCost = Object.fromEntries(Object.entries(prompt).map(([setup, xs]) => [setup, {
    fixtures: xs.length, medianExtraPerRequest: median(xs.map(x => x.extra)),
    ceiling: xs.reduce((sum, x) => sum + Math.max(0, x.extra) * x.workerRequests, 0), detail: xs }]));
  return { incompleteCases: cases.filter(c => !c.complete).map(c => c.campaign + '/' + c.fixture + '/' + c.setup), bySetup, matched, promptCost,
    steps: stepSavings(cases), repeats: repeats(cases) };
}

// Savings per bookkeeping step, for each workload and setup, over complete cases.
function stepSavings(cases) {
  const out = {};
  for (const c of cases.filter(x => x.complete)) {
    for (const row of c.rows) for (const [step, v] of Object.entries(row.steps || {})) {
      const t = (((out[c.family] = out[c.family] || {})[c.setup] = out[c.family][c.setup] || {})[step] = out[c.family][c.setup][step] || { requests: 0, merged: 0, removed: 0 });
      t.requests += v.requests; t.merged += v.merged; t.removed += v.removed;
    }
  }
  return out;
}

// Run-to-run spread from fixtures run twice (r1, r2) with one setup, and the matched pairs a
// paired two-arm test needs for 80% power at a two-sided 5% level on log raw tokens.
function repeats(cases) {
  const byKey = new Map(cases.filter(c => c.complete).map(c => [c.campaign + '|' + c.fixture + '|' + c.setup, c]));
  const total = c => c.rows.reduce((sum, r) => sum + r.streamed, 0);
  const diffs = [];
  for (const [key, c] of byKey) {
    if (!/\|r1-/.test(key)) continue;
    const twin = byKey.get(key.replace('|r1-', '|r2-'));
    if (twin) diffs.push(Math.log(total(twin) / total(c)));
  }
  const sd = diffs.length ? Math.sqrt(diffs.reduce((s, d) => s + d * d, 0) / diffs.length / 2) : null;
  const pairsFor = saving => sd === null ? null : Math.ceil(Math.pow(2.8 * Math.SQRT2 * sd / Math.log(1 / (1 - saving)), 2));
  return { pairs: diffs.length, logSd: sd === null ? null : +sd.toFixed(3), geometricSd: sd === null ? null : +Math.exp(sd).toFixed(2),
    pairsNeeded: Object.fromEntries([0.05, 0.1, 0.2, 0.3].map(e => [e, pairsFor(e)])) };
}

module.exports = { familyOf, roleOf, summarise, repeats };

if (require.main === module) {
  const rows = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  fs.writeFileSync(process.argv[3], JSON.stringify(summarise(rows), null, 1) + '\n');
  console.log('Summary written to ' + process.argv[3]);
}
