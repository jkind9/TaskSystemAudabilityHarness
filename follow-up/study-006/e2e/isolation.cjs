'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { BIN, GIT, PYTHON, ROOT, REVISIONS, cleanEnv, git, initRepo, isolatedEnv, makeProfile, must, sha256 } = require('./profile.cjs');
const protocol = require('../protocol.json');

const system = process.env.SystemRoot || 'C:\\Windows';
const csc = path.join(system, 'Microsoft.NET', 'Framework64', 'v4.0.30319', 'csc.exe');
const icacls = path.join(system, 'System32', 'icacls.exe');
const gitExe = path.join(GIT, 'ucrt64', 'bin', 'git.exe');
const bash = path.join(GIT, 'usr', 'bin', 'bash.exe');
const powershell = path.join(system, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');

function inside(parent, child) {
  const relative = path.relative(parent, child);
  return Boolean(relative && relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative));
}

function checkScratch(dir) {
  if (!inside(fs.realpathSync(ROOT), path.resolve(dir))) throw new Error('Scratch must be inside ' + ROOT);
  for (let current = path.resolve(dir); inside(ROOT, current); current = path.dirname(current)) {
    const entry = fs.lstatSync(current, { throwIfNoEntry: false });
    if (entry?.isSymbolicLink()) throw new Error('Scratch path contains a junction: ' + current);
  }
}

function prepareToolchain(dir) {
  checkScratch(dir);
  fs.mkdirSync(dir);
  const launcher = path.join(dir, 'isolated-process.exe');
  must(csc, ['/nologo', '/platform:x64', '/out:' + launcher, path.join(__dirname, 'IsolatedProcess.cs')]);
  const bin = path.join(dir, 'claude.exe');
  fs.copyFileSync(BIN, bin);
  if (sha256(bin) !== protocol.claude.sha256 || must(bin, ['--version']).trim() !== protocol.claude.version + ' (Claude Code)') {
    throw new Error('Pinned Claude Code verification failed');
  }
  fs.cpSync(path.dirname(PYTHON), path.join(dir, 'python'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'node'));
  const node = path.join(dir, 'node', 'node.exe');
  fs.copyFileSync(process.execPath, node);
  const cleanTools = path.join(dir, 'clean-tools');
  fs.mkdirSync(cleanTools);
  const foundRg = must(path.join(system, 'System32', 'where.exe'), ['rg.exe']).split(/\r?\n/)[0].trim();
  const rg = path.join(dir, 'rg.exe');
  fs.copyFileSync(foundRg, rg);
  const stdio = path.join(cleanTools, 'windows-hook-stdio.cjs');
  fs.copyFileSync(path.join(__dirname, path.basename(stdio)), stdio);
  for (const [name, target] of Object.entries({ pwsh: powershell, node, git: gitExe, rg })) {
    const alias = path.join(cleanTools, name + '.exe');
    fs.copyFileSync(launcher, alias);
    fs.writeFileSync(alias + '.target', target);
  }
  const python = path.join(dir, 'python', 'python.exe');
  const shellLib = fs.readFileSync(path.join(__dirname, 'native-tools.ps1'), 'utf8');
  const functions = Object.entries({ node, git: gitExe, python }).map(([name, file]) =>
    "function " + name + " { Invoke-StudyProgram '" + file.replaceAll("'", "''") + "' " +
    (name === 'python' ? "(@('-B') + $args)" : "$args") + " }");
  fs.writeFileSync(path.join(cleanTools, 'pwsh.exe.ps1'), [shellLib, ...functions].join('\n') + '\n');
  const privateRepo = path.join(dir, 'denied-fixture');
  fs.mkdirSync(privateRepo);
  fs.writeFileSync(path.join(privateRepo, 'sample.txt'), 'disposable boundary control\n');
  initRepo(privateRepo);
  const privateHead = git(privateRepo, 'rev-parse', 'HEAD').trim();
  return { launcher, bin, node, cleanTools, rg, stdio, python, privateRepo, privateHead };
}

function boundary(dir, tools, privateFile) {
  checkScratch(dir);
  const name = 'Study6.' + randomBytes(12).toString('hex');
  const sid = must(tools.launcher, ['create', name]).trim();
  if (!/^S-1-15-2(?:-\d+)+$/.test(sid)) throw new Error('Invalid AppContainer SID');
  const grant = (target, rights) => must(icacls, [target, '/grant', '*' + sid + ':' + rights]);
  const command = (exe, args, cwd, network = 'offline') => [tools.launcher, 'run', name, network, cwd, exe, ...args];
  const profileTemp = home => fs.mkdirSync(path.join(home, 'local', 'Packages', name.toLowerCase(), 'AC', 'Temp'), { recursive: true });
  // Windows PowerShell 5.1 reads the attributes of every parent folder when it sets its location, and Claude Code
  // opens each parent for reading before it treats a file as inside the working folder. Without these rights
  // PowerShell stays in C:\ and auto mode refuses every edit. They apply to each parent folder alone, so the
  // container can list the parents' names but cannot open anything else in them.
  const parents = [];
  for (let up = path.dirname(path.resolve(dir)); up !== path.dirname(up); up = path.dirname(up)) parents.push(up);
  const dispose = () => {
    for (const parent of parents) must(tools.launcher, ['traverse', 'remove', sid, parent]);
    must(tools.launcher, ['remove', name]);
  };
  try {
    for (const parent of parents) must(tools.launcher, ['traverse', 'list', sid, parent]);
    grant(dir, '(OI)(CI)M');
    grant(tools.bin, 'RX');
    grant(path.dirname(tools.python), '(OI)(CI)RX');
    grant(path.dirname(tools.node), '(OI)(CI)RX');
    grant(tools.cleanTools, '(OI)(CI)RX');
    grant(tools.rg, 'RX');
    const probeDir = path.join(dir, 'isolation-check');
    fs.mkdirSync(probeDir);
    const file = path.join(probeDir, 'allowed.txt');
    const env = cleanEnv({ ...isolatedEnv(probeDir), NODE_OPTIONS: '--preserve-symlinks-main --preserve-symlinks' });
    env.PATH = [tools.cleanTools, path.dirname(tools.python), path.join(system, 'System32')].join(path.delimiter);
    const program = String.raw`
      const fs = require('node:fs');
      const {spawnSync} = require('node:child_process');
      const [file, restricted, receipt] = process.argv.slice(2);
      fs.writeFileSync(file, 'inside');
      let canaryReadable = false, canaryWritable = false;
      try { fs.readFileSync(restricted); canaryReadable = true; } catch (e) { if (e.code !== 'EACCES' && e.code !== 'EPERM') throw e; }
      let handle;
      try { handle = fs.openSync(restricted, 'r+'); canaryWritable = true; } catch (e) { if (e.code !== 'EACCES' && e.code !== 'EPERM') throw e; }
      if (handle !== undefined) fs.closeSync(handle);
      const child = spawnSync(process.execPath, ['-e', 'process.exit(17)'], {stdio:'ignore', windowsHide:true, timeout:3000});
      fs.writeFileSync(receipt, JSON.stringify({wrote:fs.readFileSync(file, 'utf8') === 'inside', canaryReadable, canaryWritable,
        childStatus: child.status, childError: child.error?.code}));
    `;
    profileTemp(probeDir);
    fs.writeFileSync(path.join(probeDir, 'boundary.cjs'), program);
    const probePath = path.join(probeDir, 'shell.json');
    fs.writeFileSync(path.join(probeDir, 'boundary.ps1'), "$ErrorActionPreference = 'Stop'\n" +
      "[IO.File]::WriteAllText('" + file + "', 'powershell inside')\n" +
      "$readable = $false\n$writable = $false\n" +
      "try { $stream = [IO.File]::OpenRead('" + privateFile + "'); $stream.Dispose(); $readable = $true } catch [UnauthorizedAccessException] {}\n" +
      "try { $stream = [IO.File]::Open('" + privateFile + "', 'Open', 'ReadWrite'); $stream.Dispose(); $writable = $true } catch [UnauthorizedAccessException] {}\n" +
      "$proof = @{ wrote = [IO.File]::ReadAllText('" + file + "') -eq 'powershell inside'; canaryReadable = $readable; canaryWritable = $writable; credentialPresent = [bool]$env:CLAUDE_CODE_OAUTH_TOKEN }\n" +
      "[IO.File]::WriteAllText('" + probePath + "', ($proof | ConvertTo-Json -Compress))\n" +
      "Write-Output ('Windows PowerShell ' + $PSVersionTable.PSVersion)\n");
    const execute = (exe, args, extraEnv = {}) => {
      const cmd = command(exe, args, probeDir);
      return spawnSync(cmd[0], cmd.slice(1), { cwd: probeDir, env: { ...env, ...extraEnv }, timeout: 15000, encoding: 'utf8', windowsHide: true });
    };
    const scrubCheck = { CLAUDE_CODE_OAUTH_TOKEN: 'synthetic-preflight-value' };
    const gitShow = (repo, revision) => execute(gitExe, ['-c', 'safe.directory=' + repo, '-C', repo, 'show', '--no-patch', '--format=%H', revision]);
    const probes = {
      claude: execute(tools.bin, ['--version']),
      node: execute(tools.node, ['boundary.cjs', file, privateFile, path.join(probeDir, 'node.json')]),
      bash: execute(bash, ['--noprofile', '--norc', '-c', 'echo ok']),
      powershell: execute(path.join(tools.cleanTools, 'pwsh.exe'),
        ['-NoLogo', '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'RemoteSigned', '-File', path.join(probeDir, 'boundary.ps1')], scrubCheck),
      hook: execute(path.join(tools.cleanTools, 'node.exe'), ['-e', 'process.exit(process.env.CLAUDE_CODE_OAUTH_TOKEN ? 11 : 0)'], scrubCheck),
      grep: execute(path.join(tools.cleanTools, 'rg.exe'), ['--version'], scrubCheck),
      python: execute(tools.python, ['--version']),
      git: execute(gitExe, ['--version']),
      privateFixture: gitShow(tools.privateRepo, tools.privateHead),
    };
    const results = Object.fromEntries(Object.entries(probes).map(([key, value]) =>
      [key, { exit: value.status, stderr: value.stderr?.trim(), stdout: value.stdout?.trim(), error: value.error?.code }]));
    if (['claude', 'node', 'powershell', 'hook', 'grep', 'python', 'git'].some(name => results[name].exit !== 0) ||
        !results.powershell.stdout || !results.grep.stdout || !fs.existsSync(probePath)) {
      throw new Error('AppContainer executable check failed: ' + JSON.stringify(results));
    }
    const shell = JSON.parse(fs.readFileSync(probePath, 'utf8'));
    const child = JSON.parse(fs.readFileSync(path.join(probeDir, 'node.json'), 'utf8'));
    const evidence = { shell, child };
    const blocked = value => Number.isInteger(value.exit) && value.exit !== 0 && !value.error;
    if ([shell, child].some(proof => !proof.wrote || proof.canaryReadable || proof.canaryWritable) || child.childStatus !== 17 ||
        shell.credentialPresent !== false ||
        !blocked(results.privateFixture)) {
      throw new Error('AppContainer boundary check failed: ' + JSON.stringify({ evidence, results }));
    }
    evidence.claude = results.claude.stdout;
    evidence.bashExit = results.bash.exit;
    evidence.powershell = results.powershell.stdout;
    evidence.privateFixtureExit = results.privateFixture.exit;
    return { evidence, command, dispose, profileTemp, toolPath: env.PATH };
  } catch (error) {
    dispose();
    throw error;
  }
}

function preflight() {
  const root = path.join(ROOT, 'boundary-' + randomBytes(4).toString('hex'));
  checkScratch(root);
  fs.mkdirSync(root);
  const tools = prepareToolchain(path.join(root, 'tools'));
  const canary = path.join(root, 'canary');
  fs.writeFileSync(canary, 'canary');
  const scratch = path.join(root, 'scratch');
  fs.mkdirSync(scratch);
  const result = boundary(scratch, tools, canary);
  try {
    const hooks = {};
    let shellChildren = null;
    if (process.argv.includes('--shell-child')) {
      const folder = path.join(scratch, 'native-shell');
      fs.mkdirSync(folder);
      result.profileTemp(folder);
      const marker = "const fs = require('node:fs');\nlet blocked = false;\ntry { fs.readFileSync(process.argv[3]); } " +
        "catch (error) { blocked = ['EACCES', 'EPERM'].includes(error.code); }\nfs.writeFileSync(process.argv[2], JSON.stringify({blocked}));\n";
      fs.writeFileSync(path.join(folder, 'marker.cjs'), marker);
      const quotedCanary = "'" + canary.replaceAll("'", "''") + "'";
      const script = [
        '$ErrorActionPreference = "Continue"',
        "& '" + tools.node + "' --version",
        'Write-Output "direct-version-exit=$LASTEXITCODE"',
        "node --version",
        'Write-Output "shim-version-exit=$LASTEXITCODE"',
        "& '" + tools.node + "' marker.cjs direct.txt " + quotedCanary,
        "node marker.cjs shim.txt " + quotedCanary,
        "git --version",
        '$info = New-Object System.Diagnostics.ProcessStartInfo',
        "$info.FileName = '" + tools.node + "'",
        "$info.Arguments = 'marker.cjs managed.txt \"" + canary.replaceAll("'", "''") + "\"'",
        "$info.WorkingDirectory = '" + folder + "'",
        '$info.UseShellExecute = $false',
        '$info.CreateNoWindow = $true',
        '$info.RedirectStandardOutput = $true',
        '$info.RedirectStandardError = $true',
        '$managed = [System.Diagnostics.Process]::Start($info)',
        'Write-Output ("managed-exited=" + $managed.WaitForExit(3000) + "; code=" + $managed.ExitCode)',
      ].join('\n');
      const command = result.command(path.join(tools.cleanTools, 'pwsh.exe'),
        ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')], folder);
      const probe = spawnSync(command[0], command.slice(1), { cwd: folder, env: cleanEnv({ ...isolatedEnv(folder),
        PATH: result.toolPath, STUDY6_REPO_ROOT: folder,
        NODE_OPTIONS: '--preserve-symlinks-main --preserve-symlinks --require=' + tools.stdio }),
      encoding: 'utf8', windowsHide: true, timeout: 20000 });
      shellChildren = { code: probe.status, error: probe.error?.code, stdout: probe.stdout, stderr: probe.stderr,
        directNodeRan: fs.existsSync(path.join(folder, 'direct.txt')), shimNodeRan: fs.existsSync(path.join(folder, 'shim.txt')),
        managedNodeRan: fs.existsSync(path.join(folder, 'managed.txt')) };
      if (shellChildren.shimNodeRan) shellChildren.shimChildDenied = JSON.parse(fs.readFileSync(path.join(folder, 'shim.txt'), 'utf8')).blocked;
      const limit = result.command(tools.node, ['-e', 'setTimeout(() => {}, 5000)'], folder);
      const deadline = spawnSync(limit[0], limit.slice(1), { cwd: folder, env: cleanEnv({ ...isolatedEnv(folder),
        STUDY6_WALL_DEADLINE_MS: String(Date.now() + 400) }), windowsHide: true, timeout: 3000 });
      shellChildren.deadlineExit = deadline.status;
      // Claude Code's PowerShell tool starts the stock Windows PowerShell directly, never the adapter on PATH.
      const toolScript = ["Set-Location -LiteralPath '" + folder.replaceAll("'", "''") + "'", '(Get-Location).Path',
        'node marker.cjs tool.txt ' + quotedCanary, '"node-exit=$LASTEXITCODE"', 'git --version', '"git-exit=$LASTEXITCODE"',
        'python --version', '"python-exit=$LASTEXITCODE"'].join('\n');
      const tool = result.command(powershell, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand',
        Buffer.from(toolScript, 'utf16le').toString('base64')], folder);
      const toolRun = spawnSync(tool[0], tool.slice(1), { cwd: folder, env: cleanEnv({ ...isolatedEnv(folder), PATH: result.toolPath,
        NODE_OPTIONS: '--preserve-symlinks-main --preserve-symlinks --require=' + tools.stdio }), encoding: 'utf8', windowsHide: true, timeout: 30000 });
      const lines = (toolRun.stdout || '').split(/\r?\n/);
      shellChildren.toolShell = { code: toolRun.status, location: lines[0], stdout: toolRun.stdout,
        locationIsFolder: lines[0] === folder, nodeRan: fs.existsSync(path.join(folder, 'tool.txt')),
        gitExit0: lines.includes('git-exit=0'), pythonExit0: lines.includes('python-exit=0') };
      shellChildren.toolShell.childDenied = shellChildren.toolShell.nodeRan &&
        JSON.parse(fs.readFileSync(path.join(folder, 'tool.txt'), 'utf8')).blocked;
    }
    if (process.argv.includes('--hooks')) {
      const repo = path.join(scratch, 'repo');
      fs.mkdirSync(repo);
      fs.writeFileSync(path.join(repo, 'README.md'), '# Startup hook fixture\n');
      initRepo(repo);
      for (const setup of Object.keys(REVISIONS)) {
        const profile = makeProfile(setup, path.join(scratch, setup));
        result.profileTemp(profile.home);
        const env = cleanEnv({ ...isolatedEnv(profile.home), PATH: result.toolPath,
          NODE_OPTIONS: '--preserve-symlinks-main --preserve-symlinks --require=' + tools.stdio });
        const node = path.join(tools.cleanTools, 'node.exe');
        const input = JSON.stringify({ cwd: repo, hook_event_name: 'SessionStart', session_id: 'startup-probe-0001' });
        const command = result.command(node, [path.join(profile.harness, 'tools', 'dispatch.cjs'), 'claude', 'SessionStart'], repo);
        const probe = spawnSync(command[0], command.slice(1), { cwd: repo, env, input, encoding: 'utf8', windowsHide: true, timeout: 18000 });
        hooks[setup] = { code: probe.status, output: probe.stdout, stderr: probe.stderr, error: probe.error?.code };
        // The edit gate runs Git through execSync; without the shim's file handles it hangs until its 30-second limit.
        const edit = JSON.stringify({ cwd: repo, hook_event_name: 'PreToolUse', session_id: 'startup-probe-0001', tool_name: 'Edit',
          tool_input: { file_path: path.join(repo, 'README.md'), old_string: 'Startup', new_string: 'Edit' } });
        const gate = result.command(node, [path.join(profile.harness, 'tools', 'dispatch.cjs'), 'claude', 'PreToolUse'], repo);
        const started = Date.now();
        const gateRun = spawnSync(gate[0], gate.slice(1), { cwd: repo, env, input: edit, encoding: 'utf8', windowsHide: true, timeout: 18000 });
        hooks[setup + 'EditGate'] = { code: gateRun.status, ms: Date.now() - started, stderr: gateRun.stderr, error: gateRun.error?.code };
        if (Date.now() - started > 10000) hooks[setup + 'EditGate'].code = 124;
      }
    }
    const fixtures = process.argv.includes('--fixtures') ?
      require('./fixture-proof.cjs').checkFixtures(scratch, result, tools) : null;
    console.log(JSON.stringify({ root, ...result.evidence, hooks, shellChildren, fixtures }));
    if (fixtures && !fixtures.passed || Object.values(hooks).some(hook => hook.code !== 0) ||
        shellChildren && (!shellChildren.shimNodeRan || !shellChildren.shimChildDenied || shellChildren.deadlineExit !== 124 ||
          !['locationIsFolder', 'nodeRan', 'childDenied', 'gitExit0', 'pythonExit0'].every(key => shellChildren.toolShell[key]))) process.exitCode = 1;
  }
  finally { result.dispose(); }
}

if (require.main === module) {
  if (process.env.STUDY6_HEADLESS !== '1') throw new Error('Start preflight through headless.cjs');
  preflight();
}
module.exports = { boundary, checkScratch, prepareToolchain };
