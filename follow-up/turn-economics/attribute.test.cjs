'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const a = require('./attribute.cjs');

const usage = (read, write, input = 1, output = 5) => ({ input_tokens: input, cache_creation_input_tokens: write, cache_read_input_tokens: read, output_tokens: output });
const call = (id, u, name, input, extra = {}) => ({ type: 'assistant', ...extra, message: { id, usage: u, content: [{ type: 'tool_use', id: 't' + id, name, input }] } });
const reply = (id, u, text) => ({ type: 'assistant', message: { id, usage: u, content: [{ type: 'text', text }] } });
const result = (tool, text, error = false) => ({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 't' + tool, is_error: error, content: text }] } });
const done = (output, model) => ({ type: 'result', usage: { output_tokens: output }, modelUsage: model });

test('stream events with one message id count as one request and share the turn output', () => {
  const events = [
    { type: 'system', subtype: 'thinking_tokens', estimated_tokens_delta: 40 },
    { type: 'assistant', message: { id: 'a', usage: usage(10, 0), content: [{ type: 'thinking', thinking: '' }] } },
    call('a', usage(10, 0), 'Read', { file_path: 'src/x.js' }),
    result('a', 'code'),
    reply('b', usage(10, 20), 'done'),
    done(90, { m: { inputTokens: 2, cacheCreationInputTokens: 70, cacheReadInputTokens: 20, outputTokens: 90 } }),
  ];
  const rs = a.requestsOf(events);
  assert.equal(rs.length, 2);
  assert.equal(Math.round(rs[0].output + rs[1].output), 90);
  assert.ok(rs[0].output > rs[1].output, 'thinking weight goes to the request that followed it');
  assert.equal(a.meterOf(events).total, 182);
});

test('shell commands map to the four kinds of work', () => {
  assert.deepEqual(a.classifyShell('node "$HOME/.claude/task-system/task.js" begin "x" --files a.js', false), ['bookkeeping', 'record:begin']);
  assert.deepEqual(a.classifyShell('$T = "$HOME/.claude/task-system/task.js"; node $T finish --task 03', true), ['bookkeeping', 'record:finish']);
  assert.deepEqual(a.classifyShell('Get-Content task_list/open/00_x.md', true), ['bookkeeping', 'record']);
  assert.deepEqual(a.classifyShell('$T = "$HOME/.claude/task-system/task.js"\nnode $T queue pause "wait"', false), ['bookkeeping', 'record:queue']);
  assert.deepEqual(a.classifyShell("$tj = Join-Path $HOME '.claude\\task-system\\task.js'; if (Test-Path $tj) { node $tj begin \"x\" }", false), ['bookkeeping', 'record:begin']);
  assert.deepEqual(a.classifyShell('Get-Content task_list/README.md; echo ---; Get-Content task_list/.journal.log', true), ['bookkeeping', 'record']);
  assert.deepEqual(a.classifyShell('git status --short; git log --oneline -3; Test-Path "task_list"', false), ['planning', 'read']);
  assert.deepEqual(a.classifyShell('git add a.py task_list/done/00_x.md; git commit -m "fix"', true), ['reporting', 'commit']);
  assert.deepEqual(a.classifyShell('git add a.py; git commit -q -m "fix"', true), ['reporting', 'commit']);
  assert.deepEqual(a.classifyShell('node test/createCache.test.js 2>&1 | Select-Object -Last 10', false), ['verification', 'tests']);
  assert.deepEqual(a.classifyShell('.\\.venv\\Scripts\\python.exe -m pytest -q tests', false), ['verification', 'tests']);
  assert.deepEqual(a.classifyShell('node experiment.cjs baseline baseline-1', false), ['implementation', 'job']);
  assert.deepEqual(a.classifyShell("$t | Set-Content -Path src/a.js", false), ['implementation', 'shell-write']);
  assert.deepEqual(a.classifyShell('node -e "require(\'./src\')"', true), ['verification', 'probe']);
  assert.deepEqual(a.classifyShell('node --version', false), ['planning', 'read']);
  assert.deepEqual(a.classifyShell('git status --short; Get-ChildItem -Recurse', false), ['planning', 'read']);
  assert.deepEqual(a.classifyShell('git diff --stat', true), ['verification', 'probe']);
  assert.deepEqual(a.classifyShell('node t.js 2>&1 | Out-File $null', false), ['planning', 'probe']);
  assert.deepEqual(a.classifyShell('.\\.venv\\Scripts\\python.exe -m pip install -r requirements.txt', true), ['planning', 'setup']);
  assert.deepEqual(a.classifyShell('cmd /c ".venv\\Scripts\\python.exe backup_scheduler.py --config x.yaml"', true), ['verification', 'probe']);
});

test('a reply that the Stop hook sends back counts as bookkeeping', () => {
  const events = [
    reply('1', usage(10, 0), 'All done.'),
    { type: 'user', message: { content: [{ type: 'text', text: 'Stop hook feedback: [task 00 is still open]' }] } },
    call('2', usage(20, 0), 'PowerShell', { command: 'node "$HOME/.claude/task-system/task.js" finish --checked "x"' }),
    result('2', 'Task 00 finished'),
    reply('3', usage(30, 0), 'Finished.'),
    done(10, {}),
  ];
  const rs = a.classify(a.requestsOf(events));
  assert.deepEqual(rs.map(r => r.shares[0].category + '.' + r.shares[0].sub), ['bookkeeping.stop-gate', 'bookkeeping.record:finish', 'reporting.text']);
  assert.deepEqual(rs.map(r => r.afterRefusal), [false, true, false]);
});

test('file tools split record notes from project edits', () => {
  assert.deepEqual(a.classifyTool({ name: 'Write', input: { file_path: 'C:\\r\\task_list\\SESSION.md' } }, false), ['bookkeeping', 'notes']);
  assert.deepEqual(a.classifyTool({ name: 'Write', input: { file_path: 'C:\\r\\QUEUE.md' } }, false), ['bookkeeping', 'notes']);
  assert.deepEqual(a.classifyTool({ name: 'Edit', input: { file_path: 'C:\\r\\test\\a.test.js' } }, false), ['implementation', 'test']);
  assert.deepEqual(a.classifyTool({ name: 'Edit', input: { file_path: 'C:\\r\\README.md' } }, false), ['implementation', 'docs']);
  assert.deepEqual(a.classifyTool({ name: 'Read', input: { file_path: 'C:\\r\\src\\a.js' } }, false), ['planning', 'read']);
  assert.deepEqual(a.classifyTool({ name: 'Skill', input: { skill: 'experiment-queue' } }, false), ['bookkeeping', 'skill']);
  assert.deepEqual(a.classifyTool({ name: 'TodoWrite', input: {} }, false), ['bookkeeping', 'todo']);
});

test('a harness refusal tags later requests until a bookkeeping call succeeds', () => {
  const finish = { command: 'node "$HOME/.claude/task-system/task.js" finish --checked "x"' };
  const events = [
    call('1', usage(10, 0), 'PowerShell', finish),
    result('1', 'Exit code 1\nTask 00 not finished:\n  2 new duplicate block(s)', true),
    call('2', usage(20, 0), 'Edit', { file_path: 'test/a.test.js' }),
    result('2', 'ok'),
    call('3', usage(30, 0), 'PowerShell', finish),
    result('3', 'Task 00 finished'),
    reply('4', usage(40, 0), 'done'),
    done(20, {}),
  ];
  const rs = a.classify(a.requestsOf(events));
  assert.deepEqual(rs.map(r => r.afterRefusal), [false, true, true, false]);
  assert.deepEqual(rs.map(r => r.pure), ['bookkeeping', 'implementation', 'bookkeeping', 'reporting']);
  const split = a.attribute(rs);
  assert.equal(split.byCategory.bookkeeping.requests, 2);
  assert.equal(split.afterRefusal.requests, 2);
});

test('removing a request also removes what it added to every later kept request', () => {
  const rs = [100, 150, 200, 250].map((context, i) => ({ context, raw: context, output: i === 1 ? 20 : 0, sidechain: false, pick: i === 1 }));
  assert.deepEqual(a.counterfactual(rs, r => r.pick), { merged: 150, removed: 150 + (50 - 20) * 2 }, 'its own thinking stays');
  const compacted = [100, 150, 40, 60].map((context, i) => ({ context, raw: context, output: 0, sidechain: false, pick: i === 1 }));
  assert.deepEqual(a.counterfactual(compacted, r => r.pick), { merged: 150, removed: 150 });
});

test('a resumed process counts its session meter once and a stopped one leaves it incomplete', () => {
  const sessions = a.sessionMeters([
    { session: 's', meter: 100, streamed: 90 },
    { session: 's', meter: 160, streamed: 55 },
    { session: 't', meter: null, streamed: 40 },
  ]);
  assert.deepEqual(sessions.get('s'), { meter: 160, streamed: 145, complete: true, hidden: 15 });
  assert.equal(sessions.get('t').hidden, null);
  assert.equal(a.meterOf([done(1, {}), reply('x', usage(1, 1), 'late')]), null);
});

test('case names map to campaign, fixture, setup and role', () => {
  assert.deepEqual(a.caseOf('/c/tmp/h6/study8-day-20261129/private-receipts/r1-medium-everyday/worker.events.jsonl'),
    { campaign: 'study8-day-20261129', run: 'r1-medium-everyday', fixture: 'r1-medium', setup: 'deployed', role: 'worker' });
  assert.deepEqual(a.caseOf('/c/tmp/h6/study6-contained-four-way-13/r2-queue-superpowers-windows/receipts/owner.events.jsonl'),
    { campaign: 'study6-contained-four-way-13', run: 'r2-queue-superpowers-windows', fixture: 'r2-queue', setup: 'superpowers', role: 'owner' });
});
