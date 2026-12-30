'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { plan, digest } = require('./schedule.cjs');
const { reserve, reconcile } = require('./meter.cjs');

// Four synthetic prices per token in input, cache creation, cache read, output order.
const rates = { H: [2, 3, 1, 4], L: [3, 0, 1, 5] };

function request(id, client) {
  return { id, client, seconds: 8, tokens: 20, cost: 50 };
}

function receipt({ id, client }) {
  const handle = 'host-' + id;
  const job = { id, client, handle, effort: 'high', state: 'returned', tokensPartial: false, elapsed: 7, wait: 1, interventions: 0 };
  if (client === 'H') return {
    ...job, provider: 'Claude Code', model: 'claude-haiku-5-5', billed: 17,
    events: [{ type: 'result', is_error: false, session_id: handle, modelUsage: {
      'claude-haiku-5-5': { inputTokens: 2, cacheCreationInputTokens: 1, cacheReadInputTokens: 2, outputTokens: 2 },
    } }],
  };
  return {
    ...job, provider: 'Codex', model: 'gpt-6-luna', billed: 25,
    events: [{ type: 'thread.started', thread_id: handle },
      { type: 'turn.completed', usage: { input_tokens: 7, cached_input_tokens: 3, output_tokens: 2 } }],
  };
}

function jobs(row) {
  const requests = [request(row.id, row.client)];
  if (row.id.startsWith('cross-routing/') || row.id.startsWith('routing-test/')) {
    const other = row.client === 'H' ? 'L' : 'H';
    const helper = row.arm === 'single' ? row.client : other;
    requests.push(request(row.id + '/helper', helper));
  }
  return requests;
}

function validateLinks(rows) {
  const seen = new Set();
  for (const row of rows) {
    if (row.report) assert.ok(seen.has(row.report) && row.id.startsWith(row.report + '/facts/'));
    if (row.requires) assert.ok(seen.has(row.requires) && row.id === row.requires + '/extend');
    if (row.pair) assert.ok(seen.has(row.pair + '/A') && seen.has(row.pair + '/D'));
    seen.add(row.id);
  }
}

function rehearse(campaigns) {
  const schedule = digest(JSON.stringify(campaigns));
  assert.equal(schedule, 'c094937523b9b30786beb46538b1cf0089fb7aab60785ee207ecacdfc39355d2', 'schedule changed');
  const practical = [260, 90, 24, 3, 36, 81, 24, 24];
  assert.deepEqual(campaigns.map(c => c.rows.length), [...practical, ...practical, 4, 18, 60, 60, 128, 16, 276]);
  assert.equal(campaigns.reduce((n, c) => n + c.million, 0), 1834);
  const rows = campaigns.flatMap(c => c.rows);
  assert.equal(new Set(rows.map(row => row.id)).size, 1646);
  for (const campaign of campaigns) validateLinks(campaign.rows);
  const requests = rows.flatMap(jobs);
  for (const { rows, million } of campaigns) {
    for (const row of rows) {
      assert.equal(row.tokens, Math.floor(million * 1e6 / rows.length));
      reserve(jobs(row), { freeGiB: 4, tokens: row.tokens, seconds: (row.minutes ?? 1) * 60, cost: 100, H: 100, L: 100 });
    }
  }
  const host = requests.map(receipt);
  const meters = reconcile(requests, host, rates);
  return { schedule, rows: rows.length, jobs: host.length, meters, receipts: digest(JSON.stringify(host)) };
}

function proof() {
  const evidence = rehearse(plan());
  const files = ['grade.cjs', 'grade.test.cjs', 'meter.cjs', 'schedule.cjs', 'rehearse.cjs',
    '../8-conductor/practice.test.cjs', '../gate/rules.json', '../../../docs/harness-investigation/build/benchmark-plan.md'];
  const hashes = Object.fromEntries(files.map(name => [name, digest(fs.readFileSync(path.resolve(__dirname, name)))]));
  const claim = JSON.stringify({ ...evidence, hashes });
  console.log(claim);
  if (process.argv[2]) assert.ok(fs.readFileSync(process.argv[2], 'utf8').includes(claim), 'report differs from replay');
}

if (require.main === module) proof();
module.exports = { rates, request, receipt, rehearse };
