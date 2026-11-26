'use strict';
// Raw token use per Claude Code session. A result event's modelUsage is cumulative for the session,
// and a process started with --resume continues the counters of the process before it, so each
// session counts once, from the last meter of its last metered process. Requests made after a
// process's last result appear only in assistant events, whose output counts are partial, so they
// give a lower bound and mark the session incomplete.
const FIELDS = { input: 'inputTokens', cacheCreation: 'cacheCreationInputTokens', cacheRead: 'cacheReadInputTokens', output: 'outputTokens' };
const REQUEST_FIELDS = { input: 'input_tokens', cacheCreation: 'cache_creation_input_tokens', cacheRead: 'cache_read_input_tokens', output: 'output_tokens' };

const zero = () => ({ input: 0, cacheCreation: 0, cacheRead: 0, output: 0, total: 0 });
function add(sum, counts) {
  for (const key of Object.keys(FIELDS)) sum[key] += counts[key] || 0;
  sum.total = sum.input + sum.cacheCreation + sum.cacheRead + sum.output;
  return sum;
}
const fromModelUsage = modelUsage => Object.values(modelUsage || {}).reduce((sum, usage) =>
  add(sum, Object.fromEntries(Object.entries(FIELDS).map(([key, field]) => [key, usage[field]]))), zero());
const fromRequests = requests => requests.reduce((sum, usage) =>
  add(sum, Object.fromEntries(Object.entries(REQUEST_FIELDS).map(([key, field]) => [key, usage[field]]))), zero());

/** processes: [{ name, sessionId, modelUsage, costUsd, unmetered: [request usage], interrupted }] in launch order. */
function meter(processes) {
  const sessions = new Map();
  for (const p of processes) {
    const key = p.sessionId || 'unknown:' + p.name;
    const entry = sessions.get(key) || { sessionId: p.sessionId || null, processes: [], metered: null, unmetered: [], complete: true };
    entry.processes.push(p.name);
    if (p.modelUsage) { entry.metered = p; entry.unmetered = []; }
    entry.unmetered.push(...(p.unmetered || []));
    if (p.interrupted || !p.modelUsage) entry.complete = false;
    sessions.set(key, entry);
  }
  const rows = [...sessions.values()].map(entry => ({
    sessionId: entry.sessionId, processes: entry.processes,
    tokens: add(add(zero(), fromModelUsage(entry.metered?.modelUsage)), fromRequests(entry.unmetered)),
    costUsd: entry.metered?.costUsd ?? null,
    complete: entry.complete && entry.unmetered.length === 0,
  }));
  const total = rows.reduce((sum, row) => add(sum, row.tokens), zero());
  const costs = rows.filter(row => row.costUsd !== null);
  return { sessions: rows, tokens: total, complete: rows.length > 0 && rows.every(row => row.complete),
    costUsd: costs.length ? costs.reduce((sum, row) => sum + row.costUsd, 0) : null,
    incompleteSessions: rows.filter(row => !row.complete).map(row => row.processes.join('+')) };
}

module.exports = { fromModelUsage, meter };
