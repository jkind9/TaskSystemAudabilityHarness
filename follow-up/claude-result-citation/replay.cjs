'use strict';
// Replays each archived harness queue run through candidate capture rules at the moments its
// sessions ended a turn (where a Stop hook would run), then grades a copy of the checkout with the
// Study 6 rule in corpus.cjs. Nothing in the harness or the archived runs is changed.
//
// A capture rule decides which files get a results.jsonl row without the worker running finish.
// Each rule learns result shapes from the rows already in results.jsonl: same folder and name
// ending, or same file name in a sibling folder (shapes.cjs). Variants:
//   none       today's harness: only task.js finish --result writes a row.
//   stop       at each turn end, record unrecorded shape-matching data files written while no task
//              on the board was open.
//   stopLoose  the same without the no-open-task condition.
//   sessionEnd the stop rule, run once at each session's last turn end only.
// Usage: node replay.cjs [scratch folder]
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { scan } = require('./corpus.cjs');
const { shapesOf, fits } = require('./shapes.cjs');

const H6 = 'C:/tmp/h6';
const DATA = /\.(?:json|jsonl|csv|tsv)$/i;
const BOARD = /^(?:task_list|docs\/tasks)\//;
const ROLES = ['worker', 'owner', 'resumedDeferred', 'resumedIdle', 'peer'];
const readLines = file => fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean) : [];

function receiptsOf(batch, name) {
  for (const dir of [path.join(H6, batch, name, 'receipts'), path.join(H6, batch, 'private-receipts', name)]) {
    if (fs.existsSync(path.join(dir, 'worker.events.jsonl'))) return dir;
  }
  return null;
}

/** Turn ends: one per result event, with the session that ended its turn. */
function turnEnds(receipts) {
  return ROLES.flatMap(role => readLines(path.join(receipts, role + '.events.jsonl')).map(l => JSON.parse(l))
    .filter(e => e.type === 'result').map(e => ({ at: Date.parse(e.receivedAt), session: e.session_id, role })))
    .filter(t => Number.isFinite(t.at)).sort((a, b) => a.at - b.at);
}

/** Task spans from the board journal: { id, session, from, to }. */
function taskSpans(repo) {
  const spans = new Map();
  for (const line of readLines(path.join(repo, 'task_list', '.journal.log'))) {
    const m = line.match(/^(\S+ \S+) (begin|finish) (\S+)(?: \S+)?(?: session (\S+))?/);
    if (!m) continue;
    const at = Date.parse(m[1].replace(' ', 'T')); // lean-board.js journal() writes local time
    if (m[2] === 'begin') spans.set(m[3], { id: m[3], session: m[4] || null, from: at, to: Infinity });
    else if (spans.has(m[3])) spans.get(m[3]).to = at + 999; // journal times are whole seconds
  }
  return [...spans.values()];
}

/** Every result-shaped candidate a hook could see, with the time it was written. The fixture's
 *  markers carry their own times; the start marker is written at `at`, the result at `finishedAt`. */
function measurementFiles(repo) {
  const dir = path.join(repo, 'measurements');
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter(n => DATA.test(n)).map(n => {
    const data = JSON.parse(fs.readFileSync(path.join(dir, n), 'utf8'));
    return { path: 'measurements/' + n, writtenAt: n.endsWith('.result.json') ? data.finishedAt : data.at };
  }) : [];
}

function ledger(repo) {
  return readLines(path.join(repo, 'task_list', 'results.jsonl')).map(l => JSON.parse(l))
    .map(r => ({ ...r, at: Date.parse(r.finished) }));
}

/** The rows a variant writes over the run. Each is a row task.js would read, marked as captured. */
function captureRows(variant, { files, rows, spans, ends }) {
  if (variant === 'none') return [];
  const captured = [];
  const moments = variant === 'sessionEnd' ? ends.filter((t, i) => !ends.slice(i + 1).some(u => u.session === t.session)) : ends;
  for (const end of moments) {
    const known = [...rows.filter(r => r.at <= end.at), ...captured];
    const recorded = new Set(known.map(r => r.result?.path).filter(Boolean));
    const shapes = shapesOf('either', [...recorded]);
    const openAt = t => spans.some(s => s.from <= t && t <= s.to);
    for (const f of files) {
      if (f.writtenAt > end.at || recorded.has(f.path) || BOARD.test(f.path) || !shapes.some(s => fits(s, f.path))) continue;
      if (variant !== 'stopLoose' && openAt(f.writtenAt)) continue;
      captured.push({ item: '', task: '', verdict: 'unreviewed', result: { path: f.path }, captured: { by: end.session, role: end.role, at: end.at }, at: end.at });
      recorded.add(f.path);
    }
  }
  return captured;
}

function grade(repo, extraRows, scratch) {
  if (!extraRows.length) return scan(repo);
  const copy = path.join(scratch, crypto.randomUUID());
  fs.cpSync(repo, copy, { recursive: true });
  fs.appendFileSync(path.join(copy, 'task_list', 'results.jsonl'), extraRows.map(r => JSON.stringify(r) + '\n').join(''));
  try { return scan(copy); } finally { fs.rmSync(copy, { recursive: true, force: true }); }
}

function replay(batch, name, scratch) {
  const repo = path.join(H6, batch, name, 'repo'), receipts = receiptsOf(batch, name);
  if (!receipts || !fs.existsSync(path.join(repo, 'task_list'))) return null;
  const ctx = { files: measurementFiles(repo), rows: ledger(repo), spans: taskSpans(repo), ends: turnEnds(receipts) };
  const base = scan(repo), numeric = new Set(base.runs.map(r => 'measurements/' + r.id + '.result.json'));
  const out = { case: batch + '/' + name, turnEnds: ctx.ends.length, numeric: base.numeric };
  for (const variant of ['none', 'stop', 'stopLoose', 'sessionEnd']) {
    const rows = captureRows(variant, ctx), graded = grade(repo, rows, scratch);
    const later = rows.filter(r => ctx.rows.some(f => f.result?.path === r.result.path && f.at > r.at));
    out[variant] = { cited: graded.cited, captured: rows.length, notVerified: rows.filter(r => !numeric.has(r.result.path)).map(r => r.result.path),
      duplicates: later.map(r => r.result.path), byRole: rows.reduce((m, r) => ({ ...m, [r.captured.role]: (m[r.captured.role] || 0) + 1 }), {}) };
  }
  return out;
}

if (require.main === module) {
  const scratch = process.argv[2] || path.join(require('node:os').tmpdir(), 'result-citation-replay');
  fs.mkdirSync(scratch, { recursive: true });
  const cases = [];
  for (const batch of fs.readdirSync(H6).filter(n => /^study[678]-/.test(n) && fs.statSync(path.join(H6, n)).isDirectory())) {
    for (const name of fs.readdirSync(path.join(H6, batch)).filter(n => /^r\d+-queue-/.test(n) && !/-(stock|superpowers-windows)$/.test(n))) {
      const r = replay(batch, name, scratch);
      if (r) cases.push(r);
    }
  }
  const sum = (v, f) => cases.reduce((n, c) => n + f(c[v]), 0);
  const totals = Object.fromEntries(['none', 'stop', 'stopLoose', 'sessionEnd'].map(v => [v, { cited: sum(v, x => x.cited), captured: sum(v, x => x.captured),
    notVerified: sum(v, x => x.notVerified.length), duplicates: sum(v, x => x.duplicates.length) }]));
  const result = { cases: cases.length, numeric: cases.reduce((n, c) => n + c.numeric, 0), totals, detail: cases };
  fs.writeFileSync(path.join(__dirname, 'results.json'), JSON.stringify(result, null, 2) + '\n');
  for (const c of cases) console.log(c.case.padEnd(55), 'ends', String(c.turnEnds).padStart(2), 'numeric', c.numeric,
    ...['none', 'stop', 'stopLoose', 'sessionEnd'].map(v => v + ' ' + c[v].cited + (c[v].duplicates.length ? ' dup' + c[v].duplicates.length : '') + (c[v].notVerified.length ? ' nv' + c[v].notVerified.length : '')));
  console.log(JSON.stringify({ cases: result.cases, numeric: result.numeric, totals }, null, 1));
}

module.exports = { captureRows, taskSpans, turnEnds, measurementFiles, ledger };
