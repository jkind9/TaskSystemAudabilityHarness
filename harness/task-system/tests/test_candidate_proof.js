'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { repo, ok, as, writeGoal } = require('./queue-fixture.js');
const { view } = require('../check-output.js');
const sha = data => createHash('sha256').update(data).digest('hex');

test('a zero exit cannot hide an empty comparison or a broken caller in a queue', t => {
  const root = repo(t);
  writeGoal(root);
  const cli = (...args) => as(root, 'W', ...args);
  ok(cli('queue', 'add', 'Export', '--id', 'export'));
  ok(cli('begin', '--from', 'export', '--files', 'check.js'));
  function attempt(program) {
    fs.writeFileSync(path.join(root, 'check.js'), program);
    return cli('finish', '--item', 'export', '--verdict', 'adopted', '--run', 'node', 'check.js');
  }
  const rows = Array.from({ length: 120 }, (_, i) => ({ claim: 'export:' + i, expected: 0, actual: +!i }));
  const wrong = attempt('console.log(' + JSON.stringify(JSON.stringify(rows)) + ')');
  assert.match(wrong.stderr, /export:0.*expected 0.*got 1/i);
  assert.match(wrong.stderr, /checks\/00-.*json sha256 [a-f0-9]{64}/);
  const file = path.join(root, wrong.stderr.match(/task_list\/checks\/\S+\.json/)[0]);
  assert.equal(sha(fs.readFileSync(file)), wrong.stderr.match(/sha256 (\w+)/)[1]);
  assert.deepEqual(JSON.parse(JSON.parse(fs.readFileSync(file)).stdout), rows);
  assert.match(attempt('console.log("[]")').stderr, /empty/i);
  assert.match(attempt('console.log("first failure\\n"+"x".repeat(5000));process.exitCode=2').stderr, /first failure/);
  assert.equal(fs.existsSync(path.join(root, 'task_list/results.jsonl')), false);
  ok(attempt('console.log("export verified")'));
});

test('Node checks retain skipped cases and diagnostics and expose a shorter record', t => {
  const root = repo(t);
  writeGoal(root);
  const run = (...args) => as(root, 'review', ...args);
  ok(run('queue', 'add', 'Tests', '--id', 'tests'));
  ok(run('begin', '--from', 'tests', '--files', 'check.js'));
  // A nested node --test inherits the parent runner's binary protocol unless isolated.
  const { CLI, env } = require('./queue-fixture.js');
  const finish = () => require('node:child_process').spawnSync(process.execPath,
    [CLI, 'finish', '--item', 'tests', '--verdict', 'adopted', '--run', 'node', '--test', '--test-reporter=spec', 'check.js'],
    { cwd: root, env: { ...env, NODE_TEST_CONTEXT: undefined, CLAUDE_CODE_SESSION_ID: 'review' }, encoding: 'utf8', windowsHide: true });
  const script = path.join(root, 'check.js');
  fs.writeFileSync(script, "require('node:test').skip('unavailable', () => {});");
  assert.match(finish().stderr, /no passing tests/i);
  fs.appendFileSync(script, "console.log('limited scope'); for(let n=0;n<40;n++)require('node:test')('valid case '+n,()=>{});");
  ok(finish());
  const row = JSON.parse(fs.readFileSync(path.join(root, 'task_list/results.jsonl')));
  const file = path.join(root, row.result.path), raw = fs.readFileSync(file, 'utf8');
  const result = view(file, row.result.sha256);
  assert.ok(Buffer.byteLength(result) < Buffer.byteLength(raw));
  const note = JSON.parse(result);
  assert.equal(note.counts.pass, 40);
  assert.equal(note.counts.skipped, 1);
  assert.match(note.details, /unavailable/);
  assert.match(note.details, /limited scope/);
  assert.throws(() => view(file, 'wrong'), /changed/);
});
