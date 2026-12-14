'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const os = require('node:os');
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const command = path.resolve(__dirname, '../harness/task-system/check-output.js');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'proof-'));

test('both trial suites preserve the baseline checks and generated settings', () => {
  const { revision, tree, ...control } = require('../kept-data/qualified-120/A1.json').result;
  for (const label of ['p04-logs', 'p04-logs-lf']) {
    const pathToRun = path.resolve(__dirname, '../kept-data/qualified-120', label + '.json');
    const data = fs.readFileSync(pathToRun);
    const manifest = fs.readFileSync(path.resolve(__dirname, '../kept-data/MANIFEST.md'), 'utf8');
    assert.ok(manifest.includes(sha(data)));
    const { revision: commit, tree: trialTree, ...checks } = JSON.parse(data).result;
    assert.notEqual(revision, commit);
    assert.notEqual(tree, trialTree);
    assert.deepEqual(checks, control);
  }
});
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const digest = sha('frozen input files');
const { as, ok, repo, git } = require('../harness/task-system/tests/queue-fixture.js');

test('the real ordinary proof can be read once committed and does not certify a later edit', t => {
  const root = repo(t);
  ok(as(root, 'AUTHOR', 'begin', 'Keep the zero', '--files', 'proof.cjs,a.py'));
  const program = path.join(root, 'proof.cjs');
  const proof = 'task_list/checks/00.json';
  fs.writeFileSync(program, 'console.log(JSON.stringify([{claim:"export at row 1",actual:0,expected:0}]))');
  const report = ok(as(root, 'AUTHOR', 'finish', '--left', 'Only one row', '--run', 'node', 'proof.cjs'));
  const expected = report.match(/sha256 ([0-9a-f]{64})/)[1];
  ok(git(root, 'add', 'proof.cjs', proof, 'task_list/done'));
  ok(git(root, 'commit', '-qm', 'record the proof'));
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'reader-'));
  ok(git(root, 'clone', '-q', '--no-local', root, copy));
  const result = spawnSync(process.execPath, [command, proof, expected], { cwd: copy, encoding: 'utf8', windowsHide: true });
  const note = JSON.parse(ok(result));
  assert.equal(note.checks, 1);
  assert.equal(note.omissions, 'Only one row');
  assert.equal(note.sha256, expected);
  assert.match(ok(as(copy, 'READER', 'finish', '--verify', '00')), /matches/);
  fs.appendFileSync(path.join(copy, 'a.py'), 'x = 2\n');
  assert.match(as(copy, 'READER', 'finish', '--verify', '00').stderr, /stale/);
});

function fixture(name, stdout, exit, omissions = 'none', stderr = '') {
  const file = name + '.json';
  const content = JSON.stringify({ argv: ['node', name + '.cjs'], digest, exit, omissions, stdout, stderr });
  fs.writeFileSync(path.join(dir, file), content);
  return { file, content, expected: sha(content) };
}
function read({ file, expected }) {
  return spawnSync(process.execPath, [command, file, expected], { cwd: dir, encoding: 'utf8', windowsHide: true });
}

test('same four jobs, first discrepancy and full proof after a fresh read', () => {
  let full = 0, compact = 0, investigations = 0;
  for (const [name, bad] of [['missing', -1], ['other', 0], ['hold', 199], ['recovery', -1]]) {
    const rows = Array.from({ length: 200 }, (_, i) => ({
      claim: name + ' at fixture.js:' + (i + 1), expected: 0, actual: i === bad ? 1 : 0,
    }));
    const omissions = name === 'recovery' ? 'native acknowledgement unavailable' : 'none';
    const entry = fixture(name, JSON.stringify(rows), bad < 0 ? 0 : 1, omissions);
    if (bad === 199) assert.ok(!entry.content.slice(0, 3000).includes('fixture.js:200'));
    const start = performance.now();
    const response = read(entry);
    const elapsed = performance.now() - start;
    assert.equal(response.status, 0, response.stderr);
    const actual = JSON.parse(response.stdout);
    assert.deepEqual(actual, { argv: ['node', name + '.cjs'], digest, exit: bad < 0 ? 0 : 1,
      omissions, checks: 200, mismatches: Number(bad >= 0), first: rows[bad] || null,
      file: entry.file, sha256: entry.expected });
    const opened = fs.readFileSync(path.join(dir, actual.file));
    assert.equal(sha(opened), actual.sha256);
    assert.deepEqual(JSON.parse(JSON.parse(opened).stdout), rows);
    const bytes = Buffer.byteLength(response.stdout);
    full += opened.length;
    compact += bytes;
    if (bad >= 0) investigations += opened.length;
    console.log({ name, full: opened.length, compact: bytes, validationRead: opened.length, elapsedMs: elapsed });
  }
  assert.ok(compact < full);
  assert.ok(compact + investigations < full);
  console.log({ full, compact, withBothFailuresOpened: compact + investigations,
    compactWithAllLogsReturned: compact + full, modelTokens: null });
});

test('changed, absent and unrecognized evidence never looks like a passing summary', () => {
  const entry = fixture('raw', 'not ok 1 - preserve zero', 1, 'unreadable counter', 'error on line 40');
  assert.deepEqual(JSON.parse(read(entry).stdout), JSON.parse(entry.content));
  for (const text of ['[]', '[{"claim":"empty"}]', '{"checks":0}', 'not ok 1 - no value']) {
    const other = fixture('incomplete', text, 0);
    assert.deepEqual(JSON.parse(read(other).stdout), JSON.parse(other.content));
  }
  fs.appendFileSync(path.join(dir, entry.file), ' ');
  for (const file of [entry.file, 'missing-file.json']) {
    const response = read({ ...entry, file });
    assert.notEqual(response.status, 0);
    assert.match(response.stderr, /changed|unavailable/);
    assert.equal(response.stdout, '');
  }
});
