'use strict';
// A parallel task's work never counts against this task (docs/release-1-plan.md R1.2): finish skips the files
// other open tasks list, and those of tasks finished since this one began.
// The task gate treats .cjs and .mjs as code, the same list checks/run.cjs uses.
// Run: node --test task-system/tests/test_own_files.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const SCRATCH = fs.mkdtempSync(path.join(os.tmpdir(), 'own-files-'));
test.after(() => fs.rmSync(SCRATCH, { recursive: true, force: true }));
const HOME = path.join(SCRATCH, 'home'), TMP = path.join(SCRATCH, 'tmp');
fs.mkdirSync(HOME); fs.mkdirSync(TMP);
const base = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(GIT_|CLAUDE_|CODEX_|HARNESS_)/i.test(k))),
  USERPROFILE: HOME, HOME, TEMP: TMP, TMP, TMPDIR: TMP, ECC_TASK_FLOW: 'lean' };
const as = session => ({ ...base, CLAUDE_CODE_SESSION_ID: session });
const cli = (root, session, ...args) => spawnSync(process.execPath, [path.join(ROOT, 'task-system/task.js'), ...args], { cwd: root, env: as(session), encoding: 'utf8', windowsHide: true });
const hook = (root, script, input) => spawnSync(process.execPath, [path.join(ROOT, 'scripts/hooks', script)], { cwd: root, env: base, input: JSON.stringify(input), encoding: 'utf8', windowsHide: true });
const gate = (root, session, file) => hook(root, 'task-gate.js', { session_id: session, cwd: root, tool_input: { file_path: path.join(root, file) } });
const git = (root, ...args) => { const r = spawnSync('git', args, { cwd: root, env: base, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); };
const write = (root, file, text) => { fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true }); fs.writeFileSync(path.join(root, file), text); };
const section = (text, name) => text.match(new RegExp('## ' + name + '\\n\\n([\\s\\S]*?)\\n\\n## '))[1];
const VALIDATOR = fs.readFileSync(path.join(__dirname, 'scenarios/fixtures/validator.py'), 'utf8');

function repo(files) {
  const root = fs.mkdtempSync(path.join(SCRATCH, 'repo-'));
  git(root, 'init', '-q'); git(root, 'config', 'user.name', 'T'); git(root, 'config', 'user.email', 't@example.invalid');
  for (const [file, text] of Object.entries(files)) write(root, file, text);
  git(root, 'add', '-A'); git(root, 'commit', '-qm', 'base');
  return root;
}

function crossTask(commitFirst) {
  const root = repo({ 'a/run_a.py': 'x = 1\n', 'b/run_b.py': 'y = 1\n' });
  assert.equal(cli(root, 'A', 'begin', 'E1', '--files', 'a/**').status, 0);
  assert.equal(cli(root, 'B', 'begin', 'E2', '--files', 'b/**').status, 0);
  write(root, 'a/validate.py', VALIDATOR);
  write(root, 'b/validate.py', VALIDATOR);
  const a = cli(root, 'A', 'finish', '--checked', 'pytest -> 3 passed');
  assert.equal(a.status, 0, a.stderr);
  if (commitFirst) { git(root, 'add', 'a'); git(root, 'commit', '-qm', 'E1'); }
  const b = cli(root, 'B', 'finish', '--checked', 'pytest -> 3 passed');
  const done = path.join(root, 'task_list/done', fs.readdirSync(path.join(root, 'task_list/done')).find(f => f.startsWith('01_')) || 'missing');
  return { b, record: fs.existsSync(done) ? fs.readFileSync(done, 'utf8').replace(/\r\n/g, '\n') : '' };
}

test("a parallel task's finished, uncommitted copy does not refuse this task, and Files lists only this task's files", () => {
  const uncommitted = crossTask(false), committed = crossTask(true);
  for (const { b } of [uncommitted, committed]) assert.equal(b.status, 0, b.stderr);
  assert.equal(section(uncommitted.record, 'Files'), '- b/validate.py (+20 -0, 20 lines)');
  assert.equal(section(committed.record, 'Files'), section(uncommitted.record, 'Files'));
  assert.match(uncommitted.record, /- also changed, not this task's: 1 file \(not judged\)/);
  assert.doesNotMatch(committed.record, /also uncommitted/);
});

test('an ordinary copy inside the task is still refused', () => {
  const root = repo({ 'README.md': '# r\n' });
  cli(root, 'A', 'begin', 'Helpers', '--files', 'src/**');
  write(root, 'src/one.py', VALIDATOR);
  write(root, 'src/two.py', VALIDATOR);
  const r = cli(root, 'A', 'finish', '--checked', 'pytest -> 2 passed');
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /1 new duplicate block/);
});

test('a code file left uncommitted before the session does not use up its free first file', () => {
  const root = repo({ 'src/a.py': 'a = 1\n' });
  write(root, 'src/old.py', 'old = 1\n');
  assert.equal(hook(root, 'docs-snapshot.js', { session_id: 'S3' }).status, 0);
  const first = gate(root, 'S3', 'src/one.py');
  assert.equal(first.status, 0, first.stderr);
  write(root, 'src/one.py', 'one = 1\n');
  const second = gate(root, 'S3', 'src/two.py');
  assert.equal(second.status, 2);
  assert.match(second.stderr, /2nd\+ code file this session and no task is open/);
});

test('explicit shell writes count only for the session that issued them', () => {
  const root = repo({ 'base.js': '0\n' });
  const shell = (tool_name, command) => spawnSync(process.execPath, [path.join(ROOT, 'tools/dispatch.cjs'), 'codex', 'PreToolUse'], {
    cwd: root, env: base, encoding: 'utf8', windowsHide: true,
    input: JSON.stringify({ cwd: root, session_id: 'writer', tool_name, tool_input: { command } }),
  });
  assert.equal(shell('Bash', 'echo "echo x > example.js"').stdout, '{}');
  assert.match(shell('Bash', 'echo x > a.py; echo y > b.py').stdout, /TASK GATE/);
  assert.equal(shell('exec_command', 'echo x > a.py').stdout, '{}');
  assert.equal(gate(root, 'other', 'b.py').status, 0);
  assert.equal(gate(root, 'writer', 'b.py').status, 2);
  assert.match(shell('PowerShell', 'Set-Content -Path c.ps1 -Value 1').stdout, /TASK GATE/);
});

test('a concurrent unclaimed edit after startup leaves the first write free', () => {
  const root = repo({ 'base.js': '0\n' });
  hook(root, 'docs-snapshot.js', { session_id: 'B' });
  assert.equal(gate(root, 'A', 'other.cc').status, 0);
  write(root, 'other.cc', 'int a;\n');
  assert.equal(gate(root, 'B', 'mine.ps1').status, 0);
  assert.equal(gate(root, 'B', 'next.js').status, 2);
});

test('a code file that was uncommitted at session start counts once this session changes it', () => {
  const root = repo({ 'src/a.py': 'a = 1\n' });
  write(root, 'src/old.py', 'old = 1\n');
  hook(root, 'docs-snapshot.js', { session_id: 'S3b' });
  assert.equal(gate(root, 'S3b', 'src/old.py').status, 0);
  write(root, 'src/old.py', 'old = 2\n');
  assert.equal(gate(root, 'S3b', 'src/one.py').status, 2);
  assert.equal(gate(root, 'other-session', 'src/one.py').status, 0);
  assert.equal(gate(root, '', 'src/one.py').status, 2, 'anonymous writes still use the working tree');
});

test('one patch to two files left uncommitted before the session is two files', () => {
  const root = repo({ 'README.md': '# r\n' });
  for (const f of ['a.py', 'b.py']) write(root, f, 'old = 1\n');
  hook(root, 'docs-snapshot.js', { session_id: 'S5' });
  const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts/hooks/task-gate.js')], { cwd: root, encoding: 'utf8', windowsHide: true,
    env: { ...base, ECC_PENDING_FILES: '["a.py","b.py"]' }, input: JSON.stringify({ session_id: 'S5', cwd: root, tool_input: { file_path: path.join(root, 'a.py') } }) });
  assert.equal(r.status, 2);
});

test('a snapshot taken again after compaction does not give a second free file', () => {
  const root = repo({ 'README.md': '# r\n' });
  hook(root, 'docs-snapshot.js', { session_id: 'S6' });
  assert.equal(gate(root, 'S6', 'a.py').status, 0);
  write(root, 'a.py', 'a = 1\n');
  hook(root, 'docs-snapshot.js', { session_id: 'S6', source: 'compact' });
  assert.equal(gate(root, 'S6', 'b.py').status, 2);
});

test('the task gate treats .cjs and .mjs files as code', () => {
  const root = repo({ 'tools/a.cjs': 'module.exports = 1;\n' });
  assert.equal(gate(root, 'S4', 'tools/b.cjs').status, 0, 'the first code file is free');
  write(root, 'tools/b.cjs', 'module.exports = 2;\n');
  const second = gate(root, 'S4', 'tools/c.mjs');
  assert.equal(second.status, 2);
  assert.match(second.stderr, /2nd\+ code file/);
  assert.equal(cli(root, 'S4', 'begin', 'Add c', '--files', 'tools/c.mjs').status, 0);
  assert.equal(gate(root, 'S4', 'tools/c.mjs').status, 0);
});
