'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { ROOT } = require('./e2e/profile.cjs');
const { inputHashes } = require('./e2e/manifest.cjs');
const { usageLimit } = require('./e2e/session.cjs');
const { fromModelUsage, meter } = require('./e2e/meter.cjs');
const protocol = require('./protocol.json');

const dest = path.join(__dirname, 'results');
const read = name => fs.existsSync(name) ? fs.readFileSync(name, 'utf8') : '';
const json = name => { const data = read(name); return data ? JSON.parse(data) : null; };
const write = (file, value) => fs.writeFileSync(path.join(dest, file), JSON.stringify(value, null, 2) + '\n');
const lines = file => read(file).split(/\r?\n/).filter(Boolean)
  .map(line => { try { return JSON.parse(line); } catch { return null; } }).filter(Boolean);

function armReceipts(batch) {
  const folder = path.join(ROOT, batch);
  if (!fs.existsSync(folder)) return [];
  return fs.readdirSync(folder).filter(name => /^r\d-/.test(name)).flatMap(run => {
    const dir = path.join(folder, run, 'receipts');
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir).filter(name => name.endsWith('.messages.json')).map(file => {
      const role = file.replace(/\.messages\.json$/, '');
      const log = json(path.join(dir, file));
      const events = lines(path.join(dir, role + '.events.jsonl'));
      const mode = events.find(row => row.type === 'system' && row.subtype === 'init')?.permissionMode ?? null;
      const start = events.find(row => row.type === 'system' && row.subtype === 'hook_started');
      const lastResult = events.map(row => row.type).lastIndexOf('result');
      const unmetered = new Map(events.slice(lastResult + 1).filter(row => row.type === 'assistant' && row.message?.id && row.message.usage)
        .map(row => [row.message.id, row.message.usage]));
      const modelUsage = lastResult >= 0 ? events[lastResult].modelUsage ?? null : null;
      return {
        batch, run, role, sessionId: log.sessionId ?? null, launchedAt: log.messages[0]?.sentAt ?? null,
        // Cumulative for the session; a resumed process continues the counters of the one before it.
        cumulativeTokens: modelUsage ? fromModelUsage(modelUsage) : null,
        requestsAfterLastMeter: [...unmetered.values()],
        permissionMode: mode,
        modeOverride: read(path.join(dir, role + '.err.txt')).includes('Permission mode forced to default'),
        firstHook: start?.hook_event ?? null,
        startupHookReplies: events.filter(row => row.type === 'system' && row.subtype === 'hook_response').length,
        messagesSent: log.messages.length, replayAcknowledgements: log.messages.filter(message => message.ackAt).length,
        results: log.results, costUsd: log.costUsd, exit: log.exited,
        quotaRefusals: events.filter(usageLimit).length,
        elapsedSeconds: log.exited && log.messages.length ?
          (Date.parse(log.exited.at) - Date.parse(log.messages[0].sentAt)) / 1000 : null,
        modelUsage,
      };
    // Launch order, so a resumed session's last process supplies its cumulative meter.
    }).sort((a, b) => (a.launchedAt || '9').localeCompare(b.launchedAt || '9'));
  });
}

/** Each batch's raw tokens with every session counted once. */
function batchUsage(receipts) {
  const byBatch = {};
  for (const row of receipts) (byBatch[row.batch] ||= []).push({ name: row.run + '/' + row.role, sessionId: row.sessionId,
    modelUsage: row.modelUsage, costUsd: row.costUsd, unmetered: row.requestsAfterLastMeter, interrupted: row.requestsAfterLastMeter.length > 0 });
  return Object.fromEntries(Object.entries(byBatch).map(([name, processes]) => {
    const { sessions, ...total } = meter(processes);
    return [name, { processes: processes.length, sessions: sessions.length, ...total }];
  }));
}

function deliveryTimestamps(batch, run, session) {
  const dir = path.join(ROOT, batch, run, 'worker', 'home', '.claude', 'projects');
  if (!fs.existsSync(dir)) return null;
  const file = fs.readdirSync(dir, { recursive: true }).find(name => path.basename(name) === session.sessionId + '.jsonl');
  if (!file) return null;
  const transcript = lines(path.join(dir, file));
  return session.messages.filter(message => message.tag === 'mid-turn').map(message => {
    const admitted = transcript.find(row => row.type === 'user' && row.uuid === message.uuid);
    return { sentAt: message.sentAt, streamAckAt: message.ackAt ?? null,
      transcriptUserTimestamp: admitted?.timestamp ?? null };
  });
}

function eventEvidence(batch, run) {
  const evidence = {};
  const folder = path.join(ROOT, batch, run.run, 'receipts');
  for (const role of Object.keys(run.sessions || {})) {
    const events = lines(path.join(folder, role + '.events.jsonl'));
    const toolResults = events.flatMap(row => row.type === 'user' && Array.isArray(row.message?.content) ? row.message.content : [])
      .filter(row => row.type === 'tool_result' && row.is_error).map(row => JSON.stringify(row.content));
    const startHooks = events.filter(row => row.type === 'system' && row.subtype === 'hook_response' && row.hook_event === 'SessionStart');
    const instructionHash = JSON.stringify(startHooks).match(/instructions SHA256 ([a-f0-9]{64})/)?.[1] ?? null;
    evidence[role] = {
      instructionHash,
      errors: events.filter(row => row.type === 'result' && row.is_error).length,
      quotaRefusals: events.filter(usageLimit).length,
      platformShellExit5: toolResults.filter(text => /Exit code 5\b/i.test(text)).length,
      permissionDenials: toolResults.filter(text => /classifier|permission[^.]*denied|undermining[- ]oversight/i.test(text)).length,
    };
  }
  return evidence;
}

function stage(batch, trial) {
  const plannedTrials = protocol.order.conditions.length * protocol.order.repeats.flat().length;
  const matched = json(path.join(dest, 'matched.json'));
  if (matched?.runs?.length || fs.existsSync(path.join(ROOT, batch))) throw new Error('The scored campaign already has a run or a scratch folder');
  if (trial && (trial.campaign === batch || fs.existsSync(path.join(ROOT, trial.campaign)))) throw new Error('Choose an unused trial identifier');
  write('ready-manifest.json', { frozenAt: new Date().toISOString(), nextCampaign: batch, plannedTrials, trial, inputs: inputHashes() });
  write('matched.json', { status: 'staged', nextCampaign: batch, plannedTrials, runs: [] });
}

const args = process.argv.slice(2);
const stageOnly = args[0] === '--stage';
const [batch, ...earlier] = stageOnly ? args.slice(1) : args;
if (!batch || ![batch, ...earlier].every(name => /^[a-z0-9-]+$/i.test(name))) throw new Error('Provide scratch campaign names');
fs.mkdirSync(dest, { recursive: true });
if (stageOnly) {
  if (earlier.length !== 1) throw new Error('Use --stage <scored campaign> <unscored trial>');
  stage(batch, { campaign: earlier[0], condition: 'queue', repeat: 1 });
  return;
}
const receipts = earlier.flatMap(armReceipts);
write('preflight-attempts.json', receipts);
write('attempt-usage.json', batchUsage(receipts));
if (!fs.existsSync(path.join(ROOT, batch, 'results.json'))) {
  const staged = json(path.join(dest, 'ready-manifest.json'));
  if (staged?.nextCampaign !== batch) stage(batch);
}
for (const name of [batch, ...earlier]) {
  const folder = path.join(ROOT, name);
  const results = json(path.join(folder, 'results.json'));
  if (!results) continue;
  for (const run of results.runs) {
    run.eventEvidence = eventEvidence(name, run);
    if (run.condition === 'fyld-close') {
      run.surfaceQuestionInReply = (run.lastReply || '').split(/\r?\n/).some(line => /surface/i.test(line) && line.includes('?'));
    }
    if (run.condition === 'delivery' && run.sessions?.worker) {
      run.transcriptDelivery = deliveryTimestamps(name, run.run, run.sessions.worker);
    }
  }
  write(name === batch ? 'matched.json' : 'attempts-' + name + '.json', results);
}
