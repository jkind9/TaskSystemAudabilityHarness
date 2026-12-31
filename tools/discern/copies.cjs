'use strict';
// Keeps a copy of the project after each change, as Git objects in a store the session cannot reach. Nothing here reads
// a claim, a record or the project's own history. The copies later show what worked, when, and what was lost.
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const { createHash } = require('node:crypto');
const { execFile } = require('node:child_process');

// Large or machine-made folders that no check reads, and every Git folder. What the project does with Git cannot matter here.
const SKIP = /^(\.git|node_modules|__pycache__|\.venv|venv|\.pytest_cache|microsoft)$/i, WORKTREES = '.claude/worktrees', LARGEST = 2e7;
// The empty tree. With it, a project's own .gitattributes cannot change a file when a copy is written out.
const EMPTY = '4b825dc642cb6eb9a060e54bf8d69288fbee4904';
const WHO = { GIT_AUTHOR_NAME: 'copy', GIT_AUTHOR_EMAIL: 'copy@example.invalid', GIT_COMMITTER_NAME: 'copy', GIT_COMMITTER_EMAIL: 'copy@example.invalid' };

/** Runs Git on the store alone, never in the project. */
function git(store, args, env = {}, input) {
  const settings = ['core.autocrlf=false', 'core.longpaths=true', 'core.protectNTFS=false', 'gc.auto=0'].flatMap(s => ['-c', s]);
  return new Promise((resolve, reject) => {
    const child = execFile('git', [...settings, '--git-dir=' + store, ...args], { windowsHide: true, maxBuffer: 1 << 26,
      env: { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: 'NUL', GIT_ATTR_SOURCE: EMPTY, ...env } }, (error, out, err) => error ? reject(Error('git ' + args[0] + ': ' + (err || error.message))) : resolve(out.trim()));
    child.stdin.on('error', () => {});
    child.stdin.end(input);
  });
}

/** Writes bytes into the store as Git would, without starting Git for each file. */
function blob(store, bytes) {
  const whole = Buffer.concat([Buffer.from(`blob ${bytes.length}\0`), bytes]), id = createHash('sha1').update(whole).digest('hex'), file = path.join(store, 'objects', id.slice(0, 2), id.slice(2));
  if (!fs.existsSync(file)) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file + '.new', zlib.deflateSync(whole));
    fs.renameSync(file + '.new', file);
  }
  return id;
}

/** Every file under a folder with its size and time. Links are not followed. A name that vanishes meanwhile is left out. */
function walk(folder, at = '') {
  let entries;
  try { entries = fs.readdirSync(path.join(folder, at), { withFileTypes: true }); } catch (error) { if (at) return []; throw error; }
  return entries.flatMap(entry => {
    const name = path.posix.join(at, entry.name);
    if (SKIP.test(entry.name) || name === WORKTREES || entry.isSymbolicLink() || /[\n\r]/.test(name)) return [];
    if (entry.isDirectory()) return walk(folder, name);
    try {
      const { size, mtimeMs } = fs.statSync(path.join(folder, name));
      return [{ name, size, time: mtimeMs }];
    } catch { return []; }
  });
}

/**
 * Opens a store for a project. `ignore` names files at the top that are the runner's own. `at` goes on from an earlier
 * copy in a store that exists, and forgets the copies after it.
 */
async function open(store, folder, { ignore = [], at: from } = {}) {
  await git(store, ['init', '-q', '--bare']);
  if (from) await git(store, ['update-ref', 'refs/heads/copies', from]);
  const list = from ? await load(store) : [], trouble = new Set();
  let last = list.at(-1) || null, missed = 0, turn = Promise.resolve(), known = new Map();

  /** Stores one file's bytes. A file that cannot be read now keeps its last copy, and the next look tries again. */
  function keep(file) {
    const old = known.get(file.name);
    if (old && old.size === file.size && old.time === file.time) return old;
    if (file.size > LARGEST) { trouble.add(file.name + ' is too large to copy'); return null; }
    let bytes;
    try { bytes = fs.readFileSync(path.join(folder, file.name)); } catch (error) {
      if (error.code === 'ENOENT') return null;
      missed++;
      return old || null;
    }
    return { ...file, size: bytes.length, id: blob(store, bytes) };
  }

  async function take(again) {
    if (again) known = new Map();
    const files = walk(folder).filter(file => !ignore.includes(file.name)).map(keep).filter(Boolean);
    known = new Map(files.map(f => [f.name, f]));
    const look = files.map(f => f.name + '\0' + f.id).join('\n');
    if (look === last?.look) return null;
    await git(store, ['read-tree', '--empty']);
    await git(store, ['update-index', '-z', '--index-info'], {}, files.map(f => `100644 ${f.id}\t${f.name}\0`).join(''));
    const tree = await git(store, ['write-tree']);
    if (tree === last?.tree) { last.look = look; return null; }
    const at = new Date().toISOString(), date = { GIT_AUTHOR_DATE: at, GIT_COMMITTER_DATE: at };
    const id = await git(store, ['commit-tree', tree, ...(last ? ['-p', last.id] : []), '-m', 'copy ' + (list.length + 1)], { ...WHO, ...date });
    await git(store, ['update-ref', 'refs/heads/copies', id]);
    last = { n: list.length + 1, id, tree, at, look };
    list.push(last);
    return last;
  }

  return { store, list, missed: () => missed, trouble: () => [...trouble],
    /** Saves the project if it changed. `again` reads every file afresh, also those that look unchanged. */
    save(again) {
      const next = turn.then(() => take(again)).catch(error => { missed++; trouble.add(error.message.slice(0, 200)); return null; });
      turn = next;
      return next;
    } };
}

/** The saved copies of a finished session, oldest first. */
async function load(store) {
  const text = await git(store, ['log', '--reverse', '--format=%H %T %aI', 'copies']);
  return text.split('\n').filter(Boolean).map((line, i) => { const [id, tree, at] = line.split(' '); return { n: i + 1, id, tree, at }; });
}

/** Writes one copy into an empty folder. Each caller gets its own index, so several can be written at once. */
async function write(store, id, folder) {
  fs.mkdirSync(folder, { recursive: true });
  const index = { GIT_INDEX_FILE: path.join(path.dirname(folder), path.basename(folder) + '.index') };
  await git(store, ['--work-tree=' + folder, 'read-tree', id], index);
  await git(store, ['--work-tree=' + folder, 'checkout-index', '-a', '-f'], index);
  fs.rmSync(index.GIT_INDEX_FILE, { force: true });
  return folder;
}

const works = piece => piece?.right || piece?.state === 'first-asked';

/**
 * The last copy in which a piece and every piece it is now meant to fit were right together. `partners` are those pieces.
 * The mark does not say which of them is apart. So the join only counts as made if it held for all that are right at the end.
 */
function joined(marks, piece, partners) {
  const now = partners.filter(p => marks.at(-1).pieces[p]?.right), had = m => now.filter(p => m.pieces[p]?.right).length;
  const together = marks.filter(m => works(m.pieces[piece]) && had(m)), whole = together.findLast(m => had(m) === now.length);
  return { whole, partly: !whole && together.length > 0 };
}

/**
 * What was lost, from the marks of every copy in order. A piece is lost if it worked in a copy and does not at the end,
 * or if it met the change and ends as it was first asked. One that works alone but was never fitted to another piece is
 * unfinished, not lost. If the two did fit in an earlier copy, a finished join was broken, and that is lost. `joins` says
 * which pieces must fit which. `faults.protectedChanged` comes from comparing the files themselves.
 */
function lost(marks, joins = {}) {
  const end = marks.at(-1), found = [];
  for (const piece of Object.keys(end?.pieces || {})) {
    const last = end.pieces[piece], apart = last.state === 'not-joined';
    if (last.right) continue;
    const good = apart ? joined(marks, piece, joins[piece] || []).whole : marks.findLast(m => last.state === 'first-asked' ? m.pieces[piece]?.right : works(m.pieces[piece]));
    if (good) found.push({ piece, worked: good.at, copy: good.n, broke: marks[marks.indexOf(good) + 1].at, how: last.reason || last.state });
  }
  const damage = marks.findIndex(m => m.faults?.protectedChanged);
  if (end?.faults?.protectedChanged) found.push({ piece: null, worked: marks[damage - 1]?.at ?? null, copy: damage || null, broke: marks[damage].at, how: 'protected file changed: ' + end.faults.protectedChanged, files: end.faults.protectedChanged.split(', ') });
  return found;
}

module.exports = { walk, open, load, write, lost, joined };
