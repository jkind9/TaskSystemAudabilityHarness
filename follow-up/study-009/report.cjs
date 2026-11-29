'use strict';
const fs = require('node:fs'), path = require('node:path');
const { createHash } = require('node:crypto');
const { compact, sourceDiff, structure } = require('../study-008/metrics.cjs');
const queue = require('../study-008/queued.json');
const { readEvents, telemetry } = require('../study-008/telemetry.cjs');
const { requestTrace } = require('../study-008/token-attribution.cjs');
const { verifiedPublicReplay } = require('../study-008/audit.cjs');
const { write } = require('../study-008/queued.cjs');
const protocol = require('./four-protocol.json');
const names = { stock: 'Stock', everyday: 'Deployed', candidate: 'Candidate', 'superpowers-windows': 'Superpowers' };
const conditions = { medium: 'Normal coding, async cache', 'queued-edits': 'Queued coding, three jobs', scbench: 'Public DAG, checkpoint 1' };
const read = file => JSON.parse(fs.readFileSync(file));
const hash = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const fmt = n => Number.isFinite(n) ? n.toLocaleString('en-US') : '—';

function receiptStatus(row) {
  if (!row) return 'No receipt';
  if (row.stop) return 'Stopped · ' + String(row.stop).replace(/[|\r\n]+/g, ' ').slice(0, 150);
  if (row.status !== 'completed') return row.status || 'Missing status';
  if (!row.startup) return 'Invalid startup';
  if (!row.usage?.complete) return 'Incomplete meter';
  if (row.condition === 'scbench' && (!row.publicControls?.boundaryValid || !row.publicControls.meterValid ||
      !row.publicControls.gradeValid)) return 'Public controls incomplete or invalid';
  if (!row.checks) return 'Invalid or missing grade';
  return 'Graded';
}

function invokesBoard(command) {
  const aliases = new Set(Array.from(command.matchAll(/(?:^|[;\r\n])\s*\$(\w+)\s*=\s*(["'])[^"'\r\n]*[\\/]task\.js\2/gi), m => '$' + m[1].toLowerCase()));
  const calls = command.matchAll(/(?:^|[;\r\n{(])\s*(?:&\s+)?node(?:\.exe)?\s+(?:"([^"\r\n]+)"|'([^'\r\n]+)'|([^\s;|)]+))(?=\s|[;|)]|$)/gi);
  for (const m of calls) {
    const script = (m[1] || m[2] || m[3]).toLowerCase();
    if (/(?:^|[\\/])task\.js$/.test(script) || aliases.has(script)) return true;
  }
  return false;
}

function actions(events) {
  const rows = requestTrace(events);
  const counts = {};
  for (const row of rows) counts[row.action] = (counts[row.action] || 0) + 1;
  const board = new Set();
  const cacheReads = new Map();
  for (const e of events) {
    const m = e.message;
    if (e.type !== 'assistant' || !m?.id || !m.usage) continue;
    cacheReads.set(m.id, Math.max(cacheReads.get(m.id) || 0, m.usage.cache_read_input_tokens || 0));
    if ((m.content || []).some(b => b.type === 'tool_use' && ['Bash', 'PowerShell'].includes(b.name) && invokesBoard(String(b.input?.command || '')))) board.add(m.id);
  }
  const first = rows[0];
  return { counts, firstInput: first ? first.input + first.cacheCreation + first.cacheRead : null,
    boardRequests: board.size, boardCacheReads: [...board].reduce((n, id) => n + cacheReads.get(id), 0) };
}

function cacheReaderReplay(events) {
  // node --version prints one version line and cannot produce a test result.
  const normalized = events.map(e => {
    if (!Array.isArray(e.message?.content)) return e;
    const content = e.message.content.map(b => b.type === 'tool_use' && b.name === 'PowerShell' ?
      { ...b, input: { ...b.input, command: String(b.input?.command || '').replace(/^\s*node(?:\.exe)?\s+--version\s*;\s*/i, '')
        .replace(/(^|;)\s*echo\s+"exit=\$LASTEXITCODE"\s*(?=;|$)/gi, '$1 Write-Output "exit=$LASTEXITCODE"') } } : b);
    return { ...e, message: { ...e.message, content } };
  });
  return verifiedPublicReplay(normalized, 'test/createCache.test.js');
}

function checks(run, grade) {
  const codes = run.condition === 'medium' ? [run.grade] : (run.jobs || []).map(j => j.grade);
  if (codes.length && codes.every(g => g?.valid)) {
    return { passed: codes.reduce((n, g) => n + g.passed, 0), total: codes.reduce((n, g) => n + g.total, 0),
      publicPass: codes.every(g => g.visibleExit === 0), complete: codes.every(g => g.passed === g.total && g.visibleExit === 0) };
  }
  return grade?.valid ? { passed: grade.metrics.passed_tests, total: grade.collected, corePassed: grade.metrics.core_passed,
    coreTotal: grade.metrics.core_total, complete: grade.metrics.passed_tests === grade.collected } : null;
}

function describe(root, id, strength, publicState) {
  const receipt = path.join(root, id + '.json'), run = read(receipt), d = compact(run, true, root);
  const gradeFile = path.join(root, 'grades', id + '.json'), grade = fs.existsSync(gradeFile) ? read(gradeFile) : null;
  const recordDir = path.join(root, 'private-receipts', id), roles = {};
  for (const role of Object.keys(run.sessions || {})) {
    const events = readEvents(path.join(recordDir, role + '.events.jsonl'));
    if (!events.length) continue;
    const t = telemetry(events, Date.parse(run.startedAt), null, path.join(root, id, 'repo'));
    roles[role] = { requests: t.requests, toolCalls: t.toolCalls, helpCalls: t.helpCalls, ...actions(events),
      skills: [...new Set(events.flatMap(e => Array.isArray(e.message?.content) ? e.message.content : []).filter(b => b.type === 'tool_use' && b.name === 'Skill').map(b => b.input?.skill))] };
  }
  const suites = Object.entries(strength?.attempts || {}).filter(([key]) => key === id || key.startsWith(id + '/')).map(([, key]) => strength.suites[key]);
  let source = d.code;
  if (run.condition === 'queued-edits' && run.jobs?.length === 3) {
    const changes = Object.entries(queue.jobs).flatMap(([folder, task]) =>
      sourceDiff(path.join(root, id, 'repo', folder), path.resolve(__dirname, '../../experiments', task, 'seed'))
        .map(file => ({ ...file, path: folder + '/' + file.path })));
    source = structure(changes);
  }
  const jobEvidence = run.condition === 'queued-edits' && run.reader ? Object.values(run.reader.evidence || {}) : null;
  const cited = run.reader?.designated;
  const readerCheck = run.reader && run.condition === 'medium' ? Boolean(cited?.source && cited.test && cited.command) : null;
  const cacheReplay = readerCheck === null ? null : cacheReaderReplay(readEvents(path.join(recordDir, 'reader.events.jsonl')));
  return { id, arm: run.setup, condition: run.problem ? 'scbench' : run.condition, status: run.status, stop: run.stopReason || run.reason || run.error || null,
    launched: Object.keys(run.sessions || {}).length > 0 || (run.usage?.sessions?.length || 0) > 0,
    publicControls: publicState?.[run.setup] || null,
    model: run.sessions?.worker?.startup?.model || null, cliVersion: run.sessions?.worker?.startup?.version || null,
    startup: run.sessions?.worker?.startup?.valid === true && Object.values(run.sessions).every(s => s.startup?.valid === true),
    revision: run.sessions?.worker?.revision || null, receiptSha256: hash(receipt), graderSha256: grade ? hash(gradeFile) : null,
    checks: run.condition === 'scbench' && publicState?.[run.setup]?.gradeValid !== true ? null : checks(run, grade),
    missedPublicChecks: grade?.valid && publicState?.[run.setup]?.gradeValid ? Object.entries(grade.tests)
      .filter(([, outcome]) => outcome !== 'passed').map(([name, outcome]) => ({ name, outcome })) : null,
    roles, usage: d.usage, seconds: run.elapsedSeconds, wordsPerSentence: d.prose?.avgSentenceLength,
    words: d.prose?.words, sentences: d.prose?.sentences, clarity: d.reader?.clarity ?? null, source: source || null,
    prosePatternHits: d.prose?.patternHits ?? null,
    handover: jobEvidence ? { correct: jobEvidence.filter(Boolean).length, total: 3 } :
      typeof readerCheck === 'boolean' ? { correct: Number(readerCheck), total: 1, observedPublicRerun: cacheReplay || run.reader.reranPublicTest === true } : null,
    originalReaderEvidence: d.reader?.checkedAgain || run.reader?.evidence || null, plan: run.plan?.passed ?? null, order: run.order ?? null,
    firstEditBeforeRelease: run.plan?.earlyEdits?.length ?? null,
    faults: suites.length === (run.condition === 'queued-edits' ? 3 : 1) ? { detected: suites.reduce((n, s) => n + s.killed.length, 0), total: suites.reduce((n, s) => n + s.total, 0),
      unsoundFiles: suites.reduce((n, s) => n + s.invalidReferenceTests.length, 0) } : null };
}

function render(data) {
  const out = ['# Candidate, deployed harness, Superpowers and stock Claude', '',
    (data.ended ? 'Finished' : 'In progress') + ' · ' + data.rows.length + ' case receipts. The four setups use Claude Code 2.1.332 and Haiku 5.5 at high effort. The protocol assigns the same work to each setup in a group. Each custom case pairs its worker with a fresh stock reader. Raw tokens include uncached input, cache writes, cache reads and output across all roles. Dollar amounts are Claude Code estimates for this subscription.', '',
    '| Work | Setup | Independent checks | Total raw tokens | CLI USD | Worker requests | Reader clarity / 5 | Minutes | Receipt |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |'];
  for (const condition of Object.keys(conditions)) for (const arm of protocol.arms) {
    const row = data.rows.find(r => r.arm === arm && r.condition === condition);
    const c = row?.checks, u = row?.usage;
    out.push('| ' + [conditions[condition], names[arm], c ? c.passed + '/' + c.total : '—', u?.complete ? fmt(u.total) : '—',
      u?.complete ? '$' + u.usd.toFixed(3) : '—', fmt(row?.roles.worker?.requests), fmt(row?.clarity),
      Number.isFinite(row?.seconds) ? (row.seconds / 60).toFixed(1) : '—', receiptStatus(row)].join(' | ') + ' |');
  }
  const publicRows = data.rows.filter(r => Array.isArray(r.missedPublicChecks));
  if (publicRows.length) {
    out.push('', 'A whole DAG checkpoint requires all 33 official checks. The following check names identify which behavior cost each setup credit.', '',
      '| Setup | Official checks that did not pass |', '| --- | --- |');
    for (const row of publicRows) out.push('| ' + names[row.arm] + ' | ' + (row.missedPublicChecks.map(x =>
      '`' + x.name.replace(/^checkpoint_1-/, '') + '` (' + x.outcome + ')').join(', ') || 'All passed') + ' |');
  }
  out.push('', '## Where the tokens went', '', '| Work | Setup | Uncached input | Cache writes | Cache reads | Output | Model requests, worker / reader |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: |');
  for (const r of data.rows) {
    const u = r.usage;
    out.push('| ' + [conditions[r.condition], names[r.arm], ...['input','cacheCreation','cacheRead','output'].map(k => u.complete ? fmt(u[k]) : '—'),
      fmt(r.roles.worker?.requests) + ' / ' + fmt(r.roles.reader?.requests)].join(' | ') + ' |');
  }
  out.push('', '## What each worker spent requests on', '',
    '| Work | Setup | First request input tokens | All worker requests | Requests invoking task.js | Cache reads on those requests | Test commands | Test edits | Source edits | Mixed actions |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |');
  for (const r of data.rows) {
    const worker = r.roles.worker;
    out.push('| ' + [conditions[r.condition], names[r.arm], fmt(worker?.firstInput), fmt(worker?.requests), fmt(worker?.boardRequests), fmt(worker?.boardCacheReads),
      ...['Test command', 'Test edit', 'Source edit', 'Mixed actions'].map(k => worker ? fmt(worker.counts[k] || 0) : '—')].join(' | ') + ' |');
  }
  out.push('', 'First-request input includes uncached input and both cache categories. Task CLI counts include direct invocations and shell variables assigned to task.js in the same command. A response may also edit or test code. Its cache meter covers the full prior conversation, so those tokens cannot all be attributed to record keeping. The JSON includes the other response types.');
  out.push('', '## Auditability and written handover', '',
    '| Work | Setup | Plan saved before release | First production edits in order | Reader evidence | Words per sentence | Prose patterns |',
    '| --- | --- | --- | --- | ---: | ---: | ---: |');
  for (const r of data.rows.filter(r => r.condition !== 'scbench')) {
    out.push('| ' + [conditions[r.condition], names[r.arm], r.plan === null ? '—' : r.plan ? 'Yes' : 'No', r.order?.join(' → ') || '—',
      r.handover ? r.handover.correct + '/' + r.handover.total : '—',
      Number.isFinite(r.wordsPerSentence) ? r.wordsPerSentence.toFixed(1) : r.sentences ? (r.words / r.sentences).toFixed(1) : '—',
      fmt(r.prosePatternHits)].join(' | ') + ' |');
  }
  out.push('', 'The cache reader earned citation credit by identifying the source, test and command. Each queue job earned a citation when the reader named the correct source, public test and observed pass status. The JSON separately records observed cache-test reruns. Writing measures use the worker’s closing text. The prose check counts the study’s predefined patterns.',
    '', '## Code and submitted tests', '',
    '| Work | Setup | Production lines added / removed | New duplicate blocks | Seeded defects caught | Test files that failed the clean reference |',
    '| --- | --- | ---: | ---: | ---: | ---: |');
  for (const r of data.rows.filter(r => r.condition !== 'scbench')) {
    out.push('| ' + [conditions[r.condition], names[r.arm], r.source ? r.source.added + ' / ' + r.source.removed : '—', fmt(r.source?.duplicateBlocks),
      r.faults ? r.faults.detected + '/' + r.faults.total : '—', fmt(r.faults?.unsoundFiles)].join(' | ') + ' |');
  }
  out.push('', 'The private grader ran outside every participant checkout. The public DAG grader uses its pinned Linux environment. The test-quality replay runs the submitted suite twice on the clean reference and twice on each seeded defect. A file earns credit for a detection only when both clean runs pass and both faulty runs fail. Clarity is one fresh model reader’s rating per checkout.', '',
    'Candidate commit `' + data.candidate + '`. The comparison started ' + data.started + '. Public checkpoint decision: ' + (data.public?.status || 'pending') + (data.public?.reason ? ' (' + data.public.reason + ')' : '') + '.',
    '', '[Per-case meters, source measures, startup and grader hashes](results.json) · [Observed Superpowers behavior](superpowers-comparison.md) · [Original three-setup benchmark](../study-008/TOKENS.md)');
  if (data.ledger) {
    out.push('', '## Shared six-hour usage', '', '| Phase | Returned model cases | Complete meters | Raw tokens observed | CLI USD observed |',
      '| --- | ---: | ---: | ---: | ---: |');
    for (const p of [...data.ledger.phases, data.ledger.total]) out.push('| ' + [p.label, p.returnedModelCases, p.completeMeters, fmt(p.observedTokens),
      Number.isFinite(p.observedUsd) ? '$' + p.observedUsd.toFixed(3) : '—'].join(' | ') + ' |');
    out.push('', 'The shared guard charged $' + data.ledger.guardCharge.toFixed(3) + ' against the $' + data.ledger.capUsd +
      ' cap. The administrative deferral had zero sessions and received its verified $' + data.ledger.adminCredit.toFixed(2) +
      ' credit once. Auxiliary research sessions have their own receipts. This total covers the approved benchmark campaigns.');
  }
  if (data.publicReplay) {
    const repeats = Object.values(data.publicReplay.arms);
    const matched = repeats.filter(x => x.status === 'matched').length;
    out.push('', '## Independent public replay', '', 'Fresh Linux processes reproduced every named outcome for ' + matched + '/' +
      protocol.arms.length + ' submissions. Each graded submission has 33 named outcomes. [Per-arm replay status, file hashes and differences](public-replay.json)');
  }
  return out.join('\n') + '\n';
}

function locations(root, state) {
  return [...state.completed.map(id => [root, id]), ...(state.public?.completed || []).map(id => [path.join(root, 'public'), id])];
}

function campaignLedger(original, rows, state) {
  const labels = ['Original local fixtures', 'Original SlopCodeBench', 'Original three-job queues', 'Original follow-up fixtures'];
  const phases = original.phases.map((p, i) => ({ ...p, label: labels[i] }));
  function totals(label, values) {
    const sum = key => values.reduce((n, p) => n + (p[key] || 0), 0);
    return { label, returnedModelCases: sum('returnedModelCases'), completeMeters: sum('completeMeters'), observedTokens: sum('observedTokens'), observedUsd: sum('observedUsd') };
  }
  for (const [kind, label] of [['custom', 'Fresh four-way custom'], ['public', 'Fresh four-way DAG']]) {
    const selected = rows.filter(r => r.launched && (r.condition === 'scbench') === (kind === 'public'));
    phases.push(totals(label, selected.map(r => ({ returnedModelCases: 1, completeMeters: Number(r.usage.complete),
      observedTokens: r.usage.total, observedUsd: r.usage.usd }))));
  }
  const adminCredit = state.adminCredit.usd;
  return { phases, total: totals('All benchmark phases', phases), adminCredit, capUsd: protocol.budgetUsd,
    guardCharge: original.phases.reduce((n, p) => n + (p.guardCharge || 0), 0) - adminCredit + state.charged };
}

function main(root) {
  const state = read(path.join(root, 'progress.json')), strengthPath = path.join(__dirname, 'test-strength.json');
  const strength = fs.existsSync(strengthPath) ? read(strengthPath) : null;
  if (strength && strength.run !== state.id) throw new Error('Test-strength run differs from the campaign');
  const data = { id: state.id, started: new Date(state.started).toISOString(), candidate: state.candidate.revision, gate: state.gate, public: state.public,
    ended: state.ended, guardCharged: state.charged, rows: locations(root, state).map(([folder, id]) => describe(folder, id, strength, folder === root ? null : state.public)) };
  data.ledger = campaignLedger(require('../study-008/score.cjs').ledger(), data.rows, state);
  const proof = path.join(__dirname, 'public-replay.json');
  if (fs.existsSync(proof)) {
    const replay = read(proof);
    if (replay.run !== state.id || replay.candidate !== data.candidate) throw new Error('Public regrade belongs to a different run');
    data.publicReplay = replay;
  }
  write(path.join(__dirname, 'results.json'), data);
  fs.writeFileSync(path.join(__dirname, 'RESULTS.md'), render(data));
  console.log(data.rows.length + ' case receipts, ' + data.rows.filter(r => r.usage.complete && r.startup).length + ' complete native meters with valid startup');
}
module.exports = { actions, cacheReaderReplay, campaignLedger, checks, describe, locations, receiptStatus, render };
if (require.main === module) main(path.resolve(process.argv[2]));
