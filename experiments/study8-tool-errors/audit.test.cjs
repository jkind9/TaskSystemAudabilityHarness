'use strict';
const assert = require('node:assert/strict');
const { audit, classify, isTestCommand, powerShellFilesystemError, testFailed, testKey } = require('./audit.cjs');

const command = 'python -m pytest tests/test_parser.py';
const failedTest = { index: 1, name: 'PowerShell', command, testKey: testKey(command),
  output: '1 failed, 4 passed', isError: true };
const passedRetry = { index: 2, name: 'PowerShell', command: 'PowerShell wrapper; python -m pytest tests/test_parser.py',
  testKey: testKey(command), output: '5 passed', isError: false };
assert.equal(isTestCommand(command), true);
assert.equal(testFailed(failedTest.output), true);
assert.equal(classify(failedTest, [failedTest, passedRetry]), 'test-failed-then-same-test-passed');
assert.equal(powerShellFilesystemError('FullyQualifiedErrorId : PathNotFound,Microsoft.PowerShell.Commands.GetContentCommand'),
  'powershell-path-not-found');
assert.equal(powerShellFilesystemError('FullyQualifiedErrorId : System.UnauthorizedAccessException,Microsoft.PowerShell.Commands.RemoveItemCommand'),
  'powershell-access-denied');
assert.equal(classify({ index: 0, name: 'PowerShell', command: 'Get-Content absent.txt', testKey: null,
  output: 'FullyQualifiedErrorId : PathNotFound,Microsoft.PowerShell.Commands.GetContentCommand', isError: true }, []),
  'powershell-path-not-found');
assert.equal(classify({ index: 0, name: 'Read', command: '', testKey: null,
  output: 'operation failed', isError: true }, []), 'unclassified');
const report = audit();
assert.equal(report.sample.problemCheckpoints, 10);
assert.equal(report.transcripts.length, 30);
assert.equal(report.telemetryMismatches, 0);
console.log(JSON.stringify({ synthetic: 3, audited: report.sample.transcripts,
  toolErrors: report.totalErrors, byTool: report.byTool, byReason: report.byReason,
  byArm: report.byArm, telemetryMismatches: report.telemetryMismatches }, null, 2));
