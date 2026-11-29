'use strict';
const path = require('node:path');
const fs = require('node:fs');
const { readEvents } = require('./telemetry.cjs');
const fields = { input: 'inputTokens', cacheCreation: 'cacheCreationInputTokens', cacheRead: 'cacheReadInputTokens', output: 'outputTokens' };

function adminDeferral(folder, id, receipt) {
  if (id !== require('./slop.json').stopBefore || receipt?.status !== 'controller error' || receipt.usage !== null ||
      !/\bEEXIST\b/.test(receipt.error) || fs.existsSync(path.join(folder, 'private-receipts', id))) return false;
  const marker = path.join(folder, id, 'schedule-hold.json');
  return fs.existsSync(marker) && JSON.parse(fs.readFileSync(marker, 'utf8')).kind === 'schedule amendment';
}

function phaseMeters(run) {
  const phases = {};
  for (const session of run.usage?.sessions || []) {
    let previous = null, missing = [];
    for (const role of session.processes) {
      const current = run.sessions?.[role]?.meter;
      if (!current?.cumulativeModelUsage) { missing.push(role); phases[role] = null; continue; }
      const uses = Object.values(current.cumulativeModelUsage);
      const values = Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, uses.reduce((n, u) => n + (u[field] || 0), 0)]));
      const delta = Object.fromEntries(Object.keys(fields).map(k => [k, values[k] - (previous?.values[k] || 0)]));
      const valid = Object.values(delta).every(n => Number.isFinite(n) && n >= 0);
      const usd = Number.isFinite(current.cumulativeCostUsd) ? current.cumulativeCostUsd - (previous?.usd || 0) : null;
      phases[role] = valid ? { ...delta, total: Object.values(delta).reduce((a, b) => a + b, 0), usd,
        spans: [...missing, role], complete: !current.unmeteredRequests && !run.sessions[role].interrupted } : null;
      missing = [];
      previous = { values, usd: current.cumulativeCostUsd };
    }
  }
  if (run.usage?.complete && Object.values(phases).every(p => p?.complete && p.spans.length === 1) &&
      Object.keys(phases).length && Object.values(phases).reduce((n, r) => n + r.total, 0) !== run.usage.tokens.total) {
    throw new Error('Incremental phases disagree with the complete session meter');
  }
  return phases;
}

function verifiedPublicReplay(events, file) {
  const calls = new Map();
  for (const event of events) for (const b of Array.isArray(event.message?.content) ? event.message.content : []) {
    if (b.type === 'tool_use' && b.name === 'PowerShell') {
      const command = String(b.input?.command || '').trim().replaceAll('\\', '/');
      const parts = command.split(';').map(x => x.trim());
      const match = /^node(?:\.exe)?\s+["']?(?:\.\/)?([\w./-]+\.js)["']?$/i.exec(parts[0]);
      const marker = /^(?:Write-Output\s+)?"exit=\$LASTEXITCODE"$/i.test(parts[1] || '');
      if (match?.[1] === file && (parts.length === 1 || marker)) calls.set(b.id, marker);
    }
    if (b.type !== 'tool_result' || b.is_error || !calls.has(b.tool_use_id)) continue;
    const result = typeof b.content === 'string' ? b.content : (b.content || []).map(p => p.text || '').join('\n');
    const marker = calls.get(b.tool_use_id), parts = result.replace(/\r\n/g, '\n').split(/^exit=(\d+)\s*$/im);
    if (marker && parts[1] !== '0') continue;
    if (/^# pass [1-9]\d*$/m.test(parts[0]) && /^# fail 0$/m.test(parts[0])) return true;
  }
  return false;
}

function tempDisclosures(reader) {
  const unknown = reader?.citations?.unresolved || [];
  const lines = String(reader?.answer || '').replaceAll('\\', '/').toLowerCase().split('\n');
  return unknown.filter(name => {
    const basename = path.posix.basename(name.replaceAll('\\', '/')).toLowerCase();
    const mentions = lines.filter(line => line.includes(basename));
    return mentions.length && mentions.every(line => line.includes('%temp%/' + basename) &&
      /temp(?:orary)? (?:file|verification|cop(?:y|ies))|outside the packet/.test(line));
  });
}

function sensitivity(run, receiptDir, testFile) {
  const reader = run.reader;
  if (!reader) return null;
  if (testFile) {
    const reran = verifiedPublicReplay(readEvents(path.join(receiptDir, 'reader.events.jsonl')), testFile);
    const citations = reader.designated;
    return { kind: 'correlated TAP and exit', reran, evidence: Boolean(citations?.source && citations.test && citations.command &&
      run.grade?.visibleExit === 0 && (reran || reader.reranPublicTest)) };
  }
  if (!['ordinary', 'concurrent'].includes(run.condition)) return null;
  const excluded = tempDisclosures(reader), invalid = reader.citations.unresolved.filter(n => !excluded.includes(n));
  const checks = reader.checks;
  return { kind: 'explicit temp disclosures', excluded, unresolved: invalid, evidence: Boolean(checks.explanation && checks.citesCode &&
    checks.citesRegression?.length && !invalid.length && !reader.unresolvedTests?.length) };
}

module.exports = { adminDeferral, phaseMeters, sensitivity, tempDisclosures, verifiedPublicReplay };
