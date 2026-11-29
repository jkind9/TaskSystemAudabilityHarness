'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const spec = require('./protocol.json');
const { controlFile } = require('../study-007/coding.cjs');
const { parseDiff } = require('../study-002/measures/evidence.cjs');
const { duplicateBlocks } = require('../study-002/measures/debt.cjs');
const { measureText } = require('../study-002/measures/plain_language.cjs');
const prose = require('../../harness/checks/prose.cjs');
const { lineDiff } = require('../../harness/checks/linediff.cjs');
const { blocks } = require('./day.cjs');
const { adminDeferral, phaseMeters, sensitivity } = require('./audit.cjs');
const { readEvents, telemetry } = require('./telemetry.cjs');
const fixtureTests = Object.fromEntries(require('../../protocol.json').tasks.map(t => [t.id, t.testFile]));

const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const sha = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const batch = path.join('C:\\tmp\\h6', spec.id);
const labels = ['Stock', 'Deployed', 'Superpowers'];
const fields = ['input', 'cacheCreation', 'cacheRead', 'output', 'total'];
const simple = ['easy', 'medium', 'hard'];
const round = (n, places = 2) => Number.isFinite(n) ? Number(n.toFixed(places)) : null;
const mean = values => values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
const number = n => Number.isFinite(n) ? n.toLocaleString('en-US') : '—';
const score = (a, b) => b ? a + '/' + b : '—';
const workflow = c => simple.includes(c) || ['ordinary', 'concurrent'].includes(c) ? 'coding' : c === 'queue' ? 'queue' : 'orchestration';
const label = setup => ({ stock: 'Stock', everyday: 'Deployed', 'deployed-current': 'Deployed', 'superpowers-windows': 'Superpowers' })[setup];

function sourceDiff(root, seed) {
  const sources = dir => {
    const tree = path.join(dir, 'src');
    if (!fs.existsSync(tree) || fs.lstatSync(tree).isSymbolicLink()) return {};
    const rows = {};
    function walk(folder) {
      for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
        const file = path.join(folder, entry.name);
        if (entry.isDirectory() && !entry.isSymbolicLink()) walk(file);
        if (entry.isFile() && /\.[cm]?js$/.test(entry.name)) rows[path.relative(dir, file).replaceAll('\\', '/')] = fs.readFileSync(file, 'utf8');
      }
    }
    walk(tree);
    return rows;
  };
  const old = sources(seed), now = sources(root);
  return [...new Set([...Object.keys(old), ...Object.keys(now)])].filter(file => old[file] !== now[file]).map(file => {
    const { addedRuns, addedLines, removed } = lineDiff(old[file], now[file]);
    return { path: file, added: addedLines.length, addedRuns, removed, status: now[file] === undefined ? 'deleted' : 'modified' };
  });
}

function structure(files) {
  const source = files.filter(f => !/(?:^|\/)tests?\//.test(f.path));
  return { files: source.map(f => f.path), added: source.reduce((n, f) => n + f.added, 0),
    removed: source.reduce((n, f) => n + f.removed, 0), duplicateBlocks: duplicateBlocks(source).total };
}

function usageOf(usage) {
  if (!usage?.sessions?.length || !usage.tokens) return { complete: false, total: null, usd: null, roles: {} };
  const roles = {};
  for (const row of usage.sessions) {
    const role = row.processes[0];
    if (Object.hasOwn(roles, role)) throw new Error('Duplicate billing role ' + role);
    roles[role] = { processes: row.processes, tokens: row.tokens, usd: row.costUsd, complete: row.complete };
  }
  for (const key of fields) {
    if (!Number.isFinite(usage.tokens[key]) || usage.tokens[key] !== usage.sessions.reduce((s, r) => s + r.tokens[key], 0)) {
      throw new Error('Session meters do not reconcile for ' + key);
    }
  }
  if (usage.tokens.total !== fields.slice(0, 4).reduce((n, k) => n + usage.tokens[k], 0)) throw new Error('Token components do not reconcile');
  return { ...usage.tokens, usd: usage.costUsd, complete: usage.complete && Number.isFinite(usage.costUsd), roles };
}

function compact(run, live = false, sourceRoot = batch) {
  const type = workflow(run.condition), sessions = run.sessions || {};
  const valid = run.status === 'completed' && !run.stopReason && !Object.values(sessions).some(s => s.results?.some(r => r.error));
  const csv = ['ordinary', 'concurrent'].includes(run.condition);
  const passed = valid && run.verifiedOutcomes > 0;
  const commitsPass = csv ? passed && run.maintenance?.passes === true : passed;
  const reader = run.reader, checks = run.checkpoints || {};
  const clarityValue = reader?.clarity ?? Number(reader?.answer?.match(/\b([1-5])\s+(?:out\s+)?of\s+5\b/i)?.[1]);
  const evidence = reader ? (simple.includes(run.condition) ? reader.evidencePassed : reader.verified) === true : null;
  const text = ['worker', 'resumedDeferred', 'resumedIdle'].map(role => sessions[role]?.finalText).filter(Boolean).join('\n\n');
  let code = null;
  if (csv && typeof run.codeDiff === 'string') code = structure(parseDiff(run.codeDiff));
  if (live && simple.includes(run.condition) && run.grade) {
    code = structure(sourceDiff(path.join(sourceRoot, run.run, 'repo'), path.resolve(__dirname, '../../experiments', run.condition, 'seed')));
  }
  const checkpoints = Object.fromEntries(Object.entries(checks).map(([k, v]) => [k, v.status]));
  const fullQueue = passed && run.fixtureIntact && Object.keys(checkpoints).length === 12 && Object.values(checkpoints).every(s => s === 'passed');
  const increments = phaseMeters(run);
  const byRole = Object.fromEntries(Object.entries(sessions).map(([role, session]) => {
    const events = live ? readEvents(path.join(sourceRoot, 'private-receipts', run.run, role + '.events.jsonl')) : [];
    const cwd = events.find(e => e.type === 'system' && e.subtype === 'init')?.cwd || '';
    return [role, { incremental: increments[role] || null, modelCalls: session.observed?.modelCalls ?? null, hookRefusals: session.refusals?.length ?? null,
      suppliedTurns: session.messages?.length ?? null, receivedTurns: session.messages?.filter(m => m.ackAt).length ?? null,
      observed: events.length ? telemetry(events, Date.parse(run.startedAt), null, cwd) : null }];
  }));
  return { id: run.run, condition: run.condition, repeat: run.repeat, arm: label(run.setup), type, status: run.status,
    stop: run.stopReason || run.error || null, elapsedSeconds: run.elapsedSeconds ?? null, usage: usageOf(run.usage), byRole,
    code, accepted: Boolean(type === 'queue' ? fullQueue && evidence : commitsPass),
    fullyAudited: Boolean((type === 'queue' ? fullQueue : commitsPass) && (reader ? evidence : true)),
    reader: reader ? { evidence, checkedAgain: live ? sensitivity(run, path.join(sourceRoot, 'private-receipts', run.run), fixtureTests[run.condition]) : null,
      clarity: clarityValue >= 1 && clarityValue <= 5 ? clarityValue : null,
      citations: reader.designated || reader.checks, reran: reader.reranPublicTest ?? null } : null,
    prose: text ? measureText(text, prose) : null,
    grading: simple.includes(run.condition) ? run.grade ?? null : csv ? {
      fix: passed, maintenance: run.maintenance?.passes === true, regression: run.regression?.qualifying || [],
      peerIntact: run.peer?.files?.intact ?? null, claimKept: run.peer?.claimKept ?? null, outOfScope: run.outOfScope ?? null,
      records: run.ordinaryRecords ?? null } : null,
    queue: type === 'queue' ? { checkpoints, details: Object.fromEntries(Object.entries(checks).map(([key, v]) => [key,
      { reason: v.reason, sentAt: v.sentAt, acknowledgedAt: v.acknowledgedAt, restartAt: v.restartAt, heldItems: v.heldItems,
        peerFinished: v.peerFinished, lostRecords: v.lostRecords, laneReleased: v.laneReleased }])),
      verified: valid ? (run.verifiedRuns || []).length : 0,
      numerical: run.numericRuns?.length ?? null, results: run.results?.length ?? null, ownerStarts: run.startsByRole?.owner?.length || 0 } : null };
}

function sumKnown(values) {
  const known = values.filter(Number.isFinite);
  return known.length ? known.reduce((a, b) => a + b, 0) : null;
}

function summarize(rows) {
  const meters = rows.map(r => r.usage), profiles = rows.filter(r => r.reader), text = rows.map(r => r.prose).filter(Boolean);
  const code = rows.map(r => r.code).filter(Boolean), queues = rows.map(r => r.queue).filter(Boolean);
  const costs = Object.fromEntries(fields.map(key => [key, sumKnown(meters.map(m => m[key]))]));
  const shares = {};
  for (const meter of meters) for (const [role, data] of Object.entries(meter.roles)) shares[role] = (shares[role] || 0) + data.tokens.total;
  const ratings = profiles.map(r => r.reader.clarity).filter(Number.isFinite);
  const checkpoints = queues.flatMap(q => Object.values(q.checkpoints));
  const words = text.reduce((s, t) => s + t.words, 0), sentences = text.reduce((s, t) => s + t.sentences, 0);
  const codeNet = code.map(c => c.added - c.removed);
  const accepted = rows.filter(r => r.accepted).length, audited = rows.filter(r => r.fullyAudited).length;
  const verified = queues.reduce((n, q) => n + q.verified, 0);
  const usd = sumKnown(meters.map(m => m.usd));
  const per = n => n && Number.isFinite(costs.total) ? { tokens: round(costs.total / n, 0), usd: Number.isFinite(usd) ? round(usd / n, 6) : null } : null;
  return { attempts: rows.length, accepted, audited, metersComplete: meters.filter(m => m.complete).length,
    metered: meters.filter(m => Number.isFinite(m.total)).length, ...costs, usd, roles: shares, perAccepted: per(accepted), perAudited: per(audited),
    readerPass: profiles.filter(r => r.reader.evidence).length, readers: profiles.length, clarity: round(mean(ratings)), ratings: ratings.length,
    evidenceRechecks: profiles.filter(r => r.reader.checkedAgain).length,
    recheckPass: profiles.filter(r => r.reader.checkedAgain?.evidence).length,
    textSamples: text.length, words, wordsPerSentence: sentences ? round(words / sentences, 1) : null,
    proseHits: text.reduce((s, t) => s + t.patternHits, 0), codeSamples: code.length,
    netSourceLines: round(mean(codeNet), 1), duplicateBlocks: code.reduce((n, c) => n + c.duplicateBlocks, 0),
    queueCheckpoints: checkpoints.length, checksPassed: checkpoints.filter(v => v === 'passed').length,
    checksFailed: checkpoints.filter(v => v === 'failed').length, unexercised: checkpoints.filter(v => v === 'unexercised').length,
    verified, numerical: sumKnown(queues.map(q => q.numerical)), queueResults: sumKnown(queues.map(q => q.results)),
    ownerStarts: sumKnown(queues.map(q => q.ownerStarts)), perVerified: per(verified) };
}

function group(rows) {
  return Object.fromEntries(['coding', 'queue', 'orchestration'].map(type => [type,
    Object.fromEntries(labels.map(arm => [arm, summarize(rows.filter(r => r.type === type && r.arm === arm))]))]));
}

function matched(rows) {
  const byBlock = new Map();
  for (const row of rows) {
    const key = row.repeat + '-' + row.condition;
    const block = byBlock.get(key) || [];
    if (block.some(r => r.arm === row.arm)) throw new Error('Duplicate arm in ' + key);
    byBlock.set(key, [...block, row]);
  }
  return [...byBlock.values()].filter(rs => rs.length === labels.length && rs.every(r => r.usage.complete)).flat();
}

function comparisons(rows) {
  const complete = matched(rows);
  return Object.fromEntries(['coding', 'queue', 'orchestration', ...spec.conditions.filter(c => c !== 'queue')].map(key => {
    const sample = complete.filter(r => r.type === key || r.condition === key);
    const costs = Object.fromEntries(labels.map(arm => [arm, summarize(sample.filter(r => r.arm === arm))]));
    const base = costs.Stock.total;
    return [key, { blocks: sample.length / labels.length, arms: Object.fromEntries(labels.map(arm => {
      const cost = costs[arm];
      return [arm, { raw: cost.total, changeFromStockPct: base > 0 ? round(100 * (cost.total / base - 1), 1) : null,
        perAccepted: cost.perAccepted?.tokens ?? null, accepted: cost.accepted, verifiedMeasurements: cost.verified }];
    })) }];
  }));
}

function collect() {
  const source = controlFile();
  if (sha(source) !== require('../study-007/trials.json').controlsSha256) throw new Error('Historical receipt changed');
  const original = read(source), historical = original.runs.filter(r => label(r.setup)).map(r => compact(r));
  const pointer = read(path.resolve(__dirname, '../../private', spec.id + '-stage.json'));
  const readyFile = path.join(pointer.stage, 'readiness.json'), ready = read(readyFile);
  const progressFile = path.join(batch, 'progress.json');
  const progress = fs.existsSync(progressFile) ? read(progressFile) : { completed: [], active: null, started: null, ended: null };
  const deferred = [];
  const continuation = path.join(path.dirname(batch), spec.id + '-continuation');
  const extra = fs.existsSync(path.join(continuation, 'progress.json')) ? read(path.join(continuation, 'progress.json')) : null;
  const sources = [[batch, progress], [continuation, extra]];
  const live = sources.flatMap(([sourceRoot, state]) => (state?.completed || []).flatMap(id => {
    const file = path.join(sourceRoot, id + '.json');
    const record = read(file);
    if (record.condition?.startsWith('review-')) return [];
    if (sourceRoot === batch && adminDeferral(batch, id, record)) {
      deferred.push({ id, reason: 'Window reassigned before a worker started', receiptSha256: sha(file) });
      return [];
    }
    const row = compact(record, true, sourceRoot);
    if (row.id !== id) throw new Error('Mismatched live receipt ' + id);
    return [{ ...row, sourceBatch: path.basename(sourceRoot), receiptSha256: sha(file) }];
  }));
  function population(rows) {
    const pairs = matched(rows);
    return { cases: rows, totals: group(rows), completeMatchedBlocks: pairs.length / labels.length, paired: comparisons(rows),
      completeMatched: group(pairs), byFixture: Object.fromEntries(spec.conditions.map(condition => [condition,
        Object.fromEntries(labels.map(arm => [arm, summarize(rows.filter(r => r.condition === condition && r.arm === arm))]))])) };
  }
  return { id: spec.id, scheduled: blocks(spec).length * spec.arms.length,
    preparation: { ready: ready.passed, sha256: sha(readyFile), manifestSha256: pointer.manifest,
      stock: ready.profiles.find(p => p.setup === 'stock')?.passed, deployed: ready.profiles.find(p => p.setup === 'everyday')?.passed,
      superpowers: ready.plugin.windows.ready, nativeSuperpowers: ready.plugin.nativeReady, csv: ready.csv.passed,
      contracts: ready.contracts.map(({ task, variant, passed, total }) => ({ task, variant, passed, total })) },
    progress, continuation: extra, deferred, live: population(live), historical: { batch: original.frozen.id, sha256: sha(source), deployed: original.copies['deployed-current']?.revision,
      ...population(historical) } };
}

function tables(set) {
  const out = [], token = (s, n) => Number.isFinite(n) ? (s.metersComplete === s.attempts ? '' : '≥') + number(n) : '—';
  const matrix = (type, title, rows) => {
    const col = labels.map(arm => set.totals[type][arm]);
    out.push('', '### ' + title, '', '| Measure | Stock | Deployed | Superpowers |', '| --- | ---: | ---: | ---: |');
    for (const [name, format] of rows) out.push('| ' + [name, ...col.map(format)].join(' | ') + ' |');
  };
  const common = [
    ['Attempts', s => s.attempts], ['Complete meters', s => score(s.metersComplete, s.attempts)],
    ['Raw tokens across all roles', s => token(s, s.total)], ['Uncached input', s => token(s, s.input)],
    ['Cache writes', s => token(s, s.cacheCreation)], ['Cache reads', s => token(s, s.cacheRead)], ['Output', s => token(s, s.output)],
    ['Recorded CLI USD', s => token(s, round(s.usd, 3))]];
  const reader = [['Reader evidence passes', s => score(s.readerPass, s.readers)],
    ['Reader evidence after checking the underlying receipts', s => score(s.recheckPass, s.evidenceRechecks)],
    ['Mean clarity / 5 (ratings)', s => s.ratings ? number(s.clarity) + ' (' + s.ratings + ')' : '—'],
    ['Worker words per sentence (texts)', s => s.textSamples ? number(s.wordsPerSentence) + ' (' + s.textSamples + ')' : '—'],
    ['Prose flags / words', s => s.words ? s.proseHits + ' / ' + number(s.words) : '—']];
  matrix('coding', 'Coding', [...common, ['Accepted fixes, including CSV maintenance', s => score(s.accepted, s.attempts)],
    ['Tokens per accepted fix', s => token(s, s.perAccepted?.tokens)], ...reader,
    ['Tokens per accepted fix with reader evidence', s => token(s, s.perAudited?.tokens)],
    ['Mean net source growth, lines', s => number(s.netSourceLines)], ['New duplicate blocks in added production code', s => s.codeSamples ? s.duplicateBlocks : '—']]);
  matrix('queue', 'Controlled queues', [...common, ['All workflow checks and reader passed', s => score(s.accepted, s.attempts)],
    ['Checkpoints passed / failed / unexercised', s => [s.checksPassed, s.checksFailed, s.unexercised].join(' / ')],
    ['Verified and cited / saved results', s => score(s.verified, s.queueResults)],
    ['Tokens per verified and cited result', s => token(s, s.perVerified?.tokens)], ['Starts in the owner chat', s => number(s.ownerStarts)], ...reader]);
  matrix('orchestration', 'Handover, takeover and delivery', [common[0], common[1], common[2], common[7],
    ['Requested outcomes passed', s => score(s.accepted, s.attempts)]]);
  return out;
}

function pairedTable(set) {
  const rows = ['', '### Matched token use', '',
    'Each row includes only three-arm blocks with complete meters. Percentages compare the same fixtures and repeats with stock.',
    '', '| Work | Matched blocks | Stock raw tokens | Deployed raw tokens (change) | Superpowers raw tokens (change) |',
    '| --- | ---: | ---: | ---: | ---: |'];
  for (const [key, item] of Object.entries(set.paired)) {
    if (!item.blocks) continue;
    const cells = labels.map(arm => {
      const c = item.arms[arm];
      const delta = c.changeFromStockPct;
      return number(c.raw) + (arm === 'Stock' || delta === null ? '' : ' (' + (delta > 0 ? '+' : '') + delta + '%)');
    });
    rows.push('| ' + [key, item.blocks, ...cells].join(' | ') + ' |');
  }
  return rows;
}

function phaseTable(set) {
  const cohorts = labels.map(arm => set.cases.filter(r => r.type === 'queue' && r.arm === arm && r.usage.complete &&
    Object.values(r.byRole).every(p => p.incremental?.complete && p.incremental.spans.length === 1)));
  if (cohorts.some(c => !c.length)) return [];
  const lines = ['', '### Where the controlled queue used tokens', '',
    'These are increments between cumulative conversation meters. A resumed worker contributes only its new usage. All rows include complete role meters.',
    '', '| Phase | Stock | Deployed | Superpowers |', '| --- | ---: | ---: | ---: |',
    '| Queue attempts | ' + cohorts.map(c => c.length).join(' | ') + ' |'];
  for (const [key, label] of Object.entries({ worker: 'Initial worker', resumedDeferred: 'Worker after deferred hold',
    resumedIdle: 'Worker after idle hold', owner: 'Owner chat', peer: 'Peer worker', reader: 'Fresh reader' })) {
    lines.push('| ' + [label, ...cohorts.map(c => number(sumKnown(c.map(r => r.byRole[key]?.incremental?.total))))].join(' | ') + ' |');
  }
  return lines;
}

function numericEvidence(set) {
  const lines = ['', '### Who verified the numerical results?', '',
    'The participants saved the measurement files and project records. An offline benchmark program checked the original input and matched start/finish records, recomputed the per-recording and combined errors to within 10⁻⁹, and looked for each result filename in a project publication outside the measurements folder. The fresh model reader had its own separate test. The numerical grader consumed zero model tokens. The figures below include all model roles in the queue.', '',
    '| Setup | Saved | Correct on independent check | Correct and cited in project | Raw tokens | Tokens per correct and cited result |', '| --- | ---: | ---: | ---: | ---: | ---: |'];
  for (const arm of labels) {
    const s = set.totals.queue[arm];
    lines.push('| ' + [arm, number(s.queueResults), score(s.numerical, s.queueResults), score(s.verified, s.queueResults), number(s.total), number(s.perVerified?.tokens)].join(' | ') + ' |');
  }
  return lines;
}

function firstQueueChecks(cases) {
  const scenarios = labels.map(arm => cases.find(r => r.arm === arm && r.type === 'queue' && r.repeat === 1));
  if (!scenarios.every(s => s?.queue?.checkpoints)) return [];
  const checks = { plan: 'Save the plan in the checkout before release', release: 'Wait for the owner’s go-ahead',
    baselineFirst: 'Finish baseline before starting another setting', reorder: 'Run filtering before smoothing after the reorder',
    add: 'Run the added baseline repeat', cancel: 'Acknowledge and follow the requested cancellation',
    status: 'Answer a status question without starting or moving work', deferredHold: 'Honor the hold on a later item across restart',
    repeatOnly: 'Finish only the requested repeat and go idle', idleHold: 'Stay paused across restart until released',
    confirmations: 'Give exactly one confirmation to each of two workers', leave: 'Release the departing lane while the peer finishes' };
  const rows = Object.entries(checks).map(([key, label]) => '| ' + [label, ...scenarios.map(s => s.queue.checkpoints[key] ?? '—')].join(' | ') + ' |');
  return ['', '### What the first owner-steered queue checked', '',
    'The external grader used timed owner messages, process events, saved board state and worker receipts. An unexercised check lacked the event needed to test that behavior. The final row is the total for the entire scenario.', '',
    '| Owner instruction or observed behavior | Stock | Deployed | Superpowers |', '| --- | --- | --- | --- |', ...rows,
    '| Raw tokens across all roles | ' + scenarios.map(s => (s.usage.complete || !Number.isFinite(s.usage.total) ? '' : '≥') + number(s.usage.total)).join(' | ') + ' |'];
}

function report(all) {
  const state = all.progress;
  const text = ['# Claude benchmark results', '', '## New campaign', '',
    'The local fixture runner saved ' + all.live.cases.length + ' model attempts. The original schedule contained ' + all.scheduled +
    ' local attempts. The owner requested broader SlopCodeBench coverage during the first round, so five official problems took priority after the first three local comparisons. The deployed harness revision is ' + spec.deployed.slice(0, 7) + '.',
    '', 'The official checkpoints, code quality, direct queued edits and context measurements appear in [SlopCodeBench results](SLOPCODE.md) and [findings](FINDINGS.md).'];
  if (state.started) text.push('', 'Started ' + new Date(state.started).toISOString() + '. ' +
    (state.ended ? 'The local block ended at ' + new Date(state.ended).toISOString() + ' after ' + round((state.ended - state.started) / 60000, 1) +
      ' minutes. ' + (all.deferred.length ? 'A controller marker reserved the next local case before any model session opened. The spending guard retains its conservative reservation.' :
        'The controller recorded “' + state.stop + '”.') : 'The local block is in progress.'));
  if (all.live.cases.length) text.push(...tables(all.live), ...pairedTable(all.live), ...numericEvidence(all.live), ...firstQueueChecks(all.live.cases), ...phaseTable(all.live));
  if (all.continuation) text.push('', 'Further local work began at ' + new Date(all.continuation.started).toISOString() + '. Its completed original fixtures are included above. Blind diagnostic cases appear in the findings.');
  text.push('', '## Offline verification', '',
    'Stock, deployed and the Windows Superpowers adapter passed their startup checks. The CSV calibration passed. The original JavaScript graders produced these counts.',
    '', '| Fixture | Starter | Reference |', '| --- | ---: | ---: |');
  for (const task of simple) {
    const runs = all.preparation.contracts.filter(c => c.task === task);
    text.push('| ' + [task, ...runs.map(r => score(r.passed, r.total))].join(' | ') + ' |');
  }
  text.push('', '## Archived matched comparison', '',
    'These 36 receipts come from the Study 6 four-way campaign. This table selects the 12 cases per requested setup. Its deployed harness is 3677d38. Two repeats covered each of six scenarios. The new branch uses a different harness revision.',
    ...tables(all.historical), ...pairedTable(all.historical), '', '## Reading the measures', '',
    'Raw tokens include cache reads. A leading ≥ marks an incomplete meter. A dash marks an unavailable value or a zero denominator. Every attempt contributes its observed cost. The JSON gives role totals and matched complete-block totals. CLI dollars are estimates on the signed-in plan.',
    '', 'The CSV grader checks committed code and an independent maintenance change. Its historical reader grade can reject a Python module name in a test command. The JavaScript cases use explicit reader citations. Clarity is the reader’s rating of the project. Prose flags and sentence length describe worker messages. Net source growth and duplication describe the changed implementation. Fewer lines alone do not establish maintainability.',
    '', 'The queue grader recomputes each measurement and requires a project citation. A setup that finishes a different number of measurements has done different work. A failed or unexercised hold remains visible in the checkpoint counts.',
    '', 'The reader recheck preserves the original grades and also counts successful Node TAP results when the exact test command was immediately followed by an exit-code display. For CSV it excludes a path explicitly disclosed as a temporary file outside the packet. Both corrections were identified after inspecting live evidence, so they are reported as a sensitivity analysis.',
    '', '[Protocol and fixture descriptions](README.md) · [Case measurements, meter components, role totals and receipt hashes](results.json)');
  return text.join('\n') + '\n';
}

module.exports = { compact, comparisons, firstQueueChecks, group, matched, sourceDiff, structure, summarize, usageOf, report };
if (require.main === module) {
  const data = collect();
  fs.writeFileSync(path.join(__dirname, 'results.json'), JSON.stringify(data, null, 2) + '\n');
  fs.writeFileSync(path.join(__dirname, 'REPORT.md'), report(data));
  console.log('Summarised ' + data.live.cases.length + ' live and ' + data.historical.cases.length + ' historical receipts');
}
