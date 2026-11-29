'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFile, execFileSync } = require('node:child_process');
const { promisify } = require('node:util');
const { materialize } = require('./deployed-source.cjs');
const { deployed } = require('../study-008/protocol.json');

test('simultaneous first readers share the deployed Git bytes, and changed input fails verification', async t => {
  const temp = fs.realpathSync(os.tmpdir()), parent = fs.mkdtempSync(path.join(temp, 'historical-replay-'));
  t.after(() => {
    if (path.dirname(fs.realpathSync(parent)) === temp) fs.rmSync(parent, { recursive: true, force: true });
  });
  const code = "console.log(require(process.argv[1]).materialize(process.argv[2]))";
  const read = () => promisify(execFile)(process.execPath, ['-e', code, require.resolve('./deployed-source.cjs'), parent], { windowsHide: true });
  const result = await Promise.all([read(), read()]);
  const root = result[0].stdout.trim();
  assert.equal(result[1].stdout.trim(), root);
  assert.deepEqual(fs.readdirSync(parent), [path.basename(path.dirname(root))]);
  const relative = 'task-system/board-context.js', file = path.join(root, relative);
  const expected = execFileSync('git', ['-C', path.resolve(__dirname, '../..'), 'show', deployed + ':harness/' + relative]);
  assert.deepEqual(fs.readFileSync(file), expected);
  fs.appendFileSync(file, '\n');
  assert.throws(() => materialize(parent), /differs from its receipt/);
});

test('a Codex caller preserves the historical batching control and ownership refusals', () => {
  const stored = require('../turn-economics/batch-replay.json');
  const script = require.resolve('../turn-economics/batch-replay.cjs');
  const code = "console.log(JSON.stringify(require(process.argv[1]).run()))";
  const output = execFileSync(process.execPath, ['-e', code, script], { encoding: 'utf8', windowsHide: true,
    env: { ...process.env, CODEX_THREAD_ID: 'unrelated-codex-thread', CODEX_SESSION_ID: 'unrelated-codex-session' } });
  const runs = JSON.parse(output);
  assert.deepEqual(Object.keys(runs), Object.keys(stored));
  const steps = rows => rows.map(({ call, exit }) => [call, exit]);
  for (const name of Object.keys(stored)) assert.deepEqual(steps(runs[name]), steps(stored[name]), name);
});
