'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { performance } = require('node:perf_hooks');
const { spawnSync } = require('node:child_process');
const { HARNESS, env, git, measured, ok, repo } = require('./queue-fixture.js');

const reference = process.env.HARNESS_SMOKE_SOURCE;
const harness = path.resolve(reference || HARNESS);
const cli = path.join(harness, 'task-system', 'task.js');
const hook = path.join(harness, 'scripts', 'hooks', 'lean-session-note.js');
const run = (root, session, args, input) => spawnSync(process.execPath, args, {
  cwd: root, env: { ...env, CLAUDE_CODE_SESSION_ID: session }, encoding: 'utf8', windowsHide: true, input,
});
const task = (root, session, ...args) => ok(run(root, session, [cli, ...args]));
function sessionNote(root, session, source) {
  const output = ok(run(root, session, [hook], JSON.stringify({ cwd: root, session_id: session, source })));
  return output ? JSON.parse(output).hookSpecificOutput.additionalContext : '';
}

function contextBudget(t, started, samples, limit) {
  const contextBytes = Object.fromEntries(Object.entries(samples).map(([name, value]) => [name, Buffer.byteLength(value)]));
  const total = Object.values(contextBytes).reduce((sum, count) => sum + count, 0);
  t.diagnostic(JSON.stringify({ contextBytes, total, elapsedMs: Math.round(performance.now() - started) }));
  if (!reference) assert.ok(total <= limit, `context grew to ${total} bytes (budget ${limit})`);
}

test('smoke coding: a failing calculation is fixed, tested and recorded', t => {
  const started = performance.now(), root = repo(t);
  const file = 'sum.cjs', expression = "require('node:assert/strict').equal(2 - 3, 5);\n";
  fs.writeFileSync(path.join(root, file), expression);
  ok(git(root, 'add', '--', file));
  ok(git(root, 'commit', '-qm', 'calculation fixture'));
  assert.equal(run(root, 'coder', [file]).status, 1);
  task(root, 'coder', 'begin', 'Fix the calculation', '--files', file);
  const resume = sessionNote(root, 'coder', 'resume');
  assert.match(resume, /Open task 00 "Fix the calculation"/);
  fs.writeFileSync(path.join(root, file), expression.replace('2 - 3', '2 + 3'));
  ok(run(root, 'coder', [file]));
  task(root, 'coder', 'finish', '--checked', 'node sum.cjs -> exit 0', '--left', 'The calculation is fixed.');
  const archive = fs.readFileSync(path.join(root, 'task_list', 'done', '00_fix_the_calculation.md'), 'utf8');
  assert.match(archive, /node sum\.cjs -> exit 0/);
  assert.match(archive, /^- sum\.cjs \(\+1 -1, 1 lines\)$/m);
  contextBudget(t, started, { resume, fresh: sessionNote(root, 'next-coder', 'startup') }, 104);
});

test('smoke queue: hold, release, claim and finish one measured stage', t => {
  const started = performance.now(), root = repo(t);
  task(root, 'owner', 'queue', 'goal', '--goal', 'Measure the calculation.', '--target', 'Run one measurement.', '--done', 'One saved result.');
  task(root, 'owner', 'queue', 'add', 'Measure once', '--id', 'MEASURE');
  task(root, 'owner', 'queue', 'pause', 'until approved');
  assert.match(task(root, 'worker', 'next'), /Queue paused: until approved/);
  task(root, 'owner', 'queue', 'release');
  const fresh = sessionNote(root, 'worker', 'startup');
  const brief = task(root, 'worker', 'next', 'MEASURE', '--brief');
  assert.match(brief, /Item MEASURE: Measure once/);
  task(root, 'worker', 'queue', 'lane', '--owner-confirmed');
  task(root, 'worker', 'begin', '--from', 'MEASURE', '--files', 'reading.json');
  const compact = sessionNote(root, 'worker', 'compact');
  assert.match(compact, /Next allowed action: finish task 00 \(item MEASURE\)/);
  task(root, 'worker', 'finish', '--checked', 'node --test -> passed', ...measured(root, 'reading.json', { reading: 5 }));
  const rows = fs.readFileSync(path.join(root, 'task_list', 'results.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);
  assert.deepEqual(rows.map(row => [row.item, row.verdict, row.result.data.reading]), [['MEASURE', 'measured', 5]]);
  assert.match(task(root, 'worker', 'next'), /No item is ready: the queue is finished/);
  contextBudget(t, started, { fresh, brief, compact }, 2154);
});
