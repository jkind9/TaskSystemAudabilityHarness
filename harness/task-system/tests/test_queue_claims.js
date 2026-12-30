'use strict';
// Queue integrity (task 29): one claim per item, a task closes only its own item, a retried finish
// adds no second results row, and adopt moves the item's queue-mode claim. Each test reproduces a
// failure a parallel review found on dev.
// Run: node --test task-system/tests/test_queue_claims.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const queue = require('../queue.js');
const { CLI, env, as, ok, repo, writeGoal, measured } = require('./queue-fixture.js');

function board(t) {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'owner', 'queue', 'add', 'Wider window', '--id', 'E1'));
  ok(as(root, 'owner', 'queue', 'add', 'Longer run', '--id', 'E2'));
  ok(as(root, 'lane', 'queue', 'lane', '--owner-confirmed'));
  return root;
}
const rows = root => fs.readFileSync(path.join(root, 'task_list/results.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l));
const begin = (root, session) => new Promise(resolve => {
  const child = spawn(process.execPath, [CLI, 'begin', '--from', 'E1', '--files', 'a.py'], { cwd: root, env: { ...env, CLAUDE_CODE_SESSION_ID: session }, windowsHide: true });
  child.on('exit', resolve);
});

test('two sessions that begin the same item at once: exactly one takes it', async t => {
  for (let n = 0; n < 5; n++) {
    const root = board(t);
    for (const worker of ['lane-a', 'lane-b']) ok(as(root, worker, 'queue', 'lane', '--owner-confirmed'));
    const codes = await Promise.all([begin(root, 'lane-a'), begin(root, 'lane-b')]);
    assert.equal(codes.filter(c => c === 0).length, 1, 'try ' + n + ': exit codes ' + codes);
    assert.equal(fs.readdirSync(path.join(root, 'task_list/open')).length, 1, 'one task record');
  }
});

test('a task cannot close an item another task holds', t => {
  const root = board(t);
  ok(as(root, 'lane', 'begin', '--from', 'E1', '--files', 'a.py'));
  ok(as(root, 'other', 'begin', 'Unrelated work', '--files', 'b.py'));
  const refused = as(root, 'other', 'finish', '--checked', 'python run.py -> error 0.2', ...measured(root), '--item', 'E1');
  assert.notEqual(refused.status, 0);
  assert.match(refused.stderr, /item E1 belongs to task 00, not task 01/);
  ok(as(root, 'lane', 'finish', '--checked', 'python run.py -> error 0.31', ...measured(root)));
  assert.deepEqual(rows(root).map(r => [r.item, r.task]), [['E1', '00']]);
});

test('--item claims an unclaimed item, so begin --from cannot take it afterwards', t => {
  const root = board(t);
  ok(as(root, 'lane', 'begin', 'E2 by hand', '--files', 'a.py'));
  ok(as(root, 'lane', 'finish', '--checked', 'python run.py -> error 0.2', ...measured(root), '--item', 'E2'));
  assert.match(as(root, 'other', 'begin', '--from', 'E2', '--files', 'a.py').stderr, /item E2 cannot start: done by task 00/);
});

test('a finish whose record cannot be saved publishes nothing, and a retry finishes it with one row', t => {
  const root = board(t);
  ok(as(root, 'lane', 'begin', '--from', 'E1', '--files', 'a.py'));
  const [file] = fs.readdirSync(path.join(root, 'task_list/open'));
  // A folder where the finished record goes makes that write fail.
  fs.mkdirSync(path.join(root, 'task_list/done', file), { recursive: true });
  const crashed = as(root, 'lane', 'finish', '--checked', 'python run.py -> error 0.31', ...measured(root));
  assert.notEqual(crashed.status, 0);
  assert.ok(!fs.existsSync(path.join(root, 'task_list/results.jsonl')), 'no row before the record is saved');
  assert.match(fs.readFileSync(path.join(root, 'task_list/queue/E1.md'), 'utf8'), /^status: taken$/m);
  fs.rmdirSync(path.join(root, 'task_list/done', file));
  ok(as(root, 'lane', 'finish', '--checked', 'python run.py -> error 0.31', ...measured(root)));
  assert.deepEqual(rows(root).map(r => [r.item, r.task, r.verdict]), [['E1', '00', 'measured']]);
  assert.ok(fs.existsSync(path.join(root, 'task_list/done', file)), 'the record is finished');
  assert.match(fs.readFileSync(path.join(root, 'task_list/queue/E1.md'), 'utf8'), /^status: done$/m);
});

test('adopt moves the item with the task but not the lanes; queue lane --replace takes an ended lane over', t => {
  const root = board(t), tasks = path.join(root, 'task_list'), lanes = () => fs.readFileSync(path.join(tasks, 'queue/LANE'), 'utf8').split('\n').filter(Boolean);
  ok(as(root, 'old-lane', 'queue', 'lane', '--owner-confirmed'));
  ok(as(root, 'old-lane', 'begin', '--from', 'E1', '--files', 'a.py'));
  const before = lanes();
  assert.match(ok(as(root, 'closer', 'adopt', '00', '--ended', 'old-lane', '--owner-confirmed')), /lanes are unchanged/);
  assert.match(fs.readFileSync(path.join(tasks, 'queue/E1.md'), 'utf8'), /^session: closer$/m);
  assert.deepEqual(lanes(), before, 'closing an ended session\'s record leaves the lanes alone');
  assert.ok(!queue.inQueue(tasks, 'closer'), 'so the closer may still ask the owner a question');
  assert.match(as(root, 'heir', 'queue', 'lane', '--replace', 'no-such-lane').stderr, /no lane no-such-lane/);
  ok(as(root, 'heir', 'queue', 'lane', '--replace', 'old-lane', '--owner-confirmed'));
  assert.deepEqual(lanes(), [...before.filter(l => l !== 'old-lane'), 'heir']);
});

test('queue leave removes only the leaving session; a peer keeps its lane, item and claim', t => {
  const root = board(t), tasks = path.join(root, 'task_list'), lanes = () => fs.readFileSync(path.join(tasks, 'queue/LANE'), 'utf8').split('\n').filter(Boolean);
  ok(as(root, 'peer', 'queue', 'lane', '--owner-confirmed'));
  ok(as(root, 'peer', 'begin', '--from', 'E1', '--files', 'a.py'));
  ok(as(root, 'leaver', 'queue', 'lane', '--owner-confirmed'));
  const item = fs.readFileSync(path.join(tasks, 'queue/E1.md'), 'utf8'), claim = fs.readFileSync(path.join(tasks, '.ids/item-e1/attempt.json'), 'utf8');
  assert.match(ok(as(root, 'leaver', 'queue', 'leave')), /no longer runs the queue/);
  assert.deepEqual(lanes().filter(l => l === 'leaver'), []);
  assert.ok(lanes().includes('peer'));
  assert.equal(fs.readFileSync(path.join(tasks, 'queue/E1.md'), 'utf8'), item);
  assert.equal(fs.readFileSync(path.join(tasks, '.ids/item-e1/attempt.json'), 'utf8'), claim);
  assert.match(ok(as(root, 'leaver', 'queue', 'leave')), /is not in task_list\/queue\/LANE\. Nothing was changed/);
});

test('finish names this session\'s board files; another session\'s proposal and items are listed apart', t => {
  const root = board(t);
  ok(as(root, 'lane', 'queue', 'add', 'Owner-blocked run', '--id', 'E3', '--waits-on', 'owner: data allowed'));
  ok(as(root, 'lane', 'begin', '--from', 'E1', '--files', 'a.py'));
  ok(as(root, 'research', 'queue', 'add', 'Threshold 0.45', '--id', 'R1', '--proposed'));
  fs.writeFileSync(path.join(root, 'task_list/queue/RULES.md'), 'End every README with "Reviewed: no".\n');
  const out = ok(as(root, 'lane', 'finish', '--checked', 'python run.py -> error 0.31', ...measured(root)));
  const [mine, others] = ['Commit the work and its records: ', 'Also changed on the board, not by this finish'].map(p => out.split('\n').find(l => l.startsWith(p)) || '');
  for (const f of ['done/00_', 'results.jsonl', 'queue/E1.md', 'SESSION.md', 'queue/RULES.md', 'queue/E3.md']) assert.ok(mine.includes(f), f + ' in: ' + mine);
  assert.doesNotMatch(mine, /task_list\/README\.md/);
  assert.ok(others.includes('queue/R1.md'), 'the research session\'s waiting proposal');
  assert.ok(others.includes('queue/E2.md'), 'an item another session added');
  assert.ok(!/R1\.md|E2\.md/.test(mine));
  assert.doesNotMatch(out, /\.ids\//, 'the tool\'s own state is nobody\'s work to commit');
});

test('a session cannot accept its own proposal; the queue session can', t => {
  const root = board(t);
  ok(as(root, 'research', 'queue', 'add', 'Threshold 0.45', '--id', 'R1', '--proposed'));
  assert.match(as(root, 'research', 'queue', 'rank', 'R1', '0').stderr, /this session proposed R1; the queue session decides whether it runs/);
  assert.match(ok(as(root, 'owner', 'queue', 'rank', 'R1', '0')), /^Accepted R1/, 'the session that built the queue');
});

test('next --brief gives no brief while a proposal waits', t => {
  const root = board(t);
  ok(as(root, 'research', 'queue', 'add', 'Threshold 0.45', '--id', 'R1', '--proposed'));
  const out = ok(as(root, 'lane', 'next', '--brief'));
  assert.doesNotMatch(out, /You are doing one queue item/);
  assert.match(out, /R1 Threshold 0\.45[\s\S]*Decide these before the next worker starts/);
});

test('an item with a named check is adopted only by running that check', t => {
  const root = board(t);
  fs.writeFileSync(path.join(root, 'check.cjs'), "process.exitCode = require('./out.json').error <= 2 ? 0 : 1;\n");
  ok(as(root, 'owner', 'queue', 'add', 'Check the error', '--id', 'V', '--check', 'node check.cjs'));
  assert.match(ok(as(root, 'lane', 'begin', '--from', 'V', '--files', 'check.cjs,out.json')), /finish --run node check\.cjs passes/);
  measured(root, 'out.json', { error: 9 });
  const adopt = (...proof) => as(root, 'lane', 'finish', '--item', 'V', '--verdict', 'adopted', '--summary', 'Within the limit.', ...proof);
  for (const proof of [['--checked', 'read it -> fine', '--result', 'out.json'], ['--run', 'node', '-e', '0']]) {
    assert.match(adopt(...proof).stderr, /adopted only by its own check\. End finish with --run node check\.cjs/);
  }
  assert.match(adopt('--run', 'node', 'check.cjs').stderr, /Check failed/);
  measured(root, 'out.json', { error: 2 });
  ok(adopt('--run', 'node', 'check.cjs'));
});

test('a dependency can need a result or an adoption; a plain id still runs after a failure', t => {
  const root = board(t);
  ok(as(root, 'owner', 'queue', 'add', 'Needs a result', '--id', 'E3', '--waits-on', 'E1:result'));
  ok(as(root, 'owner', 'queue', 'add', 'Needs adoption', '--id', 'E4', '--waits-on', 'E1:adopted'));
  ok(as(root, 'owner', 'queue', 'add', 'After any outcome', '--id', 'E5', '--waits-on', 'E1'));
  assert.match(as(root, 'owner', 'queue', 'add', 'Odd', '--id', 'E6', '--waits-on', 'E1:soon').stderr, /after the colon put result/);
  ok(as(root, 'lane', 'begin', '--from', 'E1', '--files', 'a.py'));
  ok(as(root, 'lane', 'finish', '--checked', 'python run.py -> crashed', '--verdict', 'failed', '--summary', 'It crashed at load.'));
  const list = ok(as(root, 'lane', 'queue'));
  assert.match(list, /E3 {2}\| {2}queued {2}\| {2}waits on E1 \(needs a result\)/);
  assert.match(list, /E4 {2}\| {2}queued {2}\| {2}waits on E1 \(needs adopted\)/);
  assert.match(list, /E5 {2}\| {2}queued {2}\| {2}ready/);
});
