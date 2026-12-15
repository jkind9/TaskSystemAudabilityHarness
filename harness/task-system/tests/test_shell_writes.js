'use strict';
// Shell writes: the files a shell command writes reach the task gate as Write calls.
// Run: node --test task-system/tests/test_shell_writes.js
const [test, assert, fs, os, path] = ['node:test', 'node:assert/strict', 'node:fs', 'node:os', 'node:path'].map(require);
const { spawnSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const { shellWrites } = require(path.join(ROOT, 'tools/shell-writes.cjs'));
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_/i.test(k)));

test('finds the files common shell and PowerShell writes target', () => {
  const cases = [
    ["Set-Content -LiteralPath a.js -Value 'module.exports = 1;' -NoNewline", ['a.js']],
    ["Set-Content -Value 'x' -Encoding utf8 b.py", ['b.py']],
    ["'x' | Out-File -FilePath \"c d.ts\"", ['c d.ts']],
    ['Add-Content src/e.js "line"', ['src/e.js']],
    ['echo hi > f.js 2>&1', ['f.js']],
    ['cat >> g.js <<\'EOF\'\nconst a = 1 > 2 ? h.js : 0;\nEOF\n', ['g.js']],
    ['printf x | tee -a i.js j.js', ['i.js', 'j.js']],
    ["sed -i 's/a/b/' k.js", ['k.js']],
    ['cp template.js l.js && mv m.tmp n.js', ['l.js', 'n.js']],
    ['Copy-Item a.js -Destination o.js', ['o.js']],
    ['New-Item -ItemType File -Path p.js -Value x', ['p.js']],
    ["[System.IO.File]::WriteAllText('q.js', 'x')", ['q.js']],
    ['powershell -NoProfile -Command "Set-Content r.js x"', ['r.js']],
  ];
  for (const [command, files] of cases) assert.deepEqual(shellWrites(command), files, command);
});

test('reads, discarded output, directories and variables are not writes', () => {
  for (const command of [
    'git status 2>/dev/null', 'node build.js > $null', 'Get-Content a.js', 'cat < in.js',
    'New-Item -ItemType Directory -Path src', 'git commit -m "a > b.js"', 'echo x > $target', 'cmd 2>&1',
  ]) assert.deepEqual(shellWrites(command), [], command);
  assert.deepEqual(shellWrites(['powershell', '-Command', 'Set-Content s.js x']), ['s.js']);
});

test('a second code file written by a shell command is refused like an edit', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shell-writes-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const args of [['init', '-q'], ['config', 'user.name', 'T'], ['config', 'user.email', 't@example.invalid']]) spawnSync('git', args, { cwd: dir, env });
  fs.writeFileSync(path.join(dir, 'a.js'), 'const a = 1;\n');
  const call = (provider, tool_name, tool_input) => spawnSync(process.execPath, [path.join(ROOT, 'tools/dispatch.cjs'), provider, 'PreToolUse'], {
    input: JSON.stringify({ cwd: dir, session_id: 'shell-writes-' + path.basename(dir), tool_name, tool_input }), encoding: 'utf8', cwd: dir, env, windowsHide: true,
  });
  const codex = call('codex', 'Bash', { command: "Set-Content -LiteralPath b.js -Value 'x'" });
  assert.match(codex.stdout + codex.stderr, /TASK GATE/);
  const claude = call('claude', 'Bash', { command: 'echo x > c.js' });
  assert.equal(claude.status, 2, claude.stdout);
  assert.match(claude.stderr, /TASK GATE/);
  assert.equal(call('claude', 'Bash', { command: 'git status' }).status, 0);
});
