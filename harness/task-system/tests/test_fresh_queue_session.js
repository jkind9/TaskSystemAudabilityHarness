'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { HARNESS, as, env, git, measured, ok, repo, writeGoal } = require('./queue-fixture.js');

const file = (root, relative) => path.join(root, 'task_list', relative);
const read = (root, relative) => fs.readFileSync(file(root, relative), 'utf8');
const write = (root, relative, value) => fs.writeFileSync(file(root, relative), value);
const cli = (root, session, ...args) => ok(as(root, session, ...args));
function start(root, session, source = 'startup') {
  const output = ok(spawnSync(process.execPath, [path.join(HARNESS, 'scripts/hooks/lean-session-note.js')], {
    env, cwd: root, encoding: 'utf8', windowsHide: true,
    input: JSON.stringify({ cwd: root, session_id: session, source }),
  }));
  return output ? JSON.parse(output).hookSpecificOutput.additionalContext : '';
}

test('fresh startup rebuilds SESSION.md around the current plan and archives legacy plans and stage notes', t => {
  const root = repo(t);
  writeGoal(root);
  cli(root, 'old', 'queue', 'add', 'Current key stage', '--id', 'KEY');
  cli(root, 'old', 'queue', 'steer', 'Raw request to reorder the work.', '--change', 'Kept the key stage first.');
  cli(root, 'old', 'queue', 'note', 'Yesterday', 'Old session notes.');
  write(root, 'queue/RULES.md', '# Project rules\n\nKeep the measurement receipt.\n');
  for (const legacy of ['PLAN.md', 'PLAN_2026-11-26_night.md', 'STEERS_FULL.md']) write(root, legacy, 'Archive this ' + legacy + '\n');
  const note = start(root, 'fresh');
  assert.match(note, /task_list\/SESSION\.md/);
  assert.doesNotMatch(note, /GOAL\.md|Yesterday/);
  const page = read(root, 'SESSION.md');
  assert.match(page, /One bump count per walk.*\n[\s\S]*Current key stage/);
  assert.match(page, /Kept the key stage first\./);
  assert.match(page, /## Standing rules\n\n### Project rules\n\nKeep the measurement receipt\./);
  assert.doesNotMatch(page, /Raw request|Old session notes/);
  for (const legacy of ['PLAN.md', 'PLAN_2026-11-26_night.md', 'STEERS_FULL.md', 'queue/GOAL.md']) {
    assert.equal(fs.existsSync(file(root, legacy)), false, legacy);
    assert.ok(read(root, 'archive/queue-plans/' + legacy));
  }
  write(root, 'SESSION.md', page.replace('Find the smoothing that halves the count error.', 'Check the current results.'));
  assert.match(cli(root, 'fresh', 'queue', 'status', '--full'), /Target: Check the current results/);
  assert.match(cli(root, 'fresh', 'next', 'KEY', '--brief'), /task_list\/SESSION\.md[\s\S]+Check the current results/);
});

test('startup moves completed and skipped queue files out of the active folder and keeps dependency proofs', t => {
  const root = repo(t);
  writeGoal(root);
  cli(root, 'old', 'queue', 'add', 'Complete this result', '--id', 'OLD');
  cli(root, 'old', 'begin', '--from', 'OLD', '--files', 'a.py');
  cli(root, 'old', 'finish', '--checked', 'node --test -> passed', ...measured(root), '--left', 'Obsolete handoff note.');
  ok(git(root, 'add', '--', 'out.json'));
  ok(git(root, 'commit', '-qm', 'dependency result'));
  cli(root, 'old', 'queue', 'add', 'Current stage', '--id', 'KEY', '--waits-on', 'OLD:result');
  for (let i = 0; i < 130; i++) {
    const id = 'OLD' + i, status = i < 90 ? 'done' : 'skipped';
    write(root, 'queue/' + id + '.md', '---\nid: ' + id + '\nstatus: ' + status + '\n---\n');
  }
  start(root, 'fresh');
  start(root, 'fresh');
  assert.equal(fs.readdirSync(file(root, 'queue/archive')).length, 131);
  assert.ok(read(root, 'queue/KEY.md'));
  assert.ok(read(root, 'queue/archive/OLD.md'));
  assert.match(read(root, 'results.jsonl'), /Obsolete handoff note/);
  assert.doesNotMatch(read(root, 'SESSION.md'), /Obsolete handoff note/);
  assert.match(read(root, 'SESSION.md'), /91 done/);
  assert.match(cli(root, 'fresh', 'next', 'KEY', '--brief'), /Results this item builds on:\r?\n- OLD measured:/);
});

test('a fresh session leaves another session’s claim and task intact and only an explicit resume gives its task context', t => {
  const root = repo(t);
  writeGoal(root);
  cli(root, 'old', 'queue', 'add', 'Existing run', '--id', 'LIVE');
  cli(root, 'old', 'begin', '--from', 'LIVE', '--files', 'a.py');
  const item = read(root, 'queue/LIVE.md');
  const claim = read(root, '.ids/item-live/attempt.json');
  const record = read(root, 'open/00_existing_run.md');
  assert.doesNotMatch(start(root, 'fresh'), /Open in another session|task\.js adopt/);
  assert.doesNotMatch(start(root, 'old'), /Open task 00|finish task 00/);
  assert.match(start(root, 'old', 'resume'), /Open task 00 .*Existing run/);
  assert.equal(read(root, 'queue/LIVE.md'), item);
  assert.equal(read(root, '.ids/item-live/attempt.json'), claim);
  assert.equal(read(root, 'open/00_existing_run.md'), record);
});
