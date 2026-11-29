'use strict';
// Tests rules that learn where a project keeps its results from the paths task.js finish already
// recorded. For each results.jsonl row in time order it asks whether a shape learned from the rows
// before it matches the row's path (recall on real work). It then lists files on disk that match a
// learned shape but have no row: each is either a result nobody recorded or a false capture.
// Read-only. Usage: node shapes.cjs <project folder> [ledger path relative to it]
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const tail = name => name.replace(/^[^.]*/, '');
// A shape is a list of path segments; '*' matches one folder; the last segment is { tail } or { name }.
const RULES = {
  // Same folder, same name ending: measurements/*.result.json from measurements/baseline-run1.result.json.
  folder: p => { const s = p.split('/'); return s.length > 1 && tail(s.at(-1)) ? [...s.slice(0, -1), { tail: tail(s.at(-1)) }] : null; },
  // Same file name in a sibling folder: runs/*/results.json from runs/cap2/results.json.
  sibling: p => { const s = p.split('/'); return s.length > 2 ? [...s.slice(0, -2), '*', { name: s.at(-1) }] : null; },
};
RULES.either = p => [RULES.folder(p), RULES.sibling(p)].filter(Boolean);

const key = shape => JSON.stringify(shape);
function shapesOf(rule, paths) {
  const out = new Map();
  for (const p of paths) for (const s of [].concat(rule === 'either' ? RULES.either(p) : [RULES[rule](p)]).filter(Boolean)) out.set(key(s), s);
  return [...out.values()];
}
function fits(shape, p) {
  const s = p.split('/');
  if (s.length !== shape.length) return false;
  const last = shape.at(-1);
  if (last.name ? s.at(-1) !== last.name : !(s.at(-1).endsWith(last.tail) && s.at(-1) !== last.tail)) return false;
  return shape.slice(0, -1).every((seg, i) => seg === '*' || seg === s[i]);
}
/** Files on disk that fit a shape, found by listing one folder level at a time. */
function expand(root, shape) {
  let dirs = [''];
  for (const seg of shape.slice(0, -1)) {
    dirs = dirs.flatMap(d => {
      if (seg !== '*') return fs.existsSync(path.join(root, d, seg)) ? [path.posix.join(d, seg)] : [];
      try { return fs.readdirSync(path.join(root, d), { withFileTypes: true }).filter(e => e.isDirectory() && e.name !== '.git').map(e => path.posix.join(d, e.name)); } catch { return []; }
    });
  }
  return dirs.flatMap(d => { try { return fs.readdirSync(path.join(root, d)).map(n => path.posix.join(d, n)); } catch { return []; } })
    .filter(p => fits(shape, p) && fs.statSync(path.join(root, p)).isFile());
}

/** Open-task intervals from the board journal: [begin, finish] per task id, in milliseconds. */
function intervals(journal) {
  const open = new Map(), out = [];
  for (const line of journal.split('\n')) {
    const m = line.match(/^(\S+ \S+) (begin|finish) (\S+)/);
    if (!m) continue;
    const at = Date.parse(m[1].replace(' ', 'T')); // lean-board.js journal() writes local time
    if (m[2] === 'begin') open.set(m[3], at);
    else if (open.has(m[3])) { out.push([open.get(m[3]), at]); open.delete(m[3]); }
  }
  for (const at of open.values()) out.push([at, Infinity]);
  return out;
}

function evaluate(root, ledger) {
  const rows = fs.readFileSync(path.join(root, ledger), 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } })
    .filter(r => r?.result?.path).sort((a, b) => String(a.finished).localeCompare(String(b.finished)));
  const paths = rows.map(r => r.result.path), recorded = new Set(paths), firstAt = Date.parse(rows[0]?.finished);
  const journal = path.join(root, path.dirname(ledger), '.journal.log');
  const spans = fs.existsSync(journal) ? intervals(fs.readFileSync(journal, 'utf8')) : [];
  const underTask = ms => spans.some(([a, b]) => ms >= a && ms <= b);
  // Markdown that could already cite a result: tracked .md files, read from git's index. A folder
  // walk, or listing untracked files, took over a minute on a data-heavy project.
  const listed = execFileSync('git', ['ls-files', '--', '*.md'], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 });
  const notes = listed.split('\n').filter(Boolean).map(f => { try { return fs.readFileSync(path.join(root, f), 'utf8'); } catch { return ''; } }).join('\n');
  const out = {};
  for (const rule of Object.keys(RULES)) {
    const recall = rows.slice(1).filter((r, i) => shapesOf(rule, paths.slice(0, i + 1)).some(s => fits(s, r.result.path))).length;
    const found = [...new Set(shapesOf(rule, paths).flatMap(s => expand(root, s)))];
    const unrecorded = found.filter(p => !recorded.has(p));
    const afterFirst = unrecorded.filter(p => fs.statSync(path.join(root, p)).mtimeMs > firstAt);
    const offTask = afterFirst.filter(p => !underTask(fs.statSync(path.join(root, p)).mtimeMs));
    out[rule] = { rows: rows.length, predicted: recall, of: rows.length - 1, matchingFiles: found.length, unrecorded: unrecorded.length,
      unrecordedAfterFirstRow: afterFirst.length, writtenWithNoTaskOpen: offTask.length,
      offTaskCitedInMarkdown: offTask.filter(p => notes.includes(p)).length, offTask: offTask.slice(0, 15) };
  }
  return { journalSpans: spans.length, rules: out };
}

if (require.main === module) {
  const [root, ledger = 'task_list/results.jsonl'] = process.argv.slice(2);
  const result = evaluate(root, ledger);
  console.log(JSON.stringify(result, null, 1));
  // The saved copy keeps counts only: file names from a private project stay in the terminal.
  const counts = { ...result, rules: Object.fromEntries(Object.entries(result.rules).map(([k, v]) => [k, { ...v, offTask: undefined, offTaskDataFiles: v.offTask.filter(p => /\.(?:json|jsonl|csv|tsv)$/i.test(p)).length }])) };
  fs.writeFileSync(path.join(__dirname, 'shapes.json'), JSON.stringify(counts, null, 2) + '\n');
}

module.exports = { RULES, shapesOf, fits, expand, evaluate, intervals };
