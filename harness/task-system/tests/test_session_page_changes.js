'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { publish, status, note } = require('../session-page.js');
const { CLI, env, repo, as, ok, writeGoal } = require('./queue-fixture.js');

test('an unchanged 40 KB page needs zero page reads or writes; a one-byte correction writes one byte', t => {
  const root = fs.mkdtempSync(path.join(tmpdir(), 'session-page-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const text = 'x'.repeat(24000) + '1' + 'z'.repeat(16000) + '\n';
  const view = { Running: 'worker A' };
  const { file } = publish(root, text, view);
  const stamp = fs.statSync(file, { bigint: true }).mtimeNs;
  const open = fs.openSync;
  t.mock.method(fs, 'openSync', function (name, ...args) {
    assert.notEqual(name, file, 'unchanged page was opened');
    return open.call(fs, name, ...args);
  });
  assert.equal(publish(root, text, view).bytes, 0);
  assert.match(status(root, 'A', false, assert.fail), /Running: worker A/);
  assert.match(status(root, 'A', false, assert.fail), /No queue status changes/);
  assert.match(status(root, 'B', false, assert.fail), /Running: worker A/);
  assert.equal(fs.statSync(file, { bigint: true }).mtimeNs, stamp);
  t.mock.restoreAll();
  const changed = text.replace('1', '2');
  assert.equal(publish(root, changed, view).bytes, 1);
  assert.equal(fs.readFileSync(file, 'utf8'), changed);
  const unicode = '測定 😀\n' + changed.slice(-3600);
  publish(root, unicode, view);
  assert.equal(fs.readFileSync(file, 'utf8'), unicode);
  fs.writeFileSync(file, 'interrupted publication');
  status(root, 'C', false, () => publish(root, unicode, view));
  assert.equal(fs.readFileSync(file, 'utf8'), unicode);
});

test('the ordinary CLI gives each reader changes, keeps the goal and patches only the requested stage', t => {
  const root = repo(t, 'docs/tasks'), cli = (session, ...args) => as(root, session, 'queue', ...args);
  writeGoal(root, 'docs/tasks');
  ok(cli('owner', 'goal', '--target', 'Compare both settings.'));
  ok(cli('owner', 'add', 'First', '--id', 'a'));
  ok(cli('owner', 'add', 'Second', '--id', 'b'));
  ok(cli('owner', 'rank', 'b', '0', '--steer', 'Run the second setting first.'));
  const page = () => fs.readFileSync(path.join(root, 'docs/tasks/SESSION.md'), 'utf8');
  assert.match(page(), /One bump count per walk/);
  assert.match(page(), /Compare both settings/);
  assert.equal(page().split('Run the second setting first.').length, 2);
  assert.match(page(), /## Run order/);
  assert.match(ok(cli('owner', 'status')), /Next: b Second, a First/);
  ok(cli('worker', 'note', 'Timing', 'Elapsed 12 s; tokens 90.'));
  ok(cli('worker', 'note', 'Timing', '11 s', '--replace', '12 s'));
  assert.equal(ok(cli('owner', 'note', 'Timing')).trim(), 'Elapsed 11 s; tokens 90.');
  assert.match(cli('worker', 'note', 'Timing', '20 s', '--replace', '12 s').stderr, /exactly once/);
  assert.match(ok(cli('owner', 'status')), /^Latest stage: Timing - Elapsed 11 s; tokens 90\.\s*$/);
  assert.match(ok(cli('owner', 'status')), /No queue status changes/);
  assert.match(ok(cli('worker', 'status')), /Queue: /);
  assert.match(ok(cli('owner', 'status', '--full')), /Next: b Second, a First/);
  assert.match(page(), /### Timing\n\nElapsed 11 s; tokens 90\./);
});

test('two concurrent stage updates survive in the same session page', async t => {
  const root = repo(t);
  const run = (stage, who) => new Promise((resolve, reject) => {
    const cp = spawn(process.execPath, [CLI, 'queue', 'note', stage, who], {
      cwd: root, env: { ...env, CLAUDE_CODE_SESSION_ID: who }, windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'],
    });
    let error = '';
    cp.stderr.on('data', chunk => { error += chunk; });
    cp.on('error', reject);
    cp.on('close', code => code === 0 ? resolve() : reject(Error(error)));
  });
  await Promise.all([run('Timing', 'first'), run('Evidence', 'second')]);
  const page = fs.readFileSync(path.join(root, 'task_list/SESSION.md'), 'utf8');
  assert.match(page, /### Timing\n\nfirst/);
  assert.match(page, /### Evidence\n\nsecond/);
});

test('status repairs a saved stage after an interrupted publication and observes a legacy goal edit', t => {
  const root = repo(t), board = path.join(root, 'task_list');
  writeGoal(root);
  ok(as(root, 'worker', 'queue', 'add', 'Baseline', '--id', 'one'));
  ok(as(root, 'owner', 'queue', 'status'));
  note(board, 'Clock', '36 seconds', undefined, 'worker');
  assert.match(ok(as(root, 'owner', 'queue', 'status')), /Latest stage: Clock - 36 seconds/);
  const goal = path.join(board, 'queue', 'GOAL.md');
  fs.writeFileSync(goal, fs.readFileSync(goal, 'utf8').replace('Find the smoothing that halves the count error.', 'Review results now.'));
  assert.match(ok(as(root, 'owner', 'queue', 'status')), /Target: Review results now/);
  assert.match(ok(as(root, 'owner', 'queue', 'status')), /No queue status changes/);
});
