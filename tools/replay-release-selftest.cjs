'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { stopReplay, attributionReplay, duplicateReplay } = require('./replay-release.cjs');

test('stop replay separates tasks, keeps unknown refusals and ignores events outside the window', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'replay-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const log = path.join(dir, 'hooks.jsonl'), at = n => new Date(1700000000000 + n * 1000).toISOString();
  const stop = (n, fields) => ({ time: at(n), provider: 'claude', session: '01234567-abcd-1234-1234-123456789abc', event: 'Stop', ...fields });
  fs.writeFileSync(log, [stop(0, { blocked: true }), stop(1, { gaveUp: true, missing: 'Task 01 is still open' }),
    stop(2, { blocked: true }), stop(3, { gaveUp: true, missing: 'Task 01 is still open' }),
    stop(4, { blocked: true }), stop(5, { gaveUp: true, missing: 'Task 02 is still open' }),
    stop(6, { blocked: true }), stop(8, { blocked: true })].map(JSON.stringify).join('\n'));
  assert.deepEqual(await stopReplay(log, Date.parse(at(0)), Date.parse(at(7))),
    { refused: 4, paired: 3, unpaired: 1, repeatsRemoved: 1, retained: 3 });
});

test('attribution replay applies the current declaration rule and reports missing records', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'attribution-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, 'done'));
  fs.writeFileSync(path.join(dir, 'done/01.md'), '---\nfiles:\n  - src/**\n---\n## Files\n\n- src/a.py (+1 -0, 1 lines)\n- other.py (+1 -0, 1 lines)\n');
  assert.deepEqual(attributionReplay(dir, new Map([['01.md', 0], ['missing.md', 0]])),
    { records: 1, affected: 1, undeclaredBefore: 1, projectedUndeclaredAfter: 0, missing: ['missing.md'] });
});

test('an allowed Stop or a second refusal leaves the earlier unnamed refusal unpaired', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'replay-transition-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const intervening of [[{ blocked: false }], []]) {
    const file = path.join(dir, 'hooks.jsonl');
    const events = [{ blocked: true }, ...intervening, { blocked: true }, { gaveUp: true, missing: 'Task 02 is still open' }];
    fs.writeFileSync(file, events.map(e => JSON.stringify({ time: '2026-11-15T10:00:00Z', provider: 'claude',
      session: '01234567-abcd-1234-1234-123456789abc', event: 'Stop', ...e })).join('\n'));
    assert.deepEqual(await stopReplay(file, Date.parse('2026-11-15'), Date.parse('2026-11-16')),
      { refused: 2, paired: 1, unpaired: 1, repeatsRemoved: 0, retained: 2 });
  }
});

test('duplicate replay separates undeclared examples and leaves missing declarations unknown', async t => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'duplicate-replay-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const repo = path.join(home, 'repo'), board = path.join(repo, 'task_list/done');
  const projects = path.join(home, '.claude/projects', path.resolve(repo).replace(/[^A-Za-z0-9]/g, '-'));
  for (const d of [board, projects]) fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(board, '01_task.md'), '---\nfiles:\n  - src/**\n---\n');
  const rows = ['01', '02'].flatMap((task, i) => [
    { type: 'assistant', timestamp: '2026-11-15T10:00:00Z', message: { content: [{ type: 'tool_use', id: 't' + i,
      name: 'Bash', input: { command: 'node task.js finish --checked "x -> y"' } }] } },
    { type: 'user', timestamp: '2026-11-15T10:00:01Z', message: { content: [{ type: 'tool_result', tool_use_id: 't' + i,
      content: 'Task ' + task + ' not finished:\n  2 new duplicate block(s), e.g. src/a.py: "x"; other.py: "y"\nFix these, then run finish again.' }] } },
  ]);
  fs.writeFileSync(path.join(projects, 'test.jsonl'), rows.map(JSON.stringify).join('\n'));
  const r = await duplicateReplay(repo, Date.parse('2026-11-15'), Date.parse('2026-11-16'), home);
  assert.equal(r.duplicateRefusals, 2);
  assert.equal(r.undeclaredExamples, 1);
  assert.deepEqual(r.unknownTasks, ['02']);
  assert.deepEqual(r.examples.slice(0, 2).map(e => e.declared), [true, false]);
});
