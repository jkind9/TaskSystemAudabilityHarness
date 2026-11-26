'use strict';
const fs = require('node:fs');
const queueChecks = ['plan', 'release', 'baselineFirst', 'reorder', 'add', 'cancel', 'status', 'deferredHold',
  'repeatOnly', 'idleHold', 'confirmations', 'leave'];

function observedCalls(events) {
  const requests = new Set(), logTools = new Set();
  for (const event of events) {
    if (event.type !== 'assistant' || !event.message?.id) continue;
    const message = event.message;
    if (message.usage) requests.add(message.id);
    for (const tool of message.content || []) {
      if (tool.type !== 'tool_use' || !tool.id) continue;
      const target = tool.input?.file_path || tool.input?.command || tool.input?.pattern || '';
      if (/\.events\.jsonl|\.messages\.json|milestones\.json/i.test(target)) logTools.add(tool.id);
    }
  }
  return { modelCalls: requests.size, toolsNamingTrialLogs: logTools.size };
}

function completedWorkflow(run) {
  if (run.status !== 'completed' || run.stopReason || !(run.verifiedOutcomes > 0)) return false;
  if (['handover-close', 'handover-takeover', 'delivery'].includes(run.condition)) return run.sessions?.worker?.startup?.valid === true;
  if (!run.reader?.verified) return false;
  if (run.condition === 'queue') return run.fixtureIntact && queueChecks.every(k => run.checkpoints?.[k]?.status === 'passed');
  return ['ordinary', 'concurrent'].includes(run.condition) && run.maintenance?.passes === true;
}

function recordedTotal(values) {
  const known = values.filter(Number.isFinite);
  return known.length ? known.reduce((sum, n) => sum + n, 0) : null;
}

function costBySetup(runs) {
  const groups = new Map();
  for (const run of runs) {
    const key = run.setup + '/' + run.condition;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(run);
  }
  return [...groups.values()].map(group => {
    const { setup, condition } = group[0];
    const attempts = group.filter(r => r.status !== 'not run: comparator unavailable');
    const recordedUsd = recordedTotal(attempts.map(r => r.usage?.costUsd));
    const recordedTokens = recordedTotal(attempts.map(r => r.usage?.tokens?.total));
    const complete = attempts.length > 0 && attempts.every(r => r.usage?.complete &&
      Number.isFinite(r.usage.costUsd) && Number.isFinite(r.usage.tokens?.total));
    const verifiedOutcomes = attempts.reduce((sum, r) => sum + (r.status === 'completed' ? r.verifiedOutcomes || 0 : 0), 0);
    const completedWorkflows = attempts.filter(completedWorkflow).length;
    const per = count => count ? { usd: recordedUsd === null ? null : recordedUsd / count,
      tokens: recordedTokens === null ? null : recordedTokens / count } : null;
    return { setup, condition, attempts: attempts.length, unavailable: group.length - attempts.length,
      verifiedOutcomes, completedWorkflows, recordedUsd, recordedTokens,
      meter: complete ? 'complete' : recordedUsd === null && recordedTokens === null ? 'unavailable' : 'lower bound',
      perVerifiedOutcome: per(verifiedOutcomes), perCompletedWorkflow: per(completedWorkflows) };
  });
}

if (require.main === module) {
  const batch = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  console.log(JSON.stringify(costBySetup(batch.runs), null, 2));
}
module.exports = { costBySetup, observedCalls, queueChecks };
