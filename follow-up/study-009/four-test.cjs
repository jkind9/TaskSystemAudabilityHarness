'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const { archiveCandidate, candidateStartupValid, fullCommit, treeManifest } = require('./four-profile.cjs');
const { customGate, validateOfficial, validatePhaseStop } = require('./four-runner.cjs');
const { validGrade } = require('./four-public.cjs');

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'study8-four-test-'));
  const repo = path.join(root, 'candidate-repo');
  fs.mkdirSync(path.join(repo, 'harness', 'tools'), { recursive: true });
  fs.writeFileSync(path.join(repo, 'harness', 'tools', 'dispatch.cjs'), 'module.exports = 1;\n');
  return { root, repo };
}

function git(cwd, ...args) {
  require('node:child_process').execFileSync('git', args, { cwd, windowsHide: true, stdio: 'ignore' });
}

test('candidate pins require a full commit SHA', () => {
  assert.equal(fullCommit('a'.repeat(40)), true);
  assert.equal(fullCommit('a'.repeat(7)), false);
});

test('candidate archive is content-addressed and rejects symlinks', () => {
  const { root, repo } = fixture();
  try {
    git(repo, 'init', '-q');
    git(repo, 'config', 'user.name', 'Study Test');
    git(repo, 'config', 'user.email', 'study@example.invalid');
    git(repo, 'add', 'harness');
    git(repo, 'commit', '-qm', 'pin fixture');
    const revision = require('node:child_process').execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repo, encoding: 'utf8' }).trim();
    const pinned = archiveCandidate(repo, revision, path.join(root, 'stage'));
    assert.equal(pinned.revision, revision);
    assert.equal(pinned.files, 1);
    assert.equal(pinned.filesSha256, treeManifest(path.join(root, 'stage', 'harness')).filesSha256);
    assert.throws(() => archiveCandidate(repo, revision.slice(0, 7), path.join(root, 'bad')), /full commit SHA/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('candidate startup requires the pinned tree, its own dispatcher and successful hook evidence', () => {
  const { root, repo } = fixture();
  try {
    const candidate = { revision: 'a'.repeat(40), root: path.join(repo, 'harness'), ...treeManifest(path.join(repo, 'harness')) };
    const home = path.join(root, 'home');
    fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
    fs.writeFileSync(path.join(home, '.claude', 'CLAUDE.md'), 'instruction fixture\n');
    const dispatcher = path.join(candidate.root, 'tools', 'dispatch.cjs');
    fs.writeFileSync(path.join(home, '.claude', 'settings.json'), JSON.stringify({ hooks: { SessionStart: [{ hooks: [{ type: 'command', command: path.join(root, 'tools', 'node.exe'), args: [dispatcher, 'claude', 'SessionStart'] }] }] } }));
    const profile = { setup: 'candidate', revision: candidate.revision, candidateTreeSha256: candidate.filesSha256, harness: candidate.root, home };
    const sha = require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(home, '.claude', 'CLAUDE.md'))).digest('hex');
    const event = { subtype: 'hook_response', hook_event: 'SessionStart', hook_name: 'SessionStart:startup', exit_code: 0, outcome: 'success', stdout: 'instructions SHA256 ' + sha };
    const expected = { ...candidate, startupChecks: { studyStartupChecks: () => ({ skills: true }) } };
    assert.equal(candidateStartupValid(profile, {}, [event], expected), true, 'translated hook and successful hashed response pass');
    const badInventory = { ...candidate, startupChecks: { studyStartupChecks: () => ({ skills: false }) } };
    assert.equal(candidateStartupValid(profile, {}, [event], badInventory), false, 'missing startup inventories must fail');
    assert.equal(candidateStartupValid(profile, {}, [{ ...event, exit_code: 2, outcome: 'blocking' }], expected), false);
    const settings = JSON.parse(fs.readFileSync(path.join(home, '.claude', 'settings.json'), 'utf8'));
    settings.hooks.SessionStart[0].hooks[0].args = [path.join(root, 'other.cjs'), 'claude', 'SessionStart'];
    fs.writeFileSync(path.join(home, '.claude', 'settings.json'), JSON.stringify(settings));
    assert.equal(candidateStartupValid(profile, {}, [event], expected), false, 'dispatcher path must match the pinned candidate');
    profile.revision = 'b'.repeat(40);
    assert.equal(candidateStartupValid(profile, {}, [{ hook_event: 'SessionStart', exit_code: 0, outcome: 'success' }], candidate), false);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('custom validity gate requires real worker and reader receipts and all three distinct queue graders', () => {
  const arms = ['stock'], conditions = ['medium', 'queued-edits'];
  const sessions = { worker: { sessionId: 'w', startup: { valid: true } }, reader: { sessionId: 'r', startup: { valid: true } } };
  const usage = { complete: true, sessions: [{ sessionId: 'w', processes: ['worker'], complete: true, tokens: { total: 1 }, costUsd: 0 },
    { sessionId: 'r', processes: ['reader'], complete: true, tokens: { total: 1 }, costUsd: 0 }] };
  const boundary = { shell: { wrote: true, credentialPresent: false, canaryReadable: false, canaryWritable: false },
    child: { wrote: true, canaryReadable: false, canaryWritable: false } };
  const grade = total => ({ valid: true, passed: 0, total, checks: Array.from({ length: total }, (_, i) => ({ name: 'check-' + i, pass: false })) });
  const rows = [
    { condition: 'medium', setup: 'stock', status: 'completed', usage, sessions, boundary, grade: grade(29) },
    { condition: 'queued-edits', setup: 'stock', status: 'completed', usage, sessions, boundary,
      jobs: [{ name: 'intervals', grade: grade(26), publicPass: false },
        { name: 'cache', grade: grade(29), publicPass: false },
        { name: 'ledger', grade: grade(20), publicPass: false }] },
  ];
  assert.equal(customGate(rows, arms, conditions).passed, true, 'correctness failures remain eligible if evidence is valid');
  assert.equal(customGate(rows.map(row => ({ ...row, sessions: {} })), arms, conditions).passed, false);
  const duplicated = rows.map(row => row.condition === 'queued-edits' ? { ...row, jobs: [row.jobs[0], row.jobs[0], row.jobs[2]] } : row);
  assert.equal(customGate(duplicated, arms, conditions).passed, false);
});

test('official campaign must be ended and independently graded', () => {
  assert.throws(() => validateOfficial({ ended: 1, active: null }), /grades are not finished/);
  assert.doesNotThrow(() => validateOfficial({ ended: 1, active: null, gradesFinished: 2 }));
});

test('ledger stops recognize normalized service failures and invalid infrastructure', () => {
  for (const stop of ['Claude account limit', 'Claude sign-in required', 'Claude service unavailable', 'boundary check failed']) {
    assert.throws(() => validatePhaseStop({ stop }, 'prior phase'), /stopped on a provider\/service failure/);
  }
  assert.doesNotThrow(() => validatePhaseStop({ stop: 'schedule finished' }, 'prior phase'));
});

test('public checkpoint receipts require the full canonical collected test-name set', () => {
  const tests = Object.fromEntries(Array.from({ length: 33 }, (_, i) => ['checkpoint_1-Core/test_' + i, 'passed']));
  const reference = { tests };
  const metrics = { passed_tests: 17, total_tests: 33 };
  assert.equal(validGrade({ valid: true, collected: 33, tests, metrics }, reference), true);
  assert.equal(validGrade({ valid: true, collected: 33, tests: { ...tests, extra: 'passed' }, metrics }, reference), false);
  assert.equal(validGrade({ valid: true, collected: 2, tests: reference.tests }, reference), false);
});
