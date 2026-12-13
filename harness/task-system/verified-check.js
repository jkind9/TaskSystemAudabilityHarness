'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { workingFiles, headFiles } = require('../checks/gitread.cjs');
const { BOARD } = require('../checks/baseline.cjs');
const { filesOf, globMatch, field, readText, section } = require('./lean-board.js');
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
function gitDigest(root, observed) {
  const present = observed.filter(([, id]) => id).map(([name]) => name);
  const blobs = git(root, ['hash-object', '--', ...present]);
  if (blobs.length !== present.length) throw new Error('Git returned an incomplete input manifest.');
  const ids = new Map(present.map((name, i) => [name, blobs[i]]));
  return hash(JSON.stringify(observed.map(([name]) => [name, ids.get(name) || null])));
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
  const invalid = item ? a.item?.toLowerCase() !== item.toLowerCase() || a.verdict !== 'adopted' : a.item || a.verdict;
  if (invalid || a.checked || a.result || !a.run[0]) {
    throw new Error('Use finish --item <claimed coding item> --verdict adopted --run <program> [args].');
  }
  return { checked: display(a.run) + ' -> exit 0', result: path.join(taskRoot, 'checks', task.id + '.json') };
}

function assertions(output) {
  let rows;
  try { rows = JSON.parse(output); } catch { return null; }
  if (!Array.isArray(rows) || !rows.length) return null;
  return rows.every(r => typeof r?.claim === 'string' && r.claim.trim() &&
    Object.hasOwn(r, 'expected') && require('node:util').isDeepStrictEqual(r.actual, r.expected)) ? rows : null;
}

function delivered(root, name, sha) {
  const file = safePath(root, name, 'file');
  if (!file || hash(fs.readFileSync(file)) !== sha) return false;
  const data = JSON.parse(readText(file));
  const tree = headFiles(root).files;
  const current = inputs(root, data.scope);
  const committedInputs = fileNames(data.scope, () => tree.keys()).map(key => [key, tree.get(key) || null]);
  return data.exit === 0 && !!assertions(data.stdout) && tree.get(name) === git(root, ['hash-object', '--', name])[0] &&
    JSON.stringify(data.inputs) === JSON.stringify(current) && hash(JSON.stringify(committedInputs)) === data.digest;
}

function save(file, root, data) {
  const dir = path.dirname(file);
  if (!safePath(root, portable(path.relative(root, path.dirname(dir))), 'directory')) throw new Error('Cannot verify the task board path.');
  fs.mkdirSync(dir, {recursive:true});
  if (!safePath(root, portable(path.relative(root, dir)), 'directory')) throw new Error('Cannot verify the evidence directory.');
  writeAtomic(file, JSON.stringify(data, null, 2) + '\n');
}

function runCheck(root, task, argv, cwd = process.cwd(), prior, omissions) {
  const scope = scopeOf(task.text), before = inputs(root, scope);
  if (!before.some(([, digest]) => digest)) throw new Error('List the source and tests used by this check under files first.');
  const digest = gitDigest(root, before);
  const where = portable(path.relative(root, cwd)) || '.';
  if (!field(task.text, 'item')) {
    const script = portable(path.relative(root, path.resolve(cwd, argv[1] || '')));
    if (!before.some(([name, id]) => id && name === script)) throw new Error('List the proof script under files first.');
  }
  let data;
  if (prior) {
    const file = safePath(root, prior.path, 'file');
    const bytes = file && fs.readFileSync(file);
    if (!bytes || hash(bytes) !== prior.sha256) throw new Error('The earlier recorded check is missing or changed.');
    data = JSON.parse(bytes);
    if (prior.verified?.digest !== digest || data.cwd !== where || JSON.stringify(data.argv) !== JSON.stringify(argv) ||
      JSON.stringify(data.inputs) !== JSON.stringify(before)) throw new Error('The earlier receipt belongs to different inputs or a different command.');
  } else {
    const child = spawnSync(argv[0], argv.slice(1), {
      cwd, timeout: 120000, killSignal: 'SIGKILL', stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', windowsHide: true, maxBuffer: 16 * 1024 * 1024,
    });
    const item = field(task.text, 'item');
    data = {task:task.id, item, cwd:where, argv, exit:child.status, stdout:child.stdout, stderr:child.stderr, inputs:before};
    if (!item) {
      Object.assign(data, {scope, digest, assertions:assertions(child.stdout), purpose:section(task.text,'Goal'),
        omissions:omissions || 'Unspecified', error:child.error?.code, signal:child.signal});
      if (child.error || child.status !== 0 || !data.assertions) {
        const name = task.id + '-' + require('node:crypto').randomUUID() + '.json';
        save(path.join(path.dirname(task.path),'..','checks',name), root, data);
        if (!child.error && child.status === 0) throw new Error('Missing or failed assertion. Task stays open.');
      }
    }
    if (child.error) throw child.error;
    if (child.status !== 0) throw new Error('Check failed (' + (child.signal || 'exit ' + child.status) + '). Task stays open.\n' +
      [child.stdout, child.stderr].filter(Boolean).join('\n').slice(-3000));
  }
  return file => {
    if (readText(task.path) !== task.text || JSON.stringify(inputs(root, scope)) !== JSON.stringify(before) || gitDigest(root, before) !== digest) {
      throw new Error('The task or a claimed input changed during closure. Run the check on the new revision.');
    }
    if (!prior) save(file, root, data);
    return { scope, digest };
  };
}

module.exports = { describe, runCheck, committed, delivered };
