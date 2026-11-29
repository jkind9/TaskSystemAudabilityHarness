'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const Module = require('node:module');
const protocol = require('./four-protocol.json');
const { archiveCandidate, candidateStartupValid, fullCommit, installCandidateAdapter } = require('./four-profile.cjs');

const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const sha256 = file => require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex');

function controllerHashes() {
  return fs.readdirSync(__dirname).filter(name => /^four-.*\.(?:cjs|json)$/.test(name)).sort()
    .map(name => [name, sha256(path.join(__dirname, name))]);
}

function argumentsOf(args) {
  const values = {};
  for (let i = 0; i < args.length; i++) {
    if (!args[i].startsWith('--') || !args[i + 1]) throw new Error('Use --candidate SHA [--repo PATH] [--native-stage PATH] [--stage PATH]');
    values[args[i].slice(2)] = args[++i];
  }
  if (!fullCommit(values.candidate)) throw new Error('--candidate requires a full 40-character commit SHA');
  return values;
}

async function hookProbe(e2e, candidate, stage, tools) {
  const installed = installCandidateAdapter(e2e, candidate);
  const coding = require(path.join(e2e, 'coding-profile.cjs'));
  const file = path.join(e2e, 'probe.cjs');
  const probe = new Module(file, module);
  probe.filename = file;
  probe.paths = Module._nodeModulePaths(e2e);
  const lookup = probe.require.bind(probe);
  // Supply the fourth profile to the original observer. Its native process, dummy endpoint and checks stay intact.
  probe.require = name => name === './coding-profile.cjs' ? { ...coding,
    makeStudyProfile: (setup, dir) => installed.profile.makeProfile(setup, dir),
    studyStartupChecks: (setup, init, events, profile) => ({ candidateProfile: candidateStartupValid(profile, init, events, { ...candidate, startupChecks: coding }) }),
  } : lookup(name);
  probe._compile(fs.readFileSync(file, 'utf8'), file);
  const dir = path.join(stage, 'rehearsal'), canary = path.join(dir, 'private-canary');
  fs.mkdirSync(dir);
  fs.writeFileSync(canary, 'candidate private rehearsal marker\n', { flag: 'wx' });
  const result = await probe.exports.observe(dir, 'candidate', tools, canary);
  if (!result.passed) throw new Error('Native candidate offline startup failed: ' + JSON.stringify({ checks: result.checks, startup: result.startup }));
  const events = path.join(dir, result.receipts, 'worker.events.jsonl');
  return { checks: result.checks, startup: result.startup, eventsSha256: sha256(events),
    dispatcherSha256: sha256(path.join(dir, 'candidate', 'worker', 'harness', 'tools', 'dispatch.cjs')) };
}

async function prepare(args) {
  const options = argumentsOf(args), repository = path.resolve(options.repo || path.resolve(__dirname, protocol.candidateRepository));
  const nativeStage = path.resolve(options['native-stage'] || protocol.nativeStage);
  const nativePointer = read(path.resolve(__dirname, '../../private/study8-day-20261129-stage.json'));
  if (path.resolve(nativePointer.stage) !== nativeStage || sha256(path.join(nativeStage, 'frozen.json')) !== nativePointer.manifest) {
    throw new Error('Native study stage or frozen manifest differs from the recorded stage');
  }
  const ready = read(path.join(nativeStage, 'readiness.json'));
  if (!ready.passed || !ready.tools?.node || !ready.tools?.launcher) throw new Error('Native no-model readiness is missing or failed');
  const stageName = protocol.id + '-stage-' + options.candidate.slice(0, 12);
  const stage = path.resolve(options.stage || path.join(path.dirname(nativeStage), stageName));
  if (path.dirname(stage) !== path.resolve(path.dirname(nativeStage)) ||
      path.basename(stage) !== stageName) throw new Error('Prepared stage must be the candidate-specific child of C:/tmp/h6');
  if (fs.existsSync(stage)) throw new Error('Refusing to reuse a prepared stage: ' + stage);
  fs.mkdirSync(stage, { recursive: false });
  const createdStage = true;
  let candidate;
  try {
    candidate = archiveCandidate(repository, options.candidate, path.join(stage, 'candidate'));
    const nativeRoot = path.join(stage, 'native');
    fs.mkdirSync(path.join(nativeRoot, 'follow-up'), { recursive: true });
    fs.cpSync(path.join(nativeStage, 'follow-up', 'study-006'), path.join(nativeRoot, 'follow-up', 'study-006'), { recursive: true, errorOnExist: true });
    fs.cpSync(path.join(nativeStage, 'readiness.json'), path.join(nativeRoot, 'readiness.json'), { errorOnExist: true });
    const e2e = path.join(nativeRoot, 'follow-up', 'study-006', 'e2e');
    const hook = await hookProbe(e2e, candidate, stage, ready.tools);
    const manifest = { protocol: protocol.id, nativeStage: nativeRoot, nativeManifest: nativePointer.manifest,
      controller: controllerHashes(),
      candidate: { revision: candidate.revision, files: candidate.files, rows: candidate.rows, filesSha256: candidate.filesSha256,
        dispatcherSha256: candidate.rows.find(([file]) => file === 'tools/dispatch.cjs')?.[1] || null },
      noModelHookProbe: hook, preparedAt: new Date().toISOString() };
    fs.writeFileSync(path.join(stage, 'four-readiness.json'), JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' });
    console.log(JSON.stringify({ ready: true, stage, revision: candidate.revision, files: candidate.files,
      filesSha256: candidate.filesSha256, hook: hook.checks, dispatcherSha256: hook.dispatcherSha256 }, null, 2));
    return manifest;
  } catch (error) {
    if (createdStage && path.dirname(stage) === path.resolve(path.dirname(nativeStage)) &&
        path.basename(stage) === stageName) fs.rmSync(stage, { recursive: true, force: true });
    throw error;
  }
}

async function main(args) {
  const launcher = read(path.join(protocol.nativeStage, 'readiness.json')).tools.launcher;
  if (args.at(-1) !== '--inside') {
    execFileSync(launcher, ['headless', '', '', __dirname, process.execPath, __filename, ...args, '--inside'], { stdio: 'inherit', windowsHide: true });
    return;
  }
  const proof = execFileSync(launcher, ['proof'], { encoding: 'utf8', windowsHide: true }).trim();
  if (process.env.STUDY6_HEADLESS !== '1' || proof !== 'non-interactive') throw new Error('Candidate preflight requires the native isolated desktop');
  return prepare(args.slice(0, -1));
}
if (require.main === module) main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { controllerHashes, hookProbe, prepare };
