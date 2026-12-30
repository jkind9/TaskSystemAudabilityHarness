'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { as, ok, env, repo, writeGoal, measured } = require('../../task-system/tests/queue-fixture.js');
const { queueStats } = require('../report.js');
const { combinedPrice } = require('../usage-total.js');
const { receiptFile, saveReceipt } = require('../../task-system/usage-receipt.js');
const { spawnSync } = require('node:child_process');
const reportFrom = (cwd, ...args) => ok(spawnSync(process.execPath, [require.resolve('../report.js'), ...args],
  { cwd, env, encoding: 'utf8', windowsHide: true }));

test('the historical 88/89 overlap never appears as 888,440 unique priced tokens', t => {
  const root = repo(t), board = path.join(root, 'task_list');
  writeGoal(root);
  const ids = ['88', '89'];
  const rows = ids.map(id => ({ task: id, item: 'job' + id, verdict: 'measured', finished: '2026-11-30T09:32:36Z', metrics: { minutes: 9, priced: 444220 } }));
  for (const { item, task } of rows) fs.writeFileSync(path.join(board, 'queue', item + '.md'),
    '---\nid: ' + item + '\ntitle: ' + item + '\ntask: ' + task + '\nstatus: done\n---\n');
  fs.writeFileSync(path.join(board, 'results.jsonl'), rows.map(row => JSON.stringify(row)).join('\n') + '\n');
  const entries = ids.map(id => '2026-11-30 09:23:17 begin ' + id + ' open/' + id + '.md session same');
  entries.push('2026-11-30 09:32:36 finish 88 done/88.md', '2026-11-30 09:32:37 finish 89 done/89.md');
  fs.writeFileSync(path.join(board, '.journal.log'), entries.join('\n') + '\n');
  ok(as(root, 'observer', 'queue', 'page'));
  assert.equal(queueStats(board, new Date(0)).priced.total, null);
  assert.match(reportFrom(root, '--days', '0'), /unique token total unavailable/);
  assert.doesNotMatch(fs.readFileSync(path.join(board, 'SESSION.md'), 'utf8'), /888,440/);
  fs.writeFileSync(path.join(board, '.journal.log'), entries.join('\n').replace('89 open/89.md session same', '89 open/89.md session independent'));
  assert.equal(queueStats(board, new Date(0)).priced.total, 888440);
  fs.appendFileSync(path.join(board, '.journal.log'), '\n2026-11-30 09:25:00 adopt 89 session same (was independent)\n');
  assert.equal(queueStats(board, new Date(0)).priced.total, null);
  fs.unlinkSync(path.join(board, '.journal.log'));
  assert.equal(queueStats(board, new Date(0)).priced.total, null);
});

test('queue and ordinary finishes count shared parent and subagent requests once after a retry and transcript removal', t => {
  const root = repo(t), board = path.join(root, 'task_list'), lane = 'meter-shared';
  writeGoal(root);
  for (const id of ['left', 'right']) {
    ok(as(root, lane, 'queue', 'add', id, '--id', id));
    ok(as(root, lane, 'begin', '--from', id, '--files', id + '.json'));
  }
  ok(as(root, lane, 'begin', 'Independent note', '--files', 'note.md', '--goal', 'Record the outcome', '--plan', 'Read the result'));
  const traces = path.join(env.USERPROFILE, '.claude', 'projects', 'meter-fixture');
  fs.mkdirSync(traces, { recursive: true });
  const file = path.join(traces, lane + '.jsonl');
  const message = (id, count) => JSON.stringify({ cwd: root, timestamp: new Date().toISOString(),
    message: { id, model: 'test', role: 'assistant', usage: { input_tokens: count } } }) + '\n';
  fs.writeFileSync(file, message('same-native-request', 190) + message('same-native-request', 200));
  const child = path.join(traces, lane, 'subagents', 'agent-one.jsonl');
  fs.mkdirSync(path.dirname(child), { recursive: true });
  fs.writeFileSync(child, message('same-native-request', 10));
  const close = id => ok(as(root, lane, 'finish', '--item', id, '--checked', 'node check.js -> passed', ...measured(root, id + '.json')));
  const open = path.join(board, 'open', fs.readdirSync(path.join(board, 'open')).find(f => f.endsWith('_left.md')));
  const original = fs.readFileSync(open);
  close('left');
  fs.appendFileSync(file, message('another-native-request', 90));
  // Recreate an interruption between publishing the result and retiring the open record.
  const journal = path.join(board, '.journal.log');
  fs.writeFileSync(journal, fs.readFileSync(journal, 'utf8').split('\n').filter(l => !l.includes(' finish ')).join('\n'));
  fs.writeFileSync(open, original);
  close('left');
  close('right');
  fs.appendFileSync(file, message('ordinary-work', 20));
  ok(as(root, lane, 'finish', '--checked', 'node check.js -> passed'));
  fs.unlinkSync(file);
  fs.unlinkSync(child);
  const rows = fs.readFileSync(path.join(board, 'results.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);
  assert.deepEqual(rows.map(r => r.metrics.priced), [210, 300]);
  const report = JSON.parse(reportFrom(root, '--days', '0', '--json'));
  assert.deepEqual(report.tasks.filter(r => rows.some(row => row.task === r.id)).map(r => [r.priced, r.usageReceipt]),
    rows.map(r => [r.metrics.priced, r.metrics.usageReceipt]));
  assert.equal(report.queue.priced.total, 300);
  assert.equal(report.pricedTotal, 320);
  assert.match(reportFrom(root, '--days', '0'), /300 priced tokens/);
  assert.doesNotMatch(fs.readFileSync(path.join(board, 'SESSION.md'), 'utf8'), /510 priced tokens/);
});

test('latest usage per native ID wins, independent equal prices survive, and rounding happens after the union', t => {
  const board = path.join(repo(t), 'task_list');
  const a = { id: '1', priced: 6, usageReceipt: saveReceipt(board, [['shared', 10, 100], ['only-a', 12, 11]], 14) };
  const b = { id: '2', priced: 5, usageReceipt: saveReceipt(board, [['shared', 10, 80], ['only-b', 13, 11]], 15) };
  const file = receiptFile(board, b.usageReceipt);
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/\n/g, '\r\n'));
  assert.equal(combinedPrice(board, [b, a]), 5); // (80 + 11 + 11) / 20, rounded once
  const other = { id: '3', priced: 5, usageReceipt: saveReceipt(board, [['distinct', 10, 100]], 17) };
  assert.equal(combinedPrice(board, [b, other]), 10);
  fs.writeFileSync(file, '{}');
  assert.equal(combinedPrice(board, [a, b]), null);
});
