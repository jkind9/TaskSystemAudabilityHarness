'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

function scratch(label) {
  const root = path.resolve('private/practical-runner');
  fs.mkdirSync(root, { recursive: true });
  return fs.mkdtempSync(path.join(root, label + '-'));
}

// Trusted public fixtures only. Node permissions do not provide worker isolation.
function child(cwd, args, program = process.execPath, expected = 0) {
  const { SystemRoot, PATH } = process.env;
  const result = spawnSync(program, args, {
    cwd, encoding: 'utf8', windowsHide: true, timeout: 5000,
    env: { SystemRoot, PATH, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: path.join(cwd, '.git', 'unused') },
  });
  if (result.error) throw result.error;
  assert.equal(result.status, expected, result.stderr);
  return result;
}

const git = (dir, ...args) => child(dir, ['-c', 'core.autocrlf=false', ...args], 'git').stdout;
const put = (dir, file, bytes) => fs.writeFileSync(path.join(dir, file), bytes);

function start() {
  const dir = scratch('edit');
  git(dir, 'init', '-q', '--template=');
  put(dir, 'app.cjs', 'console.log(process.argv[2].trim())');
  put(dir, 'notes.txt', 'base\n');
  git(dir, 'add', 'app.cjs', 'notes.txt');
  git(dir, '-c', 'user.name=Practice', '-c', 'user.email=practice@example.invalid', 'commit', '-qm', 'base');
  put(dir, 'notes.txt', 'staged\n');
  git(dir, 'add', 'notes.txt');
  put(dir, 'notes.txt', 'staged\r\ndraft\r\n');
  put(dir, 'sample.txt', 'one\ntwo\n');
  assert.equal(git(dir, 'status', '--porcelain'), 'MM notes.txt\n?? sample.txt\n');
  return dir;
}

function snapshot(dir) {
  const files = fs.readdirSync(dir).filter(f => f !== '.git');
  for (const file of files) assert.ok(fs.lstatSync(path.join(dir, file)).isFile(), 'unexpected path');
  const read = file => fs.readFileSync(path.join(dir, file));
  return {
    head: git(dir, 'rev-parse', 'HEAD'), index: git(dir, 'ls-files', '--stage'),
    bytes: Object.fromEntries(files.map(file => [file, read(file)])),
  };
}

const probes = {
  public: [['  Tea ', 'Tea']],
  first: [['  Tea   Pot  ', 'Tea Pot']],
  next: [['  Tea\tPot ', 'Tea Pot']],
};

function grade(dir, stage, tests, files) {
  const groups = stage === 'edit' ? ['public', 'first'] : ['public', 'first', 'next'];
  for (const group of groups) {
    assert.ok(tests[group].length, 'empty ' + group);
    for (const [input, expected] of tests[group]) {
      const grants = files.map(file => '--allow-fs-read=' + path.join(dir, file));
      const result = child(dir, ['--permission', ...grants, 'app.cjs', input]);
      assert.equal(result.stdout, expected + '\n', group);
    }
  }
}

function check(dir, stage, work, tests = probes, files = ['app.cjs']) {
  assert.ok(['question', 'edit', 'extend'].includes(stage));
  const before = snapshot(dir), writes = [];
  const answer = work(file => fs.readFileSync(path.join(dir, file), 'utf8'), (file, bytes) => {
    writes.push(file);
    assert.ok(path.basename(file) === file);
    put(dir, file, bytes);
  });
  const after = snapshot(dir);
  if (stage === 'question') {
    assert.deepEqual(writes, [], 'question wrote files');
    assert.deepEqual(after, before);
    return assert.equal(answer, before.bytes['sample.txt'].toString().trim().split('\n').length, 'wrong answer');
  }
  assert.ok(writes.length && writes.every(file => files.includes(file)), 'scope');
  assert.notDeepEqual(before.bytes, after.bytes, 'unchanged');
  for (const file of files) {
    delete before.bytes[file];
    delete after.bytes[file];
  }
  assert.deepEqual(after, before, 'protected state');
  grade(dir, stage, tests, files);
}

function chain(first, extension, tests, files = ['app.cjs']) {
  const dir = start();
  check(dir, 'edit', first, tests, files);
  const fresh = scratch('extend');
  fs.cpSync(dir, fresh, { recursive: true });
  assert.deepEqual(snapshot(fresh), snapshot(dir));
  check(fresh, 'extend', (_, write) => {
    const grants = files.map(file => '--allow-fs-read=' + path.join(fresh, file));
    const patch = child(fresh, ['--permission', ...grants, '-e', extension]).stdout;
    for (const [name, bytes] of Object.entries(JSON.parse(patch))) write(name, bytes);
  }, tests, files);
}

module.exports = { scratch, child, put, start, check, chain, probes };
