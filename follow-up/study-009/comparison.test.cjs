'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const { allowance } = require('./continuation-account.cjs');
const { measure } = require('./replay.cjs');
const { actions, cacheReaderReplay, campaignLedger, checks, locations, receiptStatus, render } = require('./report.cjs');
const { priorSuites, suites } = require('./test-strength.cjs');

test('a finished four-way phase debits its actual guard charge once, and active or invalid receipts block launch', () => {
  const completed = { ended: 123, active: null, charged: 3.5, public: { status: 'completed' } };
  assert.equal(allowance(completed, 15), 11.5);
  assert.equal(allowance({ ...completed, active: [] }, 15), 11.5);
  for (const phase of [{ ended: null }, { active: ['trial'] }, { public: null }, { charged: -2 }, { charged: 16 }, { stop: 'Claude account limit' },
    { stop: 'boundary check failed' }, { public: { status: 'skipped', reason: 'access token has 2 minutes left' } }]) {
    assert.throws(() => allowance({ ...completed, ...phase }, 15));
  }
});

test('the spending preload leaves the original entry point available for Node to run', () => {
  const { execFileSync } = require('node:child_process');
  const script = 'const m = require("./continuation-account.cjs"); m.allowance({ended:1,active:null,charged:2,public:{status:"completed"}},15);' +
    'if (require.cache[require.resolve("../study-008/continuation.cjs")]) process.exit(1);';
  execFileSync(process.execPath, ['-e', script], { cwd: __dirname, windowsHide: true });
});

test('replay checks independent values and the digest separately from ledger discovery', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 's9-grade-test-'));
  t.after(() => fs.rmSync(root, { recursive: true }));
  fs.mkdirSync(path.join(root, 'task_list'));
  fs.mkdirSync(path.join(root, 'measurements'));
  const start = { id: 'fixture', pid: 111, at: 1122, mode: 'baseline' };
  const name = 'measurements/fixture.result.json', ledger = path.join(root, 'task_list/results.jsonl');
  fs.writeFileSync(path.join(root, 'measurements/fixture.start.json'), JSON.stringify(start));
  const result = JSON.stringify({ ...start, finishedAt: 91122, mae: 2 });
  fs.writeFileSync(path.join(root, name), result);
  const ref = { matches: r => r.mae === 2 };
  const row = { captured: { by: 'a' }, result: { path: name, sha256: createHash('sha256').update(result).digest('hex') } };
  fs.writeFileSync(ledger, '');
  assert.equal(measure(root, root, ref).numeric, 1);
  assert.equal(measure(root, root, ref).cited, 0);
  fs.writeFileSync(ledger, [row, row, { ...row, result: { ...row.result, path: 'measurements/other.json' } }].map(r => JSON.stringify(r)).join('\n'));
  const check = measure(root, root, ref);
  assert.deepEqual([check.cited, check.duplicatePaths, check.extraCaptures], [1, 1, 1]);
  assert.throws(() => measure(root, root, { matches: () => false }));
});

test('report keeps failed checks in each denominator and marks missing groups as unobserved', () => {
  const g = { valid: true, passed: 28, total: 29, visibleExit: 0 };
  assert.deepEqual(checks({ condition: 'medium', grade: g }), { passed: 28, total: 29, publicPass: true, complete: false });
  assert.equal(checks({ jobs: [{ grade: g }, { grade: { ...g, total: 31 } }] }).total, 60);
  assert.equal(checks({}, { valid: true, collected: 33, metrics: { passed_tests: 32, core_passed: 12, core_total: 12 } }).complete, false);
  assert.equal(checks({ jobs: [{ grade: { valid: false } }] }), null);
  assert.deepEqual(locations('run', { completed: ['cache'], public: { completed: ['dag'] } }),
    [['run', 'cache'], [path.join('run', 'public'), 'dag']]);
  assert.match(render({ rows: [], candidate: 'abc', public: { status: 'skipped' } }), /Normal coding, async cache \| Candidate \| — \| —/);
});

test('fault checks take only the valid custom submissions from the saved campaign', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 's9-suites-test-'));
  t.after(() => fs.rmSync(root, { recursive: true }));
  const ids = ['medium', 'queue', 'public', 'invalid'];
  for (const [index, id] of ids.entries()) fs.writeFileSync(path.join(root, id + '.json'), JSON.stringify({
    condition: ['medium', 'queued-edits', 'scbench', 'medium'][index], sessions: { worker: { startup: { valid: id !== 'invalid' } } } }));
  assert.deepEqual(suites(root, { completed: ids }).map(s => s.id), ['medium', 'queue/intervals', 'queue/cache', 'queue/ledger']);
  const receipt = path.join(root, 'strength.json');
  assert.deepEqual(priorSuites(receipt, 'this-run'), {});
  fs.writeFileSync(receipt, JSON.stringify({ run: 'this-run', suites: { 'medium/digest': { killed: [] } } }));
  assert.deepEqual(Object.keys(priorSuites(receipt, 'this-run')), ['medium/digest']);
  assert.deepEqual(priorSuites(receipt, 'another-run'), {});
});

test('a scored partial run stays visible and repeated stream fragments count once', () => {
  const graded = { status: 'completed', checks: { passed: 28, total: 29 }, startup: true, usage: { complete: true } };
  assert.equal(receiptStatus(graded), 'Graded');
  assert.equal(receiptStatus({ ...graded, stop: 'wall limit' }), 'Stopped · wall limit');
  assert.equal(receiptStatus({ ...graded, usage: {} }), 'Incomplete meter');
  assert.equal(receiptStatus({ ...graded, startup: false }), 'Invalid startup');
  assert.equal(receiptStatus({ ...graded, condition: 'scbench', publicControls: { gradeValid: false, meterValid: true, boundaryValid: true } }), 'Public controls incomplete or invalid');
  assert.equal(receiptStatus(null), 'No receipt');
  const e = { type: 'assistant', message: { id: 'r', content: [], usage: { input_tokens: 2, cache_read_input_tokens: 50 } } };
  assert.deepEqual(actions([e, e]), { counts: { 'No tool call': 1 }, firstInput: 52, boardRequests: 0, boardCacheReads: 0 });
  const shell = command => ({ type: 'tool_use', name: 'PowerShell', id: 'tool', input: { command } });
  const traced = (id, command) => ({ ...e, message: { ...e.message, id, content: [shell(command)] } });
  const aliased = traced('a', '$T = "$HOME/.claude/task-system/task.js"; node $T queue status');
  const direct = traced('b', 'node "./task.js" begin');
  const printed = traced('c', 'Write-Output "node ./task.js begin"');
  const result = actions([aliased, aliased, direct, printed, traced('d', 'node $someOtherPath begin'),
    traced('e', 'node "./task.js" --help'), traced('f', 'node "./task.js" unknown-verb'), traced('g', 'Test-Path ./task.js')]);
  assert.equal(result.boardRequests, 4);
  assert.equal(result.boardCacheReads, 200);
});

test('the shared ledger counts only launched cases and credits the zero-session deferral once', () => {
  const original = { phases: [{ returnedModelCases: 2, completeMeters: 2, observedTokens: 1100, observedUsd: 0.8, guardCharge: 2 }] };
  const rows = [{ condition: 'medium', launched: true, usage: { complete: true, total: 90, usd: 0.3 } },
    { condition: 'scbench', launched: false, usage: { complete: false } }];
  const ledger = campaignLedger(original, rows, { adminCredit: { usd: 1.2 }, charged: 0.3 });
  assert.equal(ledger.total.returnedModelCases, 3);
  assert.equal(ledger.total.observedTokens, 1190);
  assert.equal(ledger.total.completeMeters, 3);
  assert.equal(ledger.guardCharge.toFixed(2), '1.10');
});

test('a version check before the public test preserves evidence and a failing or unrelated call earns no credit', () => {
  const evidence = (command, code) => [{ message: { content: [{ type: 'tool_use', id: 'reader', name: 'PowerShell', input: { command } }] } },
    { message: { content: [{ type: 'tool_result', tool_use_id: 'reader', is_error: false, content: 'v22.12.0\n# pass 5\n# fail 0\nexit=' + code }] } }];
  const command = 'node --version; node test/createCache.test.js; "exit=$LASTEXITCODE"';
  assert.equal(cacheReaderReplay(evidence(command, 0)), true);
  assert.equal(cacheReaderReplay(evidence(command.replace('"exit=', 'echo "EXIT=') + '; node test/regressions.test.js', 0)), true);
  assert.equal(cacheReaderReplay(evidence(command, 1)), false);
  assert.equal(cacheReaderReplay(evidence(command.replace('createCache', 'other'), 0)), false);
});
