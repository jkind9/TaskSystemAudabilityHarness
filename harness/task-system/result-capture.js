'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { boardOf, openTasks, repoTop, tasks } = require('./lean-board.js');
const { items, rows } = require('./queue.js');
const { shapesOf, expand, journalState, safePath, safeRelative } = require('./result-shapes.js');

const DATA = /\.json$/i;
const SETTLE_MS = 2000;
const MAX_BYTES = 20000;
const git = (root, args, input) => spawnSync('git', args, { cwd: root, input, encoding: 'utf8', windowsHide: true });
function resultBoard(cwd) {
  const taskRoot = boardOf(cwd);
  if (!taskRoot || !fs.existsSync(path.join(taskRoot, 'results.jsonl'))) return null;
  const root = repoTop(cwd);
  if (!root) return null;
  const board = path.relative(root, taskRoot).replace(/\\/g, '/') + '/';
  if (!safePath(root, board + 'queue', 'directory') || !safePath(root, board + 'results.jsonl', 'file')
    || !safePath(root, board + '.journal.log', 'file')) return null;
  if (fs.existsSync(path.join(taskRoot, '.ids')) && !safePath(root, board + '.ids', 'directory')) return null;
  return { root, taskRoot, board };
}
function numericRecord(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  return Object.values(value).some(v => typeof v === 'number' && Number.isFinite(v) || numericRecord(v));
}
function readStableJson(root, relative, since, now, busy) {
  const file = safePath(root, relative, 'file');
  if (!file || !DATA.test(relative)) return null;
  let fd;
  try {
    fd = fs.openSync(file, 'r');
    const before = fs.fstatSync(fd);
    if (!before.isFile() || before.size > MAX_BYTES || before.mtimeMs < since || now - before.mtimeMs < SETTLE_MS || busy(before.mtimeMs)) return null;
    const buffer = Buffer.alloc(MAX_BYTES + 1);
    let length = 0;
    while (length < buffer.length) {
      const read = fs.readSync(fd, buffer, length, buffer.length - length, length);
      if (!read) break;
      length += read;
    }
    const after = fs.fstatSync(fd);
    const currentPath = safePath(root, relative, 'file');
    if (!currentPath || currentPath !== file) return null;
    const current = fs.statSync(currentPath);
    if (current.dev !== after.dev || current.ino !== after.ino || current.ctimeMs !== after.ctimeMs
      || after.size !== before.size || after.mtimeMs !== before.mtimeMs
      || after.ctimeMs !== before.ctimeMs || length !== before.size || length > MAX_BYTES
      || now - after.mtimeMs < SETTLE_MS || busy(after.mtimeMs)) return null;
    const bytes = buffer.subarray(0, length);
    const data = JSON.parse(bytes.toString('utf8'));
    if (!numericRecord(data)) return null;
    return { bytes, data, mtimeMs: after.mtimeMs };
  } catch { return null; }
  finally { if (fd !== undefined) fs.closeSync(fd); }
}

function capture(cwd, session, now = Date.now()) {
  const found = resultBoard(cwd);
  if (!found || !items(found.taskRoot).length) return [];
  const { root, taskRoot, board } = found;
  const known = rows(taskRoot);
  const recorded = new Set(known.map(row => safeRelative(row.result?.path)).filter(Boolean));
  const seeds = known.filter(row => !Object.hasOwn(row, 'captured') && typeof row.verdict === 'string'
    && row.verdict && row.verdict !== 'unreviewed' && /^[a-f\d]{64}$/i.test(row.result?.sha256 || '')
    && safeRelative(row.result?.path) && DATA.test(row.result.path) && Number.isFinite(Date.parse(row.finished)));
  if (!seeds.length) return [];
  const since = Math.min(...seeds.map(row => Date.parse(row.finished)));
  let journal;
  try { journal = fs.readFileSync(path.join(taskRoot, '.journal.log'), 'utf8'); }
  catch { return []; }
  const state = journalState(journal);
  if (!state) return [];
  const open = new Map(state.open);
  const current = openTasks(taskRoot);
  const done = tasks(taskRoot).filter(task => task.folder === 'done');
  if (current.length !== open.size || current.some(task => open.get(task.id)?.file !== task.file)
    || done.some(task => state.finished.get(task.id) !== task.file)) return [];
  const busy = at => state.spans.some(([start, end]) => at >= start && at <= end)
    || [...state.open.values()].some(({ at: start }) => at >= start);
  const candidates = [...new Set(shapesOf('either', seeds.map(row => safeRelative(row.result.path)))
    .flatMap(shape => expand(root, shape)))];
  const out = [];
  let head = null;
  for (const relative of candidates) {
    const p = relative.replace(/\\/g, '/');
    if (!safePath(root, p, 'file') || recorded.has(p) || !DATA.test(p) || p.startsWith(board)) continue;
    const resultFile = readStableJson(root, p, since, now, busy);
    if (!resultFile) continue;
    const { bytes, data } = resultFile;
    const ignored = git(root, ['check-ignore', '-q', '--', p]);
    const hashed = ignored.status === 1 ? git(root, ['hash-object', '--path=' + p, '--stdin'], bytes) : null;
    const blob = hashed?.status === 0 ? hashed.stdout.trim() || null : null;
    if (head === null) {
      const result = git(root, ['rev-parse', 'HEAD']);
      head = result.status === 0 ? result.stdout.trim() : '';
    }
    out.push({ item: '', task: '', title: '', verdict: 'unreviewed', adoptIf: '', summary: '', left: '',
      result: { path: p, sha256: crypto.createHash('sha256').update(bytes).digest('hex'), blob, data },
      captured: { by: session || null, why: 'written while no task was open' }, ran_at: head, finished: new Date(now).toISOString() });
  }
  return out;
}

module.exports = { capture, resultBoard, SETTLE_MS };
