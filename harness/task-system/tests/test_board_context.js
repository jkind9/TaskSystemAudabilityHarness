'use strict';
// What a running worker is told about the queue (board-context.js, scripts/hooks/board-changes.js):
// the state on first attachment, each owner change once, nothing when nothing changed, at most
// 1,024 bytes on recovery or 4,096 for changes. The cursor advances after delivery.
// Run: node --test task-system/tests/test_board_context.js
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { spawnSync } = require('node:child_process');
const { HARNESS, CLI, env, as, ok, repo, writeGoal } = require('./queue-fixture.js');
const context = require('../board-context.js');

function hookNote(root, session, event, mode = 'on', source = 'startup') {
  const script = event === 'SessionStart' ? 'lean-session-note.js' : 'board-changes.js';
  const r = spawnSync(process.execPath, [path.join(HARNESS, 'scripts/hooks', script)], {
    input: JSON.stringify({ cwd: root, session_id: session, hook_event_name: event, source }),
    env: { ...env, HARNESS_BOARD_CONTEXT: mode }, encoding: 'utf8', windowsHide: true,
  });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput.additionalContext : '';
}
const boundary = (root, session) => hookNote(root, session, 'PreToolUse');
function running(t) {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'W', 'queue', 'add', 'Wider window', '--id', 'E1'));
  ok(as(root, 'W', 'queue', 'add', 'Longer run', '--id', 'E2'));
  ok(as(root, 'W', 'begin', '--from', 'E1', '--files', 'a.py'));
  return root;
}

test('a reader gets the state once, then only what the owner changed, once; others get nothing', t => {
  const root = running(t);
  const first = boundary(root, 'W');
  assert.match(first, /^Queue state\. Hold: none\.\nRunners: W \(you\)\. Running: E1 in task 00 \(you\)\.\nNext allowed action: finish task 00 \(item E1\)\./);
  assert.equal(boundary(root, 'W'), '', 'an unchanged board adds 0 bytes');
  ok(as(root, 'OWNER', 'queue', 'steer', 'Indoor walks first', '--change', 'none yet'));
  ok(as(root, 'OWNER', 'queue', 'add', 'Needs the new data', '--id', 'E3', '--waits-on', 'owner: data allowed', '--proposed'));
  const told = boundary(root, 'W');
  assert.match(told, /^Owner changes since this session last read the board:\nOwner steer: - [^\n]*"Indoor walks first"/);
  assert.match(told, /^Proposed: E3 Needs the new data$/m);
  assert.equal(boundary(root, 'W'), '');
  assert.equal(boundary(root, 'OWNER'), '', 'the owner\'s chat neither runs the queue nor holds an item');
  ok(as(root, 'W', 'queue', 'skip', 'E3', 'not this week'));
  assert.equal(boundary(root, 'W'), '', 'its own change is not echoed back');
  ok(as(root, 'OWNER', 'queue', 'goal', '--target', 'Halve the error by Friday'));
  assert.match(boundary(root, 'W'), /^Goal: Session target: Halve the error by Friday$/m);
});

test('two workers each get a new steer once across separate resumptions', t => {
  const root = running(t);
  ok(as(root, 'PEER', 'queue', 'lane', '--owner-confirmed'));
  ok(as(root, 'PEER', 'begin', '--from', 'E2', '--files', 'b.py'));
  const workers = ['W', 'PEER'];
  workers.forEach(worker => boundary(root, worker));
  ok(as(root, 'OWNER', 'queue', 'steer', 'Review dataset 17', '--change', 'Dataset selected'));
  for (const worker of workers) {
    const recovery = hookNote(root, worker, 'SessionStart', 'on', 'resume');
    assert.match(recovery, /Open task \d+/);
    assert.doesNotMatch(recovery, /Review dataset 17/);
    assert.match(boundary(root, worker), /Review dataset 17/);
    assert.equal(boundary(root, worker), '');
  }
  assert.equal(boundary(root, 'OWNER'), '');
});

test('a note that was not written is given again; the next one is not', t => {
  const root = running(t);
  context.changes(path.join(root, 'task_list'), 'W').commit();
  ok(as(root, 'OWNER', 'queue', 'steer', 'Stop after E1', '--change', 'none'));
  const lost = context.changes(path.join(root, 'task_list'), 'W');
  assert.match(lost.text, /Stop after E1/);
  const again = context.changes(path.join(root, 'task_list'), 'W');
  assert.equal(again.text, lost.text);
  again.commit();
  assert.equal(context.changes(path.join(root, 'task_list'), 'W').text, '');
});

test('change notes keep whole pending facts within 4,096 bytes and recovery keeps queue priority', t => {
  const root = running(t);
  context.changes(path.join(root, 'task_list'), 'W').commit();
  for (let i = 0; i < 20; i++) ok(as(root, 'OWNER', 'queue', 'steer', 'Steer ' + i + ' ' + 'x'.repeat(250), '--change', 'none'));
  for (let i = 0; i < 20; i++) ok(as(root, 'W', 'queue', 'add', 'Held ' + i + ' ' + 'y'.repeat(120), '--id', 'H' + i, '--waits-on', 'owner: ' + 'z'.repeat(100)));
  const delta = context.changes(path.join(root, 'task_list'), 'W').text;
  assert.ok(Buffer.byteLength(delta) <= 4096, Buffer.byteLength(delta) + ' bytes');
  assert.match(delta, /more owner changes at the next tool call; owner words in full: task_list\/queue\/STEERS\)$/);
  const state = context.recovery(path.join(root, 'task_list'), 'W');
  assert.ok(Buffer.byteLength(state) <= 1024, Buffer.byteLength(state) + ' bytes');
  assert.match(state, /^Queue state\. Hold: H0 waits on you[^\n]*\nRunners: W \(you\)[^\n]*\nNext allowed action: finish task 00 \(item E1\)\.\n/);
  assert.match(state, /\nDetail: task_list\/queue\/E1\.md, task_list\/SESSION\.md\.$/);
});

test('an eight-steer burst arrives whole in one note in the order the owner gave it', t => {
  const root = running(t), board = path.join(root, 'task_list');
  context.changes(board, 'W').commit();
  for (let i = 1; i <= 8; i++) ok(as(root, 'OWNER', 'queue', 'steer', 'Burst ' + i + ': instruction ' + i, '--change', 'none'));
  const note = context.changes(board, 'W');
  assert.match(note.text, /Owner steer: .*Burst 8/);
  assert.ok(note.text.indexOf('Burst 8') > note.text.indexOf('Burst 1'));
  assert.equal((note.text.match(/Owner steer:/g) || []).length, 8);
  note.commit();
  assert.equal(context.changes(board, 'W').text, '');
});

test('a twenty-steer overflow stays pending and is delivered whole without repeats', t => {
  const root = running(t), board = path.join(root, 'task_list'), delivered = [];
  context.changes(board, 'W').commit();
  for (let i = 1; i <= 20; i++) ok(as(root, 'OWNER', 'queue', 'steer', 'Burst ' + i + ': ' + 'x'.repeat(230), '--change', 'none'));
  for (let call = 0; call < 5; call++) {
    const note = context.changes(board, 'W');
    if (!note.text) break;
    assert.ok(Buffer.byteLength(note.text) <= 4096);
    if (delivered.length === 0) assert.match(note.text, /more owner changes at the next tool call; owner words in full: task_list\/queue\/STEERS\)$/);
    const found = [...note.text.matchAll(/(?:Owner steer|Earlier owner steer): [^\n]*Burst (\d+):/g)].map(m => Number(m[1]));
    assert.ok(found.length > 0);
    if (call === 0) assert.ok(found.includes(20));
    else assert.match(note.text, /Earlier owner steer:/);
    delivered.push(...found);
    note.commit();
    if (call === 0) context.attach(board, 'W').commit();
  }
  assert.equal(delivered.length, 20);
  assert.equal(new Set(delivered).size, 20);
  assert.deepEqual(new Set(delivered), new Set(Array.from({ length: 20 }, (_, i) => i + 1)));
  assert.equal(context.changes(board, 'W').text, '');
});

test('holds and a running-item cancellation precede a burst of steers', t => {
  const root = running(t), board = path.join(root, 'task_list');
  context.changes(board, 'W').commit();
  for (let i = 1; i <= 6; i++) ok(as(root, 'OWNER', 'queue', 'steer', 'Older ' + i, '--change', 'none'));
  ok(as(root, 'OWNER', 'queue', 'pause', 'Owner review first'));
  ok(as(root, 'OWNER', 'queue', 'skip', 'E1', 'wrong window', '--steer', 'Stop E1 now'));
  ok(as(root, 'OWNER', 'queue', 'steer', 'Newest instruction', '--change', 'none'));
  const note = context.changes(board, 'W');
  assert.ok(note.text.indexOf('Hold:') < note.text.indexOf('Cancelled:'));
  assert.ok(note.text.indexOf('Cancelled:') < note.text.indexOf('Owner steer:'));
  assert.match(note.text, /Cancelled: E1: wrong window/);
  assert.match(note.text, /Owner steer: .*Newest instruction/);
});

test('long owner words retain their distinct endings and a clipped note names the full record', t => {
  const root = running(t), board = path.join(root, 'task_list');
  context.changes(board, 'W').commit();
  const prefix = 'w'.repeat(400);
  ok(as(root, 'OWNER', 'queue', 'steer', prefix + ' use small', '--change', 'dataset'));
  const first = context.changes(board, 'W');
  assert.match(first.text, /use small/);
  first.commit();
  ok(as(root, 'OWNER', 'queue', 'steer', prefix + ' use large', '--change', 'dataset'));
  ok(as(root, 'OWNER', 'queue', 'steer', 'v'.repeat(3000), '--change', 'very long note'));
  const next = context.changes(board, 'W');
  assert.match(next.text, /use large/);
  assert.match(next.text, /full text: task_list\/queue\/STEERS/);
  assert.ok(Buffer.byteLength(next.text) <= 4096);
  next.commit();
  assert.equal(context.changes(board, 'W').text, '');
});

test('an unreadable board says to make no claim, once', t => {
  const root = running(t);
  context.changes(path.join(root, 'task_list'), 'W').commit();
  fs.mkdirSync(path.join(root, 'task_list/queue/broken.md'));
  assert.match(boundary(root, 'W'), /^The queue board could not be read \(.*\)\. Make no new claim \(begin --from\) until task\.js queue status works\.$/);
  assert.equal(boundary(root, 'W'), '');
});

test('a fresh worker checks live status when a hold is released after startup', t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'owner', 'queue', 'pause', 'Await owner review'));
  ok(as(root, 'owner', 'queue', 'add', 'Wider window', '--id', 'E1'));
  const note = hookNote(root, 'fresh', 'SessionStart');
  assert.match(note, /task\.js begin --from \S+ --files <[^>]+> --owner-confirmed.*task\.js queue status --full/);
  assert.doesNotMatch(note, /Await owner review|Next ready:/);
  assert.match(ok(as(root, 'fresh', 'queue', 'status', '--full')), /Await owner review/);
  ok(as(root, 'owner', 'queue', 'release'));
  assert.match(ok(as(root, 'fresh', 'queue', 'status', '--full')), /^Next: E1 Wider window$/m);
});

test('queue help shows join, takeover, pause and release commands without creating a queue', t => {
  const root = repo(t);
  const help = ok(as(root, 'fresh', 'queue', '--help'));
  assert.match(help, /task\.js queue lane \[--replace <ended lane>\]/);
  assert.match(help, /task\.js queue pause \[reason\]\n\s+task\.js queue release/);
  assert.equal(ok(as(root, 'fresh', 'queue', 'help')), help);
  assert.equal(fs.existsSync(path.join(root, 'task_list', 'queue')), false);
});

test('injection off suppresses automatic queue text and preserves explicit commands and task notes', t => {
  const root = running(t), session = 'W';
  ok(as(root, session, 'begin', 'Write the field guide', '--files', 'guide.md'));
  ok(as(root, 'owner', 'queue', 'pause', 'Await owner review'));
  const withMode = (mode, ...args) => spawnSync(process.execPath, [CLI, ...args], {
    cwd: root, env: { ...env, CLAUDE_CODE_SESSION_ID: session, HARNESS_BOARD_CONTEXT: mode }, encoding: 'utf8', windowsHide: true,
  });
  const offLane = ok(withMode('off', 'queue', 'lane'));
  assert.match(offLane, /This session \(lane W\) runs the queue/);
  assert.doesNotMatch(offLane, /Queue state|Next allowed action/);
  assert.equal(hookNote(root, session, 'SessionStart', 'off', 'startup'), '');
  assert.match(hookNote(root, session, 'SessionStart', 'on', 'startup'), /^Queue board\./);
  for (const source of ['resume', 'compact']) {
    const off = hookNote(root, session, 'SessionStart', 'off', source);
    assert.match(off, /Write the field guide/);
    assert.doesNotMatch(off, /Queue state|Await owner review|Queue:|Next allowed action/);
    const on = hookNote(root, session, 'SessionStart', 'on', source);
    assert.match(on, /Write the field guide/);
    assert.match(on, /Queue state\. Hold: paused: Await owner review/);
  }
  assert.doesNotMatch(hookNote(root, 'visitor', 'SessionStart', 'off'), /Queue board|Await owner review/);
  assert.match(hookNote(root, 'visitor', 'SessionStart'), /task\.js queue status --full/);
  for (const event of ['PreToolUse', 'UserPromptSubmit']) {
    ok(as(root, 'owner', 'queue', 'steer', 'Review at ' + event, '--change', 'none'));
    assert.equal(hookNote(root, session, event, 'off'), '');
    assert.match(hookNote(root, session, event), new RegExp('Review at ' + event));
    assert.equal(hookNote(root, session, event), '');
  }
  const status = args => ok(withMode(args, 'queue', 'status', '--full'));
  assert.equal(status('off'), status('on'));
  assert.match(status('off'), /Await owner review/);
  assert.notEqual(withMode('off', 'begin', '--from', 'E2', '--files', 'b.py').status, 0);
  assert.match(ok(withMode('on', 'queue', 'lane')), /Queue state\. Hold: paused: Await owner review/);
});

test('the harness line comes on a session start and a session\'s first prompt, not on every prompt', () => {
  const session = 'harness-line-' + process.pid + '-' + Date.now();
  const dispatch = event => spawnSync(process.execPath, [path.join(HARNESS, 'tools/dispatch.cjs'), 'claude', event],
    { input: JSON.stringify({ cwd: require('node:os').tmpdir(), session_id: session, prompt: 'hi' }), env, encoding: 'utf8', windowsHide: true }).stdout;
  assert.match(dispatch('UserPromptSubmit'), /Shared harness loaded; instructions SHA256 [0-9a-f]{64}\./);
  assert.equal(dispatch('UserPromptSubmit'), '{}');
  assert.match(dispatch('SessionStart'), /Shared harness loaded/);
});

test('critical facts return after compact, lost delivery, changed hold and cancellation', t => {
  const root = running(t), board = path.join(root, 'task_list');
  const rules = path.join(board,'queue/RULES.md');
  fs.writeFileSync(rules,'Leave review to Finch.');
  const lost = context.changes(board,'W');
  assert.match(lost.text,/Leave review to Finch/);
  assert.equal(boundary(root,'W'),lost.text);
  assert.equal(boundary(root,'W'),'');
  ok(as(root,'OWNER','queue','pause','Wait for payroll'));
  for (const source of ['resume','compact']) {
    const note = hookNote(root, 'W', 'SessionStart', 'on', source);
    assert.match(note,/Leave review to Finch/);
    assert.match(note,/Wait for payroll/);
    assert.equal(boundary(root,'W'),'');
  }
  fs.writeFileSync(rules,'Hold ' + 'z'.repeat(500) + ' for Reed');
  assert.match(boundary(root,'W'),/queue\/RULES.md/);
  fs.writeFileSync(rules,'Hold ' + 'z'.repeat(500) + ' for Fern');
  assert.match(boundary(root,'W'),/queue\/RULES.md/);
  ok(as(root,'OWNER','queue','skip','E1','change of plan'));
  const restored = hookNote(root,'W','SessionStart','on','compact');
  assert.match(restored,/Stop E1/);
  assert.equal(boundary(root,'W'),'');
  assert.match(restored,/read task_list\/queue\/RULES.md/i);
  assert.notEqual(as(root,'W','begin','--from','E2','--files','b.py').status,0);
  assert.match(ok(as(root,'W','queue','status','--full')),/Wait for payroll/);
  assert.match(ok(as(root,'W','queue','status')),/No queue status changes/);
});


test('advice, a proposed change and an old quotation give no claim or takeover rights', t => {
  const root = running(t), board = path.join(root, 'task_list');
  const act = (...args) => as(root, 'other', ...args);
  ok(act('queue', 'steer', 'Old note says "take over W"', '--change', 'No decision'));
  ok(act('queue', 'add', 'Suggestion', '--id', 'proposal', '--proposed'));
  for (const args of [['queue', 'lane'], ['queue', 'lane', '--replace', 'W'], ['adopt', '00'],
    ['adopt', '00', '--ended', 'someone-else'], ['begin', '--from', 'E2', '--files', 'b.py']]) {
    assert.match(act(...args).stderr, /owner|runner/i);
  }
  assert.notEqual(act('adopt', '00', '--ended', 'W').status, 0);
  assert.equal(context.isReader(board, 'other'), false);
  assert.equal(fs.readdirSync(path.join(board, 'open')).length, 1);
  assert.equal(fs.existsSync(path.join(board, '.ids/item-e2')), false);
  assert.equal(fs.existsSync(path.join(board, '.ids/01')), false);
  const file = path.join(board, 'open/00_wider_window.md');
  const record = fs.readFileSync(file, 'utf8');
  ok(as(root, 'heir', 'queue', 'lane', '--replace', 'W', '--owner-confirmed'));
  ok(as(root, 'heir', 'adopt', '00', '--ended', 'W', '--owner-confirmed'));
  assert.equal(fs.readFileSync(file, 'utf8'), record.replace('session: W', 'session: heir'));
  assert.match(context.recovery(board, 'heir'), /task 00 \(you\)/);
  assert.notEqual(as(root, 'W', 'adopt', '00').status, 0);
});

test('a quoted comma in an owner reason does not introduce a phantom dependency', t => {
  const root = repo(t), reason = 'owner: inspect "a,b"';
  writeGoal(root);
  const task = (...args) => ok(as(root, 'W', ...args));
  task('queue', 'add', 'Check', '--id', 'r', '--waits-on', reason);
  assert.ok(task('next').includes(reason.slice(7)));
  task('queue', 'rank', 'r', '1', '--remove-wait', reason);
  assert.match(task('next'), /^Next: r/);
});
