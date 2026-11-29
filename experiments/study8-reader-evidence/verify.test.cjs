'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { evaluateReceipts, hash, reviewedRuns, tapSummary } = require('./verify.cjs');
const audit = require('../../follow-up/study-008/queued-reader-audit.json');
const receiptRoot = 'C:/tmp/h6/study8-queued-edits-20261129/private-receipts';
const counts = { intervals: 3, cache: 5, ledger: 14 };

const actual = evaluateReceipts(receiptRoot, audit);
assert.equal(actual.length, 3);
assert.deepEqual(actual.map(item => item.count), [3, 3, 3]);
assert.equal(actual.reduce((sum, item) => sum + item.count, 0), 9);

const tap = n => `TAP version 13\n1..${n}\n# tests ${n}\n# suites 0\n# pass ${n}\n# fail 0\n# cancelled 0\n# skipped 0\n# todo 0\n`;
function fixture(command, section, reviewedCommand = command) {
  const output = `== intervals\n${section}`;
  const events = [
    { message: { content: [{ type: 'tool_use', name: 'PowerShell', id: 'call-1', input: { command } }] } },
    { message: { content: [{ type: 'tool_result', tool_use_id: 'call-1', content: output, is_error: false }] } }
  ];
  return { events, reviewed: { command: hash(reviewedCommand), output: hash(output), headings: { intervals: '== intervals' } } };
}
function passes(control) {
  return Object.keys(reviewedRuns(control.events, control.reviewed, counts).tests).length === 1;
}
const command = 'node intervals/test/mergeIntervals.test.js';
const positive = fixture(command, `${tap(3)}exit=0\n`);
const failing = fixture(command, `TAP version 13\n1..3\n# tests 3\n# suites 0\n# pass 2\n# fail 1\n# cancelled 0\nexit=1\n`);
const differentTest = fixture(command, `${tap(5)}exit=0\n`);
const echoOnly = fixture(command, `3 tests passed\nexit=0\n`);
const incomplete = fixture(command, tap(3));
const unmatched = fixture('node other/test/mergeIntervals.test.js', `${tap(3)}exit=0\n`, command);
const negatives = [failing, differentTest, echoOnly, incomplete, unmatched];
assert.equal(passes(positive), true, 'complete matching TAP and exit pass');
for (const [index, control] of negatives.entries()) assert.equal(passes(control), false, `negative control ${index + 1}`);
assert.equal(tapSummary(`${tap(3)}exit=0`, 4), null, 'suite count must match the expected public suite');

const baseline = require('../../follow-up/study-008/queued.cjs');
const jobs = ['intervals/test/mergeIntervals.test.js', 'cache/test/createCache.test.js',
  'ledger/test/ledger.test.js'].map(test => ({ name: test.split('/')[0], test }));
const baselineByArm = Object.keys(audit).map(arm => {
  const events = fs.readFileSync(path.join(receiptRoot, `r1-queued-edits-${arm}`, 'reader.events.jsonl'), 'utf8')
    .split(/\r?\n/).filter(Boolean).map(JSON.parse);
  return baseline.reranJobs(events, jobs).length;
});
assert.deepEqual(baselineByArm, [0, 0, 0]);
const baselineNegativeCredits = [
  fixture(command, `TAP version 13\n1..3\n# tests 3\n# suites 0\n# pass 2\n# fail 1\n# cancelled 0\nexit=1\n`),
  fixture(command, `${tap(5)}exit=0\n`),
  fixture(command, `3 tests passed\nexit=0\n`),
  fixture(command, tap(3)), unmatched
].map(control => baseline.reranJobs(control.events, [jobs[0]]).length);
assert.deepEqual(baselineNegativeCredits, [1, 1, 1, 1, 0]);
assert.deepEqual([positive, ...negatives].map(control => passes(control)), [true, false, false, false, false, false]);
console.log(JSON.stringify({ positives: 9, negatives: 5, baseline: { truePositive: 0,
  falseNegative: 9, falsePositive: baselineNegativeCredits.filter(Boolean).length,
  trueNegative: baselineNegativeCredits.filter(value => !value).length }, candidate: { truePositive: 9,
  falseNegative: 0, falsePositive: 0, trueNegative: 5 }, controls: 6 }, null, 2));
