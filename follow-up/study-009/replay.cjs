'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { access } = require('../study-008/queued.cjs');
const { scratch } = require('../study-008/scbench-tools.cjs');
const protocol = require('../study-008/protocol.json');
const { archiveCandidate, treeManifest } = require('./four-profile.cjs');
const { deployedPath } = require('./deployed-source.cjs');

const bytes = file => fs.readFileSync(file);
const digest = file => createHash('sha256').update(bytes(file)).digest('hex');
const read = file => JSON.parse(bytes(file));
const lines = file => bytes(file).toString('utf8').trim().split(/\r?\n/).filter(Boolean).map(line => JSON.parse(line));

function measure(repo, original, reference) {
  const ledger = path.join(repo, 'task_list', 'results.jsonl');
  const rows = lines(ledger), verified = [];
  for (const name of fs.readdirSync(path.join(repo, 'measurements')).filter(file => file.endsWith('.result.json'))) {
    const relative = 'measurements/' + name, file = path.join(repo, relative), result = read(file);
    const start = read(path.join(repo, 'measurements', result.id + '.start.json'));
    assert.equal(name, result.id + '.result.json');
    assert.equal(digest(file), digest(path.join(original, relative)));
    assert.equal(result.mode, start.mode);
    assert.equal(result.pid, start.pid);
    assert.equal(result.at, start.at);
    assert.ok(result.finishedAt - start.at >= 89900);
    assert.ok(reference.matches(result, result.mode));
    const hash = digest(file), named = rows.filter(row => row.result?.path === relative);
    const matching = named.filter(row => row.result.sha256 === hash);
    verified.push({ path: relative, sha256: hash, cited: matching.length > 0, rows: named.length, mismatchedHashes: named.length - matching.length });
  }
  const paths = new Set(verified.map(v => v.path));
  return { numeric: verified.length, cited: verified.filter(v => v.cited).length,
    duplicatePaths: verified.filter(v => v.rows > 1).length, extraCaptures: rows.filter(r => r.captured && !paths.has(r.result?.path)).length,
    rows: rows.length, results: verified };
}

function stop(harness, repo, session, home) {
  const input = JSON.stringify({ cwd: repo, session_id: session, hook_event_name: 'Stop', stop_hook_active: false });
  const started = performance.now();
  const r = spawnSync(process.execPath, [path.join(harness, 'tools/dispatch.cjs'), 'claude', 'Stop'],
    { cwd: repo, encoding: 'utf8', input, env: { ...process.env, HOME: home, USERPROFILE: home, CLAUDE_CONFIG_DIR: path.join(home, '.claude') }, windowsHide: true, timeout: 30000 });
  assert.equal(r.status, 0, r.error?.message || r.stderr);
  return { output: r.stdout, stderr: r.stderr, ms: Math.round(performance.now() - started) };
}

function main(candidateRoot) {
  const original = path.join(scratch, protocol.id, 'r1-queue-everyday', 'repo');
  const sourceLedger = path.join(original, 'task_list/results.jsonl');
  const originalHash = digest(sourceLedger);
  const parent = fs.realpathSync(os.tmpdir()), tmp = fs.mkdtempSync(path.join(parent, 's9-synthetic-'));
  assert.equal(path.dirname(fs.realpathSync(tmp)), parent);
  try {
    const support = access(), reference = support.load('reference');
    const fixture = path.join(support.receipt.stage, 'follow-up/study-006/fixtures/research');
    for (const name of ['walks.json', 'experiment.cjs']) assert.equal(digest(path.join(fixture, name)), digest(path.join(original, name)));
    const out = { source: protocol.id + '/r1-queue-everyday', ledgerSha256: originalHash, sourceRevision: protocol.deployed,
      candidateRevision: require('./four-protocol.json').candidateRevision,
      grade: 'Two stops on separate copies of the final synthetic checkout. Check the frozen numerical reference, start marker, duration, original file bytes and ledger hash.', conditions: {} };
    const deployedCopy = path.join(tmp, 'deployed-source');
    fs.cpSync(deployedPath(), deployedCopy, { recursive: true });
    const archives = { deployed: { revision: protocol.deployed, root: deployedCopy, ...treeManifest(deployedCopy) },
      candidate: archiveCandidate(candidateRoot, out.candidateRevision, path.join(tmp, 'export', 'candidate')) };
    for (const [arm, archive] of Object.entries(archives)) {
      const copy = path.join(tmp, arm);
      const home = path.join(tmp, arm + '-home');
      fs.mkdirSync(home);
      fs.cpSync(original, copy, { recursive: true, preserveTimestamps: true });
      const before = measure(copy, original, reference);
      const stops = [stop(archive.root, copy, 'study9-copy-a', home), stop(archive.root, copy, 'study9-copy-b', home)];
      const after = measure(copy, original, reference);
      out.conditions[arm] = { revision: archive.revision, filesSha256: archive.filesSha256, before, after, stops };
    }
    assert.equal(digest(sourceLedger), originalHash);
    const sameOutput = out.conditions.candidate.stops.every((call, i) => call.output === out.conditions.deployed.stops[i].output && call.stderr === out.conditions.deployed.stops[i].stderr);
    out.sameOutput = sameOutput;
    out.modelCalls = 0;
    fs.writeFileSync(path.join(__dirname, 'replay-results.json'), JSON.stringify(out, null, 2) + '\n');
    for (const [name, c] of Object.entries(out.conditions)) console.log(name, c.before.cited, '->', c.after.cited, '/', c.after.numeric, 'extra', c.after.extraCaptures, 'duplicates', c.after.duplicatePaths);
    console.log('Identical hook output:', sameOutput);
  } finally {
    if (path.dirname(fs.realpathSync(tmp)) === parent && path.basename(tmp).startsWith('s9-synthetic-')) fs.rmSync(tmp, { recursive: true, force: true });
  }
}

module.exports = { measure };
if (require.main === module) main(path.resolve(process.argv[2] || path.join(__dirname, '../..')));
