'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const child = require('node:child_process');
const { as, env, git, ok, repo } = require('./queue-fixture.js');
const { findPython } = require('../../checks/python.cjs');

const block = Array.from({ length: 7 }, (_, i) => 'const sample' + i + ' = ' + i + ';').join('\n') + '\n';
for (const [source, target, allowed] of [
  ['alpha.test.js', 'beta.test.js', true],
  ['alpha.test.js', 'beta.js', false],
  ['alpha.js', 'beta.test.js', false],
]) {
  test('finish traces a copy from ' + source + ' to ' + target, t => {
    const root = repo(t);
    fs.writeFileSync(path.join(root, source), block);
    ok(git(root, 'add', source));
    ok(git(root, 'commit', '-qm', 'original block'));
    ok(as(root, 'W', 'begin', 'Add second sample', '--files', target));
    fs.writeFileSync(path.join(root, target), block);
    ok(child.spawnSync(process.execPath, ['--check', target], { cwd: root, env, encoding: 'utf8' }));
    const close = as(root, 'W', 'finish', '--checked', 'node --check ' + target + ' -> exit 0');
    const result = allowed ? ok(close) : close.stderr;
    assert.equal(close.status === 0, allowed);
    assert.ok(result.includes(target + ':1-6 matches ' + source + ':1-6'), result);
    const state = allowed ? 'done' : 'open';
    const dir = path.join(root, 'task_list', state);
    const record = fs.readFileSync(path.join(dir, fs.readdirSync(dir)[0]), 'utf8');
    if (allowed) assert.match(record, /test-only duplicate blocks: 1/);
  });
}

test('a production match beyond three test examples still blocks', () => {
  const { newDuplicateBlocks } = require('../../checks/duplicates.cjs');
  const original = Array.from({ length: 5 }, (_, i) => ({
    path: i === 4 ? 'original.js' : i + '.test.js', text: block.replaceAll('sample', 'sample' + i),
  }));
  const copies = original.map((file, i) => ({ path: i + '-copy.test.js', before: '', after: file.text, addedRuns: [file.text.split('\n')] }));
  const result = newDuplicateBlocks(copies, original);
  assert.deepEqual([result.count, result.testOnly, result.testExamples.length], [5, 4, 3]);
  assert.equal(result.examples[0].match.file, 'original.js');
});

test('Python scores UTF-8 source through a regular input file', t => {
  const python = findPython();
  const spawn = child.spawnSync;
  let regular = false;
  t.mock.method(child, 'spawnSync', (program, args, options) => {
    if (args.at(-1)?.endsWith('complexity.py')) regular = Number.isInteger(options.stdio?.[0]) && fs.fstatSync(options.stdio[0]).isFile();
    return spawn(program, args, options);
  });
  const { functionComplexity } = require('../../checks/complexity.cjs');
  const result = functionComplexity({ 'score.py': 'def café(x):\n    return x if x else 1\n' }, { pythonExe: python });
  assert.equal(regular, true);
  if (result.method === 'approximate (python could not start)') return t.skip('Python 3 is unavailable for the AST comparison');
  assert.equal(result.method, 'python ast');
  assert.deepEqual(result.functions['score.py'], [{ name: 'café', line: 1, depth: 0 }]);
});

test('a missing temporary folder leaves the approximate score available', t => {
  const os = require('node:os');
  const absent = path.join(repo(t), 'missing');
  t.mock.method(os, 'tmpdir', () => absent);
  const result = require('../../checks/complexity.cjs').functionComplexity({ 'score.py': 'def score(x):\n    return x\n' });
  assert.equal(result.method, 'approximate (scoring input unavailable)');
  assert.equal(result.functions['score.py'][0].depth, 0);
});

test('the board lists tracked and public records without piping private names to Git', t => {
  const root = repo(t);
  const board = path.join(root, 'task_list'), folder = path.join(board, 'done');
  fs.mkdirSync(folder, { recursive: true });
  const names = ['00_public.md', '01_private [old].md', '02_private tracked.md'];
  for (const name of names) fs.writeFileSync(path.join(folder, name), '# ' + name + '\n');
  fs.appendFileSync(path.join(root, '.git', 'info', 'exclude'), '*private*\n');
  ok(git(root, 'add', '-f', 'task_list/done/' + names[2]));
  fs.mkdirSync(path.join(board, 'nested'));
  fs.writeFileSync(path.join(board, 'nested/03_record.md'), '# Nested title\n');
  const otherCommit = ok(git(root, 'rev-parse', 'HEAD')).trim();
  ok(git(root, 'update-index', '--add', '--cacheinfo', '160000,' + otherCommit + ',task_list/nested'));
  const spawn = child.spawnSync;
  t.mock.method(child, 'spawnSync', (command, args, options) => {
    if (command === 'git') assert.equal(options.stdio[0], 'ignore');
    return spawn(command, args, options);
  });
  const page = fs.readFileSync(require('../board-page.js').update(board), 'utf8');
  assert.ok(page.includes(encodeURI(names[0])) && page.includes(encodeURI(names[2])));
  assert.equal(page.includes(encodeURI(names[1])), false);
  assert.doesNotMatch(page, /in nested\//);
});

test('PowerShell and C++ extensions share the write and finish checks', t => {
  const root = repo(t);
  const { isCode } = require('../file-size.js');
  const files = ['ps1', 'psm1', 'inl', 'cc', 'hh', 'cxx', 'hxx'].map(ext => 'sample.' + ext);
  for (const name of files) fs.writeFileSync(path.join(root, name), 'value\n'.repeat(801));
  const checks = require('../../checks/run.cjs').runChecks({ root });
  assert.deepEqual(checks.overLimit.map(f => f.path), files.sort());
  assert.ok(files.every(isCode));
  assert.ok(checks.duplicates.count > 0);
});

test('finish identifies unchecked C++ even alongside scored files', t => {
  const root = repo(t);
  for (const mixed of [false, true]) {
    ok(as(root, 'W', 'begin', 'Check source', '--files', 'sum.cpp,sum.js'));
    fs.appendFileSync(path.join(root, 'sum.cpp'), 'int n = 1;\n');
    if (mixed) fs.writeFileSync(path.join(root, 'sum.js'), 'function sum(a, b) { return a + b; }\n');
    const out = ok(as(root, 'W', 'finish', '--checked', 'build -> passed'));
    assert.match(out, /C\+\+.*complexity and dead code not checked/);
  }
});

test('parallel copies stay with their owners before and after a commit', t => {
  for (const commit of [false, true]) {
    const root = repo(t);
    for (const owner of ['A', 'B']) ok(as(root, owner, 'begin', owner, '--files', owner + '.js'));
    for (const owner of ['A', 'B']) fs.writeFileSync(path.join(root, owner + '.js'), block);
    ok(as(root, 'A', 'finish', '--checked', 'inspect -> ok'));
    if (commit) {
      ok(git(root, 'add', 'A.js'));
      ok(git(root, 'commit', '-qm', 'First copy'));
    }
    ok(as(root, 'B', 'finish', '--checked', 'inspect -> ok'));
    const record = fs.readFileSync(path.join(root, 'task_list/done/01_b.md'), 'utf8');
    assert.match(record, /- B\.js \(\+7/);
    assert.doesNotMatch(record, /- A\.js/);
  }
});
