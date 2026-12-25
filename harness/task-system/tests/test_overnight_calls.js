'use strict';
// A queue run in as few commands as it needs: each command the worker sends re-reads its whole conversation.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { as, git, ok, repo, writeGoal } = require('./queue-fixture.js');

function board(t, items) {
  const root = repo(t);
  writeGoal(root);
  for (const [id, ...more] of items) ok(as(root, 'OWNER', 'queue', 'add', 'Work ' + id, '--id', id, '--plan', 'Plan for ' + id, ...more));
  ok(as(root, 'OWNER', 'queue', 'leave'));
  ok(git(root, 'add', '-A'));
  ok(git(root, 'commit', '-qm', 'queue'));
  return root;
}
const write = (root, name) => fs.writeFileSync(path.join(root, name), '{"value": 1}\n');
const close = (root, id, ...more) => as(root, 'S', 'finish', '--item', id, '--checked', 'node check -> 1', '--verdict', 'measured', '--result', id + '.json', '--summary', id + ' is 1.', '--left', 'none', ...more);
const dirty = root => git(root, 'status', '--porcelain').stdout.split('\n').filter(l => l && !/\.ids\/|\.journal|LANE|queue\/THREE|SESSION|open\//.test(l));

test('three items, the later ones waiting on committed results, take five commands and leave nothing to commit', t => {
  const root = board(t, [['ONE'], ['TWO', '--waits-on', 'ONE:result'], ['THREE', '--waits-on', 'TWO:result']]);
  const joined = ok(as(root, 'S', 'queue', 'lane', '--owner-confirmed'));
  assert.match(joined, /Next: ONE[\s\S]*Plan for ONE/);
  const began = ok(as(root, 'S', 'begin', '--from', 'ONE', '--files', 'ONE.json'));
  assert.doesNotMatch(began, /Plan for ONE/, 'the item is shown once');
  assert.match(began, /Close it: .*--item ONE/);
  write(root, 'ONE.json');
  const second = ok(close(root, 'ONE', '--commit', 'Measure one', '--next', '--files', 'TWO.json'));
  assert.match(second, /Committed \w+ with[\s\S]*Task 01 begun[\s\S]*Plan for TWO/);
  write(root, 'TWO.json');
  assert.match(ok(close(root, 'TWO', '--commit', 'Measure two', '--next', '--files', 'THREE.json')), /Plan for THREE/);
  write(root, 'THREE.json');
  const last = ok(close(root, 'THREE', '--commit', 'Measure three', '--next'));
  assert.match(last, /queue is finished/);
  assert.deepEqual(git(root, 'log', '--format=%s', '-3').stdout.trim().split('\n'), ['Measure three', 'Measure two', 'Measure one']);
  assert.match(git(root, 'show', '--name-only', '--format=', 'HEAD~2').stdout, /ONE\.json[\s\S]*task_list\/done\/00_work_one\.md[\s\S]*task_list\/results\.jsonl/);
  assert.deepEqual(dirty(root), []);
});

test('--commit takes only what the record lists and leaves other staged work staged', t => {
  const root = board(t, [['ONE']]);
  ok(as(root, 'S', 'queue', 'lane', '--owner-confirmed'));
  ok(as(root, 'S', 'begin', '--from', 'ONE', '--files', 'ONE.json'));
  write(root, 'ONE.json'); write(root, 'cache.txt'); write(root, 'staged.txt');
  ok(git(root, 'add', 'staged.txt'));
  ok(git(root, 'rm', '-q', 'a.py'));
  assert.match(ok(close(root, 'ONE', '--commit', 'One')), /Left out.*cache\.txt.*staged\.txt/);
  assert.doesNotMatch(git(root, 'show', '--name-only', '--format=', 'HEAD').stdout, /cache|staged/);
  assert.equal(ok(git(root, 'diff', '--cached', '--name-status')).trim(), 'D\ta.py\nA\tstaged.txt');
});

test('a commit git refuses is reported and the item stays closed', t => {
  const root = board(t, [['ONE']]);
  ok(as(root, 'S', 'queue', 'lane', '--owner-confirmed'));
  ok(as(root, 'S', 'begin', '--from', 'ONE', '--files', 'ONE.json'));
  write(root, 'ONE.json');
  const head = ok(git(root, 'rev-parse', 'HEAD'));
  fs.writeFileSync(path.join(root, '.git', 'index.lock'), '');
  assert.match(ok(close(root, 'ONE', '--commit', 'One')), /NOT COMMITTED: .*Commit its files yourself/);
  assert.equal(ok(git(root, 'rev-parse', 'HEAD')), head);
  assert.match(fs.readFileSync(path.join(root, 'task_list', 'queue', 'ONE.md'), 'utf8'), /status: done/);
});

test('--next claims nothing during an owner hold, or before a proposal is decided', t => {
  for (const block of [['pause', 'Wait for me'], ['add', 'Idea', '--id', 'IDEA', '--proposed']]) {
    const root = board(t, [['ONE'], ['TWO']]);
    ok(as(root, 'S', 'queue', 'lane', '--owner-confirmed'));
    ok(as(root, 'S', 'begin', '--from', 'ONE', '--files', 'ONE.json'));
    ok(as(root, 'OWNER', 'queue', ...block));
    write(root, 'ONE.json');
    const out = ok(close(root, 'ONE', '--commit', 'One', '--next', '--files', 'TWO.json'));
    assert.match(out, /Wait for me|IDEA/);
    assert.match(fs.readFileSync(path.join(root, 'task_list', 'queue', 'TWO.md'), 'utf8'), /status: queued/);
  }
});

test('--files without --next is refused before anything closes', t => {
  const root = board(t, [['ONE']]);
  ok(as(root, 'S', 'queue', 'lane', '--owner-confirmed'));
  ok(as(root, 'S', 'begin', '--from', 'ONE', '--files', 'ONE.json'));
  write(root, 'ONE.json');
  assert.match(close(root, 'ONE', '--files', 'x.py').stderr, /only with --next/);
  assert.match(fs.readFileSync(path.join(root, 'task_list', 'queue', 'ONE.md'), 'utf8'), /status: taken/);
});

test('a coding item closes on its test, commits and claims the next in one command, beside an unignored environment', t => {
  const root = board(t, [['ONE'], ['TWO']]);
  ok(as(root, 'S', 'queue', 'lane', '--owner-confirmed'));
  ok(as(root, 'S', 'begin', '--from', 'ONE', '--files', 'one.js,check.js'));
  write(root, 'one.js');
  fs.writeFileSync(path.join(root, 'check.js'), 'console.log("one checked")\n');
  const block = Array.from({ length: 12 }, (_, i) => 'const installed_' + i + ' = compute(' + i + ');').join('\n') + '\n';
  for (const folder of ['.venv/lib', 'app/node_modules/pkg']) {
    fs.mkdirSync(path.join(root, folder), { recursive: true });
    for (const name of ['a.js', 'b.js']) fs.writeFileSync(path.join(root, folder, name), block.repeat(80));
  }
  assert.match(as(root, 'S', 'finish', '--item', 'ONE', '--checked', 'node check.js -> ok', '--verdict', 'adopted', '--summary', 'x').stderr, /end the command with --run/);
  const out = ok(as(root, 'S', 'finish', '--item', 'ONE', '--verdict', 'adopted', '--summary', 'One works.', '--left', 'none', '--commit', 'Add one', '--next', '--files', 'two.js', '--run', process.execPath, 'check.js'));
  assert.match(out, /Committed \w+ with[\s\S]*Plan for TWO/);
  assert.match(git(root, 'show', '--name-only', '--format=', 'HEAD').stdout, /check\.js[\s\S]*one\.js/);
  assert.doesNotMatch(git(root, 'show', '--name-only', '--format=', 'HEAD').stdout, /venv|node_modules/);
});
