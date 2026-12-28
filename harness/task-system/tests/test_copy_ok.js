'use strict';
// Copies that must stay (docs/release-1-plan.md R1.3): `files add --copy-ok "<reason>" <path>` records why a file
// may repeat code, such as an independent validator or a frozen experiment bound by hash. finish then
// reports duplicate blocks that touch that file with the reason and does not refuse. Any other new
// duplicate block still refuses on every try.
// Run: node --test task-system/tests/test_copy_ok.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'copy-ok-home-'));
test.after(() => fs.rmSync(HOME, { recursive: true, force: true }));
const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(GIT_|CLAUDE_|CODEX_|HARNESS_)/i.test(k))), USERPROFILE: HOME, HOME, CLAUDE_CODE_SESSION_ID: 'copy-ok' };
const cli = (root, ...args) => spawnSync(process.execPath, [path.join(ROOT, 'task-system/task.js'), ...args], { cwd: root, env, encoding: 'utf8', windowsHide: true });
const git = (root, ...args) => { const r = spawnSync('git', args, { cwd: root, env, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); };
const write = (root, file, text) => { fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true }); fs.writeFileSync(path.join(root, file), text); };
const VALIDATOR = fs.readFileSync(path.join(__dirname, 'scenarios/fixtures/validator.py'), 'utf8');
const REASON = 'independent validator repeats the scoring on purpose';

function repo(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'copy-ok-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  git(root, 'init', '-q'); git(root, 'config', 'user.name', 'T'); git(root, 'config', 'user.email', 't@example.invalid');
  write(root, 'README.md', '# r\n');
  git(root, 'add', '-A'); git(root, 'commit', '-qm', 'base');
  return root;
}
const record = root => {
  for (const folder of ['done', 'open']) {
    const dir = path.join(root, 'task_list', folder);
    const file = fs.existsSync(dir) && fs.readdirSync(dir).find(f => f.endsWith('.md'));
    if (file) return fs.readFileSync(path.join(dir, file), 'utf8');
  }
  return '';
};

test('a copy in a --copy-ok file passes finish and is listed with its reason', t => {
  const root = repo(t);
  assert.equal(cli(root, 'begin', 'E30 validator', '--files', 'e30/run.py').status, 0);
  const added = cli(root, 'files', 'add', '--copy-ok', REASON, 'e30/validate.py');
  assert.equal(added.status, 0, added.stderr);
  assert.match(record(root), /^copy-ok:\n  - e30\/validate\.py  # independent validator repeats the scoring on purpose$/m);
  assert.match(record(root), /^files:\n  - e30\/run\.py\n  - e30\/validate\.py\n/m, 'the file is listed in files: too');
  assert.match(fs.readFileSync(path.join(root, 'task_list/.journal.log'), 'utf8'), /files add \d+ e30\/validate\.py copy-ok: independent validator/);
  write(root, 'e30/run.py', VALIDATOR);
  write(root, 'e30/validate.py', VALIDATOR);
  const r = cli(root, 'finish', '--checked', 'python e30/validate.py -> 0.42');
  assert.equal(r.status, 0, r.stderr);
  assert.match(record(root), /- new duplicate blocks: 0; allowed copies: 1 \(e30\/validate\.py: independent validator repeats the scoring on purpose\)/);
});

test('the same copy in ordinary files is refused on every try, and the refusal names --copy-ok', t => {
  const root = repo(t);
  cli(root, 'begin', 'Helpers', '--files', 'src/**');
  write(root, 'src/one.py', VALIDATOR);
  write(root, 'src/two.py', VALIDATOR);
  for (const attempt of [1, 2]) {
    const r = cli(root, 'finish', '--checked', 'pytest -> 2 passed');
    assert.notEqual(r.status, 0, 'attempt ' + attempt);
    assert.match(r.stderr, /1 new duplicate block/);
    assert.match(r.stderr, /--copy-ok "<reason>"/);
  }
});

test('a copy-ok file never excuses copies between ordinary files, whatever their order', t => {
  for (const name of ['0_validate', 'az_validate', 'z_validate']) {
    const root = repo(t), exempt = 'src/' + name + '.py';
    cli(root, 'begin', 'Mixed', '--files', 'src/**');
    cli(root, 'files', 'add', '--copy-ok', REASON, exempt);
    for (const file of ['src/a.py', 'src/b.py', exempt]) write(root, file, VALIDATOR);
    const r = cli(root, 'finish', '--checked', 'pytest -> 2 passed');
    assert.notEqual(r.status, 0, name);
    assert.match(r.stderr, /1 new duplicate block\(s\), e\.g\. src\/a\.py:1-8 matches src\/b\.py:1-8/);
  }
});

test('--copy-ok with no reason is refused and changes nothing', t => {
  const root = repo(t);
  cli(root, 'begin', 'E30 validator', '--files', 'e30/run.py');
  const before = record(root);
  for (const args of [['--copy-ok', '', 'e30/validate.py'], ['--copy-ok', '  ', 'e30/validate.py'], ['e30/validate.py', '--copy-ok']]) {
    const r = cli(root, 'files', 'add', ...args);
    assert.notEqual(r.status, 0, args.join(' '));
    assert.match(r.stderr, /--copy-ok needs a reason/);
  }
  assert.equal(record(root), before);
});

test('--copy-ok followed by another option is refused as a missing reason', t => {
  const root = repo(t);
  cli(root, 'begin', 'E30 validator', '--files', 'e30/run.py');
  const before = record(root), r = cli(root, 'files', 'add', 'e30/validate.py', '--copy-ok', '--task', '00');
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /--copy-ok needs a reason/);
  assert.equal(record(root), before);
});

test('renaming a file that may hold copies adds no copy, even beside an allowed new copy', t => {
  const root = repo(t);
  write(root, 'src/app.py', VALIDATOR);
  write(root, 'src/frozen.py', VALIDATOR);
  const other = Array.from({ length: 8 }, (_, i) => 'step_' + i + ' = ' + i + '\n').join('');
  write(root, 'src/other.py', other);
  git(root, 'add', '-A'); git(root, 'commit', '-qm', 'two copies');
  cli(root, 'begin', 'Rename', '--files', 'src/**');
  cli(root, 'files', 'add', '--copy-ok', REASON, 'src/frozen.py,src/allowed.py');
  write(root, 'src/allowed.py', other);
  fs.renameSync(path.join(root, 'src/frozen.py'), path.join(root, 'src/moved.py'));
  const r = cli(root, 'finish', '--checked', 'pytest -> 2 passed');
  assert.equal(r.status, 0, r.stderr);
});
