'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { scratch } = require('../study-008/scbench-tools.cjs');
const { access } = require('../study-008/queued.cjs');
const main = require('../study-008/protocol.json');

function allowance(phase, original) {
  const idle = phase.active == null || Array.isArray(phase.active) && phase.active.length === 0;
  if (!Number.isFinite(phase.ended) || !idle) throw new Error('The four-way comparison is still active');
  if (!['completed', 'skipped'].includes(phase.public?.status)) throw new Error('The four-way public checkpoint has no terminal decision');
  if (!Number.isFinite(phase.charged) || phase.charged < 0 || phase.charged > original)
    throw new Error('Four-way charge is unavailable or invalid');
  const entry = require.resolve('../study-008/continuation.cjs');
  const wasLoaded = Boolean(require.cache[entry]);
  const service = require(entry).service;
  // Node still needs to run this file as the entry point after the spending preload returns.
  if (!wasLoaded) delete require.cache[entry];
  const reason = service(phase.stop) || service(phase.public.stop) || service(phase.public.reason);
  if (reason) throw new Error(reason);
  return original - phase.charged;
}

function apply() {
  const id = process.env.STUDY9_COMPLETED_PHASE;
  const prefix = require('./four-protocol.json').id + '-run-';
  if (!id?.startsWith(prefix) || !/^[a-f\d]{12}$/.test(id.slice(prefix.length))) throw new Error('Give the completed four-way run ID');
  const state = JSON.parse(fs.readFileSync(path.join(scratch, id, 'progress.json'), 'utf8'));
  const primary = JSON.parse(fs.readFileSync(path.join(scratch, main.id, 'progress.json'), 'utf8'));
  assert.equal(state.deadline, primary.deadline);
  const before = main.budgetUsd;
  main.budgetUsd = allowance(state, before);
  const audit = { id, deadline: primary.deadline, sharedCapUsd: before, fourWayGuardChargeUsd: state.charged,
    limitForOriginalPhasesUsd: main.budgetUsd, reason: 'The original runner calculates the other phase charges and revalidates its administrative credit.' };
  fs.writeFileSync(path.join(__dirname, 'continuation-allowance.json'), JSON.stringify(audit, null, 2) + '\n');
}

if (process.env.STUDY9_COMPLETED_PHASE && require.main !== module) apply();
if (require.main === module) {
  const id = process.argv[2];
  const cwd = path.resolve(__dirname, '../study-008'), script = path.join(cwd, 'continuation.cjs');
  const tools = access().ready.tools;
  const child = spawnSync(tools.launcher, ['headless', '', '', cwd, process.execPath, '--require', __filename, script, 'run', '--inside'],
    { cwd, env: { ...process.env, STUDY9_COMPLETED_PHASE: id }, stdio: 'inherit', windowsHide: true });
  if (child.error) throw child.error;
  if (child.status === 0) {
    const finished = path.join(scratch, main.id + '-continuation', 'progress.json');
    if (!fs.existsSync(finished) || !JSON.parse(fs.readFileSync(finished, 'utf8')).ended) throw new Error('Original continuation exited without a terminal receipt');
  }
  process.exitCode = child.status ?? 1;
}
module.exports = { allowance };
