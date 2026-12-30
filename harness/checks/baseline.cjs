'use strict';
// The checkout as it was when a task began, so `task.js finish` judges only the task's own changes:
// a file committed during the task still counts, and a file already changed before begin does not.
// Saved by `begin` as the commit HEAD pointed at plus every file that differed from it, in the
// board's ignored cache. A sandbox can allow reads of Git metadata but refuse writes there.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { gitDir, headFiles, hiding, workingFiles } = require('./gitread.cjs');
const { locate } = require('../task-system/locate.js');
const { withBoardLock } = require('../task-system/queue-claim.js');

const { CODE } = require('../task-system/file-size.js');
const BOARD = /^(task_list|docs\/tasks)\//;
// Larger or binary files are kept as a hash: finish can tell whether they changed, not how.
const KEEP_TEXT = 1024 * 1024;
const fileOf = (root, id) => path.join(locate(root).taskRoot, '.baselines', id + '.json');
const sha1 = data => crypto.createHash('sha1').update(data).digest('hex');
const blobSha = buf => crypto.createHash('sha1').update('blob ' + buf.length + '\0').update(buf).digest('hex');
const normalised = buf => buf.toString('utf8').replace(/\r\n/g, '\n');
// A checkout with core.autocrlf has CRLF where the commit has LF; that alone is not a change.
const unchanged = (buf, sha) => blobSha(buf) === sha || (buf.includes('\r\n') && blobSha(Buffer.from(normalised(buf))) === sha);

// A Git LFS commit holds a short pointer naming the real file's size. Equal sizes count as unchanged,
// so begin does not read gigabytes of assets; an edit that keeps the size is missed.
const POINTER = /^version https:\/\/git-lfs\.github\.com\/spec\/v1\noid sha256:[0-9a-f]{64}\nsize (\d+)\n$/;
/** A test for unchanged LFS files. Always false without LFS, and for code files, whose text the checks need. */
function lfsUnchanged(root, names, read) {
  if (!names.some(n => /(^|\/)\.gitattributes$/.test(n) && /\bfilter=lfs\b/.test(read(n)))) return () => false;
  // A rule can be commented out, overridden or limited to one folder.
  const attrs = spawnSync('git', ['check-attr', '-z', '--stdin', 'filter'], {
    cwd: root, input: names.join('\0') + '\0', encoding: 'utf8', windowsHide: true, maxBuffer: 64 << 20,
  });
  if (attrs.status !== 0) return () => false;
  const fields = attrs.stdout.split('\0'), lfs = new Set();
  for (let i = 0; i < fields.length; i += 3) if (fields[i + 2] === 'lfs') lfs.add(fields[i]);
  return name => {
    const m = lfs.has(name) && !CODE.test(name) && read(name).match(POINTER);
    return Boolean(m) && Number(m[1]) === fs.statSync(path.join(root, name), { throwIfNoEntry: false })?.size;
  };
}

/** Saves the baseline for task `id`; returns the commit it names. */
function capture(root, id) {
  const head = headFiles(root);
  const files = workingFiles(root, new Set(head.files.keys()));
  const hidden = hiding(files.skipped, head.files.keys());
  if (hidden.length) throw new Error('Cannot read ' + hidden.join(', '));
  const present = files.filter(name => !BOARD.test(name));
  const changed = {}, sameLfs = lfsUnchanged(root, [...head.files.keys()], head.read);
  for (const name of present) {
    if (head.files.has(name) && sameLfs(name)) continue;
    const buf = fs.readFileSync(path.join(root, name));
    if (head.files.has(name) && unchanged(buf, head.files.get(name))) continue;
    changed[name] = buf.length > KEEP_TEXT || buf.includes(0) ? { sha1: sha1(normalised(buf)) } : normalised(buf);
  }
  const now = new Set(present);
  for (const name of head.files.keys()) if (!now.has(name) && !BOARD.test(name)) changed[name] = null;
  const file = fileOf(root, id);
  ensureCache(file);
  fs.writeFileSync(file, JSON.stringify({ commit: head.sha, changed }), { flag: 'wx' });
  return head.sha;
}

function ensureCache(file) {
  // A second begin must not read the ignore file between its creation and the first write.
  const dir = path.dirname(file);
  withBoardLock(path.dirname(dir), 'baseline-cache', () => protectCache(dir));
}

function protectCache(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const ignore = path.join(dir, '.gitignore');
  try { fs.writeFileSync(ignore, '*\n', { flag: 'wx' }); }
  catch (e) {
    if (e.code !== 'EEXIST') throw e;
    if (!/(?:^|\n)\*\r?\n?$/.test(fs.readFileSync(ignore, 'utf8'))) throw new Error('End ' + ignore + ' with * to keep snapshots private');
  }
}

// An open task can predate the move out of Git metadata.
function savedFile(root, id) {
  const file = fileOf(root, id);
  if (fs.existsSync(file)) return file;
  const legacy = path.join(gitDir(root), 'harness-task-baselines', id + '.json');
  return fs.existsSync(legacy) ? legacy : file;
}

/** { commit, changed: { path: text | { sha1 } | null (absent) } }, or null when begin saved none. */
function load(root, id) {
  try { return JSON.parse(fs.readFileSync(savedFile(root, id), 'utf8')); }
  catch (e) { if (e.code === 'ENOENT') return null; throw e; }
}

function drop(root, id, currentOnly = false) {
  try { fs.rmSync(currentOnly ? fileOf(root, id) : savedFile(root, id), { force: true }); }
  catch (e) { console.error('Could not remove the baseline: ' + e.message); }
}

/** The text a file had at begin, given its text now and in the baseline commit ('' when absent). */
function textAtBegin(baseline, name, now, inCommit) {
  if (!baseline || !(name in baseline.changed)) return inCommit;
  const kept = baseline.changed[name];
  if (kept === null) return '';
  if (typeof kept === 'string') return kept;
  return sha1(now) === kept.sha1 ? now : inCommit;
}

module.exports = { ensureCache, capture, load, drop, textAtBegin, lfsUnchanged, BOARD };
