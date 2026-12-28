'use strict';
// Each scenario in scenarios/ is rerun and compared with its golden master in scenarios/golden/.
// A change that alters behaviour shows up here as a diff. To accept one, rewrite the golden master
// with `node task-system/tests/scenarios/run.cjs --update <name>` and review it with git diff.
// Run: node --test task-system/tests/test_scenarios.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { runScenario, names, goldenPath } = require('./scenarios/run.cjs');

for (const name of names()) {
  test('scenario ' + name + ' matches its golden master', { timeout: 120000 }, () => {
    const golden = fs.readFileSync(goldenPath(name), 'utf8').replace(/\r\n/g, '\n');
    assert.equal(runScenario(name), golden);
  });
}
