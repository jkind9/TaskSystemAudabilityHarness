'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');

const hash = data => createHash('sha256').update(data).digest('hex');

function treeManifest(root) {
  const rows = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name), relative = path.relative(root, file).replaceAll('\\', '/');
      if (entry.isSymbolicLink()) throw new Error('Candidate harness contains a symlink: ' + relative);
      if (entry.isDirectory()) walk(file);
      else if (entry.isFile()) rows.push([relative, hash(fs.readFileSync(file))]);
    }
  }
  walk(root);
  rows.sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
  return { files: rows.length, filesSha256: hash(JSON.stringify(rows)), rows };
}

function fullCommit(value) {
  return /^[0-9a-f]{40}$/.test(value);
}

function treeMatches(root, expected) {
  return expected.rows.every(([relative, digest]) => {
    const file = path.join(root, ...relative.split('/'));
    return fs.existsSync(file) && fs.statSync(file).isFile() && hash(fs.readFileSync(file)) === digest;
  });
}

function archiveCandidate(repository, revision, destination, tar = 'tar.exe') {
  if (!fullCommit(revision)) throw new Error('Candidate must be pinned by a full commit SHA');
  const resolved = execFileSync('git', ['-C', repository, 'rev-parse', revision + '^{commit}'], { encoding: 'utf8', windowsHide: true }).trim();
  if (resolved !== revision) throw new Error('Candidate revision is not an immutable commit');
  fs.mkdirSync(destination, { recursive: true });
  const archive = path.join(path.dirname(destination), 'candidate-harness.tar');
  execFileSync('git', ['-C', repository, 'archive', '--format=tar', '-o', archive, revision, 'harness'], { windowsHide: true });
  execFileSync(tar, ['-xf', archive, '-C', destination], { windowsHide: true });
  fs.rmSync(archive);
  const root = path.join(destination, 'harness');
  const manifest = treeManifest(root);
  return { revision, root, ...manifest };
}

function rewriteCandidateHooks(home, harness) {
  const file = path.join(home, '.claude', 'settings.json');
  const settings = JSON.parse(fs.readFileSync(file, 'utf8'));
  let startupHooks = 0;
  for (const [event, groups] of Object.entries(settings.hooks || {})) for (const group of groups) {
    for (const hook of group.hooks || []) {
      if (hook.type !== 'command') continue;
      const match = /^node "([^"]+\\tools\\dispatch\.cjs|[A-Za-z]:\/[^\"]+\/tools\/dispatch\.cjs)" claude (\w+)$/.exec(hook.command);
      if (!match || match[2] !== event) throw new Error('Unexpected candidate hook command for ' + event);
      hook.command = 'node "' + path.join(harness, 'tools', 'dispatch.cjs') + '" claude ' + event;
      if (event === 'SessionStart') startupHooks++;
    }
  }
  if (startupHooks !== 1) throw new Error('Candidate must declare exactly one SessionStart hook');
  fs.writeFileSync(file, JSON.stringify(settings, null, 2) + '\n');
  return { file, startupHooks };
}

function makeCandidateProfile(base, candidate, dir) {
  const stock = base.makeProfile('stock', dir);
  const harness = path.join(dir, 'harness');
  fs.cpSync(candidate.root, harness, { recursive: true, errorOnExist: true });
  if (!treeMatches(harness, candidate)) throw new Error('Candidate harness changed while copying');
  base.must(process.execPath, [path.join(harness, 'tools', 'install.cjs'), stock.home, path.join(dir, 'installation.json')], {
    env: base.cleanEnv({ HOME: stock.home, USERPROFILE: stock.home }),
  });
  const hooks = rewriteCandidateHooks(stock.home, harness);
  return { ...stock, setup: 'candidate', revision: candidate.revision, harness,
    task: path.join(harness, 'task-system', 'task.js'), candidateTreeSha256: candidate.filesSha256, hooks };
}

function candidateStartupValid(profile, init, events, expected) {
  if (profile.setup !== 'candidate' || profile.revision !== expected.revision ||
      profile.candidateTreeSha256 !== expected.filesSha256 || !treeMatches(profile.harness, expected)) return false;
  const settings = JSON.parse(fs.readFileSync(path.join(profile.home, '.claude', 'settings.json'), 'utf8'));
  const commands = (settings.hooks?.SessionStart || []).flatMap(group => group.hooks || []).filter(hook => hook.type === 'command');
  const dispatcher = path.join(profile.harness, 'tools', 'dispatch.cjs');
  if (commands.length !== 1 || path.basename(commands[0].command).toLowerCase() !== 'node.exe' ||
      JSON.stringify(commands[0].args) !== JSON.stringify([dispatcher, 'claude', 'SessionStart'])) return false;
  const instructionFile = path.join(profile.home, '.claude', 'CLAUDE.md');
  const instructionSha = hash(fs.readFileSync(instructionFile));
  const receipts = events.filter(event => event.subtype === 'hook_response' && event.hook_event === 'SessionStart' && event.hook_name === 'SessionStart:startup');
  const inventory = expected.startupChecks.studyStartupChecks('everyday', init, events,
    { ...profile, setup: 'everyday' });
  delete inventory.revision;
  return Object.values(inventory).every(Boolean) && receipts.length === 1 && receipts[0].exit_code === 0 &&
    receipts[0].outcome === 'success' && String(receipts[0].stdout || '').includes('instructions SHA256 ' + instructionSha);
}

function installCandidateAdapter(e2e, candidate) {
  const profile = require(path.join(e2e, 'profile.cjs'));
  const day = require(path.join(e2e, 'day.cjs'));
  const original = profile.makeProfile;
  profile.makeProfile = (setup, dir) => setup === 'candidate' ? makeCandidateProfile(profile, candidate, dir) : original(setup, dir);
  const validProfile = day.validProfile;
  day.validProfile = (config, init, hooks, current, startup) => config.setup === 'candidate' ?
    candidateStartupValid(current, init, hooks, { ...candidate, startupChecks: require(path.join(e2e, 'coding-profile.cjs')) }) :
    validProfile(config, init, hooks, current, startup);
  return { profile, day };
}

module.exports = { archiveCandidate, candidateStartupValid, fullCommit, installCandidateAdapter, makeCandidateProfile, treeManifest, treeMatches };
