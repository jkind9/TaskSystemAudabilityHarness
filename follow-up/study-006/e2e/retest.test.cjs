'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { costBySetup, observedCalls, queueChecks } = require('./outcome-cost.cjs');
const { bootstrapPresent, pluginRegistered } = require('./retest.cjs');
const { isWorkflowRecord, waitForFinalMeters } = require('./scenarios.cjs');

function trial(outcomes, usd, tokens, complete = true) {
  return { setup: 'candidate', condition: 'queue', status: 'completed', verifiedOutcomes: outcomes, fixtureIntact: true,
    reader: { verified: true }, checkpoints: Object.fromEntries(queueChecks.map(name => [name, { status: 'passed' }])),
    usage: { complete, costUsd: usd, tokens: { total: tokens } } };
}

test('repeated stream blocks count as one response and one tool call naming the logs', () => {
  const block = { type: 'tool_use', name: 'Read', id: 'read-1', input: { file_path: 'worker.events.jsonl' } };
  const event = { type: 'assistant', message: { id: 'request-1', usage: {}, content: [block] } };
  assert.deepEqual(observedCalls([event, event, { type: 'user' }]), { modelCalls: 1, toolsNamingTrialLogs: 1 });
});

test('all attempts pay for verified work, including a failed workflow', () => {
  const failed = { ...trial(0, 0.5, 100), status: 'failed' };
  const [r] = costBySetup([failed, trial(2, 1.5, 300)]);
  assert.equal(r.attempts, 2);
  assert.deepEqual(r.perVerifiedOutcome, { usd: 1, tokens: 200 });
  assert.deepEqual(r.perCompletedWorkflow, { usd: 2, tokens: 400 });
});

test('partial meters and missing price or token readings stay visible', () => {
  const partial = trial(2, null, 400, false);
  delete partial.checkpoints.leave;
  const [r] = costBySetup([partial]);
  assert.equal(r.meter, 'lower bound');
  assert.deepEqual(r.perVerifiedOutcome, { usd: null, tokens: 200 });
  assert.equal(r.perCompletedWorkflow, null);
  assert.equal(costBySetup([trial(0, 0.2, 200)])[0].perVerifiedOutcome, null);
  assert.equal(costBySetup([{ ...trial(1, 0.2, 200), stopReason: 'wall limit' }])[0].completedWorkflows, 0);
});

test('unavailable setups have no attempts or unit cost and are not pooled with other conditions', () => {
  const coding = { ...trial(1, 1, 200), condition: 'concurrent', maintenance: { passes: false } };
  const missing = { setup: 'superpowers', condition: 'queue', status: 'not run: comparator unavailable' };
  const rows = costBySetup([trial(2, 0.1, 100), coding, missing]);
  assert.equal(rows.length, 3);
  assert.equal(rows[1].completedWorkflows, 0);
  assert.equal(rows[2].attempts, 0);
  assert.equal(rows[2].recordedUsd, null);
  assert.equal(rows[2].perVerifiedOutcome, null);
});

test('accept only the full published Superpowers startup skill in Claude hook output', () => {
  const skill = 'first line\nsecond line\n';
  const output = additionalContext => JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext } });
  assert.equal(bootstrapPresent(output('before\r\nfirst line\r\nsecond line\r\nafter'), skill), true);
  for (const value of ['', '{}', 'invalid JSON', output('only first line')]) assert.equal(bootstrapPresent(value, skill), false);
});

test('a plugin name alone cannot qualify a stock profile or a different version', () => {
  const plugin = { name: 'superpowers', version: '7.0.2', source: 'superpowers@inline' };
  const init = { plugins: [plugin], skills: ['superpowers:executing-plans'] };
  assert.equal(pluginRegistered(init), true);
  assert.equal(pluginRegistered({ ...init, skills: [] }), false);
  assert.equal(pluginRegistered({ ...init, plugins: [{ ...plugin, version: '7.0.1' }] }), false);
});

test('all coding profiles may publish their workflow records while unrelated changes stay visible', () => {
  for (const f of ['task_list/done/01.md', 'docs/superpowers/plans/fix.md', '.superpowers/sdd/fix/progress.md']) {
    assert.equal(isWorkflowRecord(f), true);
  }
  for (const f of ['peer-notes.md', '.superpowers/other/tool.py', 'docs/superpowers/plans/side-effect.py']) {
    assert.equal(isWorkflowRecord(f), false);
  }
});

test('publication and final metering get the existing deadline, including trailing unmetered requests', () => {
  const worker = { atRest: false, unmetered: new Map([[1, {}]]) };
  const s = { wait: (ready, deadline) => {
    assert.equal(deadline, 830);
    assert.equal(ready(), false);
    worker.atRest = true;
    assert.equal(ready(), false);
    worker.unmetered.clear();
    assert.equal(ready(), true);
  } };
  waitForFinalMeters(s, [null, { exited: true }, worker], 830);
});
