'use strict';

const assert = require('node:assert/strict');

const identity = { H: ['Claude Code', 'claude-haiku-5-5'], L: ['Codex', 'gpt-6-luna'] };
const count = n => Number.isSafeInteger(n) && n >= 0;

function categories(job) {
  if (job.client === 'H') {
    const [result] = job.events;
    assert.equal(job.events.length, 1);
    assert.equal(result.type, 'result');
    if (job.state === 'returned') assert.equal(result.is_error, false);
    assert.equal(result.session_id, job.handle);
    assert.deepEqual(Object.keys(result.modelUsage), [job.model]);
    const u = result.modelUsage[job.model];
    return [u.inputTokens, u.cacheCreationInputTokens, u.cacheReadInputTokens, u.outputTokens];
  }
  const [start, end] = job.events;
  assert.equal(job.events.length, 2);
  assert.equal(start.type, 'thread.started');
  assert.equal(start.thread_id, job.handle);
  assert.equal(end.type, 'turn.completed');
  const u = end.usage;
  assert.ok(count(u.input_tokens));
  // Cached input is a subset of input on Codex.
  return [u.input_tokens - u.cached_input_tokens, 0, u.cached_input_tokens, u.output_tokens];
}

function charge(request, job, rates) {
  assert.equal(job.tokensPartial, false, 'incomplete usage');
  const [provider, model] = identity[request.client];
  assert.deepEqual([job.client, job.provider, job.model, job.effort], [request.client, provider, model, 'high']);
  assert.ok(job.handle && request.id && job.id === request.id);
  assert.ok(['returned', 'refused', 'timeout', 'invalid'].includes(job.state));
  assert.ok([job.elapsed, job.wait, job.interventions].every(count));
  assert.ok(job.wait <= job.elapsed && job.elapsed <= request.seconds);
  const usage = categories(job), prices = rates[job.client];
  assert.ok(usage.every(count) && usage.some(Boolean), 'missing usage');
  assert.ok(prices.length === 4 && prices.every(count) && prices.some(Boolean));
  const tokens = usage.reduce((a, b) => a + b);
  const cost = usage.reduce((n, value, i) => n + value * prices[i], 0);
  assert.ok(count(cost) && cost > 0 && job.billed === cost, 'charges disagree');
  assert.ok(tokens <= request.tokens && cost <= request.cost, 'reservation exceeded');
  return { tokens, cost };
}

function reserve(requests, remaining) {
  assert.ok(requests.length && requests.length <= 4 && remaining.freeGiB >= 3.5);
  assert.equal(new Set(requests.map(r => r.id)).size, requests.length, 'duplicate request');
  const budget = { ...remaining };
  for (const r of requests) {
    assert.ok(r.id && Object.hasOwn(identity, r.client));
    assert.ok([r.tokens, r.cost, r.seconds].every(n => count(n) && n > 0));
    for (const k of ['tokens', 'cost', 'seconds', r.client]) {
      assert.ok(count(budget[k]));
      budget[k] -= k === r.client ? r.tokens : r[k];
      assert.ok(budget[k] >= 0, 'insufficient ' + k);
    }
  }
  return budget;
}

function reconcile(requests, host, rates) {
  const jobs = new Map(host.map(job => [job.id, job]));
  assert.ok(requests.length > 0);
  for (const keys of [jobs, new Set(host.map(job => job.handle)), new Set(requests.map(r => r.id))]) {
    assert.equal(keys.size, host.length, 'duplicate');
  }
  assert.equal(requests.length, host.length);
  const summary = {};
  for (const request of requests) {
    assert.ok(jobs.has(request.id), 'unmatched job');
    const job = jobs.get(request.id);
    const { tokens, cost } = charge(request, job, rates);
    const total = summary[job.client] ??= { tokens: 0, cost: 0, elapsed: 0, wait: 0, interventions: 0, failed: 0 };
    total.tokens += tokens;
    total.cost += cost;
    total.elapsed += job.elapsed;
    total.wait += job.wait;
    total.interventions += job.interventions;
    if (job.state !== 'returned') total.failed++;
  }
  return summary;
}

function shortage({ state, draft, required, eligible, lead }) {
  if (['limit', 'unknown usage', 'service error'].includes(state)) return 'stop';
  if (state === 'running') return 'collect';
  if (draft || state === 'interrupted') return 'keep claim';
  if (state === 'refused') return 'diagnose';
  assert.equal(state, 'waiting');
  const choices = eligible.filter(c => (!required || c.client === required) && c.available >= c.tokens);
  choices.sort((a, b) => b.correct - a.correct || a.cost - b.cost || a.delay - b.delay ||
    Number(b.client === lead) - Number(a.client === lead));
  return choices[0]?.client ?? 'hold';
}

module.exports = { reconcile, reserve, shortage };
