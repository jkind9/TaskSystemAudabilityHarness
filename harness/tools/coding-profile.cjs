'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
}

function writeNew(file, content) {
  if (fs.existsSync(file)) {
    if (!fs.readFileSync(file).equals(Buffer.from(content))) throw new Error('Existing file differs: ' + file);
    return;
  }
  fs.writeFileSync(file, content, { flag: 'wx' });
}

function seed(source, target) {
  if (fs.existsSync(source) && !fs.existsSync(target)) fs.copyFileSync(source, target, fs.constants.COPYFILE_EXCL);
}

function linkFile(source, target) {
  const expected = fs.statSync(source);
  const existing = fs.lstatSync(target, { throwIfNoEntry: false });
  if (!existing) return fs.linkSync(source, target);
  if (existing.dev === expected.dev && existing.ino === expected.ino) return;
  if (!existing.isFile() || !fs.readFileSync(target).equals(fs.readFileSync(source))) {
    throw new Error('Existing file differs: ' + target);
  }
  const next = target + '.harness-link';
  fs.linkSync(source, next);
  try { fs.renameSync(next, target); } finally { if (fs.existsSync(next)) fs.unlinkSync(next); }
}

function junction(source, target) {
  const existing = fs.lstatSync(target, { throwIfNoEntry: false });
  if (existing) {
    if (!existing.isSymbolicLink() || fs.realpathSync(target) !== fs.realpathSync(source)) {
      throw new Error('Existing directory differs: ' + target);
    }
    return;
  }
  fs.symlinkSync(source, target, 'junction');
}

function terminalLauncher(provider, variable) {
  return `$previousHome = $env:${variable}
$previousFlow = $env:ECC_TASK_FLOW
try {
  $env:${variable} = Join-Path $PSScriptRoot '.${provider}'
  $env:ECC_TASK_FLOW = 'lean'
  & ${provider} @args
} finally {
  $env:${variable} = $previousHome
  $env:ECC_TASK_FLOW = $previousFlow
}
`;
}

function prepare(home, profile, harness = root) {
  // Both clients receive their home through the launcher, never through a user-wide environment variable.
  for (const [provider, variable, configFiles, instructions, generated] of [
    ['codex', 'CODEX_HOME', ['config.toml', 'auth.json'], 'AGENTS.md', 'INSTRUCTIONS.md'],
    ['claude', 'CLAUDE_CONFIG_DIR', ['.credentials.json'], 'CLAUDE.md', 'CLAUDE.md'],
  ]) {
    const original = path.join(home, '.' + provider);
    const isolated = path.join(profile, '.' + provider);
    fs.mkdirSync(isolated, { recursive: true });
    for (const file of configFiles) seed(path.join(original, file), path.join(isolated, file));
    linkFile(path.join(harness, 'generated', generated), path.join(isolated, instructions));
    writeNew(path.join(profile, provider + '-harness.ps1'), terminalLauncher(provider, variable));
    for (const dir of ['skills', 'commands', 'scripts', 'task-system', 'output-styles']) {
      junction(path.join(harness, dir), path.join(isolated, dir));
    }
    if (provider === 'codex') {
      junction(path.join(harness, 'generated', 'codex-agents'), path.join(isolated, 'agents'));
      junction(path.join(harness, 'rules'), path.join(isolated, 'rules'));
      linkFile(path.join(harness, 'generated', 'codex-hooks.json'), path.join(isolated, 'hooks.json'));
    } else if (!fs.existsSync(path.join(isolated, 'settings.json'))) {
      const source = path.join(original, 'settings.json');
      const settings = fs.existsSync(source) ? readJson(source) : {};
      settings.hooks = readJson(path.join(harness, 'generated', 'claude-hooks.json')).hooks;
      writeNew(path.join(isolated, 'settings.json'), JSON.stringify(settings, null, 2) + '\n');
    }
  }
}

function upgrade(home, profile, harness = root) {
  const taskSystem = path.join(profile, '.codex', 'task-system');
  if (!fs.existsSync(taskSystem) || fs.realpathSync(taskSystem) === fs.realpathSync(path.join(harness, 'task-system'))) {
    prepare(home, profile, harness);
    return null;
  }
  const previous = path.dirname(fs.realpathSync(taskSystem));
  const bindings = [];
  for (const provider of ['codex', 'claude']) {
    for (const dir of ['skills', 'commands', 'scripts', 'task-system', 'output-styles']) {
      bindings.push([path.join(profile, '.' + provider, dir), path.join(previous, dir)]);
    }
  }
  bindings.push([path.join(profile, '.codex', 'agents'), path.join(previous, 'generated', 'codex-agents')]);
  bindings.push([path.join(profile, '.codex', 'rules'), path.join(previous, 'rules')]);
  for (const [provider, target, source] of [
    ['codex', 'AGENTS.md', 'INSTRUCTIONS.md'], ['codex', 'hooks.json', 'codex-hooks.json'], ['claude', 'CLAUDE.md', 'CLAUDE.md'],
  ]) bindings.push([path.join(profile, '.' + provider, target), path.join(previous, 'generated', source)]);
  for (const [target, source] of bindings) {
    const current = fs.lstatSync(target), expected = fs.statSync(source);
    const linked = current.isSymbolicLink() ? fs.realpathSync(target) === fs.realpathSync(source) : current.dev === expected.dev && current.ino === expected.ino;
    if (!linked) throw new Error('Profile binding differs: ' + target);
  }
  const settingsPath = path.join(profile, '.claude', 'settings.json');
  const settings = readJson(settingsPath);
  const oldHooks = readJson(path.join(previous, 'generated', 'claude-hooks.json')).hooks;
  if (JSON.stringify(settings.hooks) !== JSON.stringify(oldHooks)) throw new Error('Claude profile hooks differ: ' + settingsPath);
  const backup = fs.mkdtempSync(path.join(profile, 'upgrade-backup-'));
  const oldSettings = fs.readFileSync(settingsPath);
  const moved = [];
  try {
    for (const [target] of bindings) {
      const saved = path.join(backup, path.relative(profile, target));
      fs.mkdirSync(path.dirname(saved), { recursive: true });
      fs.renameSync(target, saved);
      moved.push([target, saved]);
    }
    settings.hooks = readJson(path.join(harness, 'generated', 'claude-hooks.json')).hooks;
    fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + '\n');
    prepare(home, profile, harness);
  } catch (error) {
    fs.writeFileSync(settingsPath, oldSettings);
    for (const [target, saved] of moved.reverse()) {
      if (fs.lstatSync(target, { throwIfNoEntry: false })) fs.unlinkSync(target);
      fs.renameSync(saved, target);
    }
    throw error;
  }
  fs.writeFileSync(path.join(backup, 'claude-settings.json'), oldSettings);
  return backup;
}

function ideConfig(config, profile, codexAdapter, claudeAdapter) {
  const agents = { ...config.agent_servers };
  for (const [name, entry, provider, variable] of [
    ['Codex (Harness)', codexAdapter, 'codex', 'CODEX_HOME'],
    ['Claude Code (Harness)', claudeAdapter, 'claude', 'CLAUDE_CONFIG_DIR'],
  ]) {
    if (!path.isAbsolute(entry) || !fs.statSync(entry).isFile()) throw new Error('Adapter must be an absolute file path: ' + entry);
    const definition = {
      command: process.execPath,
      args: [entry],
      env: { [variable]: path.join(profile, '.' + provider), ECC_TASK_FLOW: 'lean' },
      use_idea_mcp: true,
    };
    // An entry with the same env is an earlier harness registration, such as one pointing at an IDE's versioned adapter folder.
    if (agents[name] && JSON.stringify(agents[name].env) !== JSON.stringify(definition.env)) {
      throw new Error('Existing ACP agent differs: ' + name);
    }
    agents[name] = definition;
  }
  return { ...config, agent_servers: agents };
}

// IDE updates delete their versioned acp-agents folders, so the adapters live in the profile instead.
// Running this script again updates them to the latest release.
function installAdapters(profile) {
  const folder = path.join(profile, 'acp');
  const packages = ['@agentclientprotocol/codex-acp', '@agentclientprotocol/claude-agent-acp'];
  fs.mkdirSync(folder, { recursive: true });
  const command = 'npm install --no-audit --no-fund --prefix ' + JSON.stringify(folder) + ' ' + packages.map(name => name + '@latest').join(' ');
  if (spawnSync(command, { shell: true, stdio: 'inherit' }).status !== 0) throw new Error('npm install failed in ' + folder);
  return packages.map(name => path.join(folder, 'node_modules', name, 'dist', 'index.js'));
}

// Codex skips a user hook until config.toml holds the hash its app server reports for it.
// A changed hook gets a new hash, so the old entry is replaced rather than added to.
function trustedConfig(text, hooks) {
  const headers = hooks.map(hook => "[hooks.state.'" + hook.key + "']");
  const lines = text.split(/\r?\n/);
  const kept = lines.filter((line, i) => !headers.includes(line) && !(headers.includes(lines[i - 1]) && line.startsWith('trusted_hash')));
  const added = hooks.map((hook, i) => '\n' + headers[i] + '\ntrusted_hash = ' + JSON.stringify(hook.currentHash) + '\n');
  return kept.join('\n').replace(/\n*$/, '\n') + added.join('');
}

function profileHooks(codex, codexHome) {
  return new Promise((resolve, reject) => {
    const child = spawn(JSON.stringify(codex) + ' app-server', { shell: true, env: { ...process.env, CODEX_HOME: codexHome }, windowsHide: true });
    const own = path.join(codexHome, 'hooks.json').toLowerCase();
    let buffer = '';
    const send = message => child.stdin.write(JSON.stringify(message) + '\n');
    const timer = setTimeout(() => { child.kill(); reject(new Error('codex app-server did not answer hooks/list')); }, 60000);
    child.on('error', reject);
    child.stdout.on('data', chunk => {
      buffer += chunk;
      for (let at; (at = buffer.indexOf('\n')) >= 0; buffer = buffer.slice(at + 1)) {
        const message = JSON.parse(buffer.slice(0, at));
        if (message.id === 1) { send({ method: 'initialized' }); send({ id: 2, method: 'hooks/list', params: { cwds: [codexHome] } }); }
        if (message.id !== 2) continue;
        clearTimeout(timer);
        child.stdin.end();
        child.kill();
        if (message.error) return reject(new Error('hooks/list: ' + JSON.stringify(message.error)));
        return resolve(message.result.data.flatMap(entry => entry.hooks).filter(hook => hook.sourcePath.toLowerCase() === own));
      }
    });
    send({ id: 1, method: 'initialize', params: { clientInfo: { name: 'coding-profile', version: '1' } } });
  });
}

async function main() {
  const home = os.homedir();
  const profile = path.join(home, '.agents', 'coding-harness');
  const [codexAdapter, claudeAdapter] = installAdapters(profile);
  const acp = path.join(home, '.jetbrains', 'acp.json');
  const previous = fs.existsSync(acp) ? fs.readFileSync(acp) : undefined;
  const config = ideConfig(previous ? readJson(acp) : {}, profile, codexAdapter, claudeAdapter);
  prepare(home, profile);
  const codexHome = path.join(profile, '.codex');
  const hooks = await profileHooks(path.join(profile, 'acp', 'node_modules', '.bin', 'codex'), codexHome);
  if (hooks.length === 0) throw new Error('Codex reported no hooks from ' + path.join(codexHome, 'hooks.json'));
  const toml = path.join(codexHome, 'config.toml');
  fs.writeFileSync(toml, trustedConfig(fs.existsSync(toml) ? fs.readFileSync(toml, 'utf8') : '', hooks));
  process.stdout.write('Trusted ' + hooks.length + ' Codex hooks in ' + toml + '\n');
  const next = JSON.stringify(config, null, 2) + '\n';
  if (previous?.equals(Buffer.from(next))) return;
  fs.mkdirSync(path.dirname(acp), { recursive: true });
  if (previous) writeNew(path.join(profile, 'acp-before-' + Date.now() + '.json'), previous);
  fs.writeFileSync(acp, next);
  process.stdout.write('Registered both coding agents in ' + acp + '\n');
}

module.exports = { prepare, upgrade, ideConfig, trustedConfig, profileHooks };
if (require.main === module) main().catch(error => { process.stderr.write(error.stack + '\n'); process.exitCode = 1; });
