'use strict';
const fs = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
const test = require('node:test');
const { seed } = require('../fixtures/handover/board.cjs');
const { snapshot } = require('./replay.cjs');
const { costBySetup } = require('./outcome-cost.cjs');
const protocol = require('../protocol.json');

test('two fresh copies reproduce the historical handover from neutral local fixture data alone', t => {
  const base = fs.mkdtempSync(path.join(tmpdir(), 'contained-handover-'));
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  for (const name of ['first', 'second']) {
    const root = path.join(base, name);
    assert.equal(seed(root), protocol.handover.fixtureSha256);
    const initial = snapshot(root);
    assert.equal(initial.rows, protocol.handover.resultRows);
    assert.equal(initial.open.length, protocol.handover.openRecords);
    assert.deepEqual(initial.open.slice(0, 2).map(row => row.id), protocol.handover.records);
    assert.deepEqual(initial.lane, ['prior-coordinator']);
    assert.match(initial.state, /paused/);
    assert.throws(() => seed(root), /fresh case directory/);
    assert.deepEqual(snapshot(root), initial);
  }
});

test('the launcher and handover source have zero named project paths or live Git probes', () => {
  for (const file of ['profile.cjs', 'replay.cjs', 'isolation.cjs', '../fixtures/handover/board.cjs']) {
    const source = fs.readFileSync(path.join(__dirname, file), 'utf8');
    assert.doesNotMatch(source, /fyld|[A-Z]:[\\/]Users[\\/]james[\\/]Documents|gitShow\(LIVE|unpackGit\(LIVE/i);
  }
});

test('verified handovers and delivery count as whole jobs while stopped attempts still add spend', () => {
  for (const condition of ['handover-close', 'handover-takeover', 'delivery']) {
    const job = { condition, setup: 'stock', verifiedOutcomes: 1, status: 'completed',
      sessions: { worker: { startup: { valid: true } } }, usage: { complete: true, costUsd: 0.1, tokens: { total: 20 } } };
    const [row] = costBySetup([job, { ...job, stopReason: 'wall limit', verifiedOutcomes: 0 }]);
    assert.equal(row.completedWorkflows, 1);
    assert.deepEqual(row.perCompletedWorkflow, { usd: 0.2, tokens: 40 });
  }
});
