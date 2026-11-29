'use strict';
const fs = require('node:fs');
const path = require('node:path');

const tail = name => name.replace(/^[^.]*/, '');
const RULES = {
  folder: p => {
    const parts = p.split('/'), suffix = tail(parts.at(-1));
    return parts.length > 1 && suffix ? [...parts.slice(0, -1), { tail: suffix }] : null;
  },
  sibling: p => {
    const parts = p.split('/');
    return parts.length > 2 ? [...parts.slice(0, -2), '*', { name: parts.at(-1) }] : null;
  },
};
RULES.either = p => [RULES.folder(p), RULES.sibling(p)].filter(Boolean);
const key = shape => JSON.stringify(shape);
function shapesOf(rule, paths) {
  const out = new Map();
  for (const p of paths) for (const shape of [].concat(rule === 'either' ? RULES.either(p) : [RULES[rule](p)]).filter(Boolean)) out.set(key(shape), shape);
  return [...out.values()];
}
function fits(shape, p) {
  const parts = p.split('/'), last = shape.at(-1);
  if (parts.length !== shape.length) return false;
  if (last.name ? parts.at(-1) !== last.name : !(parts.at(-1).endsWith(last.tail) && parts.at(-1) !== last.tail)) return false;
  return shape.slice(0, -1).every((segment, i) => segment === '*' || segment === parts[i]);
}
function inside(root, file) {
  const relative = path.relative(root, file);
  return relative === '' || (relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative));
}
function safeRelative(value) {
  if (typeof value !== 'string' || !value) return null;
  const relative = value.replace(/\\/g, '/'), parts = relative.split('/');
  if (/^(?:[a-z]:|\/\/)/i.test(relative) || path.posix.isAbsolute(relative)
    || parts.some(part => !part || part === '.' || part === '..' || part.toLowerCase() === '.git')) return null;
  return relative;
}
function safePath(root, relative, kind) {
  if (relative === '' && kind === 'directory') { try { return fs.realpathSync(root); } catch { return null; } }
  relative = safeRelative(relative);
  if (!relative) return null;
  const parts = relative.split('/');
  let current;
  try { current = fs.realpathSync(root); } catch { return null; }
  for (const [index, part] of parts.entries()) {
    current = path.join(current, part);
    try {
      const stat = fs.lstatSync(current);
      if (stat.isSymbolicLink() || (index < parts.length - 1 && !stat.isDirectory())) return null;
      if (index === parts.length - 1 && !(kind === 'directory' ? stat.isDirectory() : stat.isFile())) return null;
      current = fs.realpathSync(current);
      if (!inside(fs.realpathSync(root), current)) return null;
    } catch { return null; }
  }
  return current;
}
function expand(root, shape) {
  let dirs = [''];
  for (const segment of shape.slice(0, -1)) {
    dirs = dirs.flatMap(dir => {
      if (segment !== '*') {
        const child = path.posix.join(dir, segment);
        return safePath(root, child, 'directory') ? [child] : [];
      }
      const parent = safePath(root, dir, 'directory');
      if (!parent) return [];
      try { return fs.readdirSync(parent, { withFileTypes: true }).filter(e => e.isDirectory() && !e.isSymbolicLink() && e.name !== '.git').map(e => path.posix.join(dir, e.name))
        .filter(child => safePath(root, child, 'directory')); }
      catch { return []; }
    });
  }
  return dirs.flatMap(dir => {
    const parent = safePath(root, dir, 'directory');
    if (!parent) return [];
    try { return fs.readdirSync(parent).map(name => path.posix.join(dir, name)); }
    catch { return []; }
  }).filter(p => fits(shape, p) && safePath(root, p, 'file'));
}
function journalState(journal) {
  if (typeof journal !== 'string' || !journal || !journal.endsWith('\n')) return null;
  const open = new Map(), spans = [], finished = new Map();
  let previous = -Infinity, sawTask = false;
  for (const line of journal.slice(0, -1).split('\n')) {
    if (!/^\S+ \S+ (?:begin|finish)(?:\s|$)/.test(line)) continue;
    const match = line.match(/^(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d) (begin|finish) (\S+) (\S+)(?:\s|$)/);
    if (!match || !/^\d+$/.test(match[3])) return null;
    const at = Date.parse(match[1].replace(' ', 'T'));
    if (!Number.isFinite(at) || at < previous) return null;
    previous = at;
    sawTask = true;
    const [, , event, id, recordPath] = match;
    if (event === 'begin') {
      if (open.has(id) || !/^open\/[^/\\]+\.md$/.test(recordPath)) return null;
      open.set(id, { at, file: path.posix.basename(recordPath) });
    } else {
      const begun = open.get(id);
      if (!begun || !/^done\/[^/\\]+\.md$/.test(recordPath) || path.posix.basename(recordPath) !== begun.file || at < begun.at) return null;
      spans.push([begun.at, at + 999]);
      finished.set(id, path.posix.basename(recordPath));
      open.delete(id);
    }
  }
  return sawTask ? { spans, open, finished } : null;
}
function intervals(journal) {
  const state = journalState(journal);
  return state ? [...state.spans, ...[...state.open.values()].map(({ at }) => [at, Infinity])] : null;
}

module.exports = { RULES, shapesOf, fits, expand, journalState, intervals, safeRelative, safePath };
