'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { workingFiles, headFiles } = require('../checks/gitread.cjs');
const { BOARD } = require('../checks/baseline.cjs');
const { section, tasks, filesOf, globMatch, field, readText } = require('./lean-board.js');
const { safePath, safeRelative } = require('./result-shapes.js');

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
function gitInputs(root, observed) {
  const present = observed.filter(([, id]) => id).map(([name]) => name);
  const blobs = git(root, ['hash-object', '--', ...present]);
  if (blobs.length !== present.length) throw new Error('Git returned an incomplete input manifest.');
  const ids = new Map(present.map((name, i) => [name, blobs[i]]));
  return observed.map(([name]) => [name, ids.get(name) || null]);
}
function committed(root, row, head, taskRoot, card) {
  const { verified, path: receipt } = row.result;
  if (!matchesTree(verified, head) || digestOf(gitInputs(root, inputs(root, verified.scope))) !== verified.digest) return false;
  const record = tasks(taskRoot).find(t => t.folder === 'done' && t.id === row.task);
  if (!record) return false;
  const relative = file => portable(path.relative(root, file));
  const ledger = relative(path.join(taskRoot, 'results.jsonl'));
  const paths = [relative(record.path), relative(card), receipt];
  const blobs = git(root, ['hash-object', '--', ...paths]);
  if (!paths.every((name, index) => head.get(name) === blobs[index])) return false;
  if (!head.has(ledger) || !headFiles(root).read(ledger).split(/\r?\n/).includes(JSON.stringify(row))) return false;
  const names = fileNames(verified.scope, () => head.keys());
  return !git(root, ['--literal-pathspecs', 'diff', '--cached', '--name-only', 'HEAD', '--', ...names, ...paths, ledger]).length;
}

function describe(a, task, taskRoot) {
  const item = field(task.text, 'item');
  const invalid = item ? a.item?.toLowerCase() !== item.toLowerCase() || a.verdict !== 'adopted' : a.item || a.verdict;
  if (invalid || a.checked || a.result || !a.run[0]) {
    if (!item) throw new Error('Use finish --run node check.cjs for ordinary work.');
    throw new Error('Use finish --item <claimed coding item> --verdict adopted --run <program> [args].');
  }
  return { checked: display(a.run) + ' -> exit 0', result: path.join(taskRoot, 'checks', task.id + '.json') };
}

const output = require('./check-output.js');
function assertions(text) {
  const check = output.comparisons(text);
  return check?.problem ? null : check?.rows;
}

function failedAttempt(root, task, data, problem) {
  const name = task.id + '-' + require('node:crypto').randomUUID() + '.json';
  const file = path.join(path.dirname(task.path), '..', 'checks', name);
  save(file, root, data);
  const text = [data.stdout, data.stderr].filter(Boolean).join('\n');
  const details = problem || (text.length > 3000 ? text.slice(0, 1200) + '\n...\n' + text.slice(-1700) : text);
  const reason = data.error || data.signal || 'exit ' + data.exit;
  throw new Error('Check failed (' + reason + '). Task stays open.\n' + details.slice(0, 3020) +
    '\nFull check: ' + portable(path.relative(root, file)) + ' sha256 ' + hash(readText(file)));
}

function verifyTask({ root, taskRoot }, id) {
  const record = tasks(taskRoot).find(t => t.folder === 'done' && t.id === id);
  const text = record && readText(record.path);
  const match = text && section(text, 'Checked').match(/^- Evidence: (.+) sha256 ([0-9a-f]{64})$/m);
  if (!match) throw new Error('No verified ordinary check recorded for task ' + id + '.');
  const name = portable(path.relative(root, record.path));
  if (headFiles(root).files.get(name) !== git(root, ['hash-object', '--', name])[0] ||
      !delivered(root, match[1], match[2], id)) {
    throw new Error('Evidence is missing, uncommitted or stale. Check the current files before relying on it.');
  }
  return 'Task ' + id + ' matches the working files and the current commit.';
}

function delivered(root, name, sha, task) {
  const file = safePath(root, name, 'file');
  if (!file || hash(readText(file)) !== sha) return false;
  const data = JSON.parse(readText(file));
  const tree = headFiles(root).files;
  const current = inputs(root, data.scope);
  return (!task || task === data.task) && data.exit === 0 && !data.error && !data.item &&
    !!assertions(data.stdout) && tree.get(name) === git(root, ['hash-object', '--', name])[0] &&
    matchesTree(data, tree) && digestOf(gitInputs(root, current)) === data.digest;
}

const digestOf = pairs => hash(JSON.stringify(pairs));
function matchesTree({ scope, digest }, tree) {
  return digestOf(fileNames(scope, () => tree.keys()).map(name => [name, tree.get(name) || null])) === digest;
}

function save(file, root, data) {
  const dir = path.dirname(file);
  if (!safePath(root, portable(path.relative(root, path.dirname(dir))), 'directory')) throw new Error('Cannot verify the task board path.');
  fs.mkdirSync(dir, { recursive: true });
  if (!safePath(root, portable(path.relative(root, dir)), 'directory')) throw new Error('Cannot verify the evidence directory.');
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n', { flag: 'wx' });
}

function runCheck(root, task, argv, cwd = process.cwd(), prior, omissions) {
  const scope = scopeOf(task.text), before = inputs(root, scope);
  if (!before.some(([, digest]) => digest)) throw new Error('List the source and tests used by this check under files first.');
  const visible = new Set(workingFiles(root));
  if (before.some(([name, id]) => id && !visible.has(name))) throw new Error('An ignored input cannot be used for a public check.');
  const blobs = gitInputs(root, before), digest = digestOf(blobs);
  const where = portable(path.relative(root, cwd)) || '.';
  if (!field(task.text, 'item')) {
    const missing = before.find(([, id]) => !id);
    if (missing) throw new Error('Missing proof input ' + missing[0]);
    const script = portable(path.relative(root, path.resolve(cwd, argv[1] || '')));
    if (!before.some(([name, id]) => id && name === script)) throw new Error('List the proof script under files first.');
  }
  let data;
  if (prior) {
    const file = safePath(root, prior.path, 'file');
    const bytes = file && fs.readFileSync(file);
    if (!bytes || hash(bytes) !== prior.sha256) throw new Error('The earlier recorded check is missing or changed.');
    data = JSON.parse(bytes);
    if (data.exit !== 0 || data.task !== task.id || data.item !== field(task.text, 'item') ||
      prior.verified?.digest !== digest || data.cwd !== where || JSON.stringify(data.argv) !== JSON.stringify(argv) ||
      JSON.stringify(data.inputs) !== JSON.stringify(before)) throw new Error('The earlier receipt belongs to different inputs or a different command.');
  } else {
    const child = require('../checks/bounded.cjs').runBounded(argv[0], argv.slice(1), {
      cwd, timeout: 600000, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', windowsHide: true, maxBuffer: 16 * 1024 * 1024,
    });
    const item = field(task.text, 'item');
    data = { task: task.id, item, cwd: where, argv, exit: child.status, stdout: child.stdout, stderr: child.stderr,
      scope, digest, inputs: before, blobs, purpose: section(task.text, 'Goal'), omissions: omissions || 'Unspecified',
      error: child.error?.code, signal: child.signal };
    const result = output.inspect(data);
    if (!item) data.assertions = result?.problem ? null : result?.rows;
    const problem = result?.problem || (!item && !data.assertions && !child.status && 'Missing or failed assertion.');
    if (child.error || child.status !== 0 || problem) failedAttempt(root, task, data, problem);
    if (result?.counts) data.counts = result.counts;
  }
  return file => {
    if (readText(task.path) !== task.text || JSON.stringify(inputs(root, scope)) !== JSON.stringify(before) || digestOf(gitInputs(root, before)) !== digest) {
      throw new Error('The task or a claimed input changed during closure. Run the check on the new revision.');
    }
    if (!prior) save(file, root, data);
    return { scope, digest, ...(data.counts && { counts: data.counts }),
      ...(data.assertions && { comparisons: data.assertions.length }) };
  };
}

module.exports = { describe, runCheck, committed, delivered, verifyTask };
