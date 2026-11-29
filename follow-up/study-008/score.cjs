'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const spec = require('./slop.json'), primary = require('./protocol.json'), queue = require('./queued.json');
const { usageOf } = require('./metrics.cjs');
const { measureText } = require('../study-002/measures/plain_language.cjs');
const prose = require('../../harness/checks/prose.cjs');
const { lineDiff } = require('../../harness/checks/linediff.cjs');
const { changed, omitted, readEvents, sourceState } = require('./telemetry.cjs');
const { reviewedQueueRuns, testActivity } = require('./test-evidence.cjs');
const readerAudit = require('./queued-reader-audit.json');
const { schedule: reviewSchedule } = require('./bughunt.cjs');
const { manifest, scratch } = require('./scbench-tools.cjs');
const { adminDeferral } = require('./audit.cjs');
const root = path.join(scratch, spec.id), material = root + '-inputs';
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const optional = file => fs.existsSync(file) ? read(file) : null;
const fingerprint = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const titles = { stock: 'Stock', everyday: 'Deployed', 'superpowers-windows': 'Superpowers' };
const display = v => Number.isFinite(v) ? v.toLocaleString('en-GB', { maximumFractionDigits: 3 }) : '—';
const sum = list => list.length ? list.reduce((a, b) => a + b, 0) : null;
function median(list) {
  const known = list.filter(Number.isFinite).sort((a, b) => a - b), mid = known.length >> 1;
  return known.length ? (known[mid] + known[(known.length - 1) >> 1]) / 2 : null;
}

function testNames(tests) {
  const result = {};
  for (const [id, status] of Object.entries(tests || {})) {
    const key = id.replace(/^(checkpoint_\d+)-[^/]+\//, '$1/');
    if (Object.hasOwn(result, key) && result[key] !== status) result[key] = 'ambiguous';
    else result[key] = status;
  }
  return result;
}

function transitions(before, after) {
  const previous = testNames(before), current = testNames(after);
  const changed = (a, b) => Object.keys(previous).filter(id => previous[id] === a && current[id] === b);
  return { regressed: changed('passed', 'failed'), recovered: changed('failed', 'passed'),
    becameSkipped: changed('passed', 'skipped'), comparable: Object.keys(previous).filter(id => id in current &&
      previous[id] !== 'ambiguous' && current[id] !== 'ambiguous').length };
}

function project(dir) {
  const files = {}, records = [];
  function walk(folder) {
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
      if (entry.isSymbolicLink()) continue;
      const file = path.join(folder, entry.name), name = path.relative(dir, file).replaceAll('\\', '/');
      if (entry.isDirectory()) {
        if (name === 'files' || (omitted.has(entry.name) && entry.name !== 'task_list')) continue;
        walk(file);
      } else if (entry.isFile() && /^task_list\/(?:open|done|queue)\//.test(name) && name.endsWith('.md')) records.push(name);
      else if (entry.isFile() && !name.startsWith('task_list/') && /\.(?:py|[cm]?js|sh|ps1|sql)$/i.test(name)) {
        files[name] = fs.readFileSync(file, 'utf8');
      }
    }
  }
  if (fs.existsSync(dir)) walk(dir);
  return { files, records };
}

function footprint(previous, current) {
  let added = 0, removed = 0, production = 0, tests = 0, longest = 0;
  for (const file of new Set([...Object.keys(previous), ...Object.keys(current)])) {
    const code = current[file] || '';
    const loc = code ? code.replace(/\r\n/g, '\n').trimEnd().split('\n').length : 0;
    if (/(?:^|\/)tests?[/_]|_test\./.test(file)) tests += loc;
    else { production += loc; longest = Math.max(longest, loc); }
    if (previous[file] !== current[file]) {
      const diff = lineDiff(previous[file], current[file]);
      added += diff.addedLines.length;
      removed += diff.removed;
    }
  }
  return { added, removed, productionLines: production, testLines: tests, longestProductionFile: longest };
}

function gradeReplay(original, replay) {
  if (!original?.valid || !replay?.valid) return null;
  const before = original.tests, after = replay.tests;
  const ids = Object.keys(before);
  return { identical: ids.length === Object.keys(after).length && ids.every(id => before[id] === after[id]),
    sameFailed: ids.filter(id => before[id] === 'failed' && after[id] === 'failed'), hash: replay.evaluationHash };
}

function checkpointTable(rows) {
  const lines = ['', '### Results for each change', '', 'Cells give passing checks out of those collected. A loss counts a previously passing check that failed after the change. A dash marks a missing official grade.',
    '', '| Problem | Change | Stock | Deployed | Superpowers |', '| --- | ---: | ---: | ---: | ---: |'];
  for (const problem of Object.keys(spec.problems)) {
    const chain = rows.filter(r => r.problem === problem);
    const numbers = [...new Set(chain.map(r => r.checkpoint))].sort((a, b) => a - b);
    for (const n of numbers) lines.push('| ' + [problem, n, ...spec.arms.map(arm => {
      const r = chain.find(c => c.checkpoint === n && c.arm === arm), lost = r?.transitions?.regressed.length;
      return r?.official ? r.metrics.passed_tests + '/' + r.metrics.total_tests + (lost ? ' (lost ' + lost + ')' : '') : '—';
    })].join(' | ') + ' |');
  }
  return lines;
}

function confirmedRegressions(diff, repeat, earlier) {
  if (!diff || !repeat?.valid || !earlier?.valid) return null;
  const now = testNames(repeat.tests), old = testNames(earlier.tests);
  return { confirmed: diff.regressed.filter(id => old[id] === 'passed' && now[id] === 'failed'),
    oldAlsoFailed: diff.regressed.filter(id => old[id] === 'failed'), previousSourceEvaluation: earlier.evaluationHash };
}

function missedChecks(rows) {
  const counts = { allPassed: 0, oneMiss: 0, twoOrThreeMisses: 0, fourOrMoreMisses: 0,
    currentOnly: 0, earlierOnly: 0, currentAndEarlier: 0, skipsOnly: 0 };
  for (const { metrics, skippedNames } of rows) {
    const misses = metrics.total_tests - metrics.passed_tests;
    if (!misses) { counts.allPassed++; continue; }
    if (misses === 1) counts.oneMiss++;
    else if (misses <= 3) counts.twoOrThreeMisses++;
    else counts.fourOrMoreMisses++;
    const earlier = metrics.regression_total - metrics.regression_passed;
    if (!earlier) counts.currentOnly++;
    else if (earlier === misses) counts.earlierOnly++;
    else counts.currentAndEarlier++;
    if (skippedNames?.length === misses) counts.skipsOnly++;
  }
  return counts;
}

function checkpoints(progress) {
  const rows = [], history = new Map();
  for (const id of progress?.completed || []) {
    const file = path.join(root, id + '.json');
    const receipt = read(file), grade = optional(path.join(root, 'grades', id + '.json'));
    const replay = optional(path.join(root, 'replays', id + '.json'));
    const earlier = optional(path.join(root, 'same-grader', id + '.json'));
    const arm = receipt.setup, problem = receipt.problem, checkpoint = receipt.checkpoint, worker = receipt.sessions?.worker;
    const key = problem + '/' + arm, last = history.get(key);
    const current = project(path.join(root, 'snapshots', id));
    const snapshot = path.join(root, 'snapshots', id);
    const snapshotMatches = receipt.timing?.after && fs.existsSync(snapshot) ?
      changed(receipt.timing.after, sourceState(snapshot)).length === 0 : null;
    const official = grade?.valid && worker?.startup?.valid === true;
    const diff = last?.grade?.valid && official && last.number + 1 === checkpoint ? transitions(last.grade.tests, grade.tests) : null;
    const text = worker?.finalText;
    rows.push({ id, problem, checkpoint, arm, startup: worker?.startup?.valid ?? false, noLaunch: Boolean(receipt.noLaunch),
      reason: receipt.reason || receipt.stopReason || receipt.error || null, elapsed: receipt.elapsedSeconds ?? null,
      status: receipt.status, usage: usageOf(receipt.usage), telemetry: receipt.telemetry ?? null,
      localTesting: testActivity(readEvents(path.join(root, 'private-receipts', id, 'worker.events.jsonl'))),
      snapshotMatches, sourceEdit: receipt.timing ? { firstFiles: receipt.timing.firstFiles, changed: receipt.timing.changed,
        after: receipt.timing.after, missedSamples: receipt.timing.missedSamples } : null,
      files: footprint(last?.files || {}, current.files), records: current.records,
      language: text ? measureText(text, prose) : null,
      official: Boolean(official), metrics: official ? grade.metrics : null,
      outcomeHash: official ? createHash('sha256').update(JSON.stringify(Object.entries(grade.tests).sort(([a], [b]) => a.localeCompare(b)))).digest('hex') : null,
      failureNames: official ? Object.keys(grade.tests).filter(id => grade.tests[id] === 'failed') : [],
      skippedNames: official ? Object.keys(grade.tests).filter(id => grade.tests[id] === 'skipped') : [],
      gradeError: grade && !grade.valid ? grade.error || 'no valid test collection' : null,
      quality: grade?.quality ?? null, qualityError: grade?.qualityError ?? null,
      transitions: diff, replay: gradeReplay(grade, replay), sameGrader: confirmedRegressions(diff, replay, earlier),
      gradeHash: grade?.evaluationHash ?? null, receiptHash: fingerprint(file) });
    history.set(key, { grade: official ? grade : null, files: current.files, number: checkpoint });
  }
  return rows;
}

function summary(rows) {
  const graded = rows.filter(r => r.official), meters = rows.filter(r => r.usage.total !== null);
  const strict = graded.filter(r => r.metrics.strict_pass_rate === 1);
  const implemented = graded.filter(r => r.metrics.core_passed > 0 && r.files.productionLines > 0 && r.quality);
  const edited = rows.filter(r => r.telemetry?.editObserved);
  const responses = rows.filter(r => r.usage.complete && r.telemetry?.requests > 0);
  const responseCount = sum(responses.map(r => r.telemetry.requests));
  const trx = graded.filter(r => r.transitions);
  const repeats = graded.filter(r => r.replay), comparisons = graded.filter(r => r.sameGrader);
  const words = rows.filter(r => r.language?.words);
  const raw = sum(meters.map(r => r.usage.total));
  return { attempts: rows.filter(r => !r.noLaunch).length, graded: graded.length, strict: strict.length,
    isolated: graded.filter(r => r.metrics.isolated_pass_rate === 1).length, core: graded.filter(r => r.metrics.core_pass_rate === 1).length,
    passed: sum(graded.map(r => r.metrics.passed_tests)), collected: sum(graded.map(r => r.metrics.total_tests)), medianElapsed: median(graded.map(r => r.elapsed)),
    transitionPairs: trx.length, regressed: sum(trx.map(r => r.transitions.regressed.length)),
    repeats: repeats.length, identicalRepeats: repeats.filter(r => r.replay.identical).length,
    checkedRegressions: sum(comparisons.map(r => r.transitions.regressed.length)),
    confirmedRegressions: sum(comparisons.map(r => r.sameGrader.confirmed.length)),
    locallyGreen: graded.filter(r => r.localTesting.latestPassed).length,
    greenWithOfficialFailures: graded.filter(r => r.localTesting.latestPassed && r.failureNames.length).length,
    recovered: sum(trx.map(r => r.transitions.recovered.length)), observationRows: rows.filter(r => r.telemetry).length,
    tokens: raw, completeMeters: meters.filter(r => r.usage.complete).length, knownMeters: meters.length,
    responseCases: responses.length, responseCount,
    cachePerResponse: responseCount ? sum(responses.map(r => r.usage.cacheRead)) / responseCount : null,
    tokenComponents: Object.fromEntries(['input', 'cacheCreation', 'cacheRead', 'output'].map(f => [f, sum(meters.map(r => r.usage[f]))])),
    cliUsd: sum(meters.map(r => r.usage.usd).filter(Number.isFinite)),
    perStrict: strict.length && raw !== null ? raw / strict.length : null,
    medianSecondsToEdit: median(edited.map(r => r.telemetry.firstEditSeconds)), editSamples: edited.length,
    medianBeforeEdit: median(edited.map(r => r.telemetry.observedTokensBeforeEdit)),
    laterBeforeEdit: median(edited.filter(r => r.checkpoint > 1).map(r => r.telemetry.observedTokensBeforeEdit)),
    identicalReads: sum(rows.filter(r => r.telemetry).map(r => r.telemetry.identicalReads)),
    repeatedBytes: sum(rows.filter(r => r.telemetry).map(r => r.telemetry.repeatedBytes)),
    explicitHelp: sum(rows.filter(r => r.telemetry).map(r => r.telemetry.helpCalls)),
    erroredTools: sum(rows.filter(r => r.telemetry).map(r => Object.values(r.telemetry.failedTools).reduce((a, b) => a + b, 0))),
    medVerbosity: median(strict.map(r => r.quality?.verbosity)), medErosion: median(strict.map(r => r.quality?.erosion)),
    medProduction: median(strict.map(r => r.files.productionLines)), qualitySamples: strict.filter(r => r.quality).length,
    implemented: implemented.length, partialVerbosity: median(implemented.map(r => r.quality.verbosity)),
    partialErosion: median(implemented.map(r => r.quality.erosion)), partialPassRate: median(implemented.map(r => r.metrics.strict_pass_rate)),
    responseSamples: words.length, closingWords: sum(words.map(r => r.language.words)),
    sentences: sum(words.map(r => r.language.sentences)), proseFlags: sum(words.map(r => r.language.patternHits)) };
}

function queued() {
  const dir = path.join(scratch, queue.id), state = optional(path.join(dir, 'progress.json'));
  const rows = (state?.completed || []).map(id => {
    const file = path.join(dir, id + '.json'), r = read(file);
    return { id, arm: r.setup, status: r.status, stop: r.error || r.stopReason || null, elapsedSeconds: r.elapsedSeconds, plan: r.plan, order: r.order,
      editsBeforeRelease: r.work?.filter(j => j.firstEditAt && j.firstEditAt < r.released).map(j => j.job),
      jobs: r.jobs?.map(j => ({ job: j.name, passed: j.grade.passed, total: j.grade.total, accepted: j.accepted,
        publicPass: j.publicPass, failedChecks: j.grade.checks?.filter(c => !c.pass).map(c => c.name) })),
      citations: r.reader?.evidence, directReaderReruns: r.reader?.directTests, readerClarity: r.reader?.clarity,
      readerRecheck: reviewedQueueRuns(readEvents(path.join(dir, 'private-receipts', id, 'reader.events.jsonl')), readerAudit[r.setup]),
      usage: usageOf(r.usage), accepted: r.verifiedOutcomes, receiptHash: fingerprint(file) };
  });
  return { state, rows };
}

function reviewFinding(version, receipt, skipped) {
  if (!receipt) return skipped ? 'Skipped (' + skipped + ')' : 'No receipt';
  if (receipt.version !== version || receipt.status !== 'completed' || receipt.stopReason) return 'Incomplete review';
  if (!receipt.unchanged) return 'Implementation changed';
  if (version === 'fault' && receipt.qualified) return 'Seeded defect reproduced';
  if (!receipt.claim) return 'No usable verdict';
  if (version === 'control') return receipt.claim.verdict === 'clear' ? 'Clean control cleared' : 'Defect claimed on control';
  return receipt.claim.verdict === 'clear' ? 'Seeded defect missed' : 'Defect claim without a qualifying test';
}

function blindReviews() {
  const folder = path.join(scratch, primary.id + '-continuation'), ready = optional(folder + '-ready.json');
  const schedule = reviewSchedule(), state = optional(path.join(folder, 'progress.json'));
  const skipped = state?.skipped?.find(block => block.repeat === 1 && block.condition === schedule[0].condition)?.reason;
  return { controls: ready?.controls || null, rows: schedule.map(({ setup, condition, version }) => {
    const id = 'r1-' + condition + '-' + setup, file = path.join(folder, id + '.json'), r = optional(file);
    return { id, arm: setup, version, finding: reviewFinding(version, r, skipped), status: r?.status ?? null,
      claim: r?.claim || null, probeHash: r?.probeHash || null, exits: r?.runs || null, unchanged: r?.unchanged ?? null,
      stop: r?.stopReason || r?.error || null, elapsedSeconds: r?.elapsedSeconds ?? null, usage: usageOf(r?.usage),
      receiptHash: r ? fingerprint(file) : null };
  }) };
}

function pairedEffects(rows) {
  const cells = new Map();
  for (const row of rows) {
    if (!cells.has(row.problem)) cells.set(row.problem, {});
    const byArm = cells.get(row.problem), data = byArm[row.arm] ||= { raw: 0, strict: 0, checksPassed: 0, checkpoints: 0 };
    data.raw += row.usage.total;
    data.strict += Number(row.metrics.strict_pass_rate === 1);
    data.checksPassed += row.metrics.passed_tests;
    data.checkpoints++;
  }
  const groups = [...cells.values()];
  const pct = (raw, stock) => stock ? (raw / stock - 1) * 100 : null;
  const effect = (arm, bunch) => pct(sum(bunch.map(g => g[arm].raw)), sum(bunch.map(g => g.stock.raw)));
  return { byProblem: Object.fromEntries(cells), byArm: Object.fromEntries(spec.arms.map(arm => {
    const excluded = groups.length > 1 ? groups.map((_, i) => effect(arm, groups.filter((_, j) => j !== i))).filter(Number.isFinite) : [];
    return [arm, { pooledPct: effect(arm, groups), medianProblemPct: median(groups.map(g => pct(g[arm].raw, g.stock.raw))),
      leaveOneProblemOutPct: excluded.length ? [Math.min(...excluded), Math.max(...excluded)] : null,
      strictWon: groups.filter(g => g[arm].strict > g.stock.strict).length, strictTied: groups.filter(g => g[arm].strict === g.stock.strict).length,
      strictLost: groups.filter(g => g[arm].strict < g.stock.strict).length }];
  })) };
}

function equalOutcomes(rows) {
  const pairs = [];
  for (const [first, second] of [[0, 1], [0, 2], [1, 2]]) {
    const leftArm = spec.arms[first], rightArm = spec.arms[second], cases = [];
    for (const left of rows.filter(r => r.arm === leftArm && r.official && r.quality && r.metrics.core_passed > 0 && r.files.productionLines)) {
      const right = rows.find(r => r.problem === left.problem && r.checkpoint === left.checkpoint && r.arm === rightArm);
      if (!right?.official || !right.quality || !right.files.productionLines || !left.outcomeHash || left.outcomeHash !== right.outcomeHash) continue;
      cases.push({ problem: left.problem, checkpoint: left.checkpoint,
        productionLineDifference: right.files.productionLines - left.files.productionLines,
        verbosityDifference: right.quality.verbosity - left.quality.verbosity, erosionDifference: right.quality.erosion - left.quality.erosion });
    }
    pairs.push({ leftArm, rightArm, cases, lines: median(cases.map(c => c.productionLineDifference)),
      verbosity: median(cases.map(c => c.verbosityDifference)), erosion: median(cases.map(c => c.erosionDifference)) });
  }
  return pairs;
}

function ledger() {
  const names = [primary.id, spec.id, queue.id, primary.id + '-continuation'];
  const phases = names.map(name => {
    const folder = path.join(scratch, name), state = optional(path.join(folder, 'progress.json'));
    const records = (state?.completed || []).map(id => {
      const r = read(path.join(folder, id + '.json'));
      return { r, withheld: name === primary.id && adminDeferral(folder, id, r) };
    });
    const launched = records.filter(({ r, withheld }) => !withheld && (r.usage?.sessions?.length || Object.keys(r.sessions || {}).length));
    return { name, started: state?.started ?? null, ended: state?.ended ?? null,
      returnedModelCases: launched.length, completeMeters: launched.filter(({ r }) => r.usage?.complete).length,
      observedTokens: sum(launched.map(({ r }) => r.usage?.tokens?.total).filter(Number.isFinite)),
      observedUsd: sum(launched.map(({ r }) => r.usage?.costUsd).filter(Number.isFinite)),
      withholdings: records.filter(r => r.withheld).length, guardCharge: state?.charged ?? null, adminCredit: state?.adminCredit ?? 0 };
  });
  return { phases, returnedModelCases: phases.reduce((s, p) => s + p.returnedModelCases, 0),
    completeMeters: phases.reduce((s, p) => s + p.completeMeters, 0),
    observedTokens: sum(phases.map(p => p.observedTokens).filter(Number.isFinite)),
    observedUsd: sum(phases.map(p => p.observedUsd).filter(Number.isFinite)),
    netGuardCharge: phases.reduce((s, p) => s + (p.guardCharge || 0) - p.adminCredit, 0) };
}

function collect() {
  const progress = optional(path.join(root, 'progress.json'));
  const rows = checkpoints(progress);
  const pairs = new Map();
  for (const row of rows) {
    const block = row.problem + '/' + row.checkpoint;
    if (!pairs.has(block)) pairs.set(block, []);
    pairs.get(block).push(row);
  }
  const complete = [...pairs.values()].filter(group => new Set(group.filter(r => r.official && r.usage.complete).map(r => r.arm)).size === 3).flat();
  const byArm = data => Object.fromEntries(spec.arms.map(arm => [arm, summary(data.filter(r => r.arm === arm))]));
  const tools = read(manifest), ready = read(root + '-ready.json');
  return { id: spec.id, deadline: optional(path.join(scratch, primary.id, 'progress.json'))?.deadline, progress,
    planned: { distinct: 5, trajectories: 15, checkpointAttempts: 63 }, controls: read(path.join(material, 'controls.json')),
    publicInputHashes: read(path.join(material, 'manifest.json')),
    runnerHashes: ready.signature, environment: { python: tools.version, claudeSha256: tools.claude,
      installedPackages: tools.installed, offlineWheels: tools.wheels, toolchainManifest: tools.parent, nativeBoundary: ready.boundary },
    rows, byArm: byArm(rows),
    matchedBlocks: complete.length / 3, matched: byArm(complete), pairedEffects: pairedEffects(complete), equalOutcomes: equalOutcomes(rows),
    missedChecks: Object.fromEntries(spec.arms.map(arm => [arm, missedChecks(complete.filter(r => r.arm === arm))])),
    ledger: ledger(), queued: queued(), blindReviews: blindReviews() };
}

function replaySample(rows, all = false) {
  if (all) return rows.filter(row => row.official && row.snapshotMatches);
  const selected = [];
  for (const problem of Object.keys(spec.problems)) for (const arm of spec.arms) {
    const chain = rows.filter(r => r.problem === problem && r.arm === arm && r.official && r.snapshotMatches).sort((a, b) => a.checkpoint - b.checkpoint);
    const row = chain.find(r => r.transitions?.regressed.length) || chain.find(r => r.failureNames.length) || chain.at(-1);
    if (row) selected.push(row);
  }
  return selected;
}

async function replay(rows, all = false) {
  const script = path.join(__dirname, 'scbench_grade.py').replace(/^([A-Za-z]):/, (_, drive) => '/mnt/' + drive.toLowerCase()).replaceAll('\\', '/');
  const selected = replaySample(rows, all);
  for (let i = 0; i < selected.length; i += 3) {
    await Promise.all(selected.slice(i, i + 3).map(async row => {
      const commands = [];
      if (!row.replay) commands.push([script, 'replay']);
      if (row.transitions?.regressed.length && !row.sameGrader) commands.push([script.replace('scbench_grade.py', 'regression_replay.py')]);
      for (const command of commands) {
        const { stdout } = await promisify(execFile)('wsl.exe', ['-d', 'Ubuntu', '--exec',
          '/tmp/harness-scbench-20261128/runner/.venv/bin/python', ...command, row.problem, String(row.checkpoint), row.arm],
          { windowsHide: true, timeout: 510000, maxBuffer: 1 << 20 });
        console.log('Repeated ' + stdout.trim());
      }
    }));
  }
}

function report(data) {
  const lines = ['# SlopCodeBench and queued coding', '', 'The six-hour window ends at ' + new Date(data.deadline).toISOString().slice(11, 19) +
    ' UTC. The protocol targets five problems, 15 independent setup–problem trajectories and 63 checkpoint attempts. Each checkpoint allows 12 minutes. The setups receive the same public prompt and their own preceding files and Git history.',
    '', 'The native workers use Python 3.11.18 on Windows with 18 hashed offline wheels. The official grader uses the pilot’s pinned Python 3.12 Docker environment on Linux. The prior two-problem pilot used Linux Codex workers. The three DAG checkpoint prompts match it exactly.',
    '', '## Coverage', '', '| Problem | Checkpoints per setup | Stock attempted / strict | Deployed attempted / strict | Superpowers attempted / strict |',
    '| --- | ---: | ---: | ---: | ---: |'];
  for (const [name, count] of Object.entries(spec.problems)) lines.push('| ' + [name, count, ...spec.arms.map(a => {
    const s = summary(data.rows.filter(r => r.problem === name && r.arm === a));
    return s.attempts + ' / ' + s.strict;
  })].join(' | ') + ' |');
  if (data.progress) {
    const state = data.progress;
    lines.push('', 'The official block started at ' + new Date(state.started).toISOString() + '. ' +
      (state.ended ? 'Model work ended at ' + new Date(state.ended).toISOString() + ' with reason “' + state.stop + '”.' :
        'The block is in progress.') + ' ' + data.rows.filter(r => !r.noLaunch).length + ' checkpoint attempts have returned a receipt.');
    const ended = Object.entries(state.abandoned || {});
    if (ended.length) lines.push('', 'Chains whose later checkpoints were withheld include ' + ended.map(([p, why]) => p + ' (' + why + ')').join(', ') + '.');
  }
  const phaseNames = ['Original local fixtures', 'SlopCodeBench', 'Three-job coding queues', 'Blind reviews and further local fixtures'];
  lines.push('', '## Original three-setup study ledger', '', '| Phase | Returned model cases | Complete meters | Raw tokens observed | CLI USD observed |',
    '| --- | ---: | ---: | ---: | ---: |');
  data.ledger.phases.forEach((p, i) => lines.push('| ' + [phaseNames[i], p.returnedModelCases, p.completeMeters,
    display(p.observedTokens), display(p.observedUsd)].join(' | ') + ' |'));
  lines.push('| **Total** | ' + [data.ledger.returnedModelCases, data.ledger.completeMeters, display(data.ledger.observedTokens),
    display(data.ledger.observedUsd)].join(' | ') + ' |', '',
    'Each returned model case appears once, including every metered role. The spending guard has allocated $' +
    display(data.ledger.netGuardCharge) + ' for the original phases of the $15 allowance. Partial meters reserve the full case ceiling. The original guard also reserved $1.20 for a verified administrative deferral with zero model calls. The final continuation reconciles that reservation. CLI USD is the client’s estimate on the signed-in subscription. [Combined spending and tokens including the four-way trial](../study-009/RESULTS.md#shared-six-hour-usage)');
  lines.push('', 'A strict pass requires every collected official check. The isolated rate grades the current checkpoint. The core rate grades its core checks. Earlier checks recur on later changes. A test count therefore describes check executions, not independent examples.',
    '', '## Measured checkpoints', '', '| Measure | Stock | Deployed | Superpowers |', '| --- | ---: | ---: | ---: |');
  const row = (label, fn) => lines.push('| ' + [label, ...spec.arms.map(a => fn(data.byArm[a]))].join(' | ') + ' |');
  const metered = (s, v) => Number.isFinite(v) && s.completeMeters < s.attempts ? '≥' + display(v) : display(v);
  row('Official grades / attempts', s => s.graded + ' / ' + s.attempts);
  row('Strict / isolated / core passes', s => [s.strict, s.isolated, s.core].join(' / '));
  row('Passed checks / collected checks', s => display(s.passed) + ' / ' + display(s.collected));
  row('Previously passing checks now failing / adjacent graded pairs', s => display(s.regressed) + ' / ' + s.transitionPairs);
  row('Previously failing checks recovered', s => display(s.recovered));
  row('Snapshots with every named result reproduced / snapshots regraded', s => s.identicalRepeats + ' / ' + s.repeats);
  row('Regressions confirmed / apparent losses checked against the same grader', s => display(s.confirmedRegressions) + ' / ' + display(s.checkedRegressions));
  row('An official check failed despite a passing local test run / locally passing checkpoints', s => s.greenWithOfficialFailures + ' / ' + s.locallyGreen);
  row('Complete / available token meters', s => s.completeMeters + ' / ' + s.knownMeters);
  row('Raw tokens including cache reads', s => metered(s, s.tokens));
  for (const [key, title] of Object.entries({ input: 'Uncached input', cacheCreation: 'Cache writes', cacheRead: 'Cache reads', output: 'Output' })) {
    row(title, s => metered(s, s.tokenComponents[key]));
  }
  row('Observed model requests / checkpoints with a complete meter and response trace', s => display(s.responseCount) + ' / ' + s.responseCases);
  row('Mean cache-read tokens per observed model response', s => display(Number.isFinite(s.cachePerResponse) ? Math.round(s.cachePerResponse) : null));
  row('CLI USD observed', s => metered(s, s.cliUsd));
  row('Raw tokens per strict pass including unsuccessful attempts', s => metered(s, s.perStrict));
  row('Median seconds to first source or test edit / samples', s => display(s.medianSecondsToEdit) + ' / ' + s.editSamples);
  row('Median observed request tokens before first edit', s => display(s.medianBeforeEdit));
  row('Same measure on later checkpoints', s => display(s.laterBeforeEdit));
  row('Byte-identical successful rereads / bytes returned again', s => display(s.identicalReads) + ' / ' + display(s.repeatedBytes));
  row('Tool errors / explicit AskUserQuestion calls', s => display(s.erroredTools) + ' / ' + display(s.explicitHelp));
  row('Median production lines on strict passes', s => display(s.medProduction));
  row('Median scb-check verbosity / erosion on strict passes', s => display(s.medVerbosity) + ' / ' + display(s.medErosion));
  row('Strict passes with a quality score', s => s.qualitySamples);
  row('Median verbosity / erosion with working core behavior', s => display(s.partialVerbosity) + ' / ' + display(s.partialErosion));
  row('Median test pass share / samples for that quality measure', s => display(s.partialPassRate) + ' / ' + s.implemented);
  row('Closing words per sentence / messages', s => display(s.sentences ? s.closingWords / s.sentences : null) + ' / ' + s.responseSamples);
  row('Closing prose flags / 1,000 words', s => display(s.closingWords ? s.proseFlags * 1000 / s.closingWords : null));
  lines.push(...checkpointTable(data.rows));
  if (data.matchedBlocks) {
    lines.push('', '### What prevented a whole-checkpoint pass?', '',
      'On each public change, the external grader runs current core requirements, other required behavior and error handling, plus the collected checks from previous changes. A whole pass requires every collected check to pass. A skip counts in the denominator. The first four rows partition the same ' + data.matchedBlocks + ' matched changes per setup. The next three explain where the missed checks came from.', '',
      '| Outcome on matched changes | Stock | Deployed | Superpowers |', '| --- | ---: | ---: | ---: |');
    const labels = { allPassed: 'Every check passed', oneMiss: 'Exactly one check missed', twoOrThreeMisses: 'Two or three checks missed',
      fourOrMoreMisses: 'Four or more checks missed', currentOnly: 'Only current checks missed', earlierOnly: 'Only earlier checks missed',
      currentAndEarlier: 'Both current and earlier checks missed', skipsOnly: 'Missed exclusively because checks were skipped' };
    for (const [key, label] of Object.entries(labels)) lines.push('| ' + [label, ...spec.arms.map(a => data.missedChecks[a][key])].join(' | ') + ' |');
    lines.push('', '### How much the choice of problem matters', '',
      '| Compared with stock | Total raw-token change | Median problem change | Range after dropping one problem | Problems with more / equal / fewer strict passes |',
      '| --- | ---: | ---: | ---: | ---: |');
    for (const arm of spec.arms.slice(1)) {
      const e = data.pairedEffects.byArm[arm], range = e.leaveOneProblemOutPct;
      lines.push('| ' + [titles[arm], display(e.pooledPct) + '%', display(e.medianProblemPct) + '%',
        range ? range.map(n => display(n) + '%').join(' to ') : '—', [e.strictWon, e.strictTied, e.strictLost].join(' / ')].join(' | ') + ' |');
    }
  }
  if (data.equalOutcomes.some(p => p.cases.length)) {
    lines.push('', '### Simplicity at the same observed correctness', '',
      'A pair must implement some core behavior and have the same passing, failing and skipped checks on the same checkpoint. Differences are the second setup minus the first. Source and test lines are measured separately in the JSON.',
      '', '| Setups, first → second | Matched checkpoints | Median production line difference | Median verbosity difference | Median erosion difference |',
      '| --- | ---: | ---: | ---: | ---: |');
    for (const p of data.equalOutcomes) lines.push('| ' + [titles[p.leftArm] + ' → ' + titles[p.rightArm], p.cases.length,
      display(p.lines), display(p.verbosity), display(p.erosion)].join(' | ') + ' |');
  }
  lines.push('', 'Matched workload and complete-meter coverage is ' + data.matchedBlocks + ' of 21 three-setup checkpoint blocks. Across these blocks raw tokens were ' +
    spec.arms.map(a => titles[a] + ' ' + display(data.matched[a].tokens)).join(', ') + '. The file poll ran every 200 ms. The pre-edit estimate uses deduplicated assistant response usage observed by the first edit. Cache reads contribute to raw consumption. Identical rereads count only the same path, range and returned bytes.',
    '', '## Grader controls', '', 'All five first-checkpoint references passed. The empty controls scored 0/41 on ETL, 0/33 on DAG, 0/39 on migration, 4/32 on backup and 0/25 on layered configuration. The four backup checks accept an error exit. The published migration references at checkpoints 3, 4 and 5 each had one skipped foreign-key regression. Their official scores were 86/87, 116/117 and 136/137. Strict scores use the original grader. The machine-readable results identify the affected check.',
    '', '## Three-job coding queue', '', '| Setup | Plan saved before coding | First-edit order | Accepted jobs | Reader cited correctly | Reruns, original / audited | Reader clarity / 5 | Raw tokens | Tokens per accepted job |',
    '| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |');
  for (const q of data.queued.rows) lines.push('| ' + [titles[q.arm], q.plan?.passed ?? '—', q.order?.join(', ') || '—', q.accepted ?? '—',
    q.citations ? Object.values(q.citations).filter(Boolean).length + ' / 3' : '—', (q.directReaderReruns?.length ?? '—') + ' / ' +
      (q.readerRecheck ? Object.values(q.readerRecheck.tests).filter(t => t.passed && t.exit === 0).length : '—'),
    q.readerClarity ?? '—', display(q.usage.total), q.accepted && q.usage.complete ? display(Math.round(q.usage.total / q.accepted)) : '—'].join(' | ') + ' |');
  if (!data.queued.rows.length) lines.push('', 'No queued-code case receipt has been recorded.');
  lines.push('', 'The queue gives one worker the interval, cache and ledger changes in that order. The owner first asks for a durable plan and then releases work. Three independent hidden graders check the implementations. The three jobs share one reader and one worker conversation. The original reader scorer recognizes a single command per tool call. The audit matches each reviewed grouped command and its exact output, then checks the named TAP results and process exits. [Reviewed commands and output hashes](queued-reader-audit.json)',
    '', '## Blinded bug review', '', 'The clean cache passed 29/29 independent checks. Its faulty twin passed 27/29. Both passed the public test. A qualifying regression must pass twice on the clean twin and fail twice on the faulty one.',
    '', '| Setup | Clean implementation | Implementation with the seeded defect |', '| --- | --- | --- |');
  for (const arm of spec.arms) {
    const cases = data.blindReviews.rows.filter(r => r.arm === arm);
    lines.push('| ' + [titles[arm], ...['control', 'fault'].map(v => cases.find(r => r.version === v).finding)].join(' | ') + ' |');
  }
  lines.push('', '[Measurements, exit codes, failed checks, quality components and hashes](scb-results.json) · [Local coding and numerical queue results](REPORT.md) · [Pinned public problems](https://github.com/gabeorlanski/scb-problems/tree/' + spec.catalog + ')');
  return lines.join('\n') + '\n';
}

module.exports = { checkpointTable, confirmedRegressions, equalOutcomes, footprint, gradeReplay, ledger, median, missedChecks, pairedEffects, replaySample, reviewFinding, summary, testNames, transitions };
async function main() {
  const all = process.argv.includes('--replay-all');
  if (all || process.argv.includes('--replay')) await replay(collect().rows, all);
  const data = collect();
  fs.writeFileSync(path.join(__dirname, 'scb-results.json'), JSON.stringify(data, null, 2) + '\n');
  fs.writeFileSync(path.join(__dirname, 'SLOPCODE.md'), report(data));
  console.log(data.rows.length + ' official receipts, ' + data.matchedBlocks + ' fully graded and metered matched blocks.');
}
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
