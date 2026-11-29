'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const spec = require('./protocol.json');
const seven = require('../study-007/coding.cjs');
const pins = require('../study-007/trials.json');

const repo = path.resolve(__dirname, '../..');
const scratch = 'C:\\tmp\\h6';
const native = 'follow-up/study-006';
const pointer = path.join(repo, 'private', spec.id + '-stage.json');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const hash = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const git = (...args) => execFileSync('git', args, { cwd: repo, encoding: 'utf8', windowsHide: true }).trim();
const write = (file, obj) => fs.writeFileSync(file, JSON.stringify(obj, null, 2) + '\n', { flag: 'wx' });

function replaceOnce(file, expected, replacement) {
  const source = fs.readFileSync(file, 'utf8');
  if (source.split(expected).length !== 2) throw new Error('Unexpected frozen source in ' + file);
  fs.writeFileSync(file, source.replace(expected, () => replacement));
}

function verifyDeployment() {
  const main = path.dirname(git('rev-parse', '--path-format=absolute', '--git-common-dir'));
  const installed = fs.realpathSync(path.join(os.homedir(), '.claude/task-system'));
  if (installed !== fs.realpathSync(path.join(main, 'harness/task-system')) ||
      git('-C', main, 'rev-parse', 'HEAD:harness') !== spec.harnessTree ||
      git('rev-parse', spec.deployed + ':harness') !== spec.harnessTree ||
      git('-C', main, 'status', '--porcelain', '--untracked-files=normal', '--', 'harness')) {
    throw new Error('The deployed checkout or installed task binding differs from the frozen harness');
  }
}

function driverHashes() {
  return Object.fromEntries(['prepare.cjs', 'day.cjs', 'cases.cjs', 'protocol.json'].map(name => [name, hash(path.join(__dirname, name))]));
}

function stage(dir) {
  const root = path.join(dir, native), e2e = path.join(root, 'e2e');
  const assets = path.join(root, 'study7-inputs'), legacy = path.join(root, 'study1');
  const archives = {};
  function extract(name, revision, sources, dest) {
    archives[name] = seven.extract(repo, revision, sources, dest, path.join(dir, name + '.tar'));
  }
  if (hash(seven.controlFile()) !== pins.controlsSha256) throw new Error('Historical input receipt has changed');
  const historical = read(seven.controlFile());
  extract('runner', spec.runner, [native], dir);
  const manifest = require(path.join(e2e, 'manifest.cjs'));
  const original = manifest.inputHashes();
  if (Object.keys(original).length !== Object.keys(historical.frozen.inputs).length ||
      Object.entries(original).some(([file, digest]) => historical.frozen.inputs[file] !== digest)) throw new Error('Original runner hash mismatch');
  extract('deployed', spec.deployed, ['harness'], assets);
  extract('peer', historical.copies.deployed.revision, ['harness'], path.join(assets, 'peer'));
  if (archives.peer.archiveSha256 !== historical.copies.deployed.archiveSha256) throw new Error('Peer fixture changed');
  extract('legacy', spec.deployed, ['protocol.json', 'experiments'], legacy);
  const prior = path.join(__dirname, '../study-007');
  execFileSync('git', ['apply', '--whitespace=nowarn', path.join(prior, 'runner.patch')], { cwd: dir, windowsHide: true });
  for (const [source, dest] of [['coding-profile.cjs', 'coding-profile.cjs'], ['campaign.cjs', 'study7-support.cjs'], ['probe.cjs', 'probe.cjs']]) {
    fs.copyFileSync(path.join(prior, source), path.join(e2e, dest));
  }
  write(path.join(e2e, 'trials.json'), { ...pins, candidate: spec.deployed });
  for (const name of ['day.cjs', 'cases.cjs']) fs.copyFileSync(path.join(__dirname, name), path.join(e2e, name));
  write(path.join(e2e, 'day-protocol.json'), spec);
  fs.appendFileSync(path.join(e2e, 'probe.cjs'), '\nObject.assign(module.exports, { observe, rehearseGrader });\n');
  fs.appendFileSync(path.join(e2e, 'scenarios.cjs'), '\nmodule.exports.readBlind = readBlind;\n');
  replaceOnce(path.join(e2e, 'headless.cjs'), 'const entries = {', "const entries = {\n  study8: path.join(__dirname, 'day.cjs'),");
  replaceOnce(path.join(e2e, 'campaign.cjs'), "require('./coding-profile.cjs').matchStudyStartup(config.setup, e, hooks, session.profile)",
    "require('./day.cjs').validProfile(config, e, hooks, session.profile, startup)");
  const protocolFile = path.join(root, 'protocol.json'), protocol = read(protocolFile);
  if (spec.model !== protocol.claude.model || spec.effort !== protocol.claude.effort) throw new Error('Claude settings differ');
  for (const task of read(path.join(legacy, 'protocol.json')).tasks) protocol.limits[task.id] = spec.extraCodingLimit;
  fs.writeFileSync(protocolFile, JSON.stringify(protocol, null, 2) + '\n');
  const plugin = require(path.join(e2e, 'retest.cjs')).upstream;
  if (plugin.commit !== spec.superpowers || hash(path.join(scratch, 'copies', plugin.archive)) !== plugin.sha256 ||
      hash(path.join(scratch, 'bin/claude.exe')) !== protocol.claude.sha256 ||
      hash(path.join(scratch, 'rg-9d694d44/rg.exe')) !== pins.rgSha256) throw new Error('Pinned executable or plugin changed');
  return { stage: dir, driver: driverHashes(), originalInputCount: Object.keys(original).length, archives,
    nativeInputs: manifest.inputHashes(), plugin, cli: protocol.claude.sha256, rg: pins.rgSha256 };
}

function headless(dir, action) {
  const env = { ...process.env, PATH: path.join(scratch, 'rg-9d694d44') + path.delimiter + process.env.PATH };
  execFileSync(process.execPath, [path.join(dir, native, 'e2e/headless.cjs'), 'study8', action],
    { cwd: dir, stdio: 'inherit', env, windowsHide: true });
}

function main(action) {
  if (!['prepare', 'run'].includes(action) || process.argv.length !== 3) throw new Error('Use prepare or run');
  verifyDeployment();
  if (action === 'prepare') {
    const dir = fs.mkdtempSync(path.join(scratch, 'study8-stage-'));
    const frozen = stage(dir);
    write(path.join(dir, 'frozen.json'), frozen);
    console.log('Offline rehearsal ' + dir);
    headless(dir, 'prepare');
    fs.mkdirSync(path.dirname(pointer), { recursive: true });
    fs.writeFileSync(pointer, JSON.stringify({ stage: dir, manifest: hash(path.join(dir, 'frozen.json')) }) + '\n');
    return;
  }
  const { stage: dir, manifest } = read(pointer);
  if (path.dirname(dir) !== scratch || !path.basename(dir).startsWith('study8-stage-') ||
      hash(path.join(dir, 'frozen.json')) !== manifest || !read(path.join(dir, 'readiness.json')).passed ||
      JSON.stringify(driverHashes()) !== JSON.stringify(read(path.join(dir, 'frozen.json')).driver)) throw new Error('Rehearse these exact inputs first');
  headless(dir, 'run');
}

if (require.main === module) {
  try { main(process.argv[2]); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
