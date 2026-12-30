'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { as, ok, repo, writeGoal, measured, git, env, CLI } = require('./queue-fixture.js');
const add = (root, id, ...options) => as(root, 'OWNER', 'queue', 'add', id, '--id', id, ...options);
const claim = (root, worker, id, ...options) => as(root, worker, 'begin', '--from', id, '--files', id + '.json', ...options);
function observation(root, id, value) {
  const file = id + '.json', result = measured(root, file, { value });
  const program = "require('node:assert/strict').equal(require('./' + process.argv[1]).value, Number(process.argv[2]))";
  ok(spawnSync(process.execPath, ['-e', program, file, String(value)], { cwd: root, encoding: 'utf8' }));
  return [...result, '--checked', 'node -e "' + program + '" ' + file + ' ' + value + ' -> exit 0'];
}

test('queue help gives a list command that resumes matching IDs and rejects changed waits', t => {
  const root = repo(t);
  writeGoal(root);
  const help = ok(as(root, 'OWNER', 'queue', '--help'));
  assert.match(help, /add-flow\.js" <list\.json>/);
  const file = path.join(root, 'list.json');
  const first = { id: 'A', title: 'Count', model: 'luna' };
  const next = { id: 'B', title: 'Check', model: 'haiku', after: 'A:result' };
  function load(steps) {
    fs.writeFileSync(file, JSON.stringify(steps));
    return spawnSync(process.execPath, [path.join(__dirname, '..', 'add-flow.js'), file],
      { cwd: root, env: { ...env, CLAUDE_CODE_SESSION_ID: 'OWNER' }, encoding: 'utf8' });
  }
  ok(load([first]));
  const dir = path.join(root, 'task_list/queue');
  const read = id => fs.readFileSync(path.join(dir, id + '.md'), 'utf8');
  const original = read('A');
  ok(load([{ ...first, id: 'a' }, next]));
  assert.equal(read('A'), original);
  const second = read('B');
  assert.match(second, /^waits_on: A:result$/m);
  assert.match(second, /^model: haiku$/m);
  assert.equal(load([first, { ...next, after: 'A' }]).status, 1);
  assert.equal(read('B'), second);
  assert.deepEqual(fs.readdirSync(dir).filter(name => /^[ab]\.md$/i.test(name)).sort(), ['A.md', 'B.md']);
});

test('two independent confirmations go to their assigned workers and release one merge', t => {
  const root = repo(t);
  writeGoal(root);
  for (const [id, lane] of [['baseline', 'W1'], ['filtering', 'W2']]) ok(add(root, id, '--model', 'haiku', '--lane', lane));
  ok(add(root, 'merge', '--model', 'sol', '--waits-on', 'baseline:result,filtering:result'));
  ok(as(root, 'OWNER', 'queue', 'pause', 'Review the inputs'));
  assert.match(claim(root, 'W1', 'baseline', '--model', 'haiku').stderr, /Review the inputs/);
  ok(as(root, 'OWNER', 'queue', 'release'));
  assert.match(claim(root, 'W1', 'filtering', '--model', 'haiku').stderr, /lane W2/);
  assert.match(claim(root, 'W1', 'baseline', '--model', 'sol').stderr, /model haiku/);
  assert.match(ok(as(root, 'W2', 'next', '--model', 'haiku')), /^Next: filtering/m);
  const begin = id => ['begin', '--from', id, '--files', id + '.json'];
  ok(spawnSync(process.execPath, [CLI, ...begin('baseline')], { cwd: root, encoding: 'utf8',
    env: { ...env, HARNESS_MODEL: 'haiku', HARNESS_LANE: 'W1', CLAUDE_CODE_SESSION_ID: 'clean-worker' } }));
  ok(claim(root, 'W2', 'filtering', '--model', 'haiku'));
  assert.match(fs.readFileSync(path.join(root, 'task_list/SESSION.md'), 'utf8'), /filtering \[model haiku, lane W2\]/);
  for (const [id, worker] of [['baseline', 'clean-worker'], ['filtering', 'W2']]) {
    ok(as(root, worker, 'finish', '--item', id, ...observation(root, id, id === 'baseline' ? 5 : 3)));
    ok(git(root, 'add', id + '.json'));
    ok(git(root, 'commit', '-qm', id));
    if (id === 'baseline') assert.match(claim(root, 'MERGER', 'merge', '--model', 'sol').stderr, /filtering/);
  }
  const rows = fs.readFileSync(path.join(root, 'task_list/results.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);
  assert.deepEqual(rows.map(r => [r.item, r.requestedModel, r.assignedLane]), [['baseline', 'haiku', 'W1'], ['filtering', 'haiku', 'W2']]);
  const handoff = ok(as(root, 'OWNER', 'next', 'merge', '--brief', '--compact'));
  for (const id of ['baseline', 'filtering']) assert.ok(handoff.includes(id + '.json'));
  ok(as(root, 'MERGER', 'queue', 'lane', '--owner-confirmed'));
  ok(claim(root, 'MERGER', 'merge', '--model', 'sol'));
});

test('the small research brief carries owner constraints and can run from an empty worker home', t => {
  const root = repo(t);
  writeGoal(root);
  ok(add(root, 'survey', '--model', 'sol', '--adopt-if', 'Cite two results'));
  const board = path.join(root, 'task_list');
  fs.writeFileSync(path.join(board, 'queue', 'RULES.md'), 'Use the public dataset only.');
  ok(as(root, 'OWNER', 'queue', 'steer', 'Use recording A', '--change', 'Selected the input'));
  const brief = (...extra) => ok(as(root, 'DISPATCH', 'next', 'survey', '--brief', ...extra));
  const full = brief(), short = brief('--compact');
  for (const fact of ['Cite two results', 'Use the public dataset only.', 'Use recording A', 'begin --from survey --model sol', 'queue status']) assert.ok(short.includes(fact));
  const entry = short.match(/^T = node "([^"]+)"$/m)[1];
  const cli = args => spawnSync(process.execPath, [entry, ...args], { cwd: root, encoding: 'utf8', env: { ...env, CLAUDE_CODE_SESSION_ID: 'RESEARCH' } });
  assert.equal(fs.existsSync(path.join(env.HOME, '.claude/task-system/task.js')), false);
  ok(cli(['queue', 'lane', '--owner-confirmed']));
  ok(cli(['begin', '--from', 'survey', '--model', 'sol', '--files', 'survey.json']));
  ok(cli(['queue', 'status']));
  ok(cli(['finish', '--item', 'survey', ...observation(root, 'survey', 2)]));
  t.diagnostic('fixture brief bytes: full=' + Buffer.byteLength(full) + ' compact=' + Buffer.byteLength(short));
  assert.ok(Buffer.byteLength(short) < Buffer.byteLength(full) / 2);
});

test('unassigned items keep their original fields and claims; an ordinary task cannot close a routed item', t => {
  const root = repo(t);
  writeGoal(root);
  ok(add(root, 'plain'));
  const item = fs.readFileSync(path.join(root, 'task_list/queue/plain.md'), 'utf8');
  assert.doesNotMatch(item, /^(model|lane):/m);
  assert.match(ok(as(root, 'W', 'next', 'plain', '--brief')), /begin --from plain --files/);
  assert.notEqual(add(root, 'bad', '--model', 'sol\nlane: x').status, 0);
  ok(add(root, 'tagged', '--model', 'opus'));
  ok(as(root, 'W', 'begin', 'General work', '--files', 'note.md'));
  assert.match(as(root, 'W', 'finish', '--item', 'tagged', '--checked', 'node -v -> recorded', ...measured(root)).stderr, /Claim routed item/);
});

test('dispatch checks the owner goal and prerequisites before offering a routed item', t => {
  const root = repo(t);
  ok(add(root, 'other', '--model', 'sol'));
  assert.match(as(root, 'W', 'next').stderr, /owner's end goal/);
  writeGoal(root);
  ok(add(root, 'broken', '--waits-on', 'missing'));
  assert.match(as(root, 'W', 'next').stderr, /missing/);
});
