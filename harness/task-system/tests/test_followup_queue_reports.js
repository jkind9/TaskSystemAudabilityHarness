'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');
const { HARNESS, as, env, git, ok, repo, writeGoal } = require('./queue-fixture.js');

const checked = ['--checked', 'node --test -> passed'];
const read = (root, file) => fs.readFileSync(path.join(root, file), 'utf8');
const write = (root, file, body) => fs.writeFileSync(path.join(root, file), body);
const task = (root, session, ...args) => ok(as(root, session, ...args));
function hook(root, session, name) {
  return spawnSync(process.execPath, [path.join(HARNESS, 'scripts/hooks', name + '.js')], {
    cwd: root, env, input: JSON.stringify({ cwd: root, session_id: session, tool_name: 'AskUserQuestion', hook_event_name: 'PreToolUse' }),
    encoding: 'utf8', windowsHide: true,
  });
}
function queue(t) {
  const root = repo(t);
  writeGoal(root);
  task(root, 'owner', 'queue', 'add', 'One measurement', '--id', 'ONE');
  return root;
}
function copy(t, oldText, newText) {
  const root = repo(t);
  write(root, 'original.py', oldText);
  ok(git(root, 'add', '--', 'original.py'));
  ok(git(root, 'commit', '-qm', 'source fixture'));
  task(root, 'worker', 'begin', 'Add a module', '--files', 'added.py');
  write(root, 'added.py', newText);
  return as(root, 'worker', 'finish', ...checked);
}

test('duplicate refusal names matching ranges in both files', t => {
  const code = ['first = 10', 'second = 20', 'third = 30', '', 'fourth = first + 2', 'fifth = second + 3', 'total = third + fifth'].join('\n');
  const result = copy(t, '# Original calculation\n\n' + code + '\n', '# New module\n' + code + '\n');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /added\.py:2-8 matches original\.py:3-9/);
});

test('a docstring delimiter and five Python imports pass the duplication gate', t => {
  const common = '"""\nimport os\nimport sys\nimport re\nfrom math import pi\nfrom pathlib import Path\n';
  const result = copy(t, '"""Original module\n' + common + 'x = 1\n', '"""Added module\n' + common + 'y = 2\n');
  assert.match(ok(result), /new duplicate blocks: 0/);
});

test('owner-written notes inside the SESSION.md plan survive a goal edit and page refresh', t => {
  const root = queue(t), page = 'task_list/SESSION.md';
  write(root, page, read(root, page).replace('<!-- task.js plan: end -->', '## Standing notes\n\nKeep the calibration checked.\n<!-- task.js plan: end -->'));
  task(root, 'owner', 'queue', 'goal', '--target', 'Check the results.');
  task(root, 'owner', 'queue', 'status', '--full');
  assert.match(read(root, page), /## Standing notes\n\nKeep the calibration checked\./);
});

test('correcting a note retains its place and an explicit archive keeps a receipt off the live page', t => {
  const root = queue(t);
  task(root, 'owner', 'queue', 'note', 'First', 'The earlier stage.');
  task(root, 'owner', 'queue', 'note', 'Second', 'The later stage.');
  task(root, 'owner', 'queue', 'note', 'First', 'earliest', '--replace', 'earlier');
  const page = 'task_list/SESSION.md';
  assert.match(read(root, page), /### Second[\s\S]+### First/);
  task(root, 'owner', 'queue', 'note', 'First', '--archive');
  assert.doesNotMatch(read(root, page), /### First/);
  const archived = path.join(root, 'task_list/archive/queue-plans/queue/stage-updates');
  assert.match(fs.readFileSync(path.join(archived, fs.readdirSync(archived)[0]), 'utf8'), /The earliest stage/);
});

test('the canonical plan ignores edits to a legacy GOAL file and records who issued goal commands', t => {
  const root = queue(t), legacy = 'task_list/queue/GOAL.md';
  task(root, 'owner', 'queue', 'lane');
  task(root, 'peer', 'queue', 'lane', '--owner-confirmed');
  write(root, legacy, read(root, legacy).replace('- none yet', '- A copied steer from an earlier session.'));
  assert.equal(ok(hook(root, 'owner', 'board-changes')), '');
  task(root, 'owner', 'queue', 'goal', '--target', 'Use the current plan.');
  assert.equal(ok(hook(root, 'owner', 'board-changes')), '');
  assert.match(ok(hook(root, 'peer', 'board-changes')), /Use the current plan/);
});

test('an interactive lane can ask while an unattended lane keeps its question gate', t => {
  const root = queue(t);
  ok(as(root, 'worker', 'queue', 'lane', '--owner-confirmed'));
  task(root, 'worker', 'begin', '--from', 'ONE', '--files', 'a.py');
  const ask = () => hook(root, 'worker', 'queue-ask-gate').status;
  assert.equal(ask(), 2);
  task(root, 'worker', 'queue', 'lane', '--mode', 'interactive');
  assert.equal(ask(), 0);
  assert.doesNotMatch(hook(root, 'worker', 'lean-stop-gate').stderr, /the owner is away/i);
  task(root, 'worker', 'queue', 'lane', '--mode', 'unattended');
  assert.equal(ask(), 2);
});
