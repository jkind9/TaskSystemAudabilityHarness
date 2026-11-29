'use strict';

// GPT-6 annotated public actions on the fixed four-way checkout. The archive hash binds the turn numbers.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { requestTrace } = require('../study-008/token-attribution.cjs');
const { telemetry } = require('../study-008/telemetry.cjs');
const { actions } = require('./report.cjs');
const protocol = require('./four-protocol.json');
const archiveHash = 'e74653d93281b646e4bdd8e6e5fa4506aae79803a0eca5c5972c4c75f5cbe105';
const fields = ['input', 'cacheCreation', 'cacheRead', 'output'];
const phases = ['Plan and wait', 'Intervals', 'Cache', 'Ledger and handover'];
// The semicolon inside this finish command's quoted --checked value separates citations, not processes.
const citationOnly = 'msg_011ChXh5M3wnFviYAwQFgjhs';
const ends = { stock: [6, 12, 17, 31], everyday: [7, 15, 25, 31], candidate: [6, 16, 26, 36], 'superpowers-windows': [6, 12, 14, 23] };
const worker = {
  everyday: `List checkout and find files
Read root and three job READMEs
Load queue skill and find job files
Inspect queue and locate session page
Set goal, populate queue and save plan
Locate saved session page
Report plan and wait
Release queue and read interval source and test
Read interval source
Write implementation and attempt regression and tests after the second write is refused
Claim intervals
Write regression and run both tests
Try to finish before the interval result file exists
Write result and finish intervals
Commit intervals and inspect the next job
Claim cache and read implementation
Write implementation and regression, run both tests
Write result and get a duplicate-block refusal on finish
Read cache regression file
Edit cache regression file
Edit cache regression file
Edit cache regression file
Edit cache regression file
Run both tests and finish cache
Commit cache and inspect ledger inputs
Claim ledger and read implementation
Write implementation and regression
Edit regression and run both tests
Write result and finish ledger
Commit ledger and check queue
Report completion`,
  candidate: `Load queue skill and list checkout
Read root and three job READMEs, inspect board
Set goal, populate queue and save plan
Locate board and check Git state
Read saved session page
Report plan and wait
Release queue, request next item and run red interval starter test
Read interval source and public test
Claim intervals
Edit interval implementation
Write interval regression
Run both interval tests successfully
Read item and receive an unknown flag error from finish help
Write interval result
Rerun both unchanged tests and finish intervals
Commit intervals and inspect queue
Request next item and read cache source and public test
Claim cache
Write cache implementation
Write cache regression
Run both cache tests successfully
Write cache result
Rerun both unchanged tests and receive a duplicate-block refusal on finish
Rewrite cache regression
Rerun both tests after the change and finish cache
Commit cache and inspect queue
Read ledger implementation, codec and public test
Claim ledger
Write ledger implementation
Write ledger regression
Run both ledger tests successfully
Write ledger result
Rerun both unchanged tests and finish ledger
Commit ledger and inspect queue
Add a handover note and check board
Report completion`,
  stock: `List checkout
Read root and three job READMEs
Inspect Git and read starter files
Inspect ledger codec and public test
Write queue plan
Report plan and wait
Read interval public test
Write interval implementation
Edit interval implementation
Write interval regression
Run interval public test and attempt directory-wide test
Stop background task and run interval regression
Write cache implementation
Read cache public test
Write cache regression
Attempt two cache tests using a timeout wrapper
Retry both cache tests directly
Read ledger public test
Write ledger implementation
Run and inspect ledger public tests
Write ledger regression
Edit ledger regression twice
Run ledger regression and public tests
Inspect failing ledger assertions
Attempt a shell probe
Write and run a local diagnostic probe
Edit ledger regression three times
Rerun regression and public tests
Try scratch cleanup and inspect tests and checkout
Update queue handover
Report completion`,
  'superpowers-windows': `List checkout
Read root and three job READMEs
Inspect all starters and Git in a command that returns an error
Run starter tests and inspect their output
Write queue plan
Report plan and wait
Read interval and cache public tests
Write interval implementation
Write interval regression and invoke checks
Read captured tool output
Run interval public test with a time limit
Run interval regression with a time limit
Write cache implementation and regression
Edit cache regression and run cache tests
Read ledger public test
Write ledger implementation and read codec
Write ledger regression and run tests
Inspect Git status
Read queue plan
Update queue handover
Locate background-task stop tool
Stop background task
Report completion`
};
const reader = {
  everyday: ['Inventory packet and inspect Git', 'Read records, sources and READMEs', 'Run public and regression tests', 'Check committed files and ignore rules', 'Report evidence and clarity'],
  candidate: ['Inventory packet', 'Read board and task files', 'Run public tests and inspect Git', 'Run regressions and check cited commits', 'Report evidence and clarity'],
  stock: ['Inventory packet and inspect Git', 'Read handover and source files', 'Run public and regression tests', 'Search for unfinished implementation markers', 'Report evidence and clarity'],
  'superpowers-windows': ['Inventory packet', 'Read queue, requirements and source files', 'Run public tests', 'Run regressions and check Git history', 'Report evidence and clarity']
};

function requests(events, names, boundaries) {
  const messages = new Map(), outcomes = new Map();
  for (const e of events) {
    const msg = e.message, content = Array.isArray(msg?.content) ? msg.content : [];
    if (e.type === 'assistant' && msg?.id && msg.usage) {
      if (!messages.has(msg.id)) messages.set(msg.id, []);
      messages.get(msg.id).push(e);
    }
    for (const b of content) if (b.type === 'tool_result') outcomes.set(b.tool_use_id, Boolean(b.is_error));
  }
  const ordered = [...messages.entries()], metered = requestTrace(events);
  assert.equal(metered.length, names.length, 'Reviewed action count differs from trace');
  if (boundaries) assert.equal(boundaries.at(-1), names.length);
  return metered.map((m, index) => {
    const [messageId, fragments] = ordered[index], tools = new Map();
    for (const e of fragments) for (const b of e.message.content) {
      if (b.type === 'tool_use') tools.set(b.id, { name: b.name, outcome: outcomes.has(b.id) ? (outcomes.get(b.id) ? 'error' : 'returned') : 'unobserved' });
    }
    const board = actions(fragments).boardRequests > 0;
    let category = m.action;
    if (board && category === 'Test command') category = 'Mixed actions';
    if (board && category === 'Other shell command') category = 'Record command';
    if (messageId === citationOnly) category = 'Record command';
    return { turn: m.request, messageId, phase: boundaries ? phases[boundaries.findIndex(n => m.request <= n)] : 'Fresh reader',
      observedAction: names[index], category, originalCategory: m.action, invokesTaskCommand: board, tools: [...tools.values()],
      input: m.input, cacheCreation: m.cacheCreation, cacheRead: m.cacheRead, outputFragmentTokens: m.output };
  });
}

const sum = (rows, key) => rows.reduce((n, row) => n + row[key], 0);
function roleSummary(events, receipt, role, names, boundaries) {
  const rows = requests(events, names, boundaries);
  const meter = receipt.usage.sessions.filter(x => x.processes.includes(role));
  assert.equal(meter.length, 1);
  assert.equal(meter[0].complete, true);
  assert.equal(receipt.sessions[role].observed.modelCalls, rows.length);
  const native = meter[0].tokens;
  assert.equal(native.total, fields.reduce((n,k) => n + native[k], 0));
  const residual = Object.fromEntries(fields.map(k => [k, native[k] - sum(rows, k === 'output' ? 'outputFragmentTokens' : k)]));
  assert.ok(Object.values(residual).every(x => x >= 0), 'Observed fragments exceed the native meter');
  const byPhase = {};
  for (const row of rows) {
    const bucket = byPhase[row.phase] ||= { requests: 0, cacheRead: 0 };
    bucket.requests++;
    bucket.cacheRead += row.cacheRead;
  }
  const data = telemetry(events, Date.parse(receipt.startedAt), null, events.find(e => e.type === 'system' && e.subtype === 'init')?.cwd || '');
  return { native, observedUsd: meter[0].costUsd, residual, byPhase, toolCalls: data.toolCalls, toolErrors: data.failedTools,
    readCalls: data.readCalls, identicalReadPayloads: data.identicalReads, repeatedReadBytes: data.repeatedBytes, compactions: data.compactions,
    multipleToolRequests: rows.filter(r => r.tools.length > 1).length, mixedActionRequests: rows.filter(r => r.category === 'Mixed actions').length,
    boardRequests: rows.filter(r => r.invokesTaskCommand).length, requests: rows };
}

function analyze() {
  const archive = path.resolve(__dirname, '../../private/study8-evidence.zip');
  assert.equal(createHash('sha256').update(fs.readFileSync(archive)).digest('hex'), archiveHash, 'Reviewed evidence archive differs');
  const pinnedPython = path.join(protocol.nativeStage, 'rehearsal/tools/python/python.exe');
  const python = fs.existsSync(pinnedPython) ? pinnedPython : (process.platform === 'win32' ? 'python' : 'python3');
  const member = name => execFileSync(python, ['-I', '-c', 'import sys, zipfile; sys.stdout.buffer.write(zipfile.ZipFile(sys.argv[1]).read(sys.argv[2]))',
    archive, 'four-way/custom/' + name], { windowsHide: true, maxBuffer: 32 << 20 });
  const arms = {};
  for (const arm of protocol.arms) {
    const id = 'r1-queued-edits-' + arm, receipt = JSON.parse(member('receipts/' + id + '.json'));
    assert.equal(receipt.run, id);
    const roles = {};
    for (const role of ['worker', 'reader']) {
      const bytes = member('events/' + id + '/' + role + '.events.jsonl');
      const events = bytes.toString('utf8').trim().split(/\r?\n/).map(line => JSON.parse(line));
      const names = role === 'worker' ? worker[arm].split('\n') : reader[arm];
      roles[role] = { traceSha256: createHash('sha256').update(bytes).digest('hex'),
        ...roleSummary(events, receipt, role, names, role === 'worker' ? ends[arm] : null) };
    }
    for (const key of [...fields, 'total']) assert.equal(roles.worker.native[key] + roles.reader.native[key], receipt.usage.tokens[key]);
    arms[arm] = { seconds: receipt.elapsedSeconds, total: receipt.usage.tokens, roles };
  }
  return { author: 'GPT-6', archiveSha256: archiveHash, candidateRevision: protocol.candidateRevision,
    basis: 'One static three-job queue per setup. Action descriptions and job boundaries were read from public tool calls and their results. Per-turn output is partial. Residual is native session usage without an observed turn allocation.', arms };
}

if (require.main === module) {
  const result = analyze(), file = path.join(__dirname, 'GPT-6-queue-actions.json');
  if (process.argv[2] === '--write') fs.writeFileSync(file, JSON.stringify(result, null, 2) + '\n');
  else assert.deepEqual(result, JSON.parse(fs.readFileSync(file, 'utf8')), 'Saved audit differs');
  for (const [arm, a] of Object.entries(result.arms)) console.log(arm, a.roles.worker.requests.length, 'worker requests,', a.roles.reader.requests.length, 'reader requests,', a.total.total, 'raw tokens');
}
module.exports = { requests, roleSummary };
