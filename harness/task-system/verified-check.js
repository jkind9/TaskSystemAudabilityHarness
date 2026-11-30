'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync, spawnSync } = require('node:child_process');
const { workingFiles, headFiles } = require('../checks/gitread.cjs');
const { BOARD } = require('../checks/baseline.cjs');
const { filesOf, globMatch, field, readText } = require('./lean-board.js');
const { safePath, safeRelative } = require('./result-shapes.js');
const { writeAtomic } = require('./session-page.js');

const portable = name => name.replace(/\\/g, '/');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const windows = process.platform === 'win32';
function display(args) {
  const words = args.map(arg => /^[\w./:@=+-]+$/.test(arg) ? arg :
    "'" + (windows ? arg.replace(/['‘’]/g, c => c + c) : arg.replace(/'/g, "'\\''")) + "'");
  return (windows && words[0].startsWith("'") ? '& ' : '') + words.join(' ');
}

function scopeOf(text) {
  const declared = filesOf(text).map(name => safeRelative(portable(name).replace(/^\.\//, '')));
  if (declared.some(name => !name)) throw new Error('Verified checks need repository-relative file paths.');
  return declared;
}
function fileNames(declared, list) {
  const names = new Set(declared.filter(name => !name.includes('*')));
  const globs = declared.filter(name => name.includes('*'));
  if (globs.length) {
    const visible = list();
    if (visible.skipped?.length) throw new Error('Cannot verify file patterns while a project folder is unreadable.');
    for (const name of visible) if (!BOARD.test(name) && globs.some(pattern => globMatch(pattern, name))) names.add(name);
  }
  return [...names].sort();
}
function inputs(root, scope) {
  return fileNames(scope, () => workingFiles(root)).map(name => {
    const file = safePath(root, name, 'file');
    if (file) return [name, hash(fs.readFileSync(file))];
    if (!fs.lstatSync(path.join(root, name), { throwIfNoEntry: false })) return [name, null];
    throw new Error('Cannot verify the claimed input ' + name + '. List regular project files.');
  });
}

function git(root, args) {
  const r = spawnSync('git', args, { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', windowsHide: true });
  if (r.status !== 0) throw new Error('Git could not verify the coding inputs: ' + (r.error?.message || r.stderr.trim()));
  return r.stdout.trim().split(/\r?\n/).filter(Boolean);
}
function gitManifest(root, observed, write = false) {
  const present = observed.filter(([, id]) => id).map(([name]) => name);
  const blobs = git(root, ['hash-object', ...(write ? ['-w'] : []), '--', ...present]);
  if (blobs.length !== present.length) throw new Error('Git returned an incomplete input manifest.');
  const ids = new Map(present.map((name, i) => [name, blobs[i]]));
  return observed.map(([name]) => [name, ids.get(name) || null]);
}

// The public proof follows Git's clean filters. The local pass remains bound to the exact bytes the test read.
function publishInputs(root, blobs, data) {
  const working = data.workingInputs || data.inputs;
  const inputs = blobs.map(([name, oid], i) => {
    if (!oid) return [name, null];
    const bytes = fs.readFileSync(safePath(root, name, 'file'));
    if (hash(bytes) !== working[i][1]) throw new Error('A claimed input changed during closure: ' + name);
    const raw = createHash(oid.length === 64 ? 'sha256' : 'sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
    if (raw === oid) return working[i];
    const canonical = execFileSync('git', ['cat-file', 'blob', oid], { cwd: root, windowsHide: true, maxBuffer: Infinity });
    return [name, hash(canonical)];
  });
  return JSON.stringify(inputs) === JSON.stringify(working) ? data : { ...data, workingInputs: working, inputs };
}
function committed(root, result, head) {
  const { scope, digest } = result.verified;
  const matches = tree => hash(JSON.stringify(fileNames(scope, () => tree.keys()).map(name => [name, tree.get(name) || null]))) === digest;
  if (matches(head)) return true;
  if (!result.blob) return false;
  const [introduced] = git(root, ['log', '-1', '--format=%H', '--', result.path]);
  if (!introduced) return false;
  const proves = rev => {
    const files = headFiles(root, rev).files;
    return files.get(result.path) === result.blob && matches(files);
  };
  return proves(introduced) || git(root, ['rev-list', introduced + '..HEAD', '--', ...scope]).some(proves);
}

function describe(a, task, taskRoot) {
  const item = field(task.text, 'item');
  if (!item || a.item?.toLowerCase() !== item.toLowerCase() || a.verdict !== 'adopted' || a.checked || a.result || !a.run[0]) {
    throw new Error('Use finish --item <claimed coding item> --verdict adopted --run <program> [args].');
  }
  return { checked: display(a.run) + ' -> exit 0', result: path.join(taskRoot, 'checks', task.id + '.json') };
}

// Full check output stays in the local git folder, never in a commit; the model reads a short result and the path.
function localFile(root, name) {
  const folder = path.resolve(root, git(root, ['rev-parse', '--git-path', 'fyld-checks'])[0]);
  fs.mkdirSync(folder, { recursive: true });
  return path.join(folder, name);
}
const TAIL_LINES = 12;
function failure(root, task, cwd, child) {
  const log = localFile(root, task.id + '.log'), output = [child.stdout, child.stderr].filter(Boolean).join('\n');
  fs.writeFileSync(log, output);
  const tail = output.trimEnd().split(/\r?\n/).slice(-TAIL_LINES).join('\n');
  return new Error('Check failed (' + (child.signal || 'exit ' + child.status) + '). Task stays open. Full output: ' +
    portable(path.relative(cwd, log)) + '\n' + tail);
}
/** A pass on these exact inputs, kept until closure so a refused finish does not run the check again. */
function cachedPass(file, digest, where, argv, before) {
  let saved;
  try { saved = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
  const same = saved.digest === digest && saved.data?.cwd === where && JSON.stringify(saved.data.argv) === JSON.stringify(argv) &&
    JSON.stringify(saved.data.inputs) === JSON.stringify(before);
  return same ? saved.data : null;
}

function runCheck(root, task, argv, cwd = process.cwd(), prior) {
  const scope = scopeOf(task.text), before = inputs(root, scope);
  if (!before.some(([, digest]) => digest)) throw new Error('List the source and tests used by this check under files first.');
  const digest = hash(JSON.stringify(gitManifest(root, before)));
  const where = portable(path.relative(root, cwd)) || '.';
  const passFile = localFile(root, task.id + '.pass.json');
  let data, reused = false;
  if (prior) {
    const file = safePath(root, prior.path, 'file');
    const bytes = file && fs.readFileSync(file);
    if (!bytes || hash(bytes) !== prior.sha256) throw new Error('The earlier recorded check is missing or changed.');
    data = JSON.parse(bytes);
    if (prior.verified?.digest !== digest || data.cwd !== where || JSON.stringify(data.argv) !== JSON.stringify(argv) ||
      JSON.stringify(data.workingInputs || data.inputs) !== JSON.stringify(before)) throw new Error('The earlier receipt belongs to different inputs or a different command.');
  } else if ((data = cachedPass(passFile, digest, where, argv, before))) {
    reused = true;
  } else {
    const child = spawnSync(argv[0], argv.slice(1), {
      cwd, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', windowsHide: true, maxBuffer: 16 * 1024 * 1024,
    });
    if (child.error) throw child.error;
    if (child.status !== 0) { fs.rmSync(passFile, { force: true }); throw failure(root, task, cwd, child); }
    data = { task: task.id, item: field(task.text, 'item'), cwd: where, argv, exit: child.status, stdout: child.stdout, stderr: child.stderr, inputs: before };
    fs.writeFileSync(passFile, JSON.stringify({ digest, data }));
  }
  const save = file => {
    const blobs = gitManifest(root, before, !prior);
    if (readText(task.path) !== task.text || JSON.stringify(inputs(root, scope)) !== JSON.stringify(before) || hash(JSON.stringify(blobs)) !== digest) {
      throw new Error('The task or a claimed input changed during closure. Run the check on the new revision.');
    }
    const board = path.dirname(path.dirname(file)), dir = path.dirname(file);
    if (!safePath(root, portable(path.relative(root, board)), 'directory')) throw new Error('Cannot verify the task board path.');
    fs.mkdirSync(dir, { recursive: true });
    if (!safePath(root, portable(path.relative(root, dir)), 'directory')) throw new Error('Cannot verify the evidence directory.');
    if (!prior) writeAtomic(file, JSON.stringify(publishInputs(root, blobs, data), null, 2) + '\n');
    fs.rmSync(passFile, { force: true });
    return { scope, digest };
  };
  save.reused = reused;
  return save;
}

/** The existing files a task claims, globs expanded, board files left out. */
const claimedFiles = (root, text) => fileNames(scopeOf(text), () => workingFiles(root));

module.exports = { describe, runCheck, committed, claimedFiles };
