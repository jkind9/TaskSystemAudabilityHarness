'use strict';
// Behavior checks for the token-saving variant: one kept proof per check, finish-side commits,
// a job brief at claim and restart, and research dependencies that need a committed citation.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { as, ok, repo, writeGoal, git } = require('./queue-fixture.js');
const { runCheck } = require('../verified-check.js');
const { openIn } = require('../lean-board.js');
const check = ['finish', '--item', 'repair', '--verdict', 'adopted', '--run', 'node', 'verify.cjs'];

function fixture(t, script) {
  const root = repo(t);
  writeGoal(root);
  fs.writeFileSync(path.join(root, 'verify.cjs'), script);
  ok(as(root, 'OWNER', 'queue', 'add', 'Repair', '--id', 'repair'));
  ok(as(root, 'W', 'begin', '--from', 'repair', '--files', 'a.py,verify.cjs'));
  return root;
}
const counting = "require('fs').appendFileSync('runs.log', 'run\\n');";
const runs = root => (fs.readFileSync(path.join(root, 'runs.log'), 'utf8').match(/run/g) || []).length;

test('a failed check keeps its full output locally and shows the last lines with the path', t => {
  const root = fixture(t, "for (let i = 1; i <= 40; i++) console.log('line ' + i); process.exit(1);");
  const r = as(root, 'W', ...check);
  assert.notEqual(r.status, 0);
  const shown = r.stderr.match(/Full output: (\S+)/);
  assert.ok(shown, r.stderr);
  assert.match(r.stderr, /line 40/);
  assert.doesNotMatch(r.stderr, /line 20\b/);
  const log = fs.readFileSync(path.join(root, shown[1]), 'utf8');
  assert.match(log, /line 1\n[\s\S]*line 40/);
  assert.equal(git(root, 'status', '--porcelain', '--', shown[1]).stdout, '');
  assert.equal(fs.existsSync(path.join(root, 'task_list/checks/00.json')), false);
  assert.equal(openIn(path.join(root, 'task_list'), 'W').length, 1);
});

test('a pass is kept for unchanged inputs and dropped after an edit', t => {
  const root = fixture(t, counting);
  const board = path.join(root, 'task_list'), task = openIn(board, 'W')[0];
  const first = runCheck(root, task, ['node', 'verify.cjs'], root);
  assert.equal(first.reused, false);
  const again = runCheck(root, task, ['node', 'verify.cjs'], root);
  assert.equal(again.reused, true);
  assert.equal(runs(root), 1);
  fs.writeFileSync(path.join(root, 'a.py'), 'x = 2\n');
  assert.equal(runCheck(root, task, ['node', 'verify.cjs'], root).reused, false);
  assert.equal(runs(root), 2);
  assert.equal(runCheck(root, task, ['node', 'verify.cjs', '--other'], root).reused, false);
  assert.equal(runs(root), 3);
});

test('a passing finish answers in one line with the proof path', t => {
  const root = fixture(t, counting);
  runCheck(root, openIn(path.join(root, 'task_list'), 'W')[0], ['node', 'verify.cjs'], root);
  const closed = ok(as(root, 'W', ...check));
  assert.match(closed, /^Check passed: node verify\.cjs -> exit 0 \(kept pass, inputs unchanged\)\. Proof: task_list\/checks\/00\.json$/m);
  assert.doesNotMatch(closed, /complexity share/);
  assert.doesNotMatch(closed, /prose patterns/);
  assert.equal(runs(root), 1);
  const receipt = JSON.parse(fs.readFileSync(path.join(root, 'task_list/checks/00.json'), 'utf8'));
  assert.deepEqual([receipt.exit, receipt.argv], [0, ['node', 'verify.cjs']]);
  assert.match(fs.readFileSync(path.join(root, 'task_list/done', fs.readdirSync(path.join(root, 'task_list/done'))[0]), 'utf8'), /prose patterns: /);
});

const commitCheck = message => ['finish', '--item', 'repair', '--verdict', 'adopted', '--commit', message, '--run', 'node', 'verify.cjs'];
const passing = "if (!require('fs').readFileSync('a.py', 'utf8').includes('x = 2')) process.exit(1); console.log('1 contract passed');";

test('finish --commit commits the claimed files, the proof and the board files, and nothing else', t => {
  const root = fixture(t, passing);
  ok(as(root, 'OWNER', 'queue', 'add', 'Read the result', '--id', 'reader', '--waits-on', 'repair:adopted'));
  fs.writeFileSync(path.join(root, 'a.py'), 'x = 2\n');
  fs.writeFileSync(path.join(root, 'b.py'), 'unrelated\n');
  ok(git(root, 'add', 'b.py'));
  const message = 'Fix "a.py"; keep $HOME & 100% intact';
  const out = ok(as(root, 'W', ...commitCheck(message)));
  assert.match(out, /^Committed [0-9a-f]{7,}: /m);
  assert.doesNotMatch(out, /Commit these task board files/);
  assert.equal(git(root, 'log', '-1', '--format=%s').stdout.trim(), message);
  const committed = git(root, 'show', '--name-only', '--format=', 'HEAD').stdout.trim().split(/\r?\n/);
  for (const name of ['a.py', 'verify.cjs', 'task_list/checks/00.json', 'task_list/results.jsonl']) assert.ok(committed.includes(name), name + ' in ' + committed);
  assert.ok(committed.some(name => name.startsWith('task_list/done/')), committed.join(','));
  assert.equal(committed.includes('b.py'), false);
  assert.match(git(root, 'status', '--porcelain', '--', 'b.py').stdout, /^A  b\.py/);
  assert.match(ok(as(root, 'READER', 'next')), /^Next: reader/m);
});

test('the committed handoff reproduces in a fresh clone', t => {
  const root = fixture(t, passing);
  fs.writeFileSync(path.join(root, 'a.py'), 'x = 2\n');
  ok(as(root, 'W', ...commitCheck('Repair a.py')));
  const clone = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'handoff-'));
  t.after(() => fs.rmSync(clone, { recursive: true, force: true }));
  ok(git(root, 'clone', '-q', '-c', 'core.autocrlf=false', root, clone));
  const row = JSON.parse(fs.readFileSync(path.join(clone, 'task_list/results.jsonl'), 'utf8'));
  const bytes = fs.readFileSync(path.join(clone, row.result.path));
  const sha = b => require('node:crypto').createHash('sha256').update(b).digest('hex');
  assert.equal(sha(bytes), row.result.sha256);
  const receipt = JSON.parse(bytes);
  for (const [name, digest] of receipt.inputs) assert.equal(sha(fs.readFileSync(path.join(clone, name))), digest, name);
  const rerun = require('node:child_process').spawnSync(receipt.argv[0] === 'node' ? process.execPath : receipt.argv[0], receipt.argv.slice(1), { cwd: clone, encoding: 'utf8' });
  assert.deepEqual([rerun.status, rerun.stdout.trim()], [0, receipt.stdout.trim()]);
});

test('a multi-line or empty commit message is refused before the check runs', t => {
  const root = fixture(t, counting);
  for (const bad of ['two\nlines', '  ']) {
    const r = as(root, 'W', ...commitCheck(bad));
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /one-line message/);
  }
  assert.equal(fs.existsSync(path.join(root, 'runs.log')), false);
  assert.equal(openIn(path.join(root, 'task_list'), 'W').length, 1);
});

test('a claim prints the job brief, and next reprints it with the latest owner words after a steer or restart', t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'OWNER', 'queue', 'add', 'Baseline run', '--id', 'baseline', '--goal', 'Measure the baseline on both walks'));
  ok(as(root, 'OWNER', 'queue', 'add', 'Filtering run', '--id', 'filtering'));
  const claim = ok(as(root, 'W', 'begin', '--from', 'baseline', '--files', 'measurements/baseline.result.json'));
  assert.match(claim, /^Job baseline: Baseline run$/m);
  assert.match(claim, /^Goal: Measure the baseline on both walks$/m);
  assert.match(claim, /^Files: measurements\/baseline\.result\.json$/m);
  assert.match(claim, /Put --run last/);
  assert.match(claim, /^node ".*task\.js" finish --item baseline --verdict adopted .*--summary .*--commit .*--run node verify\.cjs$/m);
  const full = ok(as(root, 'OTHER', 'next', 'filtering', '--brief'));
  const brief = claim.slice(claim.indexOf('Job baseline'));
  assert.ok(brief.length < full.length / 2, brief.length + ' vs ' + full.length);
  ok(as(root, 'OWNER', 'queue', 'rank', 'filtering', '1', '--steer', 'Do the filtering run next'));
  const restarted = ok(as(root, 'W', 'next'));
  assert.match(restarted, /^Job baseline: Baseline run$/m);
  assert.match(restarted, /^Latest owner instruction: .*Do the filtering run next/m);
  assert.doesNotMatch(restarted, /^Next: /m);
});

test('owner controls hold on the task command, and a dependent run needs a committed and cited result', t => {
  const root = repo(t);
  writeGoal(root);
  const add = (...args) => ok(as(root, 'OWNER', 'queue', 'add', ...args));
  add('Baseline run', '--id', 'baseline', '--rank', '1');
  add('Smoothing run', '--id', 'smoothing', '--rank', '2', '--waits-on', 'baseline:result');
  add('Filtering run', '--id', 'filtering', '--rank', '3', '--waits-on', 'baseline:result');
  ok(as(root, 'W', 'queue', 'pause', 'wait for my go-ahead'));
  const early = as(root, 'W', 'begin', '--from', 'baseline', '--files', 'measurements/baseline.result.json');
  assert.notEqual(early.status, 0);
  assert.match(early.stderr, /paused/i);
  assert.match(ok(as(root, 'W', 'next')), /paused/i);
  ok(as(root, 'W', 'queue', 'release'));
  ok(as(root, 'W', 'begin', '--from', 'baseline', '--files', 'measurements/baseline.result.json'));
  ok(as(root, 'OWNER', 'queue', 'rank', 'filtering', '2', '--steer', 'Do the filtering run before the smoothing run'));
  ok(as(root, 'OWNER', 'queue', 'skip', 'smoothing', 'Drop the smoothing run'));
  fs.mkdirSync(path.join(root, 'measurements'));
  fs.writeFileSync(path.join(root, 'measurements/baseline.result.json'), '{"error":2}\n');
  const done = ok(as(root, 'W', 'finish', '--item', 'baseline', '--verdict', 'measured', '--result', 'measurements/baseline.result.json',
    '--checked', 'node experiment.cjs baseline -> error 2', '--summary', 'Baseline measured.'));
  assert.match(done, /Commit these task board files/);
  const blocked = as(root, 'P', 'begin', '--from', 'filtering', '--files', 'measurements/filtering.result.json');
  assert.notEqual(blocked.status, 0);
  assert.match(ok(as(root, 'P', 'next')), /not committed yet/);
  ok(git(root, 'add', 'measurements/baseline.result.json'));
  ok(git(root, 'commit', '-qm', 'result bytes only'));
  assert.match(ok(as(root, 'P', 'next')), /results row is not committed yet/);
  ok(git(root, 'add', '-A', 'task_list'));
  ok(git(root, 'commit', '-qm', 'cite the result'));
  assert.match(ok(as(root, 'P', 'next')), /^Next: filtering/m);
  ok(as(root, 'P', 'begin', '--from', 'filtering', '--files', 'measurements/filtering.result.json'));
  const skipped = as(root, 'P', 'begin', '--from', 'smoothing', '--files', 'measurements/smoothing.result.json');
  assert.notEqual(skipped.status, 0);
  add('Baseline confirmation', '--id', 'confirm-baseline', '--rank', '4');
  ok(as(root, 'W', 'begin', '--from', 'confirm-baseline', '--files', 'measurements/confirm-baseline.result.json'));
  const taken = as(root, 'P', 'begin', '--from', 'confirm-baseline', '--files', 'measurements/confirm-baseline.result.json');
  assert.notEqual(taken.status, 0);
});

test('finish --commit on a measurement commits the result with its citation, so the dependent is ready at once', t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'OWNER', 'queue', 'add', 'Baseline run', '--id', 'baseline'));
  ok(as(root, 'OWNER', 'queue', 'add', 'Filtering run', '--id', 'filtering', '--waits-on', 'baseline:result'));
  ok(as(root, 'W', 'begin', '--from', 'baseline', '--files', 'measurements/baseline.result.json'));
  fs.mkdirSync(path.join(root, 'measurements'));
  fs.writeFileSync(path.join(root, 'measurements/baseline.result.json'), '{"error":2}\n');
  const out = ok(as(root, 'W', 'finish', '--item', 'baseline', '--verdict', 'measured', '--result', 'measurements/baseline.result.json',
    '--checked', 'node experiment.cjs baseline -> error 2', '--summary', 'Baseline measured.', '--commit', 'Record the baseline result'));
  assert.match(out, /^Committed [0-9a-f]{7,}: .*measurements\/baseline\.result\.json/m);
  assert.match(git(root, 'show', '--name-only', '--format=', 'HEAD').stdout, /task_list\/results\.jsonl/);
  assert.match(ok(git(root, 'show', 'HEAD:task_list/SESSION.md')), /## Next\s+1\. filtering /);
  ok(as(root, 'P', 'queue', 'page'));
  ok(git(root, 'diff', '--exit-code', '--', 'task_list/SESSION.md'));
  assert.match(ok(as(root, 'P', 'next')), /^Next: filtering/m);
});
