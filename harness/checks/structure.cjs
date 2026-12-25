'use strict';
// Repository structure over whole code files, so a task record shows whether the work left the code
// longer, deeper, more repetitive or more tangled than it found it. `task.js finish` measures the last
// commit and the working tree; `node optional/report.js --history` measures one commit per week.
// Imports are read with patterns, not a parser: relative JS/TS imports (require, import, export ...
// from) and Python imports that name a file in the repository, from its top folder or src/. An import
// built at run time, such as require(path.join(__dirname, 'x.js')), is not seen.
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { BLOCK, clean, windows } = require('./duplicates.cjs');

const p = path.posix;
const lineCount = text => (text ? text.replace(/\n$/, '').split('\n').length : 0);
const rank = (sorted, share) => (sorted.length ? sorted[Math.ceil(share * sorted.length) - 1] : 0);
const JS = /\.(js|jsx|ts|tsx|cjs|mjs)$/i, PY = /\.py$/i;
const JS_IMPORT = /(?:\brequire\s*\(\s*|\bfrom\s*|\bimport\s*\(?\s*)['"`](\.{1,2}\/[^'"`\n]+)['"`]/g;
const PY_FROM = /^[ \t]*from[ \t]+(\.*)([\w.]*)[ \t]+import[ \t]+(\([^)]*\)|[^\n#]+)/gm;
const PY_IMPORT = /^[ \t]*import[ \t]+([\w., \t]+)/gm;
const pyNames = list => list.replace(/[()]/g, '').split(',').map(s => s.trim().split(/\s+as\s+/)[0]).filter(n => /^[\w.]+$/.test(n));

/** The repository files `file` imports, as a Set of paths in `known`. */
function importsOf(file, text, known) {
  const dir = p.dirname(file), found = new Set();
  const first = candidates => candidates.find(c => known.has(c));
  const python = (base, dotted) => { const stem = p.join(base, dotted.replace(/\./g, '/')); return first([stem + '.py', p.join(stem, '__init__.py')]); };
  if (JS.test(file)) for (const m of text.matchAll(JS_IMPORT)) {
    const base = p.normalize(p.join(dir, m[1]));
    found.add(first([base, ...['.js', '.ts', '.tsx', '.jsx', '.cjs', '.mjs'].flatMap(e => [base + e, base + '/index' + e])]));
  }
  if (PY.test(file)) {
    for (const m of text.matchAll(PY_FROM)) {
      // `from .a import b` starts in this file's folder (one dot) or above it; `from a import b` at a root.
      const bases = m[1] ? [p.join(dir, ...Array(m[1].length - 1).fill('..'))] : ['', 'src'];
      const targets = [m[2], ...pyNames(m[3]).map(n => (m[2] ? m[2] + '.' : '') + n)].filter(Boolean);
      for (const base of bases) for (const target of targets) found.add(python(base, target));
    }
    for (const m of text.matchAll(PY_IMPORT)) for (const name of pyNames(m[1])) for (const base of ['', 'src']) found.add(python(base, name));
  }
  found.delete(undefined);
  found.delete(file);
  return found;
}

/** Groups of two or more files that import each other in a loop (Tarjan's strongly connected components). */
function importCycles(graph) {
  let next = 0, count = 0;
  const order = new Map(), low = new Map(), stack = [], onStack = new Set();
  const visit = v => {
    order.set(v, next); low.set(v, next++); stack.push(v); onStack.add(v);
    for (const w of graph.get(v) || []) {
      if (!order.has(w)) { visit(w); low.set(v, Math.min(low.get(v), low.get(w))); }
      else if (onStack.has(w)) low.set(v, Math.min(low.get(v), order.get(w)));
    }
    if (low.get(v) !== order.get(v)) return;
    let size = 0, w;
    do { w = stack.pop(); onStack.delete(w); size++; } while (w !== v);
    if (size > 1) count++;
  };
  for (const v of graph.keys()) if (!order.has(v)) visit(v);
  return count;
}

/** Meaningful lines inside a 6-line block that also appears at another place (not overlapping it).
 *  Lines, not blocks: editing the middle of a copy splits one block in two but lowers this count. */
function repeatedLines(files) {
  const places = new Map();
  files.forEach((f, file) => windows(clean(f.text.split('\n'))).forEach((key, at) => {
    if (!places.has(key)) places.set(key, []);
    places.get(key).push([file, at]);
  }));
  const covered = new Set();
  for (const list of places.values()) {
    if (!list.some(([file, at]) => file !== list[0][0] || Math.abs(at - list[0][1]) >= BLOCK)) continue;
    for (const [file, at] of list) for (let line = at; line < at + BLOCK; line++) covered.add(file + ':' + line);
  }
  return covered.size;
}

const top = counts => [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];

/** files: [{ path (forward slashes), text }], code files only. */
function snapshot(files) {
  const sizes = files.map(f => ({ path: f.path, lines: lineCount(f.text) })).sort((a, b) => a.lines - b.lines || a.path.localeCompare(b.path));
  const sorted = sizes.map(s => s.lines);
  const folders = new Map(), fanIn = new Map(), graph = new Map(), known = new Set(files.map(f => f.path));
  for (const f of files) {
    folders.set(p.dirname(f.path), (folders.get(p.dirname(f.path)) || 0) + 1);
    const targets = importsOf(f.path, f.text, known);
    graph.set(f.path, targets);
    for (const t of targets) fanIn.set(t, (fanIn.get(t) || 0) + 1);
  }
  const fullest = top(folders), imported = top(fanIn);
  return {
    codeFiles: files.length, lines: sorted.reduce((a, b) => a + b, 0), median: rank(sorted, 0.5), p90: rank(sorted, 0.9),
    over400: sorted.filter(n => n > 400).length, over800: sorted.filter(n => n > 800).length,
    depth: files.reduce((max, f) => Math.max(max, f.path.split('/').length - 1), 0),
    repeatedLines: repeatedLines(files),
    imports: [...graph.values()].reduce((sum, targets) => sum + targets.size, 0), cycles: importCycles(graph),
    largest: sizes.length ? sizes[sizes.length - 1] : null,
    fullestFolder: fullest ? { path: fullest[0] === '.' ? 'the top folder' : fullest[0], files: fullest[1] } : null,
    mostImported: imported ? { path: imported[0], by: imported[1] } : null,
  };
}

/** The structure of commit `commit`, read with git (the history report only; finish reads .git itself). */
function snapshotAt(root, commit, isCode) {
  const run = (args, input) => {
    const r = spawnSync('git', ['-c', 'core.quotepath=off', ...args], { cwd: root, input, maxBuffer: 1 << 30, windowsHide: true });
    if (r.status !== 0) throw new Error('git ' + args[0] + ' failed: ' + String(r.stderr).trim());
    return r.stdout;
  };
  const names = run(['ls-tree', '-r', '-z', '--name-only', commit]).toString('utf8').split('\0').filter(n => n && isCode.test(n));
  const out = run(['cat-file', '--batch'], names.map(n => commit + ':' + n).join('\n') + '\n');
  const files = [];
  let at = 0;
  for (const name of names) {
    const end = out.indexOf(10, at), header = out.toString('utf8', at, end).split(' ');
    at = end + 1;
    if (header[1] !== 'blob') continue;  // "missing": a submodule's commit
    const size = Number(header[2]);
    files.push({ path: name, text: out.toString('utf8', at, at + size).replace(/\r\n/g, '\n') });
    at += size + 1;
  }
  return snapshot(files);
}

// One record line: each measure as "before → after", or one number when the task left it unchanged.
const FIELDS = [['codeFiles', 'code files'], ['lines', 'lines'], ['median', 'median length'], ['p90', '90th percentile length'],
  ['over400', 'over 400 lines'], ['over800', 'over 800 lines'], ['depth', 'deepest folder level'],
  ['repeatedLines', 'lines in repeated 6-line blocks'], ['imports', 'internal imports'], ['cycles', 'import cycles']];
const n = x => x.toLocaleString('en-US');
function structureLine(before, after, since = 'last commit') {
  const pairs = FIELDS.map(([key, label]) => label + ' ' + (before[key] === after[key] ? n(after[key]) : n(before[key]) + ' → ' + n(after[key])));
  const now = [after.largest && 'largest ' + after.largest.path + ' (' + n(after.largest.lines) + ' lines)',
    after.fullestFolder && 'fullest folder ' + after.fullestFolder.path + ' (' + n(after.fullestFolder.files) + ' code files)',
    after.mostImported && 'most imported ' + after.mostImported.path + ' (by ' + n(after.mostImported.by) + ' files)'];
  return 'repo structure, ' + since + ' → now: ' + [...pairs, ...now.filter(Boolean)].join('; ');
}
/** The measures in a structureLine, as { key: { before, after } }. */
function parseStructureLine(line) {
  const out = {}, num = s => Number(s.replace(/,/g, ''));
  for (const [key, label] of FIELDS) {
    const m = line.match(new RegExp('(?:: |; )' + label + ' ([\\d,]+)(?: → ([\\d,]+))?(?:;|$)'));
    if (m) out[key] = { before: num(m[1]), after: num(m[2] ?? m[1]) };
  }
  return out;
}

module.exports = { snapshot, snapshotAt, structureLine, parseStructureLine, importsOf, FIELDS };
