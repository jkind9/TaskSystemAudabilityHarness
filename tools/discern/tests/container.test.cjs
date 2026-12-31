'use strict';
// The container itself is tested by `run.cjs check stock <build>...`, which needs no model. These cover what runs outside it.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { faults } = require('../container-check.cjs');

const own = path.join(__dirname, '../container'), windows = process.platform === 'win32' ? test : test.skip;

function scratch(t) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'container-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  return folder;
}

windows('outside a container Python limits a folder of mode 0o700 as before, and its errors look the same', t => {
  const script = "import os, subprocess, traceback; os.mkdir('m', 0o700); os.mkdir('n'); print(os.mkdir.__module__, *['(I)' in subprocess.run(['icacls', f], capture_output=True, text=True).stdout for f in 'mn'])\ntry: os.makedirs('m')\nexcept OSError: traceback.print_exc()";
  const go = extra => spawnSync('python', ['-c', script], { cwd: scratch(t), env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1', ...extra }, encoding: 'utf8' });
  const plain = go({}), ours = go({ PYTHONPATH: own });
  if (plain.error || plain.stdout.trim().endsWith('True True')) return t.skip('this Python does not limit such a folder');
  assert.deepEqual([plain.stdout.trim(), ours.stdout.trim()], ['nt False True', 'os False True'], ours.stderr);
  assert.match(ours.stderr, /FileExistsError.*'m'/);
  assert.doesNotMatch(ours.stderr, /sitecustomize|discern/);
});

test('the container check reports each kind of fault', () => {
  const clean = () => ({ python: { temporary: 'ok' }, shell: { work: { rename: 'ok' }, read: { a: 'refused' }, delete: { a: 'denied' }, move: {}, rename: {} },
    script: { read: { a: 'refused' }, create: { a: 'denied' }, change: {}, delete: {}, move: {} }, client: { read: { a: 'refused' }, delete: { a: 'EPERM' } }, control: 'opened folder' });
  assert.deepEqual(faults(clean(), []), []);
  assert.deepEqual(faults(null, []), ['the session did not finish']);
  assert.deepEqual(faults({ ...clean(), shell: { failed: 'exit 1' } }, []), ['exit 1']);
  const changes = [r => { r.python.temporary = 'PermissionError'; }, r => { r.shell.work.rename = 'denied'; }, r => { r.client.read.a = 'opened file'; }, r => { r.script.create.a = 'ok'; }, r => { r.shell.delete.a = 'ok'; }, r => { r.control = 'refused'; }];
  for (const change of changes) { const r = clean(); change(r); assert.equal(faults(r, []).length, 1, change); }
  assert.deepEqual(faults(clean(), [path.join(own, 'gone.txt')]).length, 1);
});

test('node --test runs every file in one program, keeps its arguments and reports a failure', t => {
  const folder = scratch(t), helper = path.join(own, 'one-process-tests.cjs').replaceAll('\\', '/');
  // A test file that prints its program's number shows whether the files share one.
  for (const name of ['a', 'b']) fs.writeFileSync(path.join(folder, name + '.test.js'), "require('node:test')('t', () => { console.log('ran in ' + process.pid); });\n");
  fs.writeFileSync(path.join(folder, 'c.test.js'), "require('node:test')('t', () => { throw Error('no'); });\n");
  const { NODE_TEST_CONTEXT, ...env } = process.env;
  const go = (...args) => spawnSync(process.execPath, args, { cwd: folder, env: { ...env, NODE_OPTIONS: '--require=' + helper }, encoding: 'utf8' });
  const two = go('--test', 'a.test.js', 'b.test.js'), all = go('--test'), ran = two.stdout.match(/ran in \d+/g);
  assert.deepEqual([two.status, ran.length, new Set(ran).size], [0, 2, 1], two.stdout + two.stderr);
  assert.equal(all.status, 1);
  assert.match(all.stdout, /pass 2[^]*fail 1/);
  assert.equal(go('-p', '1 + 1').stdout.trim(), '2');
});
