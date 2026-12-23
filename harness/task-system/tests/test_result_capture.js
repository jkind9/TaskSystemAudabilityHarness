'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const { HARNESS, env, as, ok, repo, writeGoal } = require('./queue-fixture.js');
const { RULES, shapesOf, fits, expand, intervals } = require('../result-shapes.js');
const { capture, resultBoard } = require('../result-capture.js');

function board(t, now = Date.now()) {
  const root = repo(t), taskRoot = path.join(root, 'task_list');
  fs.mkdirSync(path.join(taskRoot, 'queue'), { recursive: true });
  fs.writeFileSync(path.join(taskRoot, 'queue', 'E1.md'), '---\nid: E1\ntitle: Seed run\nstatus: done\nrank: 1\n---\n');
  fs.mkdirSync(path.join(root, 'measurements'));
  fs.writeFileSync(path.join(root, 'measurements', 'seed.result.json'), '{"mae":1}\n');
  fs.writeFileSync(path.join(taskRoot, 'results.jsonl'), JSON.stringify({
    item: 'E1', task: '00', verdict: 'measured', finished: new Date(now - 60000).toISOString(),
    result: { path: 'measurements/seed.result.json', sha256: 'a'.repeat(64) },
  }) + '\n');
  fs.writeFileSync(path.join(taskRoot, '.journal.log'), time(now - 120000) + ' begin 00 open/00_seed.md session worker\n'
    + time(now - 110000) + ' finish 00 done/00_seed.md\n');
  return { root, taskRoot };
}
function time(ms) { return new Date(ms).toLocaleString('sv-SE'); }
function setMtime(file, ms) { const value = new Date(ms); fs.utimesSync(file, value, value); }

test('learned folder and sibling shapes match only their result paths', () => {
  const [folder] = shapesOf('folder', ['measurements/baseline-run1.result.json']);
  assert.ok(fits(folder, 'measurements/filtering-run2.result.json'));
  assert.ok(!fits(folder, 'measurements/filtering-run2.start.json'));
  const [sibling] = shapesOf('sibling', ['research/runs/cap2/results.json']);
  assert.ok(fits(sibling, 'research/runs/swap1/results.json'));
  assert.ok(!fits(sibling, 'research/runs/swap1/frames.json'));
  assert.equal(RULES.sibling('results.json'), null);
});

test('two-hop expansion returns in-repository files and rejects linked ancestors', t => {
  const { root } = board(t), outside = fs.mkdtempSync(path.join(os.tmpdir(), 'outside-result-'));
  t.after(() => fs.rmSync(outside, { recursive: true, force: true }));
  const actual = path.join(root, 'runs', 'branch', 'inner');
  fs.mkdirSync(actual, { recursive: true });
  fs.writeFileSync(path.join(actual, 'results.json'), '{"mae":1}\n');
  fs.mkdirSync(path.join(outside, 'inner'), { recursive: true });
  fs.writeFileSync(path.join(outside, 'inner', 'results.json'), '{"mae":2}\n');
  fs.mkdirSync(path.join(root, 'runs', 'branch'), { recursive: true });
  fs.symlinkSync(outside, path.join(root, 'runs', 'branch', 'linked'), 'junction');
  const found = expand(root, ['runs', '*', '*', { name: 'results.json' }]).sort();
  assert.deepEqual(found, ['runs/branch/inner/results.json']);
  assert.deepEqual(expand(root, ['runs', 'branch', 'linked', '*', { name: 'results.json' }]), []);
});

test('capture skips active, fresh and malformed result files', t => {
  const now = Date.now(), { root, taskRoot } = board(t, now), measures = path.join(root, 'measurements');
  const put = (name, content, age) => {
    const file = path.join(measures, name);
    fs.writeFileSync(file, content);
    setMtime(file, now - age);
  };
  put('good.result.json', '{"mae":2}\n', 5000);
  put('active.result.json', '{"mae":3}\n', 15000);
  put('fresh.result.json', '{"mae":4}\n', 1000);
  put('broken.result.json', '{"mae":', 5000);
  put('large.result.json', '{"mae":4,"padding":"' + 'x'.repeat(25000) + '"}\n', 5000);
  put('nonnumeric.result.json', '{"description":"not a measurement"}\n', 5000);
  fs.mkdirSync(path.join(taskRoot, 'done'), { recursive: true });
  fs.writeFileSync(path.join(taskRoot, 'done', '01_task.md'), '---\nid: "01"\nstatus: done\n---\n');
  fs.writeFileSync(path.join(taskRoot, '.journal.log'), time(now - 120000) + ' begin 00 open/00_seed.md session worker\n'
    + time(now - 110000) + ' finish 00 done/00_seed.md\n'
    + time(now - 20000) + ' begin 01 open/01_task.md session worker\n'
    + time(now - 10000) + ' finish 01 done/01_task.md\n');
  assert.deepEqual(intervals(fs.readFileSync(path.join(taskRoot, '.journal.log'), 'utf8')).length, 2);
  const rows = capture(root, 'worker', now);
  assert.deepEqual(rows.map(row => row.result.path), ['measurements/good.result.json']);
  assert.equal(rows[0].result.data.mae, 2);
  assert.equal(rows[0].verdict, 'unreviewed');
  assert.equal(rows[0].captured.why, 'written while no task was open');
});

test('missing, truncated or mismatched task journal evidence fails closed', t => {
  const now = Date.now(), { root, taskRoot } = board(t), result = path.join(root, 'measurements', 'new.result.json');
  fs.writeFileSync(result, '{"mae":2}\n');
  setMtime(result, now - 5000);
  const journal = path.join(taskRoot, '.journal.log');
  fs.rmSync(journal);
  assert.deepEqual(capture(root, 'worker', now), []);
  fs.writeFileSync(journal, time(now - 120000) + ' begin 00 open/00_seed.md session worker');
  assert.deepEqual(capture(root, 'worker', now), []);
  assert.equal(intervals(time(now - 120000) + ' finish 00 done/00_seed.md\n'), null);
  fs.writeFileSync(journal, time(now - 120000) + ' begin 00 open/00_seed.md session worker\n'
    + time(now - 110000) + ' finish 00 done/00_seed.md\n');
  fs.mkdirSync(path.join(taskRoot, 'open'), { recursive: true });
  fs.writeFileSync(path.join(taskRoot, 'open', '01_work.md'), '---\nid: "01"\nstatus: in_progress\n---\n');
  assert.deepEqual(capture(root, 'worker', now), []);
});

test('journal intervals include the entire finish second', () => {
  const begin = Date.parse('2026-11-29T15:00:00'), finish = Date.parse('2026-11-29T15:00:01');
  const state = intervals('2026-11-29 15:00:00 begin 00 open/00_task.md session worker\n'
    + '2026-11-29 15:00:01 finish 00 done/00_task.md\n');
  assert.deepEqual(state, [[begin, finish + 999]]);
});

test('captured unreviewed rows do not teach a new path shape', t => {
  const now = Date.now(), { root, taskRoot } = board(t, now);
  fs.mkdirSync(path.join(root, 'runs', 'captured'), { recursive: true });
  fs.mkdirSync(path.join(root, 'runs', 'other'), { recursive: true });
  fs.writeFileSync(path.join(root, 'runs', 'captured', 'results.json'), '{"mae":1}\n');
  const old = JSON.parse(fs.readFileSync(path.join(taskRoot, 'results.jsonl'), 'utf8'));
  fs.appendFileSync(path.join(taskRoot, 'results.jsonl'), JSON.stringify({ ...old, verdict: 'unreviewed',
    captured: { by: 'worker', why: 'test' }, result: { ...old.result, path: 'runs/captured/results.json' } }) + '\n');
  fs.writeFileSync(path.join(root, 'runs', 'other', 'results.json'), '{"mae":2}\n');
  setMtime(path.join(root, 'runs', 'other', 'results.json'), now - 5000);
  assert.deepEqual(capture(root, 'worker', now), []);
});

function stopQuietly(root) {
  const hook = path.join(HARNESS, 'scripts/hooks/result-capture.js');
  const reply = spawnSync(process.execPath, [hook], {
    cwd: root, input: JSON.stringify({ cwd: root, session_id: 'worker', hook_event_name: 'Stop' }), env,
    encoding: 'utf8', windowsHide: true,
  });
  assert.equal(reply.status, 0, reply.stderr);
  assert.equal(reply.stdout, '');
  assert.equal(reply.stderr, '');
}

function withResult(t) {
  const now = Date.now(), setup = board(t, now), file = path.join(setup.root, 'measurements', 'new.result.json');
  fs.writeFileSync(file, '{"mae":2}\n');
  setMtime(file, now - 5000);
  return setup;
}

test('Stop hook is silent and records each eligible result only once', t => {
  const { root, taskRoot } = withResult(t);
  stopQuietly(root);
  const ledger = path.join(taskRoot, 'results.jsonl');
  assert.equal(fs.readFileSync(ledger, 'utf8').trim().split('\n').length, 2);
  const captured = JSON.parse(fs.readFileSync(ledger, 'utf8').trim().split('\n')[1]);
  assert.match(captured.result.sha256, /^[a-f0-9]{64}$/);
  assert.match(captured.result.blob, /^[a-f0-9]{40}$/);
  const original = spawnSync('git', ['hash-object', '--', captured.result.path], { cwd: root, encoding: 'utf8', windowsHide: true });
  assert.equal(captured.result.blob, original.stdout.trim());
  assert.deepEqual(captured.result.data, { mae: 2 });
  stopQuietly(root);
  assert.equal(fs.readFileSync(ledger, 'utf8').trim().split('\n').length, 2);
});

test('a queue-less git repository creates no board lock on Stop', t => {
  const root = repo(t), taskRoot = path.join(root, 'task_list');
  fs.mkdirSync(path.join(taskRoot, 'queue'), { recursive: true });
  stopQuietly(root);
  assert.equal(fs.existsSync(path.join(taskRoot, '.ids')), false);
});

test('Stop capture followed by explicit finish links the prior unreviewed row', t => {
  const { root, taskRoot } = withResult(t);
  stopQuietly(root);
  const ledger = path.join(taskRoot, 'results.jsonl');
  const discovery = JSON.parse(fs.readFileSync(ledger, 'utf8').trim().split('\n')[1]);
  assert.equal(discovery.verdict, 'unreviewed');
  writeGoal(root);
  ok(as(root, 'worker', 'queue', 'add', 'Explicit result finish', '--id', 'E2'));
  ok(as(root, 'worker', 'begin', '--from', 'E2', '--files', 'a.py,measurements/new.result.json'));
  ok(as(root, 'worker', 'finish', '--checked', 'node run -> measured values', '--left', 'none', '--verdict', 'measured', '--unchecked', 'a test fixture',
    '--result', 'measurements/new.result.json', '--summary', 'Measured the result file.'));
  const rows = fs.readFileSync(ledger, 'utf8').trim().split('\n').map(line => JSON.parse(line));
  const captured = rows.filter(row => row.captured && row.result.path === 'measurements/new.result.json');
  const explicit = rows.find(row => row.item === 'E2');
  assert.equal(captured.length, 1);
  assert.equal(explicit.verdict, 'measured');
  assert.equal(explicit.result.path, 'measurements/new.result.json');
  assert.equal(explicit.previouslyCapturedAt, captured[0].finished);
  stopQuietly(root);
  assert.equal(fs.readFileSync(ledger, 'utf8').trim().split('\n').length, rows.length);
});

test('concurrent Stop hooks serialize capture under the board lock', async t => {
  const { root, taskRoot } = withResult(t);
  const hook = path.join(HARNESS, 'scripts/hooks/result-capture.js');
  const stop = session => new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [hook], { cwd: root, env, windowsHide: true });
    let stdout = '', stderr = '';
    child.stdout.setEncoding('utf8').on('data', text => stdout += text);
    child.stderr.setEncoding('utf8').on('data', text => stderr += text);
    child.on('error', reject);
    child.on('close', status => resolve({ status, stdout, stderr }));
    child.stdin.end(JSON.stringify({ cwd: root, session_id: session, hook_event_name: 'Stop' }));
  });
  const results = await Promise.all([stop('worker-a'), stop('worker-b')]);
  for (const result of results) {
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, '');
  }
  const lines = fs.readFileSync(path.join(taskRoot, 'results.jsonl'), 'utf8').trim().split('\n');
  assert.equal(lines.length, 2);
  assert.equal(JSON.parse(lines[1]).result.path, 'measurements/new.result.json');
});

test('a linked board or lock directory cannot receive automatic result writes', t => {
  const owner = board(t), other = repo(t);
  fs.symlinkSync(owner.taskRoot, path.join(other, 'task_list'), 'junction');
  assert.equal(resultBoard(other), null);
  const locks = path.join(owner.taskRoot, '.ids');
  const external = path.join(other, 'lock-folder');
  fs.mkdirSync(external);
  fs.symlinkSync(external, locks, 'junction');
  assert.equal(resultBoard(owner.root), null);
});

test('Stop policy runs result capture before the lean stop gate', () => {
  const policy = JSON.parse(fs.readFileSync(path.join(HARNESS, 'core/policy.json'), 'utf8'));
  const ids = policy.hooks.filter(hook => hook.event === 'Stop').map(hook => hook.id);
  assert.ok(ids.indexOf('result-capture') >= 0);
  assert.ok(ids.indexOf('result-capture') < ids.indexOf('lean-stop-gate'));
});
