'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { deadCode, addedFindings } = require('../deadcode.cjs');
const CHECKS = path.resolve(__dirname, '..');

test('dead code: a missing tool is reported as not checked, never as zero', () => {
  const result = deadCode({ root: process.cwd(), python: [path.join(CHECKS, 'nothing.py')], javascript: [] }, { pythonExe: 'python-that-does-not-exist' });
  assert.equal(result.count, null);
  assert.match(result.note, /vulture not installed/);
});

test('unavailable dead code checks cannot report zero findings', t => {
  const cp = require('node:child_process');
  const mod = path.join(CHECKS,'deadcode.cjs');
  const input = {root:process.cwd(), python:['abc.py'], javascript:[]};
  const stub = t.mock.method(cp,'spawnSync', () => ({error:{code:'ETIMEDOUT'}}));
  delete require.cache[mod];
  const check = () => require(mod).deadCode(input, {pythonExe:'stub'});
  assert.match(check().note, /ETIMEDOUT/);
  stub.mock.mockImplementation(() => ({status:125}));
  assert.throws(check, /CLEANUP_FAILED/);
  stub.mock.mockImplementation((exe,args) => ({status:args[0] === '-c' ? 0 : 2, stdout:''}));
  assert.equal(check().count, null);
  delete require.cache[mod];
});

test('only findings on added lines count', () => {
  const files = [{ path: 'a.py', addedLines: new Set([2]) }];
  const results = [1, 2].map(line => ({ file: path.resolve('a.py'), line }));
  assert.deepEqual(addedFindings(process.cwd(), files, results), [results[1]]);
});

test('the optional command reports missing JavaScript tooling on changed files', t => {
  const { repo, env, ok } = require('../../task-system/tests/queue-fixture.js');
  const cwd = repo(t);
  require('node:fs').writeFileSync(path.join(cwd, 'change.js'), 'const unused = 3;');
  const out = require('node:child_process').spawnSync(process.execPath, [require.resolve('../deadcode.cjs')],
    { cwd, env, encoding: 'utf8', windowsHide: true });
  const report = JSON.parse(ok(out));
  assert.equal(report.count, null);
  assert.match(report.note, /knip not installed/);
});
