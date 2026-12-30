'use strict';
// The seven faults logged on 21 and 22 December 2026, one test each.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { HARNESS, as, env, git, measured, ok, repo, writeGoal } = require('./queue-fixture.js');

const page = root => fs.readFileSync(path.join(root, 'task_list', 'SESSION.md'), 'utf8');
const section = (text, name) => text.split('\n## ').find(p => p.startsWith(name + '\n')) || '';
const add = (root, id, ...more) => ok(as(root, 'S', 'queue', 'add', 'Work ' + id, '--id', id, ...more));
const start = (root, session) => ok(spawnSync(process.execPath, [path.join(HARNESS, 'scripts/hooks/lean-session-note.js')],
  { env, cwd: root, encoding: 'utf8', windowsHide: true, input: JSON.stringify({ cwd: root, session_id: session, source: 'startup' }) }));
function board(t, ...ids) {
  const root = repo(t);
  writeGoal(root);
  for (const id of ids) add(root, id);
  return root;
}
const finish = (root, id, ...more) => ok(as(root, 'S', 'finish', '--item', id, '--checked', 'node check -> passed', ...measured(root, id + '.json'), ...more));

test('finished items stay on the page until their plan closes', t => {
  const root = board(t, 'ONE', 'TWO');
  ok(as(root, 'S', 'begin', '--from', 'ONE', '--files', 'a.py'));
  finish(root, 'ONE', '--summary', 'One is measured.');
  start(root, 'fresh');
  assert.match(page(root), /Queue: 1 ready, 0 taken, 0 waiting, 1 done/);
  assert.match(section(page(root), 'Done, newest first'), /ONE Work ONE.*One is measured/);
  ok(as(root, 'S', 'begin', '--from', 'TWO', '--files', 'a.py'));
  finish(root, 'TWO');
  ok(as(root, 'S', 'queue', 'goal', '--goal', 'next', '--target', 'next', '--done', 'next'));
  assert.doesNotMatch(section(page(root), 'Done, newest first'), /ONE|TWO/);
});

test('a question left by a finished item waits on the owner until the owner speaks about that item', t => {
  const root = board(t, 'ONE', 'TWO');
  ok(as(root, 'S', 'begin', '--from', 'ONE', '--files', 'a.py'));
  finish(root, 'ONE', '--left', 'The file is large. Should we keep the raw run?');
  assert.match(section(page(root), 'Waiting on you'), /ONE .*Should we keep the raw run\?/);
  assert.doesNotMatch(section(page(root), 'Waiting on you'), /The file is large/);
  ok(as(root, 'S', 'queue', 'steer', 'Keep it', '--change', 'ONE: keep the raw run'));
  assert.doesNotMatch(section(page(root), 'Waiting on you'), /raw run/);
});

test('an owner wait may hold commas, and a prerequisite may still follow it', t => {
  const root = board(t, 'ONE'), wait = 'owner: Decide this, that. Kept at abc (one, two): choose';
  add(root, 'FOUR', '--waits-on', wait);
  assert.match(section(page(root), 'Waiting on you'), /FOUR Work FOUR: Decide this, that\. Kept at abc \(one, two\): choose/);
  add(root, 'FIVE', '--waits-on', 'owner: budget agreed,ONE:result');
  ok(as(root, 'S', 'queue', 'rank', 'FIVE', '1', '--remove-wait', 'owner: budget agreed'));
  assert.match(as(root, 'S', 'queue').stdout, /FIVE.*waits on ONE \(needs a result/);
});

test('queue note says what it replaced, and can add to a stage instead', t => {
  const root = board(t, 'ONE'), note = (...a) => ok(as(root, 'S', 'queue', 'note', 'Stage', ...a));
  note('First line.');
  assert.match(note('Second line.'), /replaced.*First line\..*--append/is);
  note('Third line.', '--append');
  assert.match(page(root), /Second line\.\nThird line\./);
  assert.doesNotMatch(page(root), /First line/);
});

test('a claimed item can go back to the queue with its id and rank', t => {
  const root = board(t, 'ONE', 'TWO');
  ok(as(root, 'S', 'begin', '--from', 'ONE', '--files', 'a.py'));
  assert.notEqual(as(root, 'OTHER', 'queue', 'return', 'ONE', 'not mine').status, 0);
  assert.match(ok(as(root, 'S', 'queue', 'return', 'ONE', 'Needs the new data first')), /ONE.*back/);
  assert.match(ok(as(root, 'S', 'next')), /^Next: ONE/);
  assert.equal(fs.readdirSync(path.join(root, 'task_list', 'open')).length, 0);
  assert.match(fs.readFileSync(path.join(root, 'task_list', 'queue', 'ONE.md'), 'utf8'), /rank: 1\n[\s\S]*Needs the new data first/);
  ok(as(root, 'S', 'begin', '--from', 'ONE', '--files', 'a.py'));
});

test('finish says which files git ignores', t => {
  const root = board(t, 'ONE');
  fs.writeFileSync(path.join(root, '.gitignore'), '*.json\n');
  ok(git(root, 'add', '.gitignore'));
  ok(git(root, 'commit', '-qm', 'ignore'));
  ok(as(root, 'S', 'begin', '--from', 'ONE', '--files', 'a.py'));
  assert.match(finish(root, 'ONE'), /Git ignores ONE\.json.*git add -f/);
});

test('a refused claim says how to join once the owner agrees', t => {
  const root = board(t, 'ONE');
  const refused = as(root, 'OTHER', 'begin', '--from', 'ONE', '--files', 'a.py');
  assert.notEqual(refused.status, 0);
  assert.match(refused.stderr, /add --owner-confirmed to begin/);
});
