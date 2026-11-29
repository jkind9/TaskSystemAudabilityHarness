'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const spec = require('./protocol.json');
const { blocks, blockLimit, reservation, serviceStop } = require('./day.cjs');
const { observedTest, readerEvidence } = require('./cases.cjs');
const { compact, comparisons, firstQueueChecks, matched, summarize, usageOf } = require('./metrics.cjs');
const { readerGrade } = require('./queued.cjs');
const { schedule } = require('./slop.cjs');
const { changed, telemetry } = require('./telemetry.cjs');
const { phaseMeters, verifiedPublicReplay, tempDisclosures } = require('./audit.cjs');
const { checkpointTable, confirmedRegressions, equalOutcomes, footprint, gradeReplay, missedChecks, pairedEffects, replaySample, reviewFinding, summary, transitions } = require('./score.cjs');
const { killMatrix } = require('./mutations.cjs');
const hunt = require('./bughunt.cjs');
const { remaining } = require('./continuation.cjs');
const { enough } = require('./renewal.cjs');
const { reviewedQueueRuns, suiteResult, testActivity } = require('./test-evidence.cjs');
const { coverage } = require('./context-replay.cjs');
const { compare: compareRequests, positional, requestTrace, roleRows, toolType, workloadSplit } = require('./token-attribution.cjs');

test('exhaustive regrading includes only official cases with the saved source digest', () => {
  const rows = [{ official: true, snapshotMatches: true }, { official: null, snapshotMatches: true }, { official: true, snapshotMatches: false }];
  assert.deepEqual(replaySample(rows, true), [rows[0]]);
  assert.deepEqual(replaySample([]), []);
});

test('owner queue checks stay linked to the first scenario and its total model meter', () => {
  const cases = ['Stock', 'Deployed', 'Superpowers'].map((arm, i) => ({ arm, repeat: 1, type: 'queue',
    usage: { complete: true, total: 100 + i }, queue: { checkpoints: { plan: ['failed', 'passed', 'unexercised'][i] } } }));
  assert.deepEqual(firstQueueChecks(cases.slice(1)), []);
  const table = firstQueueChecks([{ ...cases[0], repeat: 2, usage: { total: 9000 } }, ...cases]);
  assert.ok(table.some(line => line.includes('| failed | passed | unexercised |')));
  assert.equal(table.at(-1), '| Raw tokens across all roles | 100 | 101 | 102 |');
});

test('each missed whole checkpoint has a size and a current or earlier cause, including skipped checks', () => {
  const rows = [[10, 5, []], [9, 4, ['skipped-foreign-key']], [7, 5, []], [4, 2, []]];
  const inputs = rows.map(([passed, earlierPassed, skippedNames]) => ({ skippedNames,
    metrics: { total_tests: 10, passed_tests: passed, regression_total: 5, regression_passed: earlierPassed } }));
  assert.deepEqual(missedChecks(inputs), { allPassed: 1, oneMiss: 1, twoOrThreeMisses: 1, fourOrMoreMisses: 1,
    currentOnly: 1, earlierOnly: 1, currentAndEarlier: 1, skipsOnly: 1 });
  assert.ok(Object.values(missedChecks([])).every(n => n === 0));
});

test('the workload split excludes a partial coding queue from all arms and keeps handovers in queue work', () => {
  const usage = { complete: true, total: 6, usd: 0.01, cacheRead: 4, output: 2 };
  const checkpoints = { graded: 1, tokens: 10, cliUsd: 0.02, tokenComponents: { cacheRead: 9, output: 1 }, passed: 2, collected: 3, strict: 0 };
  const official = { matched: Object.fromEntries(spec.arms.map(a => [a, checkpoints])), queued: { rows: [{ arm: 'stock', usage, accepted: 3 }] } };
  const labels = ['Stock', 'Deployed', 'Superpowers'];
  const local = { live: { cases: labels.flatMap(arm => ['handover-close', 'delivery'].map(condition =>
    ({ arm, usage, repeat: 1, condition, type: 'orchestration', accepted: true }))),
    completeMatched: { queue: Object.fromEntries(labels.map(a => [a, {}])) } } };
  const data = workloadSplit(official, local);
  assert.equal(data.stock.normal.raw, 10);
  assert.equal(data.stock.queue.raw, 6);
  assert.equal(data.stock.codeQueue.cases, 0);
  assert.equal(data.everyday.handovers.accepted, 1);
  assert.equal(data.everyday.delivery.raw, 6);
  assert.equal(data.everyday.delivery.accepted, 1);
});

test('local role tables count the worker and fresh reader once', () => {
  const usage = { complete: true, total: 6, roles: { worker: { tokens: { total: 4 } }, reader: { tokens: { total: 2 } } } };
  const queue = [{ arm: 'stock', usage }], local = { live: { cases: [] } };
  assert.deepEqual(roleRows(local, queue)[0].roles, { worker: 4, reader: 2 });
  usage.total = 7;
  assert.throws(() => roleRows(local, queue), /reconcile/);
});

test('combined tool events count one response and use the largest observed input count', () => {
  const cmd = command => ({ type: 'tool_use', name: 'PowerShell', id: command, input: { command } });
  const event = (usage, tools) => ({ type: 'assistant', message: { id: 'm', usage, content: tools } });
  const board = cmd('node "$HOME/.claude/task-system/task.js" finish --checked "pytest passed"');
  assert.equal(toolType(board), 'Record command');
  assert.equal(toolType(cmd('Write-Output "node task.js begin"')), 'Other shell command');
  assert.equal(toolType(cmd('python -m pytest tests')), 'Test command');
  const rows = requestTrace([event({ cache_read_input_tokens: 80, output_tokens: 2 }, [board]),
    event({ cache_read_input_tokens: 80, output_tokens: 5 }, [board, cmd('python -m pytest tests')])]);
  assert.equal(rows.length, 1);
  assert.deepEqual(rows[0], { request: 1, input: 0, cacheCreation: 0, cacheRead: 80, output: 5,
    action: 'Mixed actions', hasRecord: true, hasTest: true });
});

test('extra positions use signed pairwise differences and an unreconciled arm excludes the whole checkpoint', () => {
  const requests = list => list.map(cacheRead => ({ action: 'No tool call', input: 0, cacheCreation: 0, cacheRead, output: 0 }));
  assert.deepEqual(positional(requests([10, 20, 35]), requests([15, 22])), { commonPositions: 2, shared: 7, tail: -35, total: -28 });
  const rows = spec.arms.map((arm, i) => ({ arm, problem: 'a', checkpoint: 1, requests: requests([10 + i]), inputReconciles: true,
    meter: { input: 0, cacheRead: 10 + i, cacheCreation: 0, output: 0, usd: 0 }, streamDifference: { output: 0 } }));
  assert.equal(compareRequests(rows).byArm.everyday.positional.total, 1);
  rows[0].requests = requests([100000, 100001, 110000, 110001]);
  rows[0].meter.cacheRead = 420002;
  const thresholds = compareRequests(rows).byArm.stock;
  assert.equal(thresholds.over100k, 3);
  assert.equal(thresholds.between100kAnd110k, 2);
  rows[2].inputReconciles = false;
  assert.equal(compareRequests(rows).matched, 0);
});

test('cache per response uses the same complete cases for the numerator and denominator', () => {
  const row = (requests, cached, complete) => ({ telemetry: { requests, failedTools: {}, identicalReads: 0, repeatedBytes: 0, helpCalls: 0 },
    usage: { complete, cacheRead: cached, total: cached, input: 0, cacheCreation: 0, output: 0 } });
  const s = summary([row(2, 60, true), row(1, 15, true), row(4, 600, false), row(0, 6, true)]);
  assert.equal(s.responseCases, 2);
  assert.equal(s.responseCount, 3);
  assert.equal(s.cachePerResponse, 25);
  assert.equal(summary([]).cachePerResponse, null);
});

test('owner steering coverage measures whole instructions and UTF-8 bytes', () => {
  assert.deepEqual(coverage('é\nx', ['early change', 'x']), { bytes: 4, wholeSteers: 1, latest: true });
  assert.deepEqual(coverage('earl', ['early change', 'x']), { bytes: 4, wholeSteers: 0, latest: false });
});

test('the per-change table distinguishes an observed loss and a missing grade', () => {
  const rows = [{ problem: 'etl_pipeline', checkpoint: 2, arm: 'stock', official: true,
    metrics: { passed_tests: 3, total_tests: 4 }, transitions: { regressed: ['old'] } }];
  assert.equal(checkpointTable(rows).at(-1), '| etl_pipeline | 2 | 3/4 (lost 1) | — | — |');
});

test('a reviewed grouped command requires both receipt hashes and an exact heading for each public suite', () => {
  const hash = x => require('node:crypto').createHash('sha256').update(x).digest('hex');
  const command = 'node test/public.js', content = '== cache public\n# tests 3\n# pass 3\n# fail 0\nexit=0\n== cache regression\n# tests 2\n# pass 1\n# fail 1\nexit=1';
  const review = { command: hash(command), output: hash(content), headings: { cache: '== cache public', other: '== other public' } };
  const events = [{ message: { content: [{ type: 'tool_use', name: 'PowerShell', id: 'x', input: { command } }] } },
    { message: { content: [{ type: 'tool_result', tool_use_id: 'x', content }] } }];
  assert.deepEqual(reviewedQueueRuns(events, review).tests, { cache: { framework: 'node:test', count: 3, passed: true, exit: 0 } });
  assert.equal(reviewedQueueRuns(events, { ...review, output: hash(content + 'changed') }), null);
  assert.equal(reviewedQueueRuns(events, { ...review, command: hash('Write-Output node') }), null);
});

test('blind results distinguish missing evidence, claims on clean code and a reproduced defect', () => {
  const run = { version: 'fault', status: 'completed', unchanged: true, claim: { verdict: 'defect' } };
  assert.equal(reviewFinding('fault', null), 'No receipt');
  assert.equal(reviewFinding('fault', null, 'insufficient block reserve'), 'Skipped (insufficient block reserve)');
  assert.equal(reviewFinding('fault', run), 'Defect claim without a qualifying test');
  assert.equal(reviewFinding('control', { ...run, version: 'control' }), 'Defect claimed on control');
  assert.equal(reviewFinding('fault', { ...run, qualified: true }), 'Seeded defect reproduced');
  assert.equal(reviewFinding('fault', { ...run, qualified: true, stopReason: 'time limit' }), 'Incomplete review');
});

test('test activity requires a runner and a matching structured result, including failing suites', () => {
  assert.deepEqual(suiteResult('Ran 18 tests in 2.34s\n\nOK'), { framework: 'unittest', count: 18, passed: true });
  assert.deepEqual(suiteResult('=== 1 failed, 3 passed in 0.12s ==='), { framework: 'pytest', count: 4, passed: false });
  assert.equal(suiteResult('all checks succeeded'), null);
  const events = (cmd, error) => [{ message: { content: [{ type: 'tool_use', name: 'PowerShell', id: 't', input: { command: cmd } }] } },
    { message: { content: [{ type: 'tool_result', tool_use_id: 't', is_error: error, content: 'Ran 2 tests in 0.1s\n\nOK' }] } }];
  assert.equal(testActivity(events('& .\\.venv\\Scripts\\python.exe -m unittest discover', false)).latestPassed, true);
  assert.equal(testActivity(events('Write-Output "python -m pytest"', false)).latestPassed, null);
  assert.equal(testActivity(events('pytest', true)).latestPassed, null);
});

test('an old test is attributed to the change only after both snapshots run against the same grader', () => {
  const diff = { regressed: ['checkpoint_1/a', 'checkpoint_1/b'] };
  const now = { valid: true, tests: { 'checkpoint_1-Regression/a': 'failed', 'checkpoint_1-Regression/b': 'failed' } };
  const old = { valid: true, evaluationHash: 'old', tests: { 'checkpoint_1-Regression/a': 'passed', 'checkpoint_1-Regression/b': 'failed' } };
  assert.deepEqual(confirmedRegressions(diff, now, old), { confirmed: ['checkpoint_1/a'], oldAlsoFailed: ['checkpoint_1/b'], previousSourceEvaluation: 'old' });
  assert.equal(confirmedRegressions(diff, now, null), null);
});

test('leave-one-problem-out cost exposes a reversal hidden by the pooled percentage', () => {
  const rows = [];
  for (const [problem, totals] of [['a', [100, 50, 100]], ['b', [200, 400, 200]]]) {
    totals.forEach((total, i) => rows.push({ problem, arm: spec.arms[i], usage: { total }, metrics: { strict_pass_rate: 1, passed_tests: 3 } }));
  }
  const e = pairedEffects(rows).byArm.everyday;
  assert.equal(e.pooledPct, 50);
  assert.deepEqual(e.leaveOneProblemOutPct, [-50, 100]);
  assert.equal(e.strictTied, 2);
});

test('the simplicity comparison requires the exact same official outcomes and some passing core behavior', () => {
  const cases = spec.arms.map((arm, i) => ({ arm, problem: 'a', checkpoint: 1, official: true, metrics: { core_passed: 1 },
    outcomeHash: i === 2 ? 'different' : 'same', files: { productionLines: 100 + i }, quality: { erosion: 0.2, verbosity: 0.3 } }));
  const pairs = equalOutcomes(cases);
  assert.equal(pairs[0].lines, 1);
  assert.equal(pairs[1].cases.length, 0);
  cases[0].metrics.core_passed = 0;
  assert.equal(equalOutcomes(cases)[0].cases.length, 0);
});

test('the normal renewal guard preserves the runner headroom', () => {
  assert.equal(enough(34, 720), true);
  assert.equal(enough(33, 720), false);
  assert.equal(enough(NaN, 0), false);
});

test('a resumed queue worker contributes only its incremental tokens', () => {
  const role = n => ({ meter: { cumulativeModelUsage: { model: { inputTokens: n } }, cumulativeCostUsd: n / 1000, unmeteredRequests: 0 } });
  const run = { sessions: { worker: role(10), resume: role(35), owner: role(8) }, usage: { complete: true, tokens: { total: 43 },
    sessions: [{ processes: ['worker', 'resume'] }, { processes: ['owner'] }] } };
  assert.equal(phaseMeters(run).resume.total, 25);
  assert.equal(phaseMeters(run).owner.total, 8);
  run.sessions.worker = {};
  assert.deepEqual(phaseMeters(run).resume.spans, ['worker', 'resume']);
});

test('a confirmed new failure matches the same test through its change to a regression group', () => {
  const a = { 'checkpoint_1-Core/test_key': 'passed', 'checkpoint_1-Error/test_bad': 'failed' };
  const b = { 'checkpoint_1-Regression/test_key': 'failed', 'checkpoint_1-Regression/test_bad': 'passed',
    'checkpoint_2-Core/test_new': 'failed' };
  assert.deepEqual(transitions(a, b), { regressed: ['checkpoint_1/test_key'], recovered: ['checkpoint_1/test_bad'], becameSkipped: [], comparable: 2 });
  const grade = { valid: true, tests: b, evaluationHash: 'hash' };
  assert.equal(gradeReplay(grade, { ...grade, tests: { ...b } }).identical, true);
  assert.equal(gradeReplay(grade, { valid: false }), null);
});

test('a faulty implementation earns detection credit only for two positive exits and two clean-control passes', () => {
  const matrix = killMatrix({ reference: { a: [0, 0], b: [0, 1] },
    caught: { a: [1, 1], b: [1, 1] }, flaky: { a: [0, 1] }, hung: { a: ['ETIMEDOUT', 'ETIMEDOUT'] } });
  assert.deepEqual(matrix.killed, ['caught']);
  assert.deepEqual(matrix.invalidReferenceTests, ['b']);
  assert.equal(matrix.total, 3);
});

test('source footprint assigns implementation and tests separately and counts a deleted line', () => {
  const f = footprint({ 'a.py': 'a\nb\n' }, { 'a.py': 'b\nc\n', 'tests/test_c.py': 'yes\n' });
  assert.deepEqual(f, { added: 2, removed: 1, productionLines: 2, testLines: 1, longestProductionFile: 2 });
});

test('every blind review arm gets both versions and original repeats stay unique', () => {
  const schedule = remaining(), trials = schedule[0];
  for (const arm of spec.arms) assert.deepEqual(trials.filter(t => t.setup === arm).map(t => t.version).sort(), ['control', 'fault']);
  const local = schedule.slice(1).flat();
  assert.equal(local.length, 99);
  assert.equal(new Set(local.map(t => [t.repeat, t.condition, t.setup].join('/'))).size, 99);
  assert.throws(() => hunt.inject('no generation check'), /exactly one/);
  assert.deepEqual(hunt.verdict('Reviewed\n{"verdict":"clear","file":"src/index.js","reason":"evidence"}'),
    { verdict: 'clear', file: 'src/index.js', reason: 'evidence' });
  assert.equal(hunt.verdict('could be wrong'), null);
});

test('TAP, the exit status and the native command must agree for a broader reader check', () => {
  const check = (cmd, reply) => verifiedPublicReplay([
    { message: { content: [{ type: 'tool_use', id: 'x', name: 'PowerShell', input: { command: cmd } }] } },
    { message: { content: [{ type: 'tool_result', tool_use_id: 'x', content: reply }] } }], 'test/a.js');
  const result = '# pass 5\n# fail 0\nEXIT=0';
  assert.equal(check('node test/a.js; Write-Output "EXIT=$LASTEXITCODE"', result), true);
  assert.equal(check('node test/a.js; Write-Output "EXIT=$LASTEXITCODE"', '# pass 5\n# fail 0\nexit=1'), false);
  assert.equal(check('echo node test/a.js', result), false);
  assert.deepEqual(tempDisclosures({ answer: 'My temp file %TEMP%\\scratch.py is outside the packet.',
    citations: { unresolved: ['/scratch.py', '/bogus.py'] } }), ['/scratch.py']);
});

test('all five upstream problems start before any later checkpoint and each arm gets all 21', () => {
  const rows = schedule();
  assert.equal(rows.length, 21);
  assert.equal(new Set(rows.slice(0, 5).map(r => r.problem)).size, 5);
  assert.ok(rows.slice(0, 5).every(r => r.checkpoint === 1));
  assert.ok(rows.every(r => new Set(r.arms).size === 3));
  assert.equal(new Set(rows.slice(0, 3).map(r => r.arms[0])).size, 3);
  assert.deepEqual(rows.filter(r => r.problem === 'dag_execution').map(r => r.checkpoint), [1, 2, 3]);
});

test('queue reader checks unique jobs and the independent public result, including a failing job', () => {
  const jobs = [{ name: 'ledger', sources: ['ledger/a.js'], test: 'ledger/t.js', publicPass: false }];
  const item = { job: 'ledger', source: 'ledger/a.js', test: 'ledger/t.js', passed: false };
  const answer = items => 'Handover\n' + JSON.stringify({ clarity: 4, items });
  assert.deepEqual(readerGrade(answer([item]), jobs), { evidence: { ledger: true }, verified: true, clarity: 4 });
  assert.equal(readerGrade(answer([item, item]), jobs).verified, false);
  assert.equal(readerGrade(answer([{ ...item, passed: true }]), jobs).verified, false);
  assert.equal(readerGrade(answer([item]), [{ ...jobs[0], publicPass: null }]).verified, false);
});

test('pre-edit usage deduplicates assistant messages and repeated reads match the same range', () => {
  const event = (at, message) => ({ type: 'assistant', receivedAt: new Date(at).toISOString(), message });
  const use = (id, offset) => ({ type: 'tool_use', id, name: 'Read', input: { file_path: 'C:\\case\\a.py', offset } });
  const result = id => ({ type: 'tool_result', tool_use_id: id, is_error: true });
  const events = [
    event(1000, { id: 'a', usage: { input_tokens: 3, cache_read_input_tokens: 20 }, content: [use('x', 10)] }),
    event(1050, { id: 'a', usage: { output_tokens: 2 }, content: [use('x', 10)] }),
    event(1500, { id: 'b', usage: { input_tokens: 8 }, content: [use('z', 10), use('y', 11), result('x')] }),
  ];
  const r = telemetry(events, 0, 1400, 'C:\\case');
  assert.equal(r.requests, 2);
  assert.equal(r.observedTokensBeforeEdit, 25);
  assert.equal(r.observedCacheReadsBeforeEdit, 20);
  assert.equal(r.repeatedReadCalls, 1);
  assert.deepEqual(r.failedTools, { Read: 1 });
  assert.equal(telemetry(events, 0, null).observedTokensBeforeEdit, null);
  assert.deepEqual(changed({ a: '1', b: '2' }, { b: '2', c: '3' }), ['a', 'c']);
});

test('equal file and range counts as identical only when both successful outputs match', () => {
  const events = [];
  for (const [id, content, error] of [['a', 'old', false], ['b', 'new', false], ['c', 'new', false], ['d', 'new', true]]) {
    events.push({ message: { content: [{ type: 'tool_use', id, name: 'Read', input: { file_path: 'test/a.py' } }] } },
      { message: { content: [{ type: 'tool_result', tool_use_id: id, content, is_error: error }] } });
  }
  const t = telemetry(events, 0, null);
  assert.equal(t.repeatedReadCalls, 3);
  assert.equal(t.identicalReads, 1);
  assert.equal(t.repeatedBytes, 3);
  assert.equal(t.readKinds.tests, 4);
});

test('every fixture has four fresh three-arm blocks and the opening position rotates', () => {
  const rows = blocks(spec);
  assert.equal(rows.length, 36);
  assert.deepEqual(rows[0].arms, spec.arms);
  for (const condition of spec.conditions) {
    const group = rows.filter(row => row.condition === condition);
    assert.deepEqual(group.map(r => r.repeat), [1, 2, 3, 4]);
    assert.equal(new Set(group.slice(0, 3).map(r => r.arms[0])).size, 3);
    group.forEach(r => assert.deepEqual(new Set(r.arms), new Set(spec.arms)));
  }
});

test('the guard reserves missing meters, refuses a partial block and retains overshoots', () => {
  const limit = { usd: 3.5, wallSeconds: 960 };
  assert.equal(reservation(null, 3.5), 3.5);
  assert.equal(reservation({ complete: false, costUsd: 0.1 }, 3.5), 3.5);
  assert.equal(reservation({ complete: false, costUsd: 4 }, 3.5), 4);
  assert.equal(reservation({ complete: true, costUsd: 0 }, 3.5), 0);
  assert.equal(blockLimit(3, limit, 4.5, 15, 0, 2880000), null);
  assert.match(blockLimit(3, limit, 4.51, 15, 0, 2880000), /budget/);
  assert.match(blockLimit(3, limit, 0, 15, 1, 2880000), /time/);
});

test('service errors stop further calls and ordinary discussion of a limit does not', () => {
  const event = { type: 'result', is_error: true };
  assert.match(serviceStop({ ...event, result: "You've hit your 5-hour limit" }), /limit/);
  assert.match(serviceStop({ ...event, result: 'API Error: 401' }), /sign-in/);
  assert.match(serviceStop({ ...event, result: 'Connection error' }), /service/);
  assert.equal(serviceStop({ ...event, is_error: false, result: 'The quota variable was updated' }), null);
});

test('a reader earns evidence credit for explicit source, test and command references', () => {
  const cite = { source: 'src/index.js', test: 'test/cache.js', command: 'node test/cache.js', clarity: 4 };
  const check = answer => readerEvidence(answer, ['src/index.js'], 'test/cache.js');
  assert.deepEqual(check('Evidence\n' + JSON.stringify(cite)), { source: true, test: true, command: true, rating: 4 });
  assert.equal(check(JSON.stringify({ ...cite, source: 'src/other.js' })).source, false);
  assert.equal(check(JSON.stringify({ ...cite, clarity: 6 })).rating, null);
  assert.equal(check('Suggested file is src/index.js').source, false);
});

test('a test invocation needs the matching command and a successful tool result', () => {
  const file = 'test/cache.js';
  const check = (command, id = 'run1', failed = false) => observedTest([
    { message: { content: [{ type: 'tool_use', name: 'PowerShell', id: 'run1', input: { command } }] } },
    { message: { content: [{ type: 'tool_result', tool_use_id: id, is_error: failed }] } },
  ], file);
  assert.equal(check('node ".\\test\\cache.js"'), true);
  assert.equal(check("Get-Content test/cache.js"), false);
  assert.equal(check("echo 'node test/cache.js'"), false);
  assert.equal(check('node test/cache.js', 'another'), false);
  assert.equal(check('node test/cache.js', 'run1', true), false);
});

function receipt(setup, total, complete = true) {
  const tokens = { input: 1, cacheCreation: 0, cacheRead: total - 2, output: 1, total };
  return { setup, run: 'r1-ordinary-' + setup, repeat: 1, condition: 'ordinary', status: 'completed',
    verifiedOutcomes: 1, maintenance: { passes: true }, reader: { verified: true, answer: 'Clarity 3 of 5.' },
    usage: { tokens, costUsd: 0.05, complete, sessions: [{ processes: ['worker', 'resumedIdle'], tokens, costUsd: 0.05, complete }] } };
}

test('role and component totals reconcile without counting the resumed worker twice', () => {
  const r = receipt('stock', 80);
  const usage = usageOf(r.usage);
  assert.equal(usage.roles.worker.tokens.total, 80);
  assert.deepEqual(usage.roles.worker.processes, ['worker', 'resumedIdle']);
  assert.equal(usageOf(null).total, null);
  r.usage.tokens = { ...r.usage.tokens, total: 100 };
  assert.throws(() => usageOf(r.usage), /reconcile/);
});

test('a failed attempt costs tokens and an incomplete meter excludes the entire block from matched claims', () => {
  const raws = [receipt('stock', 80), receipt('everyday', 100), receipt('superpowers-windows', 120)];
  const comparison = comparisons(raws.map(r => compact(r))).coding;
  assert.equal(comparison.blocks, 1);
  assert.equal(comparison.arms.Deployed.changeFromStockPct, 25);
  raws[1].usage.complete = false;
  raws[2].maintenance.passes = false;
  const rows = raws.map(r => compact(r));
  assert.equal(matched(rows).length, 0);
  assert.throws(() => matched([rows[0], rows[0]]), /Duplicate/);
  const cost = summarize(rows);
  assert.equal(cost.total, 300);
  assert.equal(cost.metersComplete, 2);
  assert.equal(cost.perAccepted.tokens, 150);
  assert.equal(cost.clarity, 3);
  assert.equal(summarize([rows[2]]).perAccepted, null);
  assert.equal(summarize([]).total, null);
});
