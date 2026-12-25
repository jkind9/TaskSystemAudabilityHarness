'use strict';
// optional report (report.js): numbers read from finished records, the journal and the hook log.
// Run: node --test optional/tests/test_report.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..', '..');
const { taskFrom, gates, queueStats, queueLines } = require(path.join(ROOT, 'optional', 'report.js'));
const { snapshot, structureLine } = require('../structure.cjs');

const record = checked => '---\nid: "01"\ntitle: T\nstatus: done\n---\n# T\n\n## Goal\n\ng\n\n## Checked\n\n' + checked.join('\n') + '\n\n## Left over\n\nNone.\n';
const STRUCTURE = '- ' + structureLine(snapshot([{ path: 'a.js', text: 'x\n' }]), snapshot([{ path: 'a.js', text: 'x\n' }, { path: 'b.js', text: 'y\nz\n' }]), 'begin');
const NEW = record(['- `npm test -> 3 passed`',
  '- cost: 12 min from begin to finish; Claude tokens priced as 748 input tokens (input ×1: 14; cache write ×1.25: 100, ×2: 200; cache read ×0.1: 1,040; output ×5: 21); 1 session',
  '- new duplicate blocks: 0', STRUCTURE]);
const OLD = record(['- `npm test -> ok`', '- cost: 5 min from begin to finish; Claude tokens 2,665,026 (fresh input 23,201, cache read 2,627,130, output 14,695; 1 session)', '- new duplicate blocks: 2']);

test('a record gives its minutes, priced tokens, duplicate blocks and structure; an older record has no price', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'report-record-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.writeFileSync(path.join(dir, 'new.md'), NEW);
  fs.writeFileSync(path.join(dir, 'old.md'), OLD);
  const fresh = taskFrom(path.join(dir, 'new.md'), '2026-11-01');
  assert.deepEqual({ minutes: fresh.minutes, priced: fresh.priced, duplicates: fresh.duplicates }, { minutes: 12, priced: 748, duplicates: 0 });
  assert.deepEqual(fresh.structure.codeFiles, { before: 1, after: 2 });
  fs.writeFileSync(path.join(dir, 'no-baseline.md'), NEW.replace('repo structure, begin → now', 'repo structure, last commit → now'));
  assert.deepEqual(taskFrom(path.join(dir, 'no-baseline.md'), '2026-11-01').structure.codeFiles, { before: 1, after: 2 }, 'a record compared with the last commit');
  const old = taskFrom(path.join(dir, 'old.md'), '2026-11-02');
  assert.deepEqual({ minutes: old.minutes, priced: old.priced, duplicates: old.duplicates, structure: old.structure }, { minutes: 5, priced: null, duplicates: 2, structure: null });
});

test('gates: refusals of this repository only, the sessions that then began a task, reminders, and hook text size', () => {
  const root = path.join(os.tmpdir(), 'report-repo'), at = minutes => new Date(Date.UTC(2026, 10, 1, 9, minutes));
  const entries = [{ time: at(10), verb: 'begin', id: '01', rest: 'open/01_t.md session S1' }];
  const refusal = (minutes, session, hook, extra = {}) => JSON.stringify({ time: at(minutes).toISOString(), session, blocked: true, hooks: [{ id: hook, status: 2 }], ...extra });
  const lines = [
    refusal(1, 'S1', 'task-gate', { cwd: root }),
    refusal(2, 'S1', 'task-gate', { cwd: path.join(root, 'src') }),
    refusal(2, 'S9', 'task-gate', { cwd: path.join(os.tmpdir(), 'elsewhere') }),  // another repository
    refusal(3, 'S1', 'file-size-gate'),                                            // no folder: S1 began a task here
    refusal(3, 'S7', 'file-size-gate'),                                            // no folder, unknown session
    refusal(4, 'S2', 'lean-stop-gate', { cwd: root }),
    JSON.stringify({ time: at(5).toISOString(), session: 'S2', cwd: root, blocked: false, gaveUp: true, hooks: [{ id: 'lean-stop-gate', status: 2 }] }),
    JSON.stringify({ time: at(6).toISOString(), session: 'S2', cwd: root, blocked: false, hooks: [], contextChars: 150 }),
    JSON.stringify({ time: at(7).toISOString(), session: 'S1', cwd: root, blocked: false, hooks: [], contextChars: 50 }),
    refusal(-600, 'S1', 'task-gate', { cwd: root }),                               // before the period
    'not json', '',
  ];
  const g = gates(root, entries, at(0), lines);
  assert.deepEqual(g.taskGate, { refusals: 2, sessions: 1, sessionsThatBeganATask: 1 });
  assert.deepEqual(g.sizeGate, { refusals: 1, sessions: 1 });
  assert.deepEqual(g.stopReminder, { shown: 1, endedWithTaskOpen: 1 });
  assert.deepEqual({ characters: g.hookMessages.characters, sessions: g.hookMessages.sessions }, { characters: 200, sessions: 2 });
});

test('queue: items by state, and the verdicts, cost, pace, refusals and structure change finish kept per item', t => {
  const board = fs.mkdtempSync(path.join(os.tmpdir(), 'report-queue-'));
  t.after(() => fs.rmSync(board, { recursive: true, force: true }));
  fs.mkdirSync(path.join(board, 'queue'));
  const item = (id, status, waits = '') => fs.writeFileSync(path.join(board, 'queue', id + '.md'), '---\nid: ' + id + '\ntitle: ' + id + '\nstatus: ' + status + '\nrank: 1\nwaits_on: ' + waits + '\n---\n# ' + id + '\n');
  item('E1', 'done'); item('E2', 'done'); item('E3', 'queued', 'owner: data'); item('E4', 'queued');
  const metrics = (minutes, priced, refusals, lines) => ({ minutes, priced, sessions: 1, finishRefusals: refusals, files: 2, added: 10, removed: 1, duplicates: 0, complexityShare: 0, prosePatterns: 0,
    structure: { codeFiles: 1, lines, median: 0, p90: 0, over400: 0, over800: 0, depth: 0, repeatedLines: 0, imports: 1, cycles: 0 } });
  fs.writeFileSync(path.join(board, '.journal.log'), [
    '2026-11-24 09:50:00 begin 01 open/01.md session owner', '2026-11-24 10:00:00 finish 01 done/01.md',
    '2026-11-24 11:30:00 begin 02 open/02.md session owner', '2026-11-24 12:00:00 finish 02 done/02.md',
  ].join('\n'));
  fs.writeFileSync(path.join(board, 'results.jsonl'), [
    { item: 'E1', task: '01', verdict: 'adopted', finished: '2026-11-24T10:00:00Z', metrics: metrics(10, 1000, 0, 20) },
    { item: 'E2', task: '02', verdict: 'failed', finished: '2026-11-24T12:00:00Z', metrics: metrics(30, 3000, 2, 5) },
    { item: 'D1', verdict: 'measured', finished: '2026-11-01T00:00:00Z' },  // before the period
  ].map(r => JSON.stringify(r)).join('\n') + '\n');
  const q = queueStats(board, new Date('2026-11-20T00:00:00Z'));
  assert.deepEqual(q.states, { done: 2, 'waiting on the owner': 1, ready: 1 });
  assert.deepEqual({ finished: q.finished, verdicts: q.verdicts, measured: q.measured }, { finished: 2, verdicts: { adopted: 1, failed: 1 }, measured: 2 });
  assert.deepEqual({ minutes: q.minutes, priced: q.priced, perHour: q.perHour, refusals: q.finishRefusals }, { minutes: { median: 10, total: 40 }, priced: { median: 1000, total: 4000 }, perHour: 0.5, refusals: 2 });
  assert.deepEqual({ codeFiles: q.structure.codeFiles, lines: q.structure.lines }, { codeFiles: 2, lines: 25 });
  const text = queueLines(q).join('\n');
  assert.match(text, /per item: median 10 min and 1,000 priced tokens; total 40 min and 4,000 priced tokens \(2 of 2 items measured\)/);
  assert.match(text, /pace: 0\.5 items an hour, first to last finish; finish refused 2 time\(s\) on queue items/);
  assert.equal(queueStats(fs.mkdtempSync(path.join(os.tmpdir(), 'report-noqueue-')), new Date(0)), null, 'no queue, no section');
});

test('the optional report distinguishes missing prices, partial coverage and a measured zero', t => {
  const { repo, as, ok, writeGoal } = require('../../task-system/tests/queue-fixture.js');
  const root = repo(t), board = path.join(root, 'task_list');
  writeGoal(root);
  for (const id of ['E1', 'E2']) {
    fs.writeFileSync(path.join(board, 'queue', id + '.md'), '---\nid: ' + id + '\ntitle: ' + id + '\nstatus: done\n---\n# ' + id + '\n');
  }
  const cases = [
    [[null, undefined], /token usage unmeasured/, null, 0],
    [[500, undefined], /500 priced tokens from 1 of 2 items/, 500, 1],
    [[0, 0], /0 priced tokens/, 0, 2],
  ];
  for (const [prices, label, total, count] of cases) {
    const rows = prices.map((priced, i) => ({ item: 'E' + (i + 1), verdict: 'measured', finished: '2026-11-20T12:00:00Z',
      ...(priced === undefined ? {} : { metrics: { minutes: 1, priced } }) }));
    fs.writeFileSync(path.join(board, 'results.jsonl'), rows.map(r => JSON.stringify(r)).join('\n') + '\n');
    ok(as(root, 'owner', 'queue', 'page'));
    assert.doesNotMatch(fs.readFileSync(path.join(board, 'SESSION.md'), 'utf8'), /So far:/);
    const q = queueStats(board, new Date(0));
    assert.deepEqual([q.priced.total, q.pricedItems], [total, count]);
    assert.equal(q.structure, null);
    assert.match(queueLines(q).join('\n'), /structure change unavailable/);
    assert.match(queueLines(q).join('\n'), label);
  }
});

test('optional report: finished tasks, finish refusals and structure for the repository it runs in', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'report-cli-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const repo = path.join(dir, 'repo'), home = path.join(dir, 'home');
  fs.mkdirSync(path.join(repo, 'task_list', 'done'), { recursive: true });
  fs.mkdirSync(home);
  fs.writeFileSync(path.join(repo, 'a.py'), 'import b\n');
  fs.writeFileSync(path.join(repo, 'b.py'), 'x = 1\n');
  fs.writeFileSync(path.join(repo, 'task_list', 'done', '01_new.md'), NEW);
  fs.writeFileSync(path.join(repo, 'task_list', 'done', '02_old.md'), OLD);
  fs.writeFileSync(path.join(repo, 'task_list', '.journal.log'), [
    '2026-11-01 09:00:00 begin 01 open/01_new.md session S1',
    '2026-11-01 09:12:00 finish-refused 01 1 new duplicate block(s), e.g. a.py: "x" | big.py is 900 lines (limit 800)',
    '2026-11-01 09:13:00 finish 01 done/01_new.md',
    '2026-11-02 10:05:00 finish 02 done/02_old.md',
  ].join('\n') + '\n');
  const { spawnSync } = require('node:child_process');
  const git = (...args) => assert.equal(spawnSync('git', args, { cwd: repo }).status, 0);
  git('init', '-q'); git('add', '.'); git('-c', 'user.name=T', '-c', 'user.email=t@example.invalid', 'commit', '-qm', 'one');
  const env = { ...process.env, HOME: home, USERPROFILE: home };
  delete env.CLAUDE_PROJECT_DIR;
  const run = (...args) => spawnSync(process.execPath, [path.join(ROOT, 'optional', 'report.js'), ...args], { cwd: repo, env, encoding: 'utf8' });
  const r = run('--days', '0', '--json');
  assert.equal(r.status, 0, r.stderr);
  const report = JSON.parse(r.stdout);
  assert.deepEqual(report.tasks.map(x => [x.id, x.minutes, x.priced, x.pricedFrom]), [['01', 12, 748, 'record'], ['02', 5, null, null]]);
  assert.deepEqual(report.finishRefusals, { total: 1, duplicateBlocks: 1, longFiles: 1 });
  assert.deepEqual({ files: report.structure.now.codeFiles, imports: report.structure.now.imports }, { files: 2, imports: 1 });
  assert.equal(report.structure.changeByRecordedTasks.codeFiles, 1);
  assert.match(run('--days', '0').stdout, /^Harness report for .*, all time\n\nFinished tasks: 2\n  time: median 5 min, total 17 min\n/);
  assert.equal(run('--weeks').status, 1);
});
