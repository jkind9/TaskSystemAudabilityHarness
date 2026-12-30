'use strict';
// End-of-task checks used by the lean profile's `task.js finish`. Each check is tested firing and
// staying quiet. Run: node --test task-system/tests/test_lean_checks.js
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const CHECKS = path.resolve(__dirname, '..', '..', 'checks');
const { newDuplicateBlocks } = require(path.join(CHECKS, 'duplicates.cjs'));
const { functionComplexity } = require(path.join(CHECKS, 'complexity.cjs'));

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

test('nesting counts loops and decisions, keeping elif and nested functions separate', () => {
  const source = 'def outer(x):\n    if x:\n        def child():\n            while x:\n                if x: break\n    elif x is None: pass\n';
  const rows = functionComplexity({ 'u.py': source, 'empty.py': 'x = 1' }).functions;
  assert.deepEqual(rows['u.py'].map(f => [f.name, f.depth]), [['outer', 1], ['child', 2]]);
  assert.deepEqual(rows['empty.py'], []);
});

test('nesting keeps JavaScript siblings flat and parses methods, arrows and comments', () => {
  const js = 'class C { f(x) { if(x) return 1; else if(!x) return 2; /* if */ } }\nconst g = a => { for (const x of a) { if (x) return; } };';
  const scores = functionComplexity({ 'f.js': js });
  assert.deepEqual(scores.functions['f.js'].map(f => [f.line, f.depth]), [[1, 1], [2, 2]]);
});

test('nesting distinguishes unparseable files from flat functions', () => {
  const scores = functionComplexity({ 'bad.js': 'function {', 'u.py': 'def café(x):\n    return "名字"\n' });
  assert.equal(scores.functions['bad.js'], null);
  assert.equal(scores.functions['u.py'][0].depth, 0);
});

test('nesting reads a Python file that Windows PowerShell saved with a byte-order mark', () => {
  const { ok, functions } = functionComplexity({ 'a.py': '\uFEFFdef f(x):\n    if x:\n        for y in x:\n            print(y)\n' });
  assert.deepEqual([ok, functions['a.py'][0].depth], [true, 2]);
});
test('nesting ignores decisions inside callbacks for the enclosing function', () => {
  const js = 'function f(a) { if (a) a.map(x => { if (x) while(x()) break; }); }';
  assert.deepEqual(functionComplexity({ 'f.js': js }).functions['f.js'].map(f => f.depth), [1, 2]);
});

test('nesting retains line numbers for typed functions', () => {
  const source = '\nfunction typed(x: number) { if (x) return x; }';
  assert.deepEqual(functionComplexity({ 'x.ts': source }).functions['x.ts'], [{ line: 2, depth: 1 }]);
});

test('python lookup: the first name that runs Python 3, else the first name', () => {
  const { findPython } = require(path.join(CHECKS, 'python.cjs'));
  const real = findPython();
  assert.equal(require('node:child_process').spawnSync(real, ['-c', 'print(6 * 7)'], { encoding: 'utf8' }).stdout.trim(), '42', 'this machine has Python 3 as ' + real);
  assert.equal(findPython(['no-such-python-a', real]), real);
  assert.equal(findPython(['no-such-python-a', 'no-such-python-b']), 'no-such-python-a');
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
      const ids = require('node:fs').readdirSync('task_list/.ids');
      if (ids.some(name => name.startsWith('lock.'))) throw Error('scanning under a board lock');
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
  const fs = require('node:fs'), saved = path.join(root, 'task_list/.baselines/00.json');
  fs.renameSync(saved, saved + '.bak');
  const finish = () => q.as(root, 'W', 'finish', '--item', 'A', '--verdict', 'adopted',
    '--run', 'node', '-e', 'console.log("checked")');
  assert.match(finish().stderr, /baseline/);
  const legacy = path.join(root, '.git/harness-task-baselines/00.json');
  fs.mkdirSync(path.dirname(legacy));
  fs.renameSync(saved + '.bak', legacy);
  assert.match(q.ok(finish()), /Task 00 done/);
  assert.equal(fs.existsSync(legacy), false);
});


test('a missing capture reports the cause without announcing a start', t => {
  const { repo, env, CLI } = require('./queue-fixture.js');
  const root = repo(t);
  const fs = require('node:fs');
  fs.mkdirSync(path.join(root, 'task_list'));
  fs.writeFileSync(path.join(root, 'task_list/.baselines'), 'occupied');
  const r = require('node:child_process').spawnSync(process.execPath, [CLI, 'begin', 'One', '--files', 'a.py'],
    { cwd: root, env, encoding: 'utf8', windowsHide: true });
  assert.notEqual(r.status, 0);
  assert.doesNotMatch(r.stdout, /begun/);
  assert.match(r.stderr, /Cannot save baseline: .*\.baselines.*retry/i);
  assert.match(fs.readFileSync(path.join(root, 'task_list/.journal.log'), 'utf8'), /baseline-failed 00/);
  assert.equal(fs.existsSync(path.join(root, 'task_list/open')), false);
});

test('denied snapshot writes leave the item available for a clean retry', t => {
  const q = require('./queue-fixture.js'), fs = require('node:fs'), root = q.repo(t);
  q.writeGoal(root);
  q.ok(q.as(root, 'W', 'queue', 'add', 'Repair', '--id', 'fix'));
  const blocked = path.join(root, 'task_list/.baselines');
  fs.writeFileSync(blocked, 'blocked');
  fs.writeFileSync(path.join(root, '.git/harness-task-baselines'), 'blocked');
  const begin = () => q.as(root, 'W', 'begin', '--from', 'fix', '--files', 'a.py');
  assert.match(begin().stderr, /Cannot save baseline/);
  assert.equal(fs.existsSync(path.join(root, 'task_list/.ids/item-fix')), false);
  assert.match(q.ok(q.as(root, 'W', 'queue', 'status', '--full')), /Running: none[\s\S]*Next: fix/);
  fs.renameSync(blocked, blocked + '.bak');
  assert.match(q.ok(begin()), /queue item fix taken/);
  assert.match(q.ok(q.as(root, 'W', 'finish', '--item', 'fix', '--verdict', 'adopted',
    '--run', 'node', '-e', 'console.log("verified")')), /done/);
});

test('a custom cache ignore file is preserved and must protect the snapshots', t => {
  const q = require('./queue-fixture.js'), fs = require('node:fs'), root = q.repo(t);
  const cache = path.join(root, 'task_list/.baselines'), ignore = path.join(cache, '.gitignore');
  fs.mkdirSync(cache, { recursive: true });
  fs.writeFileSync(ignore, '# owner\n');
  const begin = () => q.as(root, 'W', 'begin', 'Review', '--files', 'a.py');
  assert.match(begin().stderr, /End .*\.gitignore with \*/);
  assert.equal(fs.readFileSync(ignore, 'utf8'), '# owner\n');
  assert.deepEqual(fs.readdirSync(cache), ['.gitignore']);
  fs.appendFileSync(ignore, '*\n');
  const stamp = fs.statSync(ignore).mtimeMs;
  q.ok(begin());
  assert.equal(fs.statSync(ignore).mtimeMs, stamp);
  assert.match(begin().stderr, /still open/);
  assert.deepEqual(fs.readdirSync(cache), ['.gitignore', '01.json']);
});

test('a second begin waits until the first has finished writing the cache ignore file', t => {
  const q = require('./queue-fixture.js'), fs = require('node:fs'), root = q.repo(t);
  const board = path.join(root, 'task_list'), ignore = path.join(board, '.baselines/.gitignore');
  const lock = path.join(board, '.ids/lock.baseline-cache');
  fs.mkdirSync(lock, { recursive: true });
  fs.mkdirSync(path.dirname(ignore));
  fs.writeFileSync(ignore, '');
  const mkdir = fs.mkdirSync;
  t.mock.method(fs, 'mkdirSync', (name, ...args) => {
    if (name === lock && fs.existsSync(lock)) {
      fs.appendFileSync(ignore, '*\n');
      fs.rmdirSync(lock);
      throw Object.assign(Error('busy'), { code: 'EEXIST' });
    }
    return mkdir(name, ...args);
  });
  require('../../checks/baseline.cjs').capture(root, '01');
  assert.equal(fs.readFileSync(ignore, 'utf8'), '*\n');
  assert.ok(fs.existsSync(path.join(board, '.baselines/01.json')));
});

test('a saved file at the next snapshot path survives a refused begin', t => {
  const q = require('./queue-fixture.js'), fs = require('node:fs'), root = q.repo(t);
  const saved = path.join(root, 'task_list/.baselines/00.json');
  fs.mkdirSync(path.dirname(saved), { recursive: true });
  fs.writeFileSync(saved, 'keep this');
  q.ok(q.git(root, 'add', 'task_list/.baselines/00.json'));
  assert.match(q.as(root, 'W', 'begin', 'Review', '--files', 'a.py').stderr, /Cannot save baseline.*EEXIST/);
  assert.equal(fs.readFileSync(saved, 'utf8'), 'keep this');
  assert.equal(fs.existsSync(path.join(root, 'task_list/open')), false);
});

test('a peer closing during the scan keeps its edits out of this record', t => {
  const q = require('./queue-fixture.js'), fs = require('node:fs'), root = q.repo(t);
  q.ok(q.as(root, 'peer', 'begin', 'Peer', '--files', 'a.py'));
  const program = [
    'const b = require(process.argv[1]), q = require(process.argv[2]), scan = b.capture;',
    'b.capture = (...args) => {',
    '  scan(...args);',
    '  require("fs").appendFileSync("a.py", "y = 2\\n");',
    '  q.ok(q.as(process.cwd(), "peer", "finish", "--checked", "inspect -> ok"));',
    '};',
    'process.argv.splice(1, 2); require(process.argv[1]);',
  ].join('\n');
  q.ok(require('node:child_process').spawnSync(process.execPath, ['-e', program, path.join(CHECKS, 'baseline.cjs'),
    require.resolve('./queue-fixture.js'), q.CLI, 'begin', 'Mine', '--files', 'b.py'],
    { cwd: root, env: { ...q.env, CLAUDE_CODE_SESSION_ID: 'mine' }, encoding: 'utf8', windowsHide: true }));
  fs.writeFileSync(path.join(root, 'b.py'), 'z = 3\n');
  q.ok(q.as(root, 'mine', 'finish', '--checked', 'inspect -> ok'));
  const mine = fs.readFileSync(path.join(root, 'task_list/done/01_mine.md'), 'utf8');
  assert.match(mine, /- b\.py \(\+1/);
  assert.doesNotMatch(mine, /- a\.py/);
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
