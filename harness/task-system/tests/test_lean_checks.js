'use strict';
// End-of-task checks used by the lean profile's `task.js finish`. Each check is tested firing and
// staying quiet. Run: node --test task-system/tests/test_lean_checks.js
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const CHECKS = path.resolve(__dirname, '..', '..', 'checks');
const { newDuplicateBlocks } = require(path.join(CHECKS, 'duplicates.cjs'));
const { functionComplexity, complexityShare } = require(path.join(CHECKS, 'complexity.cjs'));
const { prosePatterns } = require(path.join(CHECKS, 'prose.cjs'));
const { deadCode } = require(path.join(CHECKS, 'deadcode.cjs'));

const block = n => Array.from({ length: n }, (_, i) => '  total = total + values[' + i + ']');

const text = lines => lines.join('\n') + '\n';

test('duplicates: a 6-line block pasted twice counts once, as one block', () => {
  const lines = [...block(8), 'print(total)', ...block(8)];
  const found = newDuplicateBlocks([{ path: 'a.py', before: '', after: text(lines), addedRuns: [lines] }]);
  assert.equal(found.count, 1);
  assert.equal(found.examples[0].file, 'a.py');
});

test('duplicates: an added block copied from existing code counts', () => {
  const found = newDuplicateBlocks([{ path: 'b.py', before: text(block(6)), after: text([...block(6), ...block(6)]), addedRuns: [block(6)] }]);
  assert.equal(found.count, 1);
});

test('duplicates: 5 repeated lines, blank or bracket-only lines do not count', () => {
  const runs = [[...block(5), 'x = 1', ...block(5)], ['}', '', ')', '}', '', ')', '}', '', ')', '}', '', ')']];
  const quiet = newDuplicateBlocks([{ path: 'c.py', before: '', after: text(runs.flat()), addedRuns: runs }]);
  assert.equal(quiet.count, 0);
});

test('duplicates: code moved into a new function does not count; a copy left behind does', () => {
  const body = block(7);
  const before = text(['def set_up(a):', ...body, '    return a']);
  const moved = text(['def start(a):', ...body, '    return a', '', 'def set_up(a):', '    return start(a)']);
  assert.equal(newDuplicateBlocks([{ path: 'd.py', before, after: moved, addedRuns: [['def start(a):', ...body]] }]).count, 0);
  const copied = text(['def start(a):', ...body, '', 'def set_up(a):', ...body, '    return a']);
  assert.equal(newDuplicateBlocks([{ path: 'd.py', before, after: copied, addedRuns: [['def start(a):', ...body, '']] }]).count, 1);
});

test('duplicates: copies are counted across the whole tree, not only the changed files', () => {
  const body = block(7);
  const tree = [{ path: 'old.py', text: text(['def f(values):', ...body]) }, { path: 'a.py', text: text(['def f(values):', ...body]) }];
  const added = { path: 'new.py', before: '', after: text(['def g(values):', ...body]), addedRuns: [['def g(values):', ...body]] };
  assert.equal(newDuplicateBlocks([added], [tree[0]]).count, 1, 'a copy of an untouched file');
  const emptied = { path: 'a.py', before: tree[1].text, after: 'from new import g\n', addedRuns: [['from new import g']] };
  assert.equal(newDuplicateBlocks([added, emptied], tree).count, 0, 'moved out of a.py: old.py and new.py hold 2 copies, as before');
  assert.equal(newDuplicateBlocks([{ path: 'n.py', before: '', after: text(Array(7).fill('x = 1')), addedRuns: [Array(7).fill('x = 1')] }]).count, 0, '7 identical lines overlap themselves: one copy');
});

test('complexity: python functions get McCabe-style scores; share counts only those over 10', () => {
  const branches = Array.from({ length: 11 }, (_, i) => '    if x == ' + i + ':\n        return ' + i).join('\n');
  const source = 'def simple(x):\n    return x\n\ndef branchy(x):\n' + branches + '\n    return -1\n';
  const scores = functionComplexity({ 'm.py': source });
  assert.equal(scores.ok, true, scores.reason);
  const byName = Object.fromEntries(scores.functions['m.py'].map(f => [f.name, f.cc]));
  assert.equal(byName.simple, 1);
  assert.equal(byName.branchy, 12);
  assert.equal(complexityShare(scores.functions), 12 / 13);
});

test('complexity: python source with non-ASCII text is scored (stdin read as UTF-8, not the Windows code page)', () => {
  const scores = functionComplexity({ 'u.py': 'def f(x):\n    return "名字" if x else "é"\n' });
  assert.equal(scores.ok, true, scores.reason);
  assert.deepEqual(scores.functions['u.py'].map(f => [f.name, f.cc]), [['f', 2]]);
});

test('complexity: no function over 10 gives a share of 0, and no functions gives null', () => {
  const scores = functionComplexity({ 'q.py': 'def f(a):\n    return a and a\n', 'empty.py': 'X = 1\n' });
  assert.equal(complexityShare(scores.functions), 0);
  assert.equal(complexityShare({ 'empty.py': [] }), null);
});

test('complexity: javascript functions are scored approximately', () => {
  const js = 'function f(a) {\n  if (a) return 1;\n  for (const x of a) { if (x && a) return 2; }\n  return 0;\n}\nconst g = (b) => {\n  return b;\n};\n';
  const scores = functionComplexity({ 'f.js': js });
  const byName = Object.fromEntries(scores.functions['f.js'].map(f => [f.name, f.cc]));
  assert.equal(byName.f, 5);
  assert.equal(byName.g, 1);
});

test('prose: a banned word is a hit, the same word in quotes or backticks is not', () => {
  assert.equal(prosePatterns('We leverage the cache.').hits.length, 1);
  assert.equal(prosePatterns('The checker flags "leverage" and `leverage` as examples.').hits.length, 0);
});

test('prose: contrast cliche, three same openings, one-line closer and bold labels fire', () => {
  const kinds = text => prosePatterns(text).hits.map(h => h.pattern);
  assert.deepEqual(kinds("It's not a cache, it's a ledger of reads."), ['contrast']);
  assert.deepEqual(kinds('Tests run first. Tests run fast. Tests run often.'), ['same-opening']);
  assert.deepEqual(kinds('The storage keeps a version marker and old files load.\n\nThat changes everything.'), ['one-line-closer']);
  assert.deepEqual(kinds('- **Speed:** fast\n- **Size:** small\n- **Cost:** low\n'), ['bold-labels']);
});

test('prose: near misses stay quiet', () => {
  const quiet = text => prosePatterns(text).hits.length;
  assert.equal(quiet('It is not cached, so the second read hits the disk.'), 0);
  assert.equal(quiet('Tests run first. Then the build runs. Tests run again at the end.'), 0);
  assert.equal(quiet('Old files load unchanged; tested by test_read_old_format with 3 fixtures.'), 0);
  assert.equal(quiet('- **Speed:** fast\n- Size: small\n- Cost: low\n'), 0);
  assert.equal(prosePatterns('one two three').words, 3);
});

test('python lookup: the first name that runs Python 3, else the first name', () => {
  const { findPython } = require(path.join(CHECKS, 'python.cjs'));
  const real = findPython();
  assert.equal(require('node:child_process').spawnSync(real, ['-c', 'print(6 * 7)'], { encoding: 'utf8' }).stdout.trim(), '42', 'this machine has Python 3 as ' + real);
  assert.equal(findPython(['no-such-python-a', real]), real);
  assert.equal(findPython(['no-such-python-a', 'no-such-python-b']), 'no-such-python-a');
});
test('dead code: a missing tool is reported as not checked, never as zero', () => {
  const result = deadCode({ root: process.cwd(), python: [path.join(CHECKS, 'nothing.py')], javascript: [] }, { pythonExe: 'python-that-does-not-exist' });
  assert.equal(result.count, null);
  assert.match(result.note, /vulture not installed/);
});
test('tests: definitions on added lines of test files, as file::name, in diff order', () => {
  const { addedTests } = require(path.join(CHECKS, 'tests.cjs'));
  const files = [
    { path: 'tests/test_core.py', addedRuns: [['def test_sub():', '    assert sub(3, 1) == 2'], ['    async def test_wait(self):']] },
    { path: 'web/app.test.js', addedRuns: [["test('keeps a quoted # in a name', () => {", "  it('counts a nested it block')"]] },
    { path: 'pkg/core_test.go', addedRuns: [['func TestSub(t *testing.T) {']] },
    { path: 'pkg/core.py', addedRuns: [['def test_helper():']] },
  ];
  assert.deepEqual(addedTests(files), ['tests/test_core.py::test_sub', 'tests/test_core.py::test_wait', 'web/app.test.js::keeps a quoted # in a name',
    'web/app.test.js::counts a nested it block', 'pkg/core_test.go::TestSub']);
});

test('closure timing reports begin only after a delayed baseline', t => {
  const {repo, env, CLI} = require('./queue-fixture.js');
  const root = repo(t);
  const program = `
    const b = require(process.argv[1]);
    const capture = b.capture;
    b.capture = (...args) => {
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
      capture(...args);
      console.log('captured');
    };
    process.argv.splice(1,1);
    require(process.argv[1]);
  `;
  const r = require('node:child_process').spawnSync(process.execPath, ['-e', program,
    path.join(CHECKS,'baseline.cjs'), CLI, 'begin','Slow','--files','a.py'],
  {cwd:root, env, encoding:'utf8', windowsHide:true, timeout:5000});
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /captured\r?\nTask 00 begun/);
});

test('closure timing refuses adoption without a baseline and leaves the claim for retry', t => {
  const q = require('./queue-fixture.js'), root = q.repo(t);
  q.writeGoal(root);
  q.ok(q.as(root, 'W', 'queue', 'add', 'One', '--id', 'A'));
  q.ok(q.as(root, 'W', 'begin', '--from', 'A', '--files', 'a.py'));
  const fs = require('node:fs'), saved = path.join(root,'.git','harness-task-baselines','00.json');
  fs.renameSync(saved, saved + '.bak');
  const finish = () => q.as(root, 'W', 'finish', '--item', 'A', '--verdict', 'adopted',
    '--run', 'node', '-e', 'console.log("checked")');
  assert.match(finish().stderr, /baseline/);
  fs.renameSync(saved + '.bak', saved);
  assert.match(q.ok(finish()), /Task 00 done/);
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

test('a missing capture reports the cause without announcing a start', t => {
  const { repo, env, CLI } = require('./queue-fixture.js');
  const root = repo(t);
  const fs = require('node:fs');
  fs.writeFileSync(path.join(root, '.git/harness-task-baselines'), 'occupied');
  const r = require('node:child_process').spawnSync(process.execPath, [CLI, 'begin', 'One', '--files', 'a.py'],
    { cwd: root, env, encoding: 'utf8', windowsHide: true });
  assert.notEqual(r.status, 0);
  assert.doesNotMatch(r.stdout, /begun/);
  assert.match(r.stderr, /not ready.*baseline/i);
  assert.match(fs.readFileSync(path.join(root, 'task_list/.journal.log'), 'utf8'), /baseline-failed 00/);
});

test('a Windows worker can verify a command with file-backed output and no new pipes', t => {
  const fs = require('node:fs');
  const { runBounded } = require('../../checks/bounded.cjs');
  const cwd = require('./queue-fixture.js').repo(t);
  const files = ['out', 'err'].map(name => path.join(cwd, name));
  const handles = files.map(file => fs.openSync(file, 'wx'));
  const code = [
    "const file = fd => require('node:fs').fstatSync(fd).isFile();",
    "if (process.platform === 'win32' && !(file(1) && file(2))) process.exit(67);",
    "console.log('checked'); console.error('diagnostic'); process.exitCode = 17;",
  ].join('\n');
  try {
    const run = runBounded(process.execPath, ['-e', code], { cwd, stdio: ['ignore', ...handles] });
    assert.equal(run.status, 17);
  } finally {
    for (const fd of handles) fs.closeSync(fd);
  }
  assert.deepEqual(files.map(file => fs.readFileSync(file, 'utf8').trim()), ['checked', 'diagnostic']);
});

test('a timed out analyzer and its child exit before the next score', t => {
  const root = require('./queue-fixture.js').repo(t);
  const fs = require('node:fs');
  const { runBounded } = require('../../checks/bounded.cjs');
  const program = [
    "const child = require('node:child_process').spawn(process.execPath, ['-e','setTimeout(()=>{},15000)'], {windowsHide:true});",
    "require('node:fs').writeFileSync('pids', JSON.stringify([process.pid,child.pid]));",
    "setTimeout(()=>{},15000);",
  ].join('\n');
  const run = code => runBounded(process.execPath, ['-e', code], { cwd: root, timeout: 1500 });
  assert.equal(run(program).error.code, 'ETIMEDOUT');
  for (const pid of JSON.parse(fs.readFileSync(path.join(root, 'pids')))) {
    assert.throws(() => process.kill(pid, 0), { code: 'ESRCH' });
  }
  assert.equal(run('console.log("fresh")').stdout.trim(), 'fresh');
});
