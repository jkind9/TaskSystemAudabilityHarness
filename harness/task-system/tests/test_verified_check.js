'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { as, ok, repo, writeGoal, git } = require('./queue-fixture.js');
const { runCheck } = require('../verified-check.js');
const { openIn } = require('../lean-board.js');
const check = ['finish', '--item', 'repair', '--verdict', 'adopted', '--run', 'node', 'verify.cjs'];

test('finish help gives the first-pass command without opening a board', t => {
  const root = repo(t);
  assert.match(ok(as(root, 'W', 'finish', '--help')), /--verdict adopted .*--commit <message> --next --run <program>/);
  assert.equal(fs.existsSync(path.join(root, 'task_list')), false);
});

function fixture(t, script) {
  const root = repo(t);
  writeGoal(root);
  fs.writeFileSync(path.join(root, 'verify.cjs'), script);
  ok(as(root, 'OWNER', 'queue', 'add', 'Repair', '--id', 'repair'));
  ok(as(root, 'OWNER', 'queue', 'add', 'Read the result', '--id', 'reader', '--waits-on', 'repair:adopted'));
  ok(as(root, 'W', 'queue', 'lane', '--owner-confirmed'));
  ok(as(root, 'W', 'begin', '--from', 'repair', '--files', 'a.py,verify.cjs'));
  return root;
}

test('one passing execution closes the repaired item and its committed evidence releases the reader', t => {
  const root = fixture(t, [
    "const fs = require('node:fs');",
    "if (fs.readFileSync(0).length) throw new Error('Unexpected check input');",
    "fs.appendFileSync('runs.log', 'run\\n');",
    "if (!fs.readFileSync('a.py', 'utf8').includes('x = 2')) process.exit(1);",
    "console.log('1 contract passed');",
  ].join('\n'));
  const file = p => path.join(root, p);
  const ledger = file('task_list/results.jsonl');
  assert.notEqual(as(root, 'OTHER', ...check).status, 0);
  assert.equal(fs.existsSync(file('runs.log')), false);
  assert.match(as(root, 'W', ...check).stderr, /Check failed/);
  assert.equal(fs.existsSync(ledger), false);
  fs.writeFileSync(file('a.py'), 'x = 2\n');
  const closed = ok(as(root, 'W', ...check));
  const row = JSON.parse(fs.readFileSync(ledger, 'utf8'));
  const bytes = fs.readFileSync(file(row.result.path));
  const result = JSON.parse(bytes);
  assert.deepEqual(result.argv, ['node', 'verify.cjs']);
  assert.deepEqual([result.exit, result.cwd, result.stdout.trim()], [0, '.', '1 contract passed']);
  assert.deepEqual(result.inputs.map(entry => entry[0]), ['a.py', 'verify.cjs']);
  assert.equal(row.result.sha256, createHash('sha256').update(bytes).digest('hex'));
  assert.match(closed, /task_list[\\/]checks[\\/]00.json/);
  assert.match(fs.readFileSync(file('runs.log'), 'utf8'), /^run\nrun\n$/);
  assert.match(ok(as(root, 'READER', 'next')), /not committed yet/);
  fs.writeFileSync(file('a.py'), 'x = 3\n');
  ok(git(root, 'add', 'a.py', 'verify.cjs', row.result.path, 'task_list/done', 'task_list/results.jsonl', 'task_list/queue/repair.md'));
  ok(git(root, 'commit', '-qm', 'receipt with an untested edit'));
  assert.match(ok(as(root, 'READER', 'next')), /needs the checked inputs committed/);
  fs.writeFileSync(file('a.py'), 'x = 2\n');
  ok(git(root, 'commit', '-qam', 'verified revision'));
  assert.match(ok(as(root, 'READER', 'next')), /^Next: reader/m);
  fs.writeFileSync(file('a.py'), 'x = 4\n');
  ok(git(root, 'commit', '-qam', 'later revision'));
  assert.match(ok(as(root, 'READER', 'next')), /needs the checked inputs committed/);
});

test('a peer edit after the successful process exits invalidates the observed input', t => {
  const root = fixture(t, "console.log('pass')");
  const board = path.join(root, 'task_list'), task = openIn(board, 'W')[0];
  const receipt = path.join(board, 'checks', task.id + '.json');
  for (const name of ['a.py', 'verify.cjs']) {
    const save = runCheck(root, task, ['node', 'verify.cjs'], root);
    ok(spawnSync(process.execPath, ['-e', "require('fs').appendFileSync(process.argv[1], '\\n')", name], { cwd: root, encoding: 'utf8' }));
    assert.throws(() => save(receipt), /claimed input changed/);
    assert.equal(fs.existsSync(receipt), false);
  }
  assert.equal(openIn(board, 'W').length, 1);
  assert.equal(fs.existsSync(path.join(board, 'results.jsonl')), false);
});

test('a check that changes a claimed input or runs after cancellation cannot close an item', t => {
  const root = fixture(t, "require('fs').appendFileSync('a.py', 'x = 2\\n')");
  assert.match(as(root, 'W', ...check).stderr, /claimed input changed/);
  ok(as(root, 'OWNER', 'queue', 'skip', 'repair', 'stop the repair'));
  const before = fs.readFileSync(path.join(root, 'a.py'), 'utf8');
  assert.match(as(root, 'W', ...check).stderr, /uncancelled claim/);
  assert.equal(fs.readFileSync(path.join(root, 'a.py'), 'utf8'), before);
});

test('interrupted publication recovers the original output without a second execution', t => {
  const root = fixture(t, "require('fs').appendFileSync('runs.log', 'x'); console.log(process.pid)");
  const board = path.join(root, 'task_list'), task = openIn(board, 'W')[0];
  const item = path.join(board, 'queue/repair.md'), before = fs.readFileSync(item);
  ok(as(root, 'W', ...check));
  const ledger = path.join(board, 'results.jsonl'), saved = fs.readFileSync(ledger, 'utf8');
  fs.writeFileSync(task.path, task.text);
  fs.writeFileSync(item, before);
  ok(as(root, 'W', ...check));
  assert.equal(fs.readFileSync(path.join(root, 'runs.log'), 'utf8'), 'x');
  assert.equal(fs.readFileSync(ledger, 'utf8'), saved);
  const r = JSON.parse(saved).result;
  assert.equal(createHash('sha256').update(fs.readFileSync(path.join(root, r.path))).digest('hex'), r.sha256);
});

test('an ignored verified receipt still needs a commit before handoff', t => {
  const root = fixture(t, "console.log('pass')");
  fs.writeFileSync(path.join(root, '.gitignore'), 'task_list/checks/\n');
  ok(git(root, 'add', 'verify.cjs', '.gitignore'));
  ok(git(root, 'commit', '-qm', 'source and test'));
  ok(as(root, 'W', ...check));
  assert.match(ok(as(root, 'R', 'next')), /not committed yet/);
  ok(git(root, 'add', '-f', 'task_list/checks/00.json', 'task_list/done', 'task_list/results.jsonl', 'task_list/queue/repair.md'));
  ok(git(root, 'commit', '-qm', 'verified receipt'));
  assert.match(ok(as(root, 'R', 'next')), /^Next: reader/m);
});

test('ordinary run rejects empty proof and a broken caller, then checks the delivered revision', t => {
  const root = repo(t), file = name => path.join(root, name);
  const run = () => as(root, 'W', 'finish', '--left', 'Only two callers', '--run', 'node', 'proof.cjs');
  ok(as(root, 'W', 'begin', 'Keep zero', '--files', 'helper.cjs,proof.cjs', '--goal', 'Default missing counts and preserve zero.'));
  const helper = expression => fs.writeFileSync(file('helper.cjs'), 'module.exports = n => ' + expression);
  helper('n || 1');
  fs.writeFileSync(file('proof.cjs'), 'console.log("[]")');
  assert.match(run().stderr, /assertion/);
  fs.writeFileSync(file('proof.cjs'), `
    const count = require('./helper.cjs');
    const screen = () => String(count(undefined));
    const exportRow = () => [count(0)];
    require('fs').appendFileSync('calls.log', 'x');
    const rows = [
      {claim:'screen defaults', actual:screen(), expected:'1'},
      {claim:'export preserves zero', actual:exportRow(), expected:[0]},
    ];
    console.log(JSON.stringify(rows));
    if (rows[1].actual[0] !== 0) process.exitCode = 3;
  `);
  assert.match(run().stderr, /exit 3/);
  helper('n ?? 1');
  const closed = ok(run());
  assert.match(closed, /checks[\\/]00.json/);
  assert.equal(fs.readFileSync(file('calls.log'),'utf8'), 'xx');
  const dir = file('task_list/checks'), names = fs.readdirSync(dir);
  const attempts = names.map(name => JSON.parse(fs.readFileSync(path.join(dir,name))));
  assert.equal(attempts.length, 3);
  assert.ok(attempts.some(r => r.exit === 3 && r.stdout.includes('export preserves zero')));
  const proof = 'task_list/checks/00.json';
  const data = JSON.parse(fs.readFileSync(file(proof)));
  assert.match(data.purpose, /preserve zero/);
  assert.equal(data.assertions.length, 2);
  assert.equal(data.omissions, 'Only two callers');
  const { delivered } = require('../verified-check.js');
  const sha = createHash('sha256').update(fs.readFileSync(file(proof))).digest('hex');
  assert.equal(delivered(root,proof,sha), false);
  ok(git(root,'add','helper.cjs','proof.cjs',proof));
  ok(git(root,'commit','-qm','sound alternative'));
  assert.equal(delivered(root,proof,sha), true);
  helper('n || 1');
  assert.equal(delivered(root,proof,sha), false);
  ok(git(root,'commit','-qam','stale proof'));
  assert.equal(delivered(root,proof,sha), false);
});

test('ordinary run rejects a discrepancy even when the process exits zero', t => {
  const root = repo(t);
  ok(as(root,'W','begin','Check value','--files','a.py,check.cjs'));
  fs.writeFileSync(path.join(root,'check.cjs'), 'console.log(JSON.stringify([{claim:"value",actual:1,expected:2}]))');
  const result = as(root,'W','finish','--run','node','check.cjs');
  assert.match(result.stderr,/assertion/);
});

test('the finished record and both caller results travel across Windows line endings', t => {
  const root = repo(t);
  const write = (name, body) => fs.writeFileSync(path.join(root, name), body + '\r\n');
  ok(git(root, 'config', 'core.autocrlf', 'true'));
  write('value.cjs', 'module.exports = x => x === undefined ? 1 : x;');
  write('proof.cjs', [
    "const f = require('./value.cjs');",
    "console.log(JSON.stringify([{claim:'screen',actual:f(),expected:1},{claim:'export',actual:f(0),expected:0}]));",
  ].join('\r\n'));
  ok(as(root, 'W', 'begin', 'Compare', '--files', 'value.cjs,proof.cjs'));
  const verify = dir => as(dir, 'new-reader', 'finish', '--verify', '00');
  const proof = 'task_list/checks/00.json';
  ok(as(root, 'W', 'finish', '--run', 'node', 'proof.cjs'));
  assert.notEqual(verify(root).status, 0);
  ok(git(root, 'add', '--', 'value.cjs', 'proof.cjs', proof, 'task_list/done'));
  ok(git(root, 'commit', '-qm', 'deliver proof'));
  assert.match(ok(verify(root)), /matches/);
  const clone = path.join(root, 'reader');
  ok(git(root, '-c', 'core.autocrlf=false', 'clone', '-q', '--local', root, clone));
  ok(verify(clone));
  fs.writeFileSync(path.join(clone, proof), '{}');
  assert.notEqual(verify(clone).status, 0);
  fs.unlinkSync(path.join(clone, proof));
  assert.notEqual(verify(clone).status, 0);
  write('value.cjs', 'module.exports = x => x || 1;');
  assert.notEqual(verify(root).status, 0);
  ok(git(root, 'commit', '-qam', 'later change'));
  assert.notEqual(verify(root).status, 0);
});

test('missing inputs or an unlisted proof script cannot certify ordinary work', t => {
  const root = repo(t);
  ok(as(root, 'W', 'begin', 'Check caller', '--files', 'a.py,missing.js'));
  fs.writeFileSync(path.join(root, 'proof.cjs'), 'console.log("[{}]")');
  const finish = () => as(root, 'W', 'finish', '--run', 'node', 'proof.cjs');
  assert.match(finish().stderr, /missing.js/);
  fs.writeFileSync(path.join(root, 'missing.js'), 'exports.count = 0');
  assert.match(finish().stderr, /script/);
  ok(as(root, 'W', 'files', 'add', 'proof.cjs'));
  assert.match(finish().stderr, /assertion/);
});
