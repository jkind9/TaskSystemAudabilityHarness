'use strict';

const test = require('node:test'), assert = require('node:assert/strict');
const { requests, roleSummary } = require('./GPT-6-queue-actions.cjs');
const shell = { type: 'tool_use', id: 'shell', name: 'PowerShell',
  input: { command: '$T = "./task.js"; node test/cache.test.js; if ($LASTEXITCODE -eq 0) { node $T finish --item cache }' } };
const assistant = (id, content, cache) => ({ type: 'assistant', message: { id, content, usage: {
  input_tokens: 2, cache_creation_input_tokens: 5, cache_read_input_tokens: cache, output_tokens: 1 } } });
const events = [assistant('a', [shell], 16), assistant('a', [shell], 18),
  { type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 'shell', is_error: true }] } },
  assistant('b', [], 20)];

test('GPT-6 action accounting deduplicates stream fragments and joins alias-based record calls to tests', () => {
  const rows = requests(events, ['Check and finish', 'Report'], [1, 2]);
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0].tools, [{ name: 'PowerShell', outcome: 'error' }]);
  assert.equal(rows[0].category, 'Mixed actions');
  assert.equal(rows[0].invokesTaskCommand, true);
  assert.equal(rows[0].cacheRead, 18);
  assert.equal(rows[1].phase, 'Intervals');
  assert.equal(requests(events, ['A', 'B'], null)[0].phase, 'Fresh reader');
  assert.throws(() => requests(events, ['unexpected'], [1]), /count/);
});

test('GPT-6 reviewed deployed finish cites a test without running it', () => {
  const finish = { ...shell, input: { command: 'node "./task.js" finish --checked "node test/one.test.js; node test/two.test.js -> passed"' } };
  const [row] = requests([assistant('msg_011ChXh5M3wnFviYAwQFgjhs', [finish], 18)], ['Finish intervals'], [1]);
  assert.equal(row.originalCategory, 'Mixed actions');
  assert.equal(row.category, 'Record command');
});

test('GPT-6 role accounting keeps the part of the native bill absent from stream fragments visible', () => {
  const tokens = { input: 4, cacheCreation: 15, cacheRead: 41, output: 28, total: 88 };
  const receipt = { sessions: { worker: { observed: { modelCalls: 2 } } }, usage: { sessions: [
    { processes: ['worker'], complete: true, costUsd: 0.01, tokens } ] } };
  const part = roleSummary(events, receipt, 'worker', ['Check and finish', 'Report'], [1, 2]);
  assert.deepEqual(part.residual, { input: 0, cacheCreation: 5, cacheRead: 3, output: 26 });
  assert.equal(part.byPhase['Plan and wait'].cacheRead, 18);
  assert.equal(part.byPhase.Intervals.cacheRead, 20);
  assert.deepEqual(part.toolErrors, { PowerShell: 1 });
  receipt.sessions.worker.observed.modelCalls++;
  assert.throws(() => roleSummary(events, receipt, 'worker', ['Check and finish', 'Report'], [1, 2]));
});
