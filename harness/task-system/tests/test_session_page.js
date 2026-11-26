'use strict';
// The session page the owner reads (task_list/SESSION.md): planned or running, what runs next and why, the
// lane's notes, the owner's steers, what changed in the plan. Also the note after a compaction, which carries
// the same facts. Run: node --test task-system/tests/test_session_page.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { spawnSync } = require('node:child_process');
const { HARNESS, env, as, ok, repo, writeGoal, measured } = require('./queue-fixture.js');
const CHECK = ['--checked', 'python run.py -> error 2'];
const read = (root, rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const gate = (root, script, session, input = {}) => spawnSync(process.execPath, [path.join(HARNESS, 'scripts/hooks', script)], { input: JSON.stringify({ cwd: root, session_id: session, ...input }), env, encoding: 'utf8', windowsHide: true });
const note = (root, source = 'compact') => JSON.parse(gate(root, 'lean-session-note.js', 'S', { source }).stdout).hookSpecificOutput.additionalContext;

/** A board with one finished item and one ready one, run by session S (the queue is in queue mode). */
function running(t) {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'S', 'queue', 'add', 'First', '--id', 'E1'));
  ok(as(root, 'S', 'queue', 'add', 'Second', '--id', 'E2', '--why', 'E1 left a question', '--cost', '10 min', '--lane', 'GPU'));
  ok(as(root, 'S', 'begin', '--from', 'E1', '--files', 'a.py'));
  ok(as(root, 'S', 'finish', ...CHECK, ...measured(root), '--summary', 'E1 gave error 2.'));
  return root;
}

test('a planned queue starts nothing, asks nothing back and lets the session stop, until the owner says go', t => {
  const root = running(t);
  assert.notEqual(gate(root, 'lean-stop-gate.js', 'S').status, 0, 'without a plan the gate pushes the next item');
  ok(as(root, 'S', 'queue', 'plan', 'the owner reviews the order'));
  const notice = /The queue is planned, not running \(the owner reviews the order, since .*\)\. Nothing starts until the owner gives the go-ahead/;
  assert.match(as(root, 'S', 'next').stderr, notice);
  assert.match(as(root, 'S', 'next', '--brief').stderr, notice, 'no brief either');
  assert.match(as(root, 'S', 'begin', '--from', 'E2', '--files', 'a.py').stderr, notice);
  assert.equal(gate(root, 'lean-stop-gate.js', 'S').status, 0, 'the stop gate does not push E2');
  assert.equal(gate(root, 'queue-ask-gate.js', 'S').status, 0, 'a question is allowed');
  assert.match(ok(as(root, 'S', 'queue')), notice);
  assert.match(note(root), /The queue is planned, not running.*Live page/);
  assert.match(read(root, 'task_list/SESSION.md'), /^# Queue session\n\n\*\*Planned, waiting for your go-ahead\*\* \(since .*: the owner reviews the order\)\. Nothing starts until you say go\. Queue: 1 ready/);
  assert.equal(as(root, 'S', 'queue', 'start').status, 1, 'start needs the owner\'s words');
  assert.match(ok(as(root, 'S', 'queue', 'start', 'Go, in that order')), /The queue is running/);
  assert.match(ok(as(root, 'S', 'next')), /^Next: E2 Second/);
  assert.match(read(root, 'task_list/SESSION.md'), /\*\*Running\.\*\*/);
  assert.match(as(root, 'S', 'queue', 'start', 'again').stderr, /not planned, so it needs no go-ahead/);
  assert.ok(!fs.existsSync(path.join(root, 'task_list/queue/STATE')));
});

test('the page leads with status, what runs now and the run order with reasons; the goal is last', t => {
  const root = running(t);
  fs.writeFileSync(path.join(root, 'task_list/queue/NOTES.md'), '# Notes\n\n## Where we stand\n\nE1 is done; E2 is next on the GPU.\n');
  ok(as(root, 'S', 'queue', 'steer', 'Outdoor walks first', '--change', 'E2 uses the street recordings'));
  const page = read(root, 'task_list/SESSION.md');
  const order = ['## Now', '## Waiting on you', '## Run order', '## Notes', '## Your steers, newest first', '## Done, newest first', '## Waiting on other items', '## What changed in the plan, newest first', '## End goal'].map(h => page.indexOf(h));
  assert.ok(order.every(i => i >= 0), 'every section is on the page: ' + order);
  assert.deepEqual(order, [...order].sort((x, y) => x - y), 'in that order');
  assert.match(page, /## Run order\n\n1\. E2 Second\n {2}- Why: E1 left a question\n {2}- Cost: 10 min\n {2}- Lane: GPU\n/);
  assert.match(page, /### Where we stand\n\nE1 is done; E2 is next on the GPU\./);
  assert.match(page, /## Your steers, newest first\n\n- \d{4}-\d\d-\d\d \d\d:\d\d: E2 uses the street recordings\n {2}- You said: "Outdoor walks first"\n\nYour words in full: task_list\/queue\/GOAL\.md\./);
  assert.match(page, /## Done, newest first\n\n- \*\*E1 First\*\*: measured/);
  assert.match(page, /## What changed in the plan, newest first\n\n- \d{4}-\d\d-\d\d \d\d:\d\d steer: E2 uses the street recordings\n- \d{4}-\d\d-\d\d \d\d:\d\d added E2 "Second" at rank 2: E1 left a question\n- \d{4}-\d\d-\d\d \d\d:\d\d added E1 "First" at rank 1/);
});

test('every change to the plan is dated on the page and named with the files to commit', t => {
  const root = running(t);
  ok(as(root, 'S', 'queue', 'add', 'Third', '--id', 'E3'));
  ok(as(root, 'S', 'queue', 'rank', 'E3', '1'));
  ok(as(root, 'S', 'queue', 'skip', 'E3', 'the owner dropped it'));
  const changes = read(root, 'task_list/queue/CHANGES');
  for (const what of [/added E3 "Third" at rank 3/, /moved E3 to rank 1/, /skipped E3: the owner dropped it/]) assert.match(changes, what);
  const page = read(root, 'task_list/SESSION.md');
  assert.match(page, /## What changed in the plan, newest first\n\n- [\d-]+ [\d:]+ skipped E3: the owner dropped it\n/);
  ok(as(root, 'S', 'begin', '--from', 'E2', '--files', 'b.py'));
  assert.match(ok(as(root, 'S', 'finish', ...CHECK, ...measured(root, 'b.json'))), /Commit these task board files with the work: [^\n]*queue\/CHANGES/);
});

test('the note after a compaction carries what the page leads with, the owner\'s steers and the notes, cut short', t => {
  const root = running(t);
  fs.writeFileSync(path.join(root, 'task_list/queue/NOTES.md'), '# Notes\n\n' + 'The GPU queue is slow. '.repeat(100) + '\n');
  ok(as(root, 'S', 'queue', 'steer', 'Outdoor walks first', '--change', 'E2 uses the street recordings'));
  const text = note(root);
  assert.match(text, /Where the queue stands \(task_list\/SESSION\.md\): running\. Queue: 1 ready, 0 taken, 0 waiting, 1 done\./);
  assert.match(text, /Next: E2 Second/);
  assert.match(text, /Last finished: E1 measured \(E1 gave error 2\.\)/);
  assert.match(text, /owner: "Outdoor walks first"/);
  assert.match(text, /Notes:\n[\s\S]*cut; the rest is in task_list\/queue\/NOTES\.md/);
  assert.ok(text.length < 7000, 'bounded: ' + text.length + ' characters');
});

test('a section folded into GOAL.md is on the page and out of the brief; the three goal sections and steers stay in it', t => {
  const root = running(t);
  fs.appendFileSync(path.join(root, 'task_list/queue/GOAL.md'), '\n## Where we stand\n\nFOLDED: the GPU run is at 3 of 9.\n');
  ok(as(root, 'S', 'queue', 'page'));
  assert.match(read(root, 'task_list/SESSION.md'), /FOLDED: the GPU run is at 3 of 9\./);
  const text = ok(as(root, 'S', 'next', '--brief'));
  assert.doesNotMatch(text, /FOLDED/);
  assert.match(text, /## Project goal\n\nOne bump count per walk[\s\S]*## Session target[\s\S]*## Done looks like[\s\S]*## Owner steers/);
});

test('the page reads one item at a time: a plain steer line, notes as points, summaries as sentences, rules shown', t => {
  const root = running(t);
  fs.writeFileSync(path.join(root, 'task_list/queue/RULES.md'), '- Every README ends with "Reviewed: no".\n');
  ok(as(root, 'S', 'queue', 'steer', 'Please could we stop running anything on the old recordings from now on, they are too noisy to trust for the comparison', '--change', 'E2 now uses the new recordings only', '--summary', 'Old recordings are out; E2 uses the new ones.'));
  ok(as(root, 'S', 'begin', '--from', 'E2', '--files', 'b.py'));
  ok(as(root, 'S', 'finish', ...CHECK, ...measured(root, 'b.json'), '--summary', 'E2 ran on the new recordings. The error fell from 5 to 2.', '--left', 'Owner to choose the threshold for E3; the GPU queue is slow'));
  const page = read(root, 'task_list/SESSION.md');
  assert.match(page, /## Your steers, newest first\n\n- [\d-]+ [\d:]+: Old recordings are out; E2 uses the new ones\.\n {2}- You said: "Please could we stop running anything on the old recordings from now on, they \.\.\."\n {2}- Changed: E2 now uses the new recordings only\n/);
  assert.match(page, /## Decisions and open questions, newest first\n\n- \*\*E2\*\* \(task 01\)\n {2}- Owner to choose the threshold for E3\n {2}- the GPU queue is slow\n/);
  assert.match(page, /- \*\*E2 Second\*\*: measured \([^)]*\)\.\n {2}- E2 ran on the new recordings\.\n {2}- The error fell from 5 to 2\.\n {2}- Results: b\.json\n/);
  assert.match(page, /## Standing rules\n\n- Every README ends with "Reviewed: no"\.\n/);
  assert.match(read(root, 'task_list/queue/GOAL.md'), /owner: "Please could we stop running anything on the old recordings from now on, they are too noisy to trust for the comparison"\. Changed: E2 now uses the new recordings only Summary: Old recordings are out; E2 uses the new ones\./, 'the words as said stay in GOAL.md');
});

test('a note splits into points at ";" and line breaks', () => {
  const { points } = require('../queue-page.js');
  assert.deepEqual(points('Only window 5 tested; rec_long.csv missing.\nReviewed: no'), ['Only window 5 tested', 'rec_long.csv missing.', 'Reviewed: no']);
  assert.deepEqual(points('Owner to choose the threshold; the GPU run takes 40 minutes'), ['Owner to choose the threshold', 'the GPU run takes 40 minutes']);
});

// The branch once sent a long note back once and took the same text on the retry: 32 of FYLD's 54 finishes
// would have paid that extra turn for nothing. Length is the brief's request; refusals are for evidence.
test('finish publishes a long note on the first call, and the page keeps each point whole', t => {
  const root = running(t);
  ok(as(root, 'S', 'begin', '--from', 'E2', '--files', 'b.py'));
  const long = 'A very long note that keeps going '.repeat(8).trim();
  ok(as(root, 'S', 'finish', ...CHECK, ...measured(root, 'b.json'), '--left', long + '; Owner to choose the threshold', '--summary', 'One sentence. '.repeat(40).trim()));
  const page = read(root, 'task_list/SESSION.md');
  assert.ok(page.includes('  - ' + long), 'the long point is on the page whole');
  assert.match(page, /\n {2}- Owner to choose the threshold\n/);
});

test('a board from before queue/STATE: queue plan holds it, keeps its open records, and the newest steer leads after a restart', t => {
  const root = repo(t);
  writeGoal(root);
  const goal = path.join(root, 'task_list/queue/GOAL.md');
  // FYLD's hand-kept list ran newest first, in its own line form; queue steer appends in time order.
  fs.writeFileSync(goal, read(root, 'task_list/queue/GOAL.md').replace('- none yet', 'Newest first.\n\n- 25 Nov 22:3x: judge objects by depth, newest\n- 25 Nov 12:30: fix the sky movers first\n- 25 Nov 09:30: no long-range depth, oldest'));
  for (const id of ['A1', 'A2', 'R1']) ok(as(root, 'S', 'queue', 'add', 'Item ' + id, '--id', id));
  ok(as(root, 'S', 'begin', '--from', 'A1', '--files', 'a.py'));
  ok(as(root, 'S', 'begin', '--from', 'A2', '--files', 'b.py'));
  ok(as(root, 'S', 'queue', 'plan', "the owner's priority review"));
  for (const r of [as(root, 'S', 'next', 'R1', '--brief'), as(root, 'OTHER', 'begin', '--from', 'R1', '--files', 'c.py')]) {
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /The queue is planned, not running \(the owner's priority review/);
  }
  assert.equal(fs.readdirSync(path.join(root, 'task_list/open')).length, 2, 'both open records are kept for adoption');
  const restart = note(root, 'startup');
  assert.match(restart, /Where the queue stands \(task_list\/SESSION\.md\): planned, the owner's priority review/);
  assert.match(restart, /Latest owner steers, newest first \(3 in all\):\n- 25 Nov 22:3x: judge objects by depth, newest\n- 25 Nov 12:30: fix the sky movers first\n- 25 Nov 09:30/);
  ok(as(root, 'S', 'queue', 'steer', 'Pause the GPU runs.\nThen review the surface first.', '--change', 'held the GPU items'));
  assert.match(note(root, 'compact'), /Latest owner steers, newest first \(4 in all\):\n- [\d-]+ [\d:]+, owner: "Pause the GPU runs\.\n {2}Then review the surface first\."\. Changed: held the GPU items\n- 25 Nov 22:3x/);
  assert.match(read(root, 'task_list/SESSION.md'), /## Your steers, newest first\n\n- [\d-]+ [\d:]+: held the GPU items\n {2}- You said: "Pause the GPU runs\. Then review the surface first\."\n- 25 Nov 22:3x: judge objects by depth, newest\n- 25 Nov 12:30/);
});

test('a page for a board without state, changes or notes is as it was', t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'S', 'queue', 'add', 'First', '--id', 'E1'));
  const page = read(root, 'task_list/SESSION.md');
  assert.match(page, /\*\*Running\.\*\*/);
  assert.doesNotMatch(page, /## Notes|## Your steers/);
  assert.match(page, /## What changed in the plan, newest first\n\n- [\d-]+ [\d:]+ added E1 "First" at rank 1/);
  fs.rmSync(path.join(root, 'task_list/queue/CHANGES'));
  ok(as(root, 'S', 'queue', 'page'));
  assert.doesNotMatch(read(root, 'task_list/SESSION.md'), /What changed in the plan/);
});
