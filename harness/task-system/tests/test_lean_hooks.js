'use strict';
// Lean profile hooks, each firing and staying quiet: the end-of-session nudge, the session-start
// note, and the task gate's refusal naming `task.js begin` under ECC_TASK_FLOW=lean.
// Run: node --test task-system/tests/test_lean_hooks.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const CLI = path.join(ROOT, 'task-system/task.js');
// finish reads Claude transcripts under the home folder; give every call a scratch home.
const SCRATCH_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'lean-home-'));
test.after(() => fs.rmSync(SCRATCH_HOME, { recursive: true, force: true }));
const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(GIT_|CLAUDE_CODE_SESSION_ID$|CODEX_SESSION_ID$|CODEX_THREAD_ID$)/i.test(k) && k !== 'CLAUDE_PROJECT_DIR' && k !== 'ECC_TASK_FLOW')), USERPROFILE: SCRATCH_HOME, HOME: SCRATCH_HOME };
const hook = (name, cwd, extraEnv = {}, input = {}) => spawnSync(process.execPath, [path.join(ROOT, 'scripts/hooks', name)], {
  input: JSON.stringify({ cwd, session_id: 'lean-hooks', ...input }), cwd, env: { ...env, ...extraEnv }, encoding: 'utf8', windowsHide: true,
});
function repo(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lean-hooks-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const args of [['init', '-q'], ['config', 'user.name', 'T'], ['config', 'user.email', 't@example.invalid']]) spawnSync('git', args, { cwd: root, env });
  fs.writeFileSync(path.join(root, 'a.py'), 'x = 1\n');
  spawnSync('git', ['add', '.'], { cwd: root, env }); spawnSync('git', ['commit', '-qm', 'base'], { cwd: root, env });
  return root;
}
const cli = (root, ...args) => spawnSync(process.execPath, [CLI, ...args], { cwd: root, env, encoding: 'utf8', windowsHide: true });

test('stop gate: an open task gets one line naming task.js finish', t => {
  const root = repo(t);
  cli(root, 'begin', 'Change x', '--files', 'a.py');
  const r = hook('lean-stop-gate.js', root);
  assert.equal(r.status, 2);
  const lines = r.stderr.split('\n').filter(l => l.trim());
  assert.equal(lines.length, 1);
  assert.match(lines[0], /Task 00 is still open\. Run: node "\$HOME\/\.claude\/task-system\/task\.js" finish --checked/);
});

test('stop gate: quiet with no open task, after finish, and outside a repository', t => {
  const root = repo(t);
  assert.equal(hook('lean-stop-gate.js', root).status, 0);
  cli(root, 'begin', 'Change x', '--files', 'a.py');
  cli(root, 'finish', '--checked', 'no test exists: example task');
  assert.equal(hook('lean-stop-gate.js', root).status, 0);
  const plain = fs.mkdtempSync(path.join(os.tmpdir(), 'lean-plain-'));
  t.after(() => fs.rmSync(plain, { recursive: true, force: true }));
  assert.equal(hook('lean-stop-gate.js', plain).status, 0);
});

test('session note names the open task on resume and leaves finished history on the board', t => {
  const root = repo(t);
  assert.equal(hook('lean-session-note.js', root).stdout.trim(), '');
  cli(root, 'begin', 'Part one', '--files', 'a.py');
  assert.match(JSON.parse(hook('lean-session-note.js', root, {}, { source: 'resume' }).stdout).hookSpecificOutput.additionalContext, /Open task 00 "Part one"/);
  cli(root, 'finish', '--checked', 'no test exists: example task', '--left', 'Part two: timestamps.');
  assert.equal(hook('lean-session-note.js', root, {}, { source: 'startup' }).stdout.trim(), '');
});

test('session note: one line for a session outside the queue, the state in at most 1,024 bytes for its runner', t => {
  const root = repo(t);
  cli(root, 'queue', 'add', 'Wider window', '--id', 'E1');
  fs.writeFileSync(path.join(root, 'task_list/queue/RULES.md'), 'Commit after each item.\n');
  const note = input => JSON.parse(hook('lean-session-note.js', root, {}, input).stdout).hookSpecificOutput.additionalContext;
  assert.match(note({ source: 'compact' }), /^Queue board\..*task\.js begin --from \S+ --files <[^>]+> --owner-confirmed.*task\.js queue status --full.*Live page: task_list\/SESSION\.md\.$/);
  fs.appendFileSync(path.join(root, 'task_list/queue/LANE'), 'lean-hooks\n');
  const state = note({ source: 'compact' });
  assert.ok(Buffer.byteLength(state) <= 1024);
  assert.match(state, /^Queue state\. Hold: none\.\nRunners: lean-hooks \(you\)\. Running: none\.\nNext allowed action: task\.js next, then begin --from E1\./);
  assert.match(state, /Detail: task_list\/SESSION\.md\.$/);
  cli(root, 'queue', 'skip', 'E1', 'done by hand');
  assert.equal(hook('lean-session-note.js', root, {}, { source: 'startup' }).stdout, '', 'a finished queue adds nothing');
});

test('queue mode: a session that took an item is not asked to wait on the owner; other sessions are unchanged', t => {
  const root = repo(t);
  const as = (session, ...args) => spawnSync(process.execPath, [CLI, ...args], { cwd: root, env: { ...env, CLAUDE_CODE_SESSION_ID: session }, encoding: 'utf8', windowsHide: true });
  const ask = session => hook('queue-ask-gate.js', root, {}, { session_id: session, tool_name: 'AskUserQuestion', tool_input: {} });
  const stop = session => hook('lean-stop-gate.js', root, {}, { session_id: session });
  assert.equal(ask('lean-hooks').status, 0, 'no queue: the question goes ahead');
  require('./queue-fixture.js').writeGoal(root);
  cli(root, 'queue', 'add', 'Wider window', '--id', 'E1');
  cli(root, 'queue', 'add', 'Longer run', '--id', 'E2');
  assert.equal(ask('lean-hooks').status, 0, 'a queue this session took nothing from');
  assert.equal(stop('lean-hooks').status, 0);
  assert.equal(as('lean-hooks', 'queue', 'lane', '--owner-confirmed').status, 0);
  assert.equal(as('lean-hooks', 'begin', '--from', 'E1', '--files', 'a.py').status, 0);
  const refused = ask('lean-hooks');
  assert.equal(refused.status, 2);
  assert.match(refused.stderr, /Queue mode: the owner is away.*--verdict inconclusive/);
  assert.match(stop('lean-hooks').stderr, /Task 00 is still open\..*Queue mode: the owner is away/);
  assert.equal(ask('other').status, 0, 'another session on the same board still asks');
  assert.equal(stop('other').status, 0);
  as('lean-hooks', 'finish', '--checked', 'no test exists: example', ...require('./queue-fixture.js').measured(root));
  const between = stop('lean-hooks');
  assert.equal(between.status, 2, 'no task open and E2 ready');
  assert.match(between.stderr, /Item E2 is ready\. Queue mode.*task\.js" next\. If the owner told you to stop, stop again\./);
  cli(root, 'queue', 'skip', 'E2', 'owner said no');
  assert.equal(stop('lean-hooks').status, 0, 'nothing ready: the session may stop');
});

test('task gate: under ECC_TASK_FLOW=lean the refusal names task.js begin; the default message is unchanged', t => {
  const root = repo(t);
  assert.equal(hook('task-gate.js', root, {}, { tool_input: { file_path: path.join(root, 'a.py') } }).status, 0);
  fs.writeFileSync(path.join(root, 'a.py'), 'x = 2\n');
  const write = { tool_name: 'Write', tool_input: { file_path: path.join(root, 'b.py'), content: 'y = 1\n' } };
  const lean = hook('task-gate.js', root, { ECC_TASK_FLOW: 'lean' }, write);
  assert.equal(lean.status, 2);
  assert.match(lean.stderr, /node "\$HOME\/\.claude\/task-system\/task\.js" begin "<title>" --files/);
  const plain = hook('task-gate.js', root, {}, write);
  assert.equal(plain.status, 2);
  assert.match(plain.stderr, /plan-to-tasks/);
});

test('task gate: under ECC_TASK_FLOW=lean a write outside the open task names task.js files add', t => {
  const root = repo(t);
  cli(root, 'begin', 'Change x', '--files', 'a.py');
  assert.equal(hook('task-gate.js', root, {}, { tool_input: { file_path: path.join(root, 'a.py') } }).status, 0);
  for (const file of ['a.py', 'b.py']) fs.writeFileSync(path.join(root, file), 'x = 2\n');
  const write = { tool_name: 'Write', tool_input: { file_path: path.join(root, 'b.py'), content: 'y = 1\n' } };
  const lean = hook('task-gate.js', root, { ECC_TASK_FLOW: 'lean' }, write);
  assert.equal(lean.status, 2);
  assert.match(lean.stderr, /node "\$HOME\/\.claude\/task-system\/task\.js" files add b\.py/);
  assert.match(lean.stderr, /separate request .* own record: finish task "?00"? first/);
  const plain = hook('task-gate.js', root, {}, write);
  assert.equal(plain.status, 2);
  assert.match(plain.stderr, /add b\.py to that task's "files:"/);
});

test('task gate: a new file joins the only open task; an existing file, a second task or a peer\'s file does not', t => {
  const root = repo(t);
  const as = (session, ...args) => spawnSync(process.execPath, [CLI, ...args], { cwd: root, env: { ...env, CLAUDE_CODE_SESSION_ID: session }, encoding: 'utf8', windowsHide: true });
  const write = file => hook('task-gate.js', root, { ECC_TASK_FLOW: 'lean' }, { session_id: 'mine', tool_name: 'Write', tool_input: { file_path: path.join(root, file), content: 'y = 1\n' } });
  const listed = () => fs.readFileSync(path.join(root, 'task_list/open', fs.readdirSync(path.join(root, 'task_list/open')).find(name => /mine/.test(name))), 'utf8').match(/^files:\n((?: {2}- .*\n)*)/m)[1].match(/[\w.]+(?=\n)/g);
  as('mine', 'begin', 'Mine', '--files', 'out.json');
  as('peer', 'begin', 'Theirs', '--files', 'peer.py');
  fs.writeFileSync(path.join(root, 'old.py'), 'x = 1\n');
  for (const file of ['one.py', 'two.py', 'two.py']) assert.equal(write(file).status, 0, file);
  assert.deepEqual(listed(), ['out.json', 'one.py', 'two.py']);
  for (const file of ['one.py', 'two.py']) fs.writeFileSync(path.join(root, file), 'y = 1\n');
  assert.match(write('old.py').stderr, /files add old\.py/);
  assert.match(write('peer.py').stderr, /belongs to another session/);
  assert.deepEqual(listed(), ['out.json', 'one.py', 'two.py']);
});

test('task gate: a commit does not give the session a new free code file; another session still has one', t => {
  const root = repo(t);
  const write = (file, session) => hook('task-gate.js', root, { ECC_TASK_FLOW: 'lean' },
    { session_id: session, tool_name: 'Write', tool_input: { file_path: path.join(root, file), content: 'y = 1\n' } });
  assert.equal(write('a.py', 'long').status, 0, 'the first code file is free');
  fs.writeFileSync(path.join(root, 'a.py'), 'x = 2\n');
  spawnSync('git', ['commit', '-qam', 'a'], { cwd: root, env });
  const second = write('b.py', 'long');
  assert.equal(second.status, 2, 'the tree is clean, but this is the session\'s second code file');
  assert.match(second.stderr, /2nd\+ code file this session and no task is open/);
  assert.equal(write('a.py', 'long').status, 0, 'the same file again is still the first');
  assert.equal(write('b.py', 'fresh').status, 0, 'a new session gets its own free file');
  assert.equal(write('b.py', '').status, 0, 'with no session id the gate counts the tree, as before');
});

test('task gate counts code recognized by the size gate', t => {
  const root = repo(t);
  const write = file => hook('task-gate.js', root, { ECC_TASK_FLOW: 'lean' },
    { tool_name: 'Write', tool_input: { file_path: path.join(root, file), content: 'export {};\n' } });
  assert.equal(write('first.cjs').status, 0);
  for (const file of ['next.mjs', 'component.svelte', 'UPPER.JS', 'x.ps1', 'x.psm1', 'x.inl', 'x.cc', 'x.hh', 'x.cxx', 'x.hxx']) {
    const result = write(file);
    assert.equal(result.status, 2, file);
    assert.match(result.stderr, /2nd\+ code file this session/);
  }
});

test('task gate counts a dirty Unicode path as the same file', t => {
  const root = repo(t);
  const file = path.join(root, 'caf\u00e9.py');
  spawnSync('git', ['config', 'core.quotepath', 'true'], { cwd: root, env });
  fs.writeFileSync(file, 'x = 1\n');
  const result = hook('task-gate.js', root, { ECC_TASK_FLOW: 'lean' },
    { tool_name: 'Write', tool_input: { file_path: file, content: 'x = 2\n' } });
  assert.equal(result.status, 0, result.stderr);
});

test('begin run in a subfolder with its own task_list writes the board the gate reads', t => {
  const root = repo(t);
  fs.mkdirSync(path.join(root, 'sub/task_list/done'), { recursive: true });
  fs.writeFileSync(path.join(root, 'a.py'), 'x = 2\n');
  const begun = cli(path.join(root, 'sub'), 'begin', 'Two files', '--files', 'a.py,b.py');
  assert.equal(begun.status, 0, begun.stderr);
  assert.ok(fs.existsSync(path.join(root, 'task_list/open')), 'the record is on the repository-top board');
  assert.ok(!fs.existsSync(path.join(root, 'sub/task_list/open')));
  const result = hook('task-gate.js', root, { ECC_TASK_FLOW: 'lean' },
    { tool_name: 'Write', tool_input: { file_path: path.join(root, 'b.py'), content: 'y = 1\n' } });
  assert.equal(result.status, 0, result.stderr);
});

test('task gate counts the destination of a staged rename once', t => {
  const root = repo(t);
  const name = 'renamed.py';
  const renamed = spawnSync('git', ['mv', 'a.py', name], { cwd: root, env });
  assert.equal(renamed.status, 0, String(renamed.stderr));
  const result = hook('task-gate.js', root, { ECC_TASK_FLOW: 'lean' },
    { tool_name: 'Write', tool_input: { file_path: path.join(root, name), content: 'x = 2\n' } });
  assert.equal(result.status, 0, result.stderr);
});

test('dirty files belong to their writers and anonymous calls use Git status', t => {
  const root = repo(t);
  const gate = (session_id, name) => hook('task-gate.js', root, { ECC_TASK_FLOW: 'lean' },
    { session_id, tool_input: { file_path: path.join(root, name) } });
  fs.writeFileSync(path.join(root, 'other.cc'), 'int a;\n');
  assert.equal(gate('me', 'mine.ps1').status, 0);
  assert.equal(gate('me', 'next.js').status, 2);
  assert.equal(gate('peer', 'other.cc').status, 0);
  assert.equal(gate('peer', 'mine.ps1').status, 2);
  assert.equal(gate('', 'next.js').status, 2);
});

test('a patch counts both pending files before writing', t => {
  const root = repo(t);
  const input = { session_id: 'writer', tool_input: { file_path: path.join(root, 'a.py') } };
  const extra = { ECC_TASK_FLOW: 'lean', ECC_PENDING_FILES: '["a.py","b.py"]' };
  assert.equal(hook('task-gate.js', root, extra, input).status, 2);
});

test('explicit shell writes count only for the session that issued them', t => {
  const root = repo(t);
  const shell = (tool_name, command) => spawnSync(process.execPath, [path.join(ROOT, 'tools/dispatch.cjs'), 'codex', 'PreToolUse'], {
    cwd: root, env, encoding: 'utf8', windowsHide: true,
    input: JSON.stringify({ cwd: root, session_id: 'writer', tool_name, tool_input: { command } }),
  });
  assert.equal(shell('Bash', 'echo "echo x > example.js"').stdout, '{}');
  assert.match(shell('Bash', 'echo x > a.py; echo y > b.py').stdout, /TASK GATE/);
  assert.match(shell('PowerShell', 'Set-Content -Path a.js,b.js -Value 1').stdout, /TASK GATE/);
  assert.match(shell('PowerShell', 'Add-Content -LiteralPath "a.js", "b.js" -Value 1').stdout, /TASK GATE/);
  assert.equal(shell('exec_command', 'echo x > a.py').stdout, '{}');
  const gate = session_id => hook('task-gate.js', root, {}, { session_id, tool_input: { file_path: path.join(root, 'b.py') } });
  assert.equal(gate('peer').status, 0);
  assert.equal(gate('writer').status, 2);
  assert.match(shell('PowerShell', 'Set-Content -Path c.ps1 -Value 1').stdout, /TASK GATE/);
});

function clientWrite(root, provider, file) {
  return spawnSync(process.execPath, [path.join(ROOT, 'tools/dispatch.cjs'), provider, 'PreToolUse'], {
    cwd: root, env, encoding: 'utf8', windowsHide: true,
    input: JSON.stringify({ cwd: root, session_id: provider, tool_name: 'Write', tool_input: { file_path: path.join(root, file), content: 'x\n' } }),
  });
}

test('both clients allow one file and Codex prints the quoted local command on refusal', t => {
  const root = repo(t);
  for (const provider of ['claude', 'codex']) {
    const write = file => clientWrite(root, provider, file);
    assert.equal(write('a.py').stdout, '{}');
    const second = write('b.py');
    if (provider === 'claude') assert.equal(second.status, 2);
    else {
      const decision = JSON.parse(second.stdout).hookSpecificOutput;
      assert.equal(decision.permissionDecision, 'deny');
      const file = path.join(ROOT, 'task-system/task.js').replace(/\\/g, '/');
      assert.ok(decision.permissionDecisionReason.includes('node "' + file + '" begin'));
    }
  }
});

test('failed session tracking blocks the write until the path is repaired', t => {
  for (const provider of ['codex', 'claude']) {
    const root = repo(t);
    const store = path.join(root, '.git/harness-session-files');
    fs.writeFileSync(store, 'occupied');
    const first = clientWrite(root, provider, 'a.js');
    assert.match(first.stderr, /Cannot check or save task scope/);
    if (provider === 'codex') assert.match(first.stdout, /"permissionDecision":"deny"/);
    else assert.equal(first.status, 2);
    assert.match(first.stderr, /claim the file/);
    fs.renameSync(store, store + '.saved');
    assert.equal(clientWrite(root, provider, 'a.js').stdout, '{}');
    fs.writeFileSync(path.join(root, 'a.js'), 'x\n');
    const next = clientWrite(root, provider, 'b.js');
    assert.match(next.stderr, /2nd\+ code file/);
    if (provider === 'codex') assert.match(next.stdout, /"permissionDecision":"deny"/);
    else assert.equal(next.status, 2);
  }
});

test('session tracking survives a repaired Git store after a claimed write', t => {
  const root = repo(t);
  for (const name of ['a.js', 'b.js']) fs.writeFileSync(path.join(root, name), 'old\n');
  assert.equal(cli(root, 'begin', 'Edit a', '--files', 'a.js').status, 0);
  const store = path.join(root, '.git/harness-session-files');
  fs.writeFileSync(store, 'occupied');
  for (const provider of ['claude', 'codex']) {
    const allowed = clientWrite(root, provider, 'a.js');
    assert.equal(allowed.stdout, '{}', allowed.stderr);
    assert.match(allowed.stderr, /open task lists this file/);
  }
  fs.writeFileSync(path.join(root, 'a.js'), 'new\n');
  fs.renameSync(store, store + '.saved');
  assert.match(clientWrite(root, 'codex', 'b.js').stdout, /"permissionDecision":"deny"/);
  assert.equal(clientWrite(root, 'claude', 'b.js').status, 2);
});

test('a claimed write is refused when neither session store is available', t => {
  const root = repo(t);
  assert.equal(cli(root, 'begin', 'Edit a', '--files', 'a.py').status, 0);
  fs.writeFileSync(path.join(root, '.git/harness-session-files'), 'occupied');
  fs.writeFileSync(path.join(root, 'task_list/.baselines/.gitignore'), '!*\n');
  const denied = clientWrite(root, 'codex', 'a.py');
  assert.match(denied.stdout, /"permissionDecision":"deny"/);
  assert.match(denied.stderr, /Cannot save session history/);
});

test('a quoted comma is part of one PowerShell path', t => {
  const { inputsFor } = require('../../tools/dispatch.cjs');
  const cwd = repo(t);
  const inputs = inputsFor({ cwd, tool_name: 'PowerShell', hook_event_name: 'PreToolUse', session_id: 'one',
    tool_input: { command: 'Set-Content -Path "first.js,second.js" -Value 1' } });
  assert.deepEqual(inputs.filter(i => i.shellTarget).map(i => i.tool_input.file_path), [path.join(cwd, 'first.js,second.js')]);
});
