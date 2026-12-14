'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFile, spawn, spawnSync } = require('node:child_process');
const { once } = require('node:events');
const { promisify } = require('node:util');
const { HARNESS, CLI, env, as, ok, repo, writeGoal, measured } = require('./queue-fixture.js');

const SESSION = 'shared';
const CHECKED = ['--checked', 'python evaluate.py -> exit 0'];
const task = (root, ...args) => as(root, SESSION, ...args);
const dir = (root, folder = '') => path.join(root, 'task_list', folder);
const rows = root => fs.readFileSync(path.join(dir(root), 'results.jsonl'), 'utf8').trim().split('\n').map(line => JSON.parse(line));
const record = (root, folder, id) => {
  const folderPath = dir(root, folder);
  const name = fs.readdirSync(folderPath).find(file => file.startsWith(id + '_'));
  return fs.readFileSync(path.join(folderPath, name), 'utf8');
};
const files = text => text.match(/## Files\n\n([\s\S]*?)\n\n/)[1];
const hook = (root, name, input = {}) => spawnSync(process.execPath, [path.join(HARNESS, 'scripts', 'hooks', name + '.js')], {
  cwd: root, env: { ...env, ECC_TASK_FLOW: 'lean' }, encoding: 'utf8', windowsHide: true,
  input: JSON.stringify({ cwd: root, session_id: SESSION, ...input }),
});

function board(t) {
  const root = repo(t);
  writeGoal(root);
  ok(task(root, 'queue', 'add', 'Wider window', '--id', 'E1'));
  ok(task(root, 'queue', 'add', 'Longer run', '--id', 'E2'));
  return root;
}

test('a parent and two helpers can hold and finish separate records under one session ID', t => {
  const root = board(t);
  ok(task(root, 'begin', 'Work on the parent task', '--files', 'a.py'));
  ok(task(root, 'begin', '--from', 'E1', '--files', 'wider.py,wider.json'));
  ok(task(root, 'begin', '--from', 'E2', '--files', 'longer.py,longer.json'));
  for (const id of ['00', '01', '02']) assert.match(record(root, 'open', id), /^session: shared$/m);
  assert.match(task(root, 'begin', 'A second ordinary task', '--files', 'extra.py').stderr, /Task 00 is still open/);
  assert.match(task(root, 'begin', '--from', 'E2', '--files', 'extra.py').stderr, /taken by task 02/);
  assert.match(task(root, 'finish', ...CHECKED).stderr, /--task <id>.*--item <id>/);
  assert.match(task(root, 'files', 'add', 'extra.py').stderr, /--task <id>/);
  assert.notEqual(as(root, 'other', 'files', 'add', 'extra.py', '--task', '02').status, 0);
  ok(task(root, 'files', 'add', 'extra.py', '--task', '2'));
  assert.match(record(root, 'open', '02'), /^  - extra\.py$/m);
  assert.doesNotMatch(record(root, 'open', '01'), /^  - extra\.py$/m);

  for (const [file, text] of [['a.py', 'x = 2\n'], ['wider.py', 'window = 7\n'], ['longer.py', 'seconds = 33\n']]) {
    fs.writeFileSync(path.join(root, file), text);
  }
  const result = measured(root, 'longer.json');
  assert.match(task(root, 'finish', ...CHECKED, ...result, '--task', '01', '--item', 'E2').stderr, /task 01 holds item E1/i);
  ok(task(root, 'finish', ...CHECKED, ...result, '--item', 'e2'));
  assert.doesNotMatch(files(record(root, 'done', '02')), /a\.py|wider\.py/);
  ok(task(root, 'finish', ...CHECKED, '--task', '00'));
  assert.equal(files(record(root, 'done', '00')), '- a.py (+1 -1, 1 lines)');
  ok(task(root, 'finish', ...CHECKED, ...measured(root, 'wider.json'), '--item', 'E1'));
  assert.deepEqual(rows(root).map(row => [row.item, row.task]), [['E2', '02'], ['E1', '01']]);
  assert.deepEqual(fs.readdirSync(dir(root, 'open')), []);
});

test('a session can open its ordinary task and adopt another item while a helper is running', t => {
  const root = board(t);
  ok(task(root, 'begin', '--from', 'E1', '--files', 'wider.py'));
  ok(task(root, 'begin', 'Work on the parent task', '--files', 'a.py'));
  ok(as(root, 'ended', 'queue', 'lane', '--owner-confirmed'));
  ok(as(root, 'ended', 'begin', '--from', 'E2', '--files', 'longer.py'));
  ok(task(root, 'adopt', '02', '--ended', 'ended', '--owner-confirmed'));
  assert.match(record(root, 'open', '02'), /^session: shared$/m);
  assert.match(record(root, 'open', '02'), /^item: E2$/m);
  assert.notEqual(as(root, 'ended', 'finish', ...CHECKED, '--item', 'E2').status, 0);
});

test('helpers can begin and finish distinct items concurrently, with both outcomes on the board', async t => {
  const root = board(t);
  const exec = promisify(execFile);
  const run = (...args) => exec(process.execPath, [CLI, ...args], {
    cwd: root, env: { ...env, CLAUDE_CODE_SESSION_ID: SESSION }, windowsHide: true,
  });
  await Promise.all([
    run('begin', '--from', 'E1', '--files', 'wider.json'),
    run('begin', '--from', 'E2', '--files', 'longer.json'),
  ]);
  await Promise.all([
    run('finish', '--item', 'E1', ...CHECKED, ...measured(root, 'wider.json')),
    run('finish', '--item', 'E2', ...CHECKED, ...measured(root, 'longer.json')),
  ]);
  assert.deepEqual(rows(root).map(row => row.item).sort(), ['E1', 'E2']);
  assert.deepEqual(rows(root).map(row => row.metrics.files), [1, 1]);
  const page = fs.readFileSync(path.join(dir(root), 'SESSION.md'), 'utf8');
  assert.match(page, /0 taken, 0 waiting, 2 done/);
  assert.equal(fs.existsSync(path.join(dir(root), 'README.md')), false);
});

test('the write gate accepts declared files from any open record of the session', t => {
  const root = repo(t), open = dir(root, 'open');
  fs.mkdirSync(open, { recursive: true });
  for (const [id, session, file] of [['00', SESSION, 'a.py'], ['01', SESSION, 'wider.py'], ['02', 'other', 'their.py']]) {
    fs.writeFileSync(path.join(open, id + '_work.md'), `---\nid: ${id}\nstatus: in_progress\nsession: ${session}\nfiles:\n  - ${file}\n---\n`);
  }
  const write = file => hook(root, 'task-gate', { tool_name: 'Write', tool_input: { file_path: path.join(root, file) } });
  assert.equal(write('a.py').status, 0);
  const helper = write('wider.py');
  assert.equal(helper.status, 0, helper.stderr);
  assert.match(write('offscope.py').stderr, /files add offscope\.py --task <id>/);
  assert.match(write('their.py').stderr, /belongs to another session/);
});

test('a brief tells a refused helper what to report and names the item to finish', t => {
  const root = board(t);
  const brief = ok(task(root, 'next', 'E2', '--brief'));
  assert.match(brief, /If begin is refused,.*report.*E2.*reason.*dispatcher/);
  assert.match(brief, /finish .*--item E2/);
});

test('the session note and stop gate name all open records when work overlaps', t => {
  const root = board(t);
  ok(task(root, 'begin', '--from', 'E1', '--files', 'a.py'));
  ok(task(root, 'begin', '--from', 'E2', '--files', 'longer.py'));
  const note = JSON.parse(hook(root, 'lean-session-note').stdout).hookSpecificOutput.additionalContext;
  assert.match(note, /00.*Wider window.*01.*Longer run/);
  const stop = hook(root, 'lean-stop-gate');
  assert.equal(stop.status, 2);
  assert.match(stop.stderr, /00, 01.*finish --task <id>/);
});

test('a second helper cannot reclaim a live begin in the same session', async t => {
  const root = board(t);
  const delay = path.join(root, 'delay-claim.cjs');
  // Let the second begin run as soon as the first releases the claim lock.
  fs.writeFileSync(delay, `const fs = require('node:fs');
const remove = fs.rmdirSync;
let delayed = false;
fs.rmdirSync = (folder, ...args) => {
  remove(folder, ...args);
  if (!delayed && require('node:path').basename(folder) === 'lock-e1') {
    delayed = true;
    process.stdout.write('claim written\\n');
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 1000);
  }
};
`);
  const child = spawn(process.execPath, ['--require', delay, CLI, 'begin', '--from', 'E1', '--files', 'a.py'], {
    cwd: root, env: { ...env, CLAUDE_CODE_SESSION_ID: SESSION }, windowsHide: true,
  });
  const stopped = once(child, 'close');
  const [marker] = await once(child.stdout, 'data');
  assert.match(String(marker), /^claim written/);
  const other = task(root, 'begin', '--from', 'E1', '--files', 'other.py');
  const [code] = await stopped;
  assert.equal(code, 0, 'the first claimant keeps the item');
  assert.notEqual(other.status, 0, 'the second claimant is refused');
  assert.equal(fs.readdirSync(dir(root, 'open')).length, 1);
  assert.match(record(root, 'open', '00'), /^item: E1$/m);
});
