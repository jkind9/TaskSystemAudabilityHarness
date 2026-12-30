'use strict';
// Two sessions cannot both claim one file, however the path is written and however close the calls are.
// The plain refusal and release after finish are in test_lean_owner.js.
// Run: node --test task-system/tests/test_exclusive_claims.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const { setTimeout: sleep } = require('node:timers/promises');
const { HARNESS, CLI, env, as, ok, git, repo, writeGoal } = require('./queue-fixture.js');

const open = root => fs.readdirSync(path.join(root, 'task_list/open')).map(name => fs.readFileSync(path.join(root, 'task_list/open', name), 'utf8'));
const listing = (root, file) => open(root).filter(text => text.includes('\n  - ' + file + '\n')).length;
const begin = (root, session, files, ...more) => as(root, session, 'begin', 'Work of ' + session, '--files', files, ...more);
const refused = (run, reason) => { assert.equal(run.status, 1, run.stdout); assert.match(run.stderr, reason); };
const HELD = /^Open task 00 in another session already lists /;

function commit(root, file, text) {
  fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  fs.writeFileSync(path.join(root, file), text);
  git(root, 'add', '.');
  git(root, 'commit', '-qm', 'add ' + file);
}

for (const [held, wanted] of [
  ['src/a.js', './src//a.js'], ['src/a.js', 'src\\a.js'], ['src/a.js', 'SRC/A.js'], ['src/a.js', 'lib/../src/a.js'],
  ['./src/a.js', 'src/a.js'], ['src/*.js', 'src/a.js'], ['src/a.js', '**/*.js'], ['src/a*.js', 'src/*b.js'],
  ['src/a.js', '../<repo>/src/a.js'], ['../<repo>/src/a.js', 'src/a.js'],
  ['src', 'src/deep/a.js'], ['src/deep/a.js', 'src/'], ['src/deep/a.js', '.'], ['app/[id].js', 'app/[ID].js'],
]) test('a claim on ' + held + ' refuses ' + wanted, t => {
  const root = repo(t), named = file => file.replace('<repo>', path.basename(root));
  ok(begin(root, 'A', named(held)));
  refused(begin(root, 'B', named(wanted)), HELD);
  assert.equal(open(root).length, 1);
});

test('an absolute path is the same claim, and paths that only look alike are free', t => {
  const root = repo(t);
  ok(begin(root, 'A', 'src/a.js,docs/*.md'));
  refused(begin(root, 'B', path.join(root, 'src', 'a.js')), HELD);
  ok(begin(root, 'B', 'src/a.jsx,src/b.js,src2,docs/sub/x.md,docs/*.txt,a.js'));
});

test('a path written from a subfolder claims the file it reaches, and one outside the repository claims none', t => {
  const root = repo(t), deep = path.join(root, 'src', 'deep');
  fs.mkdirSync(deep, { recursive: true });
  ok(begin(deep, 'A', '../../a.py'));
  assert.equal(listing(root, 'a.py'), 1, 'recorded from the top folder, as the write hook reads it');
  refused(begin(root, 'B', 'a.py'), HELD);
  ok(begin(root, 'B', 'b.py,../outside/a.py'));
  refused(as(deep, 'A', 'files', 'add', '../../b.py'), /^Open task \d+ in another session already lists b\.py/);
});

test('the write hook protects a claim however its path was typed', t => {
  for (const typed of [root => path.join(root, 'a.py'), () => './a.py', () => 'src/../a.py', () => '.\\a.py']) {
    const root = repo(t);
    ok(begin(root, 'A', typed(root)));
    assert.equal(hook(root, 'B', 'a.py').status, 2, typed(root));
    assert.equal(hook(root, 'A', 'a.py').status, 0);
    ok(as(root, 'A', 'files', 'add', path.join(root, 'b.py')));
    assert.equal(hook(root, 'B', 'b.py').status, 2);
    fs.writeFileSync(path.join(root, 'a.py'), 'x = 2\n');
    ok(as(root, 'A', 'finish', '--checked', 'no test exists: example'));
    const [done] = fs.readdirSync(path.join(root, 'task_list/done'));
    assert.match(fs.readFileSync(path.join(root, 'task_list/done', done), 'utf8'), /^## Files\n\n- a\.py \(\+1 -1, 1 lines\)$/m);
  }
  const root = repo(t), outside = path.join(path.dirname(root), 'elsewhere', 'a.py');
  ok(begin(root, 'A', outside + ',src/'));
  assert.equal(listing(root, outside), 1, 'a path outside the repository stays as typed');
  assert.equal(listing(root, 'src/'), 1);
});

test('a missing session id is not the same session as a known one', t => {
  const board = () => {
    const root = repo(t);
    writeGoal(root);
    ok(as(root, 'owner', 'queue', 'add', 'Wider window', '--id', 'E1'));
    return root;
  };
  const take = (root, session, ...more) => as(root, session, 'begin', '--from', 'E1', '--files', 'a.py', '--owner-confirmed', ...more);
  const one = board();
  ok(take(one, 'A'));
  refused(begin(one, '', 'a.py'), HELD);
  ok(begin(one, '', 'a.py', '--share', '00'));

  const two = board();
  ok(begin(two, '', 'a.py'));
  refused(take(two, 'A'), /^Open task 00 in another session already lists a\.py\. Its record names no session\.\n[^]*If the user says the session of task 00 has ended, run task\.js adopt 00\.\n.*add --share 00\.$/m);
  ok(take(two, 'A', '--share', '00'));

  const three = board(), record = path.join(three, 'task_list/open/00_work_of_a.md');
  ok(begin(three, 'A', 'a.py'));
  fs.writeFileSync(record, fs.readFileSync(record, 'utf8').replace(/^session:.*\n/m, ''));
  refused(take(three, 'B'), HELD);
  ok(begin(three, 'B', 'a.py', '--share', '00'));
  const others = as(three, 'C', 'adopt', '00').stderr.match(/add --share (\S+)\.$/m)[1];
  ok(as(three, 'C', 'adopt', '00', '--share', others));
  refused(take(three, 'D'), HELD);
});

test('two callers without a session id count as one session', t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, '', 'queue', 'add', 'Wider window', '--id', 'E1'));
  ok(begin(root, '', 'a.py'));
  assert.match(ok(as(root, '', 'begin', '--from', 'E1', '--files', 'a.py')), /Note: open task 00 in this session also lists a\.py/);
  refused(begin(root, 'A', 'a.py'), HELD);
});

/** Leaves a lock behind, dated an hour ahead so it cannot expire. Returns a call to task.js that skips the waiting. */
function stuck(root, name) {
  const lock = path.join(root, 'task_list/.ids', name), quick = path.join(root, 'quick.cjs'), later = Date.now() / 1000 + 3600;
  fs.mkdirSync(lock);
  fs.utimesSync(lock, later, later);
  fs.writeFileSync(quick, "Atomics.wait = () => 'timed-out';\n");
  return (session, ...args) => spawnSync(process.execPath, ['--require', quick, CLI, ...args], { cwd: root, env: { ...env, CLAUDE_CODE_SESSION_ID: session }, encoding: 'utf8', windowsHide: true });
}

test('an adopt that fails partway puts every task and queue item back', t => {
  const root = repo(t), ids = ['00', '01', '02'], take = ['adopt', ...ids, '--ended', 'A', '--owner-confirmed'];
  writeGoal(root);
  for (const id of ['E1', 'E2']) ok(as(root, 'owner', 'queue', 'add', 'Item ' + id, '--id', id));
  ok(as(root, 'A', 'queue', 'lane', '--owner-confirmed'));
  ok(begin(root, 'A', 'a.py'));
  for (const id of ['E1', 'E2']) ok(as(root, 'A', 'begin', '--from', id, '--files', 'a.py'));
  const items = () => ['E1', 'E2'].map(id => fs.readFileSync(path.join(root, 'task_list/queue', id + '.md'), 'utf8'));
  for (const name of ['lock-e1', 'lock-e2']) {
    const before = [...open(root), ...items()], run = stuck(root, name)('B', ...take);
    refused(run, /^The board stayed locked .*Nothing was changed\.\n$/);
    assert.equal(run.stdout, '', 'nothing is reported as moved');
    assert.deepEqual([...open(root), ...items()], before);
    assert.doesNotMatch(fs.readFileSync(path.join(root, 'task_list/.journal.log'), 'utf8'), / adopt /);
    fs.rmdirSync(path.join(root, 'task_list/.ids', name));
  }
  ok(as(root, 'B', ...take));
  for (const text of [...open(root), ...items()]) assert.match(text, /^session: B$/m);
});

test('two sessions that adopt one task at the same moment: one takes it and the other is told', async t => {
  const root = repo(t), lock = path.join(root, 'task_list/.ids/lock.files');
  ok(begin(root, 'A', 'a.py'));
  fs.mkdirSync(lock);
  const adopting = together(root, [['B', 'adopt', '00'], ['C', 'adopt', '00']]);
  await sleep(1500);
  fs.rmdirSync(lock);
  const runs = await adopting;
  assert.equal(runs.filter(run => run.code === 0).length, 1, JSON.stringify(runs));
  assert.match(runs.find(run => run.code).errors, /^Session [BC] has just adopted task 00\. Nothing was changed\.\n$/);
});

test('sessions that share a folder can both write inside it', t => {
  const root = repo(t);
  commit(root, 'src/a.js', 'x\n');
  commit(root, 'src/b.js', 'x\n');
  ok(begin(root, 'A', 'src'));
  ok(begin(root, 'B', 'src/,b.py', '--share', '00'));
  for (const session of ['A', 'B']) for (const file of ['src/a.js', 'src/b.js', 'src/new.js']) assert.equal(hook(root, session, file).status, 0, session + ' ' + file);
  assert.equal(hook(root, 'C', 'src/a.js').status, 2);
  assert.equal(hook(root, 'B', 'a.py').status, 2, 'a file outside the folder still needs a claim');
  assert.equal(listing(root, 'src/new.js'), 0, 'the folder already covers a new file');
});

test('a claim stopped midway is reported in plain words', t => {
  const root = repo(t);
  ok(begin(root, 'A', 'a.py'));
  const run = stuck(root, 'lock.files');
  for (const args of [['begin', 'Second', '--files', 'b.py'], ['files', 'add', 'c.py'], ['adopt', '00']]) {
    refused(run(args[0] === 'files' ? 'A' : 'B', ...args), /^The board stayed locked \(files\)\. Another claim may have stopped midway\. Wait 30 seconds, then run the command again\.\n$/);
  }
});

test('a renamed file stays with the session that claimed it', t => {
  const root = repo(t), text = Array.from({ length: 20 }, (_, i) => 'const value' + i + ' = ' + i + ';').join('\n') + '\n';
  commit(root, 'old.js', text);
  ok(begin(root, 'A', 'old.js,../outside/a.js'));
  fs.renameSync(path.join(root, 'old.js'), path.join(root, 'new.js'));
  fs.appendFileSync(path.join(root, 'new.js'), 'const extra = 1;\n');
  refused(begin(root, 'B', 'new.js'), /^Open task 00 in another session already lists new\.js \(renamed from old\.js\)/);
  assert.equal(git(root, 'status', '--porcelain', '--', '*.js').stdout, ' D old.js\n?? new.js\n', 'the check stages nothing');
  git(root, 'add', '-A', '--', 'old.js', 'new.js');
  refused(begin(root, 'B', '*.js'), HELD);
  git(root, 'commit', '-qm', 'rename');
  refused(begin(root, 'B', 'new.js'), HELD);
  ok(as(root, 'A', 'files', 'add', 'new.js'));
  ok(begin(root, 'B', 'other.js'));
});

test('a refused queue claim leaves the item free, and one session may list its own file twice', t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'owner', 'queue', 'add', 'Wider window', '--id', 'E1'));
  for (const session of ['A', 'B']) ok(as(root, session, 'queue', 'lane', '--owner-confirmed'));
  ok(begin(root, 'A', 'a.py'));
  refused(as(root, 'B', 'begin', '--from', 'E1', '--files', 'a.py'), HELD);
  assert.equal(open(root).length, 1);
  assert.match(fs.readFileSync(path.join(root, 'task_list/queue/E1.md'), 'utf8'), /^status: queued$/m);
  assert.ok(!fs.existsSync(path.join(root, 'task_list/.ids/item-e1')));
  ok(as(root, 'A', 'files', 'add', './a.py'));
  assert.match(ok(as(root, 'A', 'begin', '--from', 'E1', '--files', 'a.py')), /Note: open task 00 in this session also lists a\.py\./);
});

test('adopt moves the claim, so the old session is the one refused', t => {
  const root = repo(t);
  ok(begin(root, 'A', 'a.py'));
  refused(begin(root, 'B', 'a.py'), HELD);
  ok(as(root, 'B', 'adopt', '00'));
  ok(as(root, 'B', 'files', 'add', 'src/a.js'));
  refused(begin(root, 'A', 'a.py'), HELD);
});

test('adopt takes tasks that share a file together, so two sessions never hold it', t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'owner', 'queue', 'add', 'Wider window', '--id', 'E1'));
  ok(as(root, 'A', 'queue', 'lane', '--owner-confirmed'));
  ok(begin(root, 'A', 'a.py,b.py'));
  ok(as(root, 'A', 'begin', '--from', 'E1', '--files', 'a.py'));
  const owners = () => open(root).map(text => text.match(/^session: (.*)$/m)[1]).join();
  refused(as(root, 'B', 'adopt', '00'), /^Open task 01 in another session already lists a\.py\.[^]*run task\.js adopt 00 01\./);
  refused(as(root, 'B', 'adopt', '00', '01'), /use adopt 00 01 --ended A --owner-confirmed\. Nothing was changed\./);
  assert.equal(owners(), 'A,A');
  assert.equal(hook(root, 'B', 'a.py').status, 2);
  ok(as(root, 'B', 'adopt', '00', '01', '--ended', 'A', '--owner-confirmed'));
  assert.equal(owners(), 'B,B');
  assert.match(fs.readFileSync(path.join(root, 'task_list/queue/E1.md'), 'utf8'), /^session: B$/m);
  assert.equal(hook(root, 'A', 'a.py').status, 2);
  assert.equal(hook(root, 'B', 'a.py').status, 0);
  // A third session's agreed share must not block a takeover for good.
  ok(begin(root, 'C', 'b.py', '--share', '00'));
  const [, id] = as(root, 'D', 'adopt', '00', '--share', '01').stderr.match(/^Open task (\d+) .*b\.py/m);
  ok(as(root, 'D', 'adopt', '00', '--share', '01,' + id));
  assert.equal(open(root)[0].match(/^shared_with: /gm).length, 2);
});

test('a refusal gives each holding session its own adopt command, so a live one keeps its task', t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'owner', 'queue', 'add', 'Item', '--id', 'E1'));
  ok(as(root, 'A', 'queue', 'lane', '--owner-confirmed'));
  ok(begin(root, 'A', 'a.py'));
  ok(as(root, 'A', 'begin', '--from', 'E1', '--files', 'a.py'));
  ok(begin(root, 'C', 'a.py', '--share', '00,01'));
  const run = begin(root, 'B', 'a.py');
  refused(run, HELD);
  assert.deepEqual(run.stderr.split('\n').filter(line => line.includes('adopt')),
    ['If the user says the session A has ended, run task.js adopt 00 01.', 'If the user says the session C has ended, run task.js adopt 02.']);
  // A has ended and C is live: following A's line never moves C's task.
  const owners = () => open(root).map(text => text.match(/^session: (.*)$/m)[1]).join();
  const taking = ['adopt', '00', '01', '--ended', 'A', '--owner-confirmed'];
  refused(as(root, 'B', ...taking), /^Open task 02 in another session already lists a\.py/);
  assert.equal(owners(), 'A,A,C');
  ok(as(root, 'B', ...taking, '--share', '02'));
  assert.equal(owners(), 'B,B,C');
});

test('--share records the owner\'s decision and covers only the tasks it names', t => {
  const root = repo(t);
  ok(begin(root, 'A', 'a.py'));
  const [, id] = begin(root, 'B', 'a.py').stderr.match(/add --share (\S+)\.$/m);
  ok(begin(root, 'B', 'a.py', '--share', id));
  assert.match(open(root)[1], /^shared_with: task 00, a\.py \(owner agreed\)$/m);
  assert.doesNotMatch(open(root)[0], /shared_with/);
  refused(begin(root, 'C', 'a.py', '--share', id), /^Open task (?!00)\d+ in another session already lists a\.py/);
  ok(begin(root, 'C', 'c.py'));
  const [, both] = as(root, 'C', 'files', 'add', 'a.py').stderr.match(/add --share (\S+)\.$/m);
  ok(as(root, 'C', 'files', 'add', 'a.py', '--share', both));
  assert.equal(open(root)[2].match(/^shared_with: /gm).length, 2);
  assert.equal(listing(root, 'a.py'), 3);
});

function hook(root, session, file) {
  const input = JSON.stringify({ cwd: root, session_id: session, tool_name: 'Write', tool_input: { file_path: path.join(root, file), content: '1' } });
  return spawnSync(process.execPath, [path.join(HARNESS, 'scripts/hooks/task-gate.js')], { cwd: root, input, env: { ...env, ECC_TASK_FLOW: 'lean' }, encoding: 'utf8', windowsHide: true });
}

test('the commands the write hook advises are accepted as written', t => {
  const words = command => command.match(/'[^']*'|"[^"]*"|\S+/g).map(word => word.replace(/^(['"])(.*)\1$/, '$2'));
  const root = repo(t), advice = /\(task\.js (files add .+), or begin one with (--files .+)\), then re-issue the write/;
  ok(begin(root, 'A', 'a.py'));
  ok(begin(root, 'B', 'b.py'));
  ok(as(root, 'B', ...words(hook(root, 'B', 'a.py').stderr.match(advice)[1])));
  assert.equal(hook(root, 'B', 'a.py').status, 0);
  // Two tasks hold the file by now, so the advice must name both.
  ok(as(root, 'C', 'begin', 'Third', ...words(hook(root, 'C', 'a.py').stderr.match(advice)[2])));
  assert.equal(hook(root, 'C', 'a.py').status, 0);
  // Quotes keep a space in one path and stop the shell from filling in $id.
  for (const file of ['my file.js', '$id.js', "it's.js"]) {
    ok(as(root, 'A', 'files', 'add', file));
    ok(as(root, 'B', ...words(hook(root, 'B', file).stderr.match(advice)[1])));
    assert.equal(hook(root, 'B', file).status, 0, file);
  }
});

test('the write hook keeps other sessions out of a claimed folder', t => {
  const root = repo(t);
  commit(root, 'src/a.js', 'x\n');
  commit(root, 'srcs/a.js', 'x\n');
  ok(begin(root, 'A', 'src'));
  assert.match(hook(root, 'B', 'src/a.js').stderr, /src\/a\.js\) is listed by open task "?00"?, which belongs to another session/);
  assert.equal(hook(root, 'B', 'srcs/a.js').status, 0, 'a folder whose name only starts the same is free');
});

test('the write hook does not add a new file inside a folder another session claimed', t => {
  const root = repo(t);
  ok(begin(root, 'A', 'src'));
  ok(begin(root, 'B', 'b.py'));
  const run = hook(root, 'B', 'src/new.js');
  assert.equal(run.status, 2);
  assert.doesNotMatch(run.stderr, /^\s+at /m, 'a refusal, not a crash');
  assert.match(run.stderr, /src\/new\.js\) is listed by open task "?00"?/);
  assert.equal(listing(root, 'src/new.js'), 0);
});

test('a file claimed while the write hook waits to add it is refused', async t => {
  const root = repo(t), lock = path.join(root, 'task_list/.ids/lock.files'), record = path.join(root, 'task_list/open/00_work_of_a.md');
  ok(begin(root, 'A', 'a.py'));
  ok(begin(root, 'B', 'b.py'));
  fs.mkdirSync(lock);
  const child = spawn(process.execPath, [path.join(HARNESS, 'scripts/hooks/task-gate.js')], { cwd: root, env: { ...env, ECC_TASK_FLOW: 'lean' }, windowsHide: true });
  let errors = '';
  child.stderr.on('data', text => { errors += text; });
  const code = new Promise(resolve => child.on('close', resolve));
  child.stdin.end(JSON.stringify({ cwd: root, session_id: 'B', tool_name: 'Write', tool_input: { file_path: path.join(root, 'new.js'), content: '1' } }));
  await sleep(1500);
  fs.writeFileSync(record, fs.readFileSync(record, 'utf8').replace('  - a.py\n', '  - a.py\n  - new.js\n'));
  fs.rmdirSync(lock);
  assert.equal(await code, 2);
  // On a slow machine the hook may see the claim before it reaches the lock.
  assert.match(errors, /Open task 00 in another session already lists new\.js|new\.js\) is listed by open task "?00"?/);
  assert.equal(listing(root, 'new.js'), 1);
});

const together = (root, calls) => Promise.all(calls.map(([session, ...args]) => new Promise(resolve => {
  const child = spawn(process.execPath, [CLI, ...args], { cwd: root, env: { ...env, CLAUDE_CODE_SESSION_ID: session }, windowsHide: true });
  let errors = '';
  child.stderr.on('data', text => { errors += text; });
  child.on('close', code => resolve({ code, errors }));
})));

for (let round = 1; round <= 3; round++) test('claims made at the same moment have one winner, round ' + round, async t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'owner', 'queue', 'add', 'Wider window', '--id', 'E1'));
  ok(as(root, 'B', 'queue', 'lane', '--owner-confirmed'));
  ok(begin(root, 'C', 'notes.txt'));
  // Holding the lock lets every claim pass its first check before any record exists.
  const lock = path.join(root, 'task_list/.ids/lock.files'), scans = path.join(root, 'task_list/.baselines');
  fs.mkdirSync(lock);
  const claims = together(root, [
    ['A', 'begin', 'Ordinary task', '--files', 'a.py'],
    ['B', 'begin', '--from', 'E1', '--files', './a.py'],
    ['C', 'files', 'add', 'A.py'],
    ['D', 'begin', 'Another task', '--files', '*.py'],
  ]);
  const claimed = () => open(root).filter(text => /^ {2}- (\.\/a|a|A|\*)\.py$/m.test(text)).length;
  const saved = () => fs.readdirSync(scans).filter(name => name.endsWith('.json')).length;
  for (let tries = 0; saved() < 4 && tries < 200; tries++) await sleep(50);
  await sleep(300);
  assert.equal(claimed(), 0, 'no claim is written while another holds the lock');
  fs.rmdirSync(lock);
  const runs = await claims;
  assert.equal(runs.filter(run => run.code === 0).length, 1, JSON.stringify(runs));
  for (const run of runs.filter(run => run.code)) assert.match(run.errors, /^Open task \d+ in another session already lists /);
  assert.equal(claimed(), 1);
});
