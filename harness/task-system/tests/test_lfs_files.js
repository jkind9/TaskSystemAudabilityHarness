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
const { capture, load, lfsUnchanged } = require(path.join(CHECKS, 'baseline.cjs'));
const { runChecks } = require(path.join(CHECKS, 'run.cjs'));

const pointer = size => 'version https://git-lfs.github.com/spec/v1\noid sha256:' + 'a'.repeat(64) + '\nsize ' + size + '\n';

/** A repository whose commit holds two pointers of 5,000 bytes; grown.bin is one byte longer on disk. */
function lfsRepo(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-lfs-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', ['-c', 'core.autocrlf=false', '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args], { cwd: root, stdio: 'pipe' });
  git('init', '-q');
  fs.writeFileSync(path.join(root, '.gitattributes'), '*.bin filter=lfs -text\n');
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

test('only a whole pointer, in a repository that uses LFS, stands for a file', t => {
  const root = lfsRepo(t), same = (attributes, committed) => lfsUnchanged(root, ['.gitattributes', 'same.bin'], n => (n === 'same.bin' ? committed : attributes))('same.bin');
  assert.equal(same('*.bin filter=lfs', pointer(5000)), true);
  assert.equal(same('*.bin text', pointer(5000)), false, 'no LFS');
  assert.equal(same('*.bin filter=lfs', '# Notes\n' + pointer(5000)), false, 'text quoting a pointer');
  assert.equal(same('*.bin filter=lfs', pointer(5000).replace(/oid.*\n/, '')), false, 'no oid');
});

test('an LFS file deleted during the check counts as changed', t => {
  const root = lfsRepo(t);
  assert.equal(lfsUnchanged(root, ['.gitattributes', 'gone.bin'], n => (n === 'gone.bin' ? pointer(5000) : 'filter=lfs'))('gone.bin'), false);
});

test('an unchanged code file kept in LFS is not reported', t => {
  const root = lfsRepo(t), text = 'x = 1\n'.repeat(900);
  const git = (...args) => execFileSync('git', ['-c', 'filter.lfs.clean=cat', '-c', 'core.autocrlf=false', '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args], { cwd: root, stdio: 'pipe' });
  fs.writeFileSync(path.join(root, 'big.js'), pointer(text.length));
  git('add', 'big.js');
  git('commit', '-qm', 'code');
  fs.writeFileSync(path.join(root, 'big.js'), text);
  capture(root, '02');
  const result = runChecks({ root, baseline: load(root, '02') });
  assert.deepEqual([result.files.map(f => f.path), result.refusals], [[], []]);
});

test('capture and finish never read the matching asset', t => {
  const root = lfsRepo(t);
  const read = fs.readFileSync;
  let reads = 0;
  t.mock.method(fs, 'readFileSync', (file, ...args) => {
    if (file === path.join(root, 'same.bin')) reads++;
    return read(file, ...args);
  });
  capture(root, '01');
  runChecks({ root, baseline: load(root, '01') });
  assert.equal(reads, 0);
});

test('a comment or an override cannot hide an ordinary file behind a pointer', t => {
  const root = lfsRepo(t);
  for (const attrs of ['# *.bin filter=lfs\n', '*.bin filter=lfs\nsame.bin -filter\n']) {
    fs.writeFileSync(path.join(root, '.gitattributes'), attrs);
    const changed = runChecks({ root }).files.map(f => f.path);
    assert.ok(changed.includes('same.bin'), attrs);
  }
});
