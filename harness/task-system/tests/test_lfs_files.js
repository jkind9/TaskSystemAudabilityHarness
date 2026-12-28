'use strict';
// Git LFS commits hold a small pointer where the checkout holds the real file. An unchanged LFS file
// must not count as a change at begin or finish, and one whose size changed must.
// Run: node --test task-system/tests/test_lfs_files.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const CHECKS = path.resolve(__dirname, '..', '..', 'checks');
const { capture, load } = require(path.join(CHECKS, 'baseline.cjs'));
const { runChecks } = require(path.join(CHECKS, 'run.cjs'));

const pointer = size => 'version https://git-lfs.github.com/spec/v1\noid sha256:' + 'a'.repeat(64) + '\nsize ' + size + '\n';

/** A repository whose commit holds two pointers of 5,000 bytes; grown.bin is one byte longer on disk. */
function lfsRepo(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-lfs-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', ['-c', 'core.autocrlf=false', '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args], { cwd: root, stdio: 'pipe' });
  git('init', '-q');
  for (const name of ['same.bin', 'grown.bin']) fs.writeFileSync(path.join(root, name), pointer(5000));
  git('add', '.');
  git('commit', '-qm', 'base');
  fs.writeFileSync(path.join(root, 'same.bin'), Buffer.alloc(5000));
  fs.writeFileSync(path.join(root, 'grown.bin'), Buffer.alloc(5001));
  return root;
}

test('begin saves only the LFS file whose size differs from its pointer', t => {
  const root = lfsRepo(t);
  capture(root, '01');
  assert.deepEqual(Object.keys(load(root, '01').changed), ['grown.bin']);
});

test('finish reports only the LFS file whose size differs from its pointer', t => {
  assert.deepEqual(runChecks({ root: lfsRepo(t) }).files.map(f => f.path), ['grown.bin']);
});

test('finish reports an LFS file changed after begin', t => {
  const root = lfsRepo(t);
  capture(root, '01');
  fs.writeFileSync(path.join(root, 'same.bin'), Buffer.alloc(4999));
  assert.deepEqual(runChecks({ root, baseline: load(root, '01') }).files.map(f => f.path), ['same.bin']);
});
