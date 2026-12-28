'use strict';
// The end-of-task checks, run once by `task.js finish` (lean profile). Compares the working tree
// with the checkout at `task.js begin` (baseline.cjs), or with the last commit for a task begun
// without one: the files changed, new duplicate blocks, complexity share before and after,
// dead code on added lines, prose patterns in the task record and the docs it changed, and code
// files over 800 lines. A copy involving production code or growth over the size limit blocks closure.
// The last commit is read straight from .git and the diff is computed here, because inside Codex's
// Windows sandbox Node cannot start any other program; the git program is only a fallback reader.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { findPython } = require('./python.cjs');
const { newDuplicateBlocks, describeBlock } = require('./duplicates.cjs');
const { functionComplexity, complexityShare, PYTHON, SCRIPT } = require('./complexity.cjs');
const { deadCode } = require('./deadcode.cjs');
const { prosePatterns } = require('./prose.cjs');
const { headFiles, workingFiles } = require('./gitread.cjs');
const { textAtBegin, lfsUnchanged, BOARD } = require('./baseline.cjs');
const { lineDiff } = require('./linediff.cjs');
const { addedTests } = require('./tests.cjs');
const { snapshot } = require('./structure.cjs');
const { CODE, LIMIT: LONG_FILE, countLines: lineCount, cppWarnings } = require('../task-system/file-size.js');

const DOC = /\.(md|rst|txt)$/i;

function git(root, args) {
  const r = spawnSync('git', ['-c', 'core.quotepath=off', ...args], { cwd: root, encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024 });
  if (r.error) return { ok: false, reason: 'git cannot start (' + (r.error.code || r.error.message) + ')' };
  if (r.status !== 0) return { ok: false, reason: 'git ' + args[0] + ' failed: ' + r.stderr.trim().split('\n')[0] };
  return { ok: true, out: r.stdout };
}

/** A commit's file names and a reader (HEAD's, or commit `at`): from .git directly, else from the git program. */
function lastCommit(root, at) {
  try {
    const head = headFiles(root, at);
    return { ok: true, names: [...head.files.keys()], read: head.read };
  } catch (error) {
    const commit = at || 'HEAD';
    const list = git(root, ['ls-tree', '-r', '--name-only', commit]);
    if (!list.ok) return { ok: false, reason: 'cannot read the last commit (' + error.message + '; ' + list.reason + ')' };
    return { ok: true, names: list.out.split('\n').filter(Boolean), read: name => git(root, ['show', commit + ':' + name]).out || '' };
  }
}

const readText = file => { try { return fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'); } catch { return ''; } };

/** Changed files outside the task board, with their text before and after and their added lines.
 *  baseline is what `begin` saved (baseline.cjs), or null to compare with the last commit. */
function changes(root, baseline = null) {
  const head = lastCommit(root, baseline && baseline.commit);
  if (!head.ok) return head;
  const tracked = new Set(head.names);
  const present = workingFiles(root, tracked);
  const atBegin = baseline ? baseline.changed : {};
  const names = [...new Set([...head.names, ...present, ...Object.keys(atBegin)])].filter(n => !BOARD.test(n)).sort();
  const files = [], now = new Set(present), code = { before: [], after: [] };
  const sameLfs = lfsUnchanged(root, head.names, head.read);
  for (const name of names) {
    if (tracked.has(name) && !(name in atBegin) && now.has(name) && sameLfs(name)) continue;
    const after = readText(path.join(root, name));
    const before = textAtBegin(baseline, name, after, tracked.has(name) ? head.read(name).replace(/\r\n/g, '\n') : '');
    const existed = name in atBegin ? atBegin[name] !== null : tracked.has(name);
    if (CODE.test(name) && existed) code.before.push({ path: name, text: before });
    if (CODE.test(name) && now.has(name)) code.after.push({ path: name, text: after });
    if (before === after) continue;
    if ((before + after).includes('\u0000')) { files.push({ path: name, before: '', after: '', addedRuns: [], addedLines: new Set(), added: 0, removed: 0 }); continue; }
    const diff = lineDiff(before, after);
    files.push({ path: name, before, after, addedRuns: diff.addedRuns, addedLines: new Set(diff.addedLines), added: diff.addedLines.length, removed: diff.removed });
  }
  return { ok: true, files, unreadable: present.skipped, code, since: baseline ? 'begin' : 'last commit' };
}

/** Everything `finish` records. taskText is the task file, judged for prose with the changed docs.
 *  skip(path) is true for a changed file that belongs to another session's task; skipped counts those.
 *  copyReason(path) is the task's written reason why that file may hold copies (--copy-ok), or ''. */
function runChecks({ root, taskText = '', pythonExe = findPython(), skip = () => false, copyReason = () => '', baseline = null }) {
  const collected = changes(root, baseline);
  const result = { git: collected.ok, reason: collected.reason || '', unreadable: collected.unreadable || [], files: [], refusals: [], since: collected.since };
  const record = prosePatterns(taskText);
  if (!collected.ok) return { ...result, duplicates: null, complexity: null, deadCode: null, prose: record, overLimit: [], structure: null };
  result.structure = { before: snapshot(collected.code.before), after: snapshot(collected.code.after) };
  const files = collected.files.filter(f => !skip(f.path));
  result.skipped = collected.files.length - files.length;
  const code = files.filter(f => CODE.test(f.path) && f.after);
  result.files = files.map(f => ({ path: f.path, added: f.added, removed: f.removed, lines: lineCount(f.after) }));
  result.tests = addedTests(files);
  result.cppWarnings = code.some(f => /\.(cpp|inl)$/i.test(f.path))
    ? cppWarnings(collected.code.after, new Set(code.map(f => f.path))) : [];
  // Same rule as the size gate: a file already over the limit before the task may stay or
  // shrink; only growth past max(limit, its size before) refuses.
  result.overLimit = code.map(f => ({ path: f.path, lines: lineCount(f.after), was: lineCount(f.before) })).filter(f => f.lines > LONG_FILE);
  // Deleted code files count too: a block moved out of one is not a new copy.
  const changedCode = files.filter(f => CODE.test(f.path));
  const all = newDuplicateBlocks(changedCode, collected.code.before);
  const allowed = all.blocks.map(b => b.find(copyReason)).filter(Boolean).map(file => ({ file, reason: copyReason(file) }));
  // Counted again without the files allowed to hold copies, so they cannot hide copies between the others.
  const judged = f => !copyReason(f.path);
  result.duplicates = { ...(allowed.length ? newDuplicateBlocks(changedCode.filter(judged), collected.code.before.filter(judged), all.windows) : all), allowed };
  const scored = files => functionComplexity(Object.fromEntries(files), { pythonExe });
  const scorable = code.filter(f => PYTHON.test(f.path) || SCRIPT.test(f.path));
  const unsupported = code.filter(f => !PYTHON.test(f.path) && !SCRIPT.test(f.path))
    .map(f => /\.(cpp|cc|cxx|hpp|hh|hxx|inl)$/i.test(f.path) ? 'C++' : path.extname(f.path).toLowerCase());
  result.unchecked = [...new Set(unsupported)].join(', ');
  result.onlyUnsupported = unsupported.length > 0 && !scorable.length;
  const after = scored(scorable.map(f => [f.path, f.after]));
  const before = scored(scorable.filter(f => f.before).map(f => [f.path, f.before]));
  const method = after.method && after.method !== 'python ast' ? after.method : '';
  result.complexity = { before: complexityShare(before.functions), after: complexityShare(after.functions), note: [after.reason, method].filter(Boolean).join('; ') };
  const dead = deadCode({ root, python: scorable.filter(f => PYTHON.test(f.path)).map(f => path.join(root, f.path)), javascript: scorable.filter(f => SCRIPT.test(f.path)).map(f => path.join(root, f.path)) }, { pythonExe });
  if (result.onlyUnsupported) result.deadCode = { count: null, note: result.unchecked };
  else if (dead.count !== null) {
    const rel = file => path.relative(root, file).replace(/\\/g, '/');
    const added = dead.findings.filter(f => code.find(c => c.path === rel(f.file))?.addedLines.has(f.line));
    result.deadCode = { count: added.length, note: dead.note, examples: added.slice(0, 3).map(f => rel(f.file) + ':' + f.line + ' ' + f.text) };
  } else result.deadCode = { count: null, note: dead.note };
  const docs = files.filter(f => DOC.test(f.path)).map(f => f.addedRuns.flat().join('\n')).join('\n\n');
  const docProse = prosePatterns(docs);
  const words = record.words + docProse.words, hits = [...record.hits, ...docProse.hits];
  result.prose = { words, hits, per1000: words ? Math.round((hits.length / words) * 100000) / 100 : null };
  const blocking = result.duplicates.count - result.duplicates.testOnly;
  if (blocking) {
    result.refusals.push(blocking + ' new duplicate block(s), e.g. ' + result.duplicates.examples.map(describeBlock).join('; '));
  }
  for (const f of result.overLimit.filter(f => f.lines > f.was)) result.refusals.push(f.path + ' is ' + f.lines + ' lines (limit ' + LONG_FILE + (f.was > LONG_FILE ? ', was ' + f.was : '') + ')');
  return result;
}

module.exports = { runChecks, changes, CODE };
