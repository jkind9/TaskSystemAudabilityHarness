'use strict';
// Queue failures from the audit of 25 November 2026 (docs/queue-audit-validation.md), one test each;
// every one failed on b29ad52. This part: the owner's end goal, the launch check and the handover.
// Run: node --test task-system/tests/test_queue_integrity.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { HARNESS, env, as, ok, git, repo, writeGoal, measured } = require('./queue-fixture.js');
const { GOAL_TEMPLATE } = require('../queue-check.js');
const CHECK = ['--checked', 'python run.py -> error 2'];
const read = (root, rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const note = (root, input) => JSON.parse(spawnSync(process.execPath, [path.join(HARNESS, 'scripts/hooks/lean-session-note.js')],
  { input: JSON.stringify({ cwd: root, session_id: 'S', ...input }), env, encoding: 'utf8', windowsHide: true }).stdout).hookSpecificOutput.additionalContext;

test('no item starts until the owner\'s end goal is written; a placeholder from the form does not count', t => {
  const root = repo(t);
  ok(as(root, 'S', 'queue', 'add', 'Wider window', '--id', 'E1'));
  const refused = as(root, 'S', 'next');
  assert.notEqual(refused.status, 0);
  assert.match(refused.stderr, /No item starts until the owner's end goal is written\. task_list\/queue\/GOAL\.md needs: Project goal, Session target, Done looks like\./);
  assert.match(refused.stderr, /## Owner steers/, 'the refusal shows the form to fill in');
  assert.match(as(root, 'S', 'begin', '--from', 'E1', '--files', 'a.py').stderr, /No item starts until the owner's end goal is written/);
  fs.writeFileSync(path.join(root, 'task_list/queue/GOAL.md'), GOAL_TEMPLATE.replace('<what the owner wants in the end; who said it and when>', 'One count per walk.'));
  assert.match(as(root, 'S', 'next').stderr, /needs: Session target, Done looks like\./);
  writeGoal(root);
  assert.match(ok(as(root, 'S', 'next')), /^Next: E1 /);
});

test('a cycle or an unknown id stops the queue, naming each, instead of telling the session to stop', t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'S', 'queue', 'add', 'A', '--id', 'A', '--waits-on', 'B'));
  ok(as(root, 'S', 'queue', 'add', 'B', '--id', 'B', '--waits-on', 'A'));
  ok(as(root, 'S', 'queue', 'add', 'C', '--id', 'C', '--waits-on', 'Z9'));
  const stuck = as(root, 'S', 'next');
  assert.notEqual(stuck.status, 0);
  assert.match(stuck.stderr, /^The queue is stuck: no item is ready\. These dependencies can never be met: C waits on Z9, which is not in the queue; cycle: A waits on B waits on A\./);
  assert.doesNotMatch(stuck.stdout + stuck.stderr, /Stop here/);
  ok(as(root, 'S', 'queue', 'add', 'D', '--id', 'D'));
  const ready = as(root, 'S', 'begin', '--from', 'D', '--files', 'a.py');
  assert.match(ready.stderr, /These dependencies can never be met: C waits on Z9/, 'a ready item waits until the plan is fixed');
  ok(as(root, 'S', 'queue', 'skip', 'C', 'Z9 was never planned'));
  ok(as(root, 'S', 'queue', 'skip', 'A', 'breaks the cycle'));
  assert.match(ok(as(root, 'S', 'next')), /^Next: D [\s\S]*Can never start: B waits on A, which was skipped\. Skip each, or correct its waits_on line\./);
});

test('with nothing ready, next says whether the rest waits or the queue is finished; both say stop', t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'S', 'queue', 'add', 'E1', '--id', 'E1'));
  ok(as(root, 'S', 'queue', 'add', 'E2', '--id', 'E2', '--waits-on', 'owner: budget approved'));
  ok(as(root, 'S', 'begin', '--from', 'E1', '--files', 'a.py'));
  ok(as(root, 'S', 'finish', ...CHECK, ...measured(root)));
  assert.match(ok(as(root, 'S', 'next')), /^No item is ready: the rest wait on the owner or on an item still running\. Stop here[\s\S]*E2: waits on the owner: budget approved/);
  ok(as(root, 'S', 'queue', 'skip', 'E2', 'owner said no'));
  assert.match(ok(as(root, 'S', 'next')), /^No item is ready: the queue is finished\. Stop here/);
});

test('steers, the end goal and earlier decisions reach the page, a brief two items on, and the note after a compaction', t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'S', 'queue', 'add', 'E1', '--id', 'E1'));
  ok(as(root, 'S', 'queue', 'add', 'E2', '--id', 'E2', '--waits-on', 'E1'));
  ok(as(root, 'S', 'queue', 'add', 'E3', '--id', 'E3', '--waits-on', 'E2'));
  assert.match(ok(as(root, 'S', 'queue', 'steer', 'Outdoor walks first', '--change', 'E3 runs on the street recordings')),
    /^Recorded under Owner steers in task_list\/queue\/GOAL\.md: \d{4}-\d\d-\d\d \d\d:\d\d, owner: "Outdoor walks first"\. Changed: E3 runs on the street recordings/);
  assert.match(read(root, 'task_list/queue/GOAL.md'), /## Owner steers\n\n- \d{4}-\d\d-\d\d \d\d:\d\d, owner: "Outdoor walks first"\.[^\n]*\n$/);
  ok(as(root, 'S', 'begin', '--from', 'E1', '--files', 'a.py'));
  ok(as(root, 'S', 'finish', ...CHECK, ...measured(root), '--left', 'DECISION-X: owner away, so I chose threshold 3 for later items'));
  ok(as(root, 'S', 'begin', '--from', 'E2', '--files', 'a.py'));
  ok(as(root, 'S', 'finish', ...CHECK, ...measured(root), '--left', 'none'));
  const page = read(root, 'task_list/SESSION.md');
  assert.match(page, /^# Queue session\n\n\*\*Running\.\*\* [^\n]*\n\n## Now\n/);
  assert.match(page, /## End goal\n\n### Project goal\n\nOne bump count per walk/);
  assert.match(page, /## Decisions and open questions, newest first\n\n- \*\*E1\*\* \(task 00\)\n {2}- DECISION-X: owner away, so I chose threshold 3 for later items\n/);
  const brief = ok(as(root, 'W', 'next', '--brief'));
  assert.match(brief, /^Item E3: E3$/m);
  assert.match(brief, /The owner's end goal, which this item serves \(task_list\/queue\/GOAL\.md\):\n## Project goal\n\nOne bump count per walk/);
  assert.match(brief, /owner: "Outdoor walks first"/);
  assert.match(brief, /Decisions and open questions from earlier items, newest first:\n- E1 \(task 00\): DECISION-X/);
  const after = note(root, { source: 'compact' });
  assert.match(after, /The owner's end goal \(task_list\/queue\/GOAL\.md\):\nProject goal: One bump count per walk/);
  assert.match(after, /Latest owner steers, newest first \(1 in all\):\n- [^\n]*Outdoor walks first/);
  assert.match(after, /Decisions and open questions so far, newest first:\n- E1 \(task 00\): DECISION-X/);
});

test('NOTES.md shows on the page, is never a queue item, and is named with the board files', t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'S', 'queue', 'add', 'E1', '--id', 'E1'));
  fs.writeFileSync(path.join(root, 'task_list/queue/NOTES.md'), '# Notes\n\n## Where we stand\n\n3 of 9 done; the GPU queue is slow.\n');
  assert.match(ok(as(root, 'S', 'next')), /^Next: E1 /, 'NOTES.md is not offered as an item');
  assert.doesNotMatch(ok(as(root, 'S', 'queue')), /NOTES/);
  ok(as(root, 'S', 'queue', 'page'));
  const page = read(root, 'task_list/SESSION.md');
  assert.match(page, /The lane's notes go in task_list\/queue\/NOTES\.md/);
  assert.match(page, /## Run order\n\n1\. E1 [^\n]*\n\n## Notes\n\n### Where we stand\n\n3 of 9 done; the GPU queue is slow\.\n/);
  ok(as(root, 'S', 'begin', '--from', 'E1', '--files', 'a.py'));
  assert.match(ok(as(root, 'S', 'finish', ...CHECK, ...measured(root))), /Commit these task board files with the work: [^\n]*queue\/NOTES\.md/);
});

test('on a docs/tasks board every path the queue names is under docs/tasks', t => {
  const root = repo(t, 'docs/tasks');
  writeGoal(root, 'docs/tasks');
  ok(as(root, 'S', 'queue', 'add', 'E1', '--id', 'E1'));
  fs.writeFileSync(path.join(root, 'docs/tasks/queue/RULES.md'), 'GPU first.\n');
  const after = note(root, { source: 'compact' });
  assert.match(after, /Live page: docs\/tasks\/SESSION\.md\./);
  assert.match(after, /The owner's end goal \(docs\/tasks\/queue\/GOAL\.md\)/);
  assert.match(after, /Standing rules \(docs\/tasks\/queue\/RULES\.md\)/);
  assert.doesNotMatch(after, /task_list/);
  assert.doesNotMatch(ok(as(root, 'S', 'next', '--brief')), /task_list/);
  assert.ok(fs.existsSync(path.join(root, 'docs/tasks/SESSION.md')));
});

// Fixes 2 and 3: one readiness rule for both ways to close an item, and evidence before release.
const commitAll = (root, message) => { git(root, 'add', '-A'); assert.equal(git(root, 'commit', '-qm', message).status, 0); };

test('finish --item cannot close an item the owner is holding, so its dependent never starts', t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'S', 'queue', 'add', 'E1', '--id', 'E1', '--waits-on', 'owner: approve the budget'));
  ok(as(root, 'S', 'queue', 'add', 'E2', '--id', 'E2', '--waits-on', 'E1:adopted'));
  ok(as(root, 'S', 'begin', 'Unrelated chore', '--files', 'a.py'));
  fs.writeFileSync(path.join(root, 'out.json'), '{"error": 1}\n');
  const refused = as(root, 'S', 'finish', ...CHECK, '--verdict', 'adopted', '--result', 'out.json', '--item', 'E1');
  assert.match(refused.stderr, /item E1 cannot be closed by this task: waits on the owner: approve the budget\. Nothing was changed\./);
  assert.match(read(root, 'task_list/queue/E1.md'), /^status: queued$/m);
  assert.match(ok(as(root, 'FRESH', 'next')), /^No item is ready: the rest wait/);
});

test('a verdict that reports a measurement needs its results file; failed and inconclusive need the cause', t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'S', 'queue', 'add', 'E1', '--id', 'E1', '--adopt-if', 'error below 2'));
  ok(as(root, 'S', 'begin', '--from', 'E1', '--files', 'a.py'));
  assert.match(as(root, 'S', 'finish', ...CHECK, '--verdict', 'adopted').stderr, /--verdict adopted needs --result <the results file the run wrote>/);
  assert.match(as(root, 'S', 'finish', ...CHECK, '--verdict', 'inconclusive').stderr, /--verdict inconclusive needs --summary/);
  ok(as(root, 'S', 'finish', ...CHECK, '--verdict', 'inconclusive', '--summary', 'The recording was cut short.'));
});

test('a measured verdict needs the check that produced it on every try; failed keeps the one-refusal rule', t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'S', 'queue', 'add', 'E1', '--id', 'E1'));
  ok(as(root, 'S', 'queue', 'add', 'E2', '--id', 'E2'));
  ok(as(root, 'S', 'begin', '--from', 'E1', '--files', 'a.py'));
  for (const checked of ['not run', 'not run', 'no test exists: it is a timing']) {
    const r = as(root, 'S', 'finish', '--checked', checked, ...measured(root));
    assert.notEqual(r.status, 0, checked);
    assert.match(r.stderr, /--verdict measured reports a measurement, so --checked names the command that measured it/);
  }
  ok(as(root, 'S', 'finish', ...CHECK, ...measured(root)));
  ok(as(root, 'S', 'begin', '--from', 'E2', '--files', 'a.py'));
  const failed = ['--checked', 'not run', '--verdict', 'failed', '--summary', 'The recording is missing.'];
  assert.notEqual(as(root, 'S', 'finish', ...failed).status, 0);
  ok(as(root, 'S', 'finish', ...failed));
});

test('a dependent needing a result starts once the file is committed as recorded; a replaced or removed file stops it', t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'S', 'queue', 'add', 'E1', '--id', 'E1'));
  ok(as(root, 'S', 'queue', 'add', 'E2', '--id', 'E2', '--waits-on', 'E1:result'));
  ok(as(root, 'S', 'begin', '--from', 'E1', '--files', 'a.py,out.json'));
  assert.match(ok(as(root, 'S', 'finish', ...CHECK, ...measured(root))), /Commit out\.json with the work: an item that needs this result starts once it is committed/);
  assert.match(ok(as(root, 'S', 'next')), /^No item is ready: the rest wait[\s\S]*E2: waits on E1 \(needs a result: out\.json is not committed yet\)/);
  commitAll(root, 'E1');
  assert.match(ok(as(root, 'S', 'next')), /^Next: E2 /);
  fs.writeFileSync(path.join(root, 'out.json'), '{"error": 99}\n');
  commitAll(root, 'E1 again, by hand');
  const replaced = as(root, 'S', 'next');
  assert.match(replaced.stderr, /^The queue is stuck: no item is ready\. These dependencies can never be met: E2 needs a result from E1, but out\.json changed since finish\./);
  git(root, 'rm', '-q', 'out.json');
  commitAll(root, 'remove E1 results');
  assert.match(as(root, 'S', 'next').stderr, /E2 needs a result from E1, but out\.json is missing/);
});

test('a CRLF results file: the row keeps the blob git commits, and the commit the work ran on as ran_at', t => {
  const root = repo(t);
  writeGoal(root);
  git(root, 'config', 'core.autocrlf', 'true');
  ok(as(root, 'S', 'queue', 'add', 'E1', '--id', 'E1'));
  ok(as(root, 'S', 'queue', 'add', 'E2', '--id', 'E2', '--waits-on', 'E1:result'));
  const base = git(root, 'rev-parse', 'HEAD').stdout.trim();
  ok(as(root, 'S', 'begin', '--from', 'E1', '--files', 'a.py,out.json'));
  fs.writeFileSync(path.join(root, 'out.json'), '{\r\n  "error": 2\r\n}\r\n');
  ok(as(root, 'S', 'finish', ...CHECK, '--verdict', 'measured', '--result', 'out.json'));
  commitAll(root, 'E1');
  const row = JSON.parse(read(root, 'task_list/results.jsonl').trim());
  assert.equal(row.ran_at, base);
  assert.equal(row.result.blob, git(root, 'rev-parse', 'HEAD:out.json').stdout.trim());
  assert.notEqual(row.result.sha256, require('node:crypto').createHash('sha256').update(git(root, 'show', 'HEAD:out.json').stdout).digest('hex'), 'the working file and the committed bytes differ');
  assert.match(ok(as(root, 'S', 'next')), /^Next: E2 /);
});

test('a results file git ignores is checked against its SHA-256 on disk', t => {
  const root = repo(t);
  writeGoal(root);
  fs.writeFileSync(path.join(root, '.gitignore'), 'runs/\n');
  ok(as(root, 'S', 'queue', 'add', 'E1', '--id', 'E1'));
  ok(as(root, 'S', 'queue', 'add', 'E2', '--id', 'E2', '--waits-on', 'E1:result'));
  ok(as(root, 'S', 'begin', '--from', 'E1', '--files', 'a.py'));
  fs.mkdirSync(path.join(root, 'runs'));
  ok(as(root, 'S', 'finish', ...CHECK, ...measured(root, 'runs/out.json')));
  assert.equal(JSON.parse(read(root, 'task_list/results.jsonl').trim()).result.blob, null);
  assert.match(ok(as(root, 'S', 'next')), /^Next: E2 /);
  fs.writeFileSync(path.join(root, 'runs/out.json'), '{"error": 99}\n');
  assert.match(as(root, 'S', 'next').stderr, /E2 needs a result from E1, but runs\/out\.json changed since finish/);
});

// Fixes 4-6: begin and finish survive interruption, one change to an item at a time, one lane.
const queue = require('../queue.js');
const { spawn } = require('node:child_process');
const { CLI } = require('./queue-fixture.js');
const itemText = (root, id) => read(root, 'task_list/queue/' + id + '.md');
const twoItems = (t, waits = '') => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'S', 'queue', 'add', 'E1', '--id', 'E1'));
  ok(as(root, 'S', 'queue', 'add', 'E2', '--id', 'E2', ...(waits ? ['--waits-on', waits] : [])));
  return root;
};

test('a begin stopped after its claim: the same session retakes the item at once, another after the claim lapses', t => {
  const root = twoItems(t);
  fs.writeFileSync(path.join(root, 'task_list/open'), 'a file where the open folder goes');
  assert.notEqual(as(root, 'S', 'begin', '--from', 'E1', '--files', 'a.py').status, 0);
  fs.unlinkSync(path.join(root, 'task_list/open'));
  const other = as(root, 'OTHER', 'begin', '--from', 'E1', '--files', 'a.py');
  assert.match(other.stderr, /item E1 cannot start: claimed by task 00 at [\d: -]+, whose record is not written; the claim lapses 2 minutes after it was made/);
  assert.match(ok(as(root, 'OTHER', 'next')), /^Next: E2 /, 'the next item is offered instead');
  assert.match(ok(as(root, 'S', 'begin', '--from', 'E1', '--files', 'a.py')), /queue item E1 taken/);
  assert.match(itemText(root, 'E1'), /^status: taken$/m);
});

test('a claim with no record lapses after two minutes for every session', t => {
  const root = twoItems(t);
  fs.writeFileSync(path.join(root, 'task_list/open'), 'a file where the open folder goes');
  as(root, 'S', 'begin', '--from', 'E1', '--files', 'a.py');
  fs.unlinkSync(path.join(root, 'task_list/open'));
  const old = new Date(Date.now() - 3 * 60 * 1000);
  fs.utimesSync(path.join(root, 'task_list/.ids/item-e1'), old, old);
  assert.match(ok(as(root, 'OTHER', 'next')), /^Next: E1 /);
  ok(as(root, 'OTHER', 'begin', '--from', 'E1', '--files', 'a.py'));
});

test('a begin stopped after writing its record, before marking the item taken: that task can still finish it', t => {
  const root = twoItems(t);
  const file = path.join(root, 'task_list/queue/E1.md');
  fs.chmodSync(file, 0o444);
  assert.notEqual(as(root, 'S', 'begin', '--from', 'E1', '--files', 'a.py').status, 0);
  fs.chmodSync(file, 0o644);
  assert.match(itemText(root, 'E1'), /^status: queued$/m);
  assert.match(as(root, 'OTHER', 'begin', '--from', 'E1', '--files', 'a.py').stderr, /claimed by task 00 at [\d: -]+, which finishes it \(task\.js adopt 00 if its session ended\)/);
  ok(as(root, 'S', 'finish', ...CHECK, ...measured(root)));
  assert.match(itemText(root, 'E1'), /^status: done$/m);
});

test('a finish whose record cannot be saved does not release the dependent', t => {
  const root = twoItems(t, 'E1');
  ok(as(root, 'S', 'begin', '--from', 'E1', '--files', 'a.py'));
  const [file] = fs.readdirSync(path.join(root, 'task_list/open'));
  fs.mkdirSync(path.join(root, 'task_list/done', file), { recursive: true });
  assert.notEqual(as(root, 'S', 'finish', ...CHECK, ...measured(root)).status, 0);
  assert.match(ok(as(root, 'FRESH', 'next')), /^No item is ready: the rest wait/);
  fs.rmdirSync(path.join(root, 'task_list/done', file));
  ok(as(root, 'S', 'finish', ...CHECK, ...measured(root)));
  assert.match(ok(as(root, 'FRESH', 'next')), /^Next: E2 /);
});

test('a skip between a claim and the take wins: begin gives the item up and the reason stays', t => {
  const root = twoItems(t);
  const board = path.join(root, 'task_list');
  const item = queue.itemToTake(board, 'E1');
  queue.claim(board, item, '00');
  assert.match(ok(as(root, 'OWNER', 'queue', 'skip', 'E1', 'wrong dataset')), /^Skipped E1: wrong dataset/);
  assert.equal(queue.take(item, '00', board), 'skipped: wrong dataset');
  assert.match(itemText(root, 'E1'), /^status: skipped$/m);
  assert.match(itemText(root, 'E1'), /^skipped_because: wrong dataset$/m);
});

test('a skip and a begin at the same moment, 20 times: never both reported done with the skip lost', async t => {
  const run = (root, session, ...args) => new Promise(resolve => {
    const child = spawn(process.execPath, [CLI, ...args], { cwd: root, env: { ...env, CLAUDE_CODE_SESSION_ID: session }, windowsHide: true });
    let out = '';
    child.stdout.on('data', d => { out += d; });
    child.on('exit', code => resolve({ code, out }));
  });
  for (let n = 0; n < 20; n++) {
    const root = twoItems(t);
    const [begun, skipped] = await Promise.all([run(root, 'LANE', 'begin', '--from', 'E1', '--files', 'a.py'), run(root, 'OWNER', 'queue', 'skip', 'E1', 'owner cancelled')]);
    const text = itemText(root, 'E1'), open = fs.existsSync(path.join(root, 'task_list/open')) ? fs.readdirSync(path.join(root, 'task_list/open')) : [];
    assert.equal(skipped.code, 0, 'round ' + n);
    if (/^status: taken$/m.test(text)) {
      assert.equal(begun.code, 0, 'round ' + n);
      assert.match(skipped.out, /is running in task 00, so it was not skipped: the cancellation is recorded/, 'round ' + n);
      assert.match(text, /^cancelled: owner cancelled/m, 'round ' + n);
    } else {
      assert.match(text, /^status: skipped$/m, 'round ' + n);
      assert.match(text, /^skipped_because: owner cancelled$/m, 'round ' + n);
      assert.notEqual(begun.code, 0, 'round ' + n);
      assert.deepEqual(open, [], 'round ' + n + ': no record left open');
    }
  }
});

test('a cancelled running item: the holder is told by next, the page and the stop gate; the row keeps it', t => {
  const root = twoItems(t);
  ok(as(root, 'S', 'begin', '--from', 'E1', '--files', 'a.py'));
  ok(as(root, 'OWNER', 'queue', 'skip', 'E1', 'budget cut'));
  assert.match(ok(as(root, 'S', 'next')), /^The owner cancelled item E1: budget cut \([\d: -]+\)\. Stop its job and finish it/);
  assert.match(read(root, 'task_list/SESSION.md'), /- E1 E1 \(task 00\); cancelled by the owner: budget cut/);
  const stop = spawnSync(process.execPath, [path.join(HARNESS, 'scripts/hooks/lean-stop-gate.js')], { input: JSON.stringify({ cwd: root, session_id: 'S' }), env, encoding: 'utf8', windowsHide: true });
  assert.match(stop.stderr, /^\[Hook\] The owner cancelled item E1: budget cut/);
  ok(as(root, 'S', 'finish', ...CHECK, '--verdict', 'inconclusive', '--summary', 'Stopped when the owner cancelled it.'));
  assert.match(JSON.parse(read(root, 'task_list/results.jsonl').trim()).cancelled, /^budget cut/);
});

test('only the sessions running the queue accept or reject proposals, from the moment it is built; queue lane adds one', t => {
  const root = twoItems(t);
  ok(as(root, 'RES1', 'queue', 'add', 'Idea', '--id', 'P1', '--proposed'));
  assert.match(as(root, 'RES2', 'queue', 'rank', 'P1', '0').stderr, /only a session running this queue \(task_list\/queue\/LANE: S\) accepts proposals/, 'while the queue is planned');
  ok(as(root, 'LANE', 'begin', '--from', 'E1', '--files', 'a.py'));
  assert.match(as(root, 'RES2', 'queue', 'skip', 'P1', 'no').stderr, /\(task_list\/queue\/LANE: S, LANE\) rejects proposals/);
  assert.match(ok(as(root, 'LATER', 'queue', 'lane')), /This session \(lane LATER\) runs the queue\. Lanes: S, LANE, LATER\./);
  assert.match(ok(as(root, 'LATER', 'queue', 'rank', 'P1', '0')), /^Accepted P1/);
});

test('queue mode follows the lane and the queue: questions are allowed while building and after the end, and HARNESS_LANE carries it to a new session', t => {
  const root = twoItems(t);
  const hook = (name, session, lane = '') => spawnSync(process.execPath, [path.join(HARNESS, 'scripts/hooks', name)],
    { input: JSON.stringify({ cwd: root, session_id: session }), env: { ...env, ...(lane ? { HARNESS_LANE: lane } : {}) }, encoding: 'utf8', windowsHide: true }).status;
  const asLane = (session, lane, ...args) => spawnSync(process.execPath, [CLI, ...args], { cwd: root, env: { ...env, CLAUDE_CODE_SESSION_ID: session, HARNESS_LANE: lane }, encoding: 'utf8', windowsHide: true });
  assert.equal(hook('queue-ask-gate.js', 'A', 'night'), 0, 'building the queue: the owner is there');
  assert.equal(asLane('A', 'night', 'begin', '--from', 'E1', '--files', 'a.py').status, 0);
  assert.equal(hook('queue-ask-gate.js', 'A', 'night'), 2);
  assert.equal(asLane('A', 'night', 'finish', ...CHECK, ...measured(root)).status, 0);
  assert.equal(hook('lean-stop-gate.js', 'B', 'night'), 2, 'a new session of the lane: E2 is ready');
  assert.equal(hook('queue-ask-gate.js', 'B', 'night'), 2);
  assert.equal(hook('queue-ask-gate.js', 'C'), 0, 'a session outside the lane');
  ok(as(root, 'B', 'queue', 'skip', 'E2', 'not needed'));
  assert.equal(hook('queue-ask-gate.js', 'B', 'night'), 0, 'the queue is finished');
  assert.equal(hook('lean-stop-gate.js', 'B', 'night'), 0);
});
