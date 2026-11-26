'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');

const upstream = {
  name: 'superpowers', version: '7.0.2', commit: '22f0b463e7a5e579904dd6211a520321035526f7',
  archive: 'superpowers-22f0b46.zip', sha256: 'e043fe85a450b9ffeb48dea552b081215e2a8654195b173aa4f6622645fdac8e',
  bootstrapSha256: 'af52b160cf00544cf017d05ab88186dc791315ccc40aef8b8354463fbe2cfcd5',
};

function unpackPlugin(root, dir) {
  const file = path.join(root, 'copies', upstream.archive);
  if (createHash('sha256').update(fs.readFileSync(file)).digest('hex') !== upstream.sha256) {
    throw new Error('The Superpowers archive differs from the pinned release.');
  }
  const plugin = path.join(dir, 'superpowers');
  fs.mkdirSync(plugin);
  const unpack = spawnSync(path.join(process.env.SystemRoot, 'System32', 'tar.exe'), ['-xf', file, '-C', plugin],
    { encoding: 'utf8', windowsHide: true });
  if (unpack.status !== 0) throw new Error('Could not extract Superpowers: ' + (unpack.stderr || unpack.error));
  const manifest = JSON.parse(fs.readFileSync(path.join(plugin, '.claude-plugin', 'plugin.json'), 'utf8'));
  if (manifest.name !== upstream.name || manifest.version !== upstream.version) throw new Error('Incorrect plugin manifest.');
  return plugin;
}

function pluginHook(plugin, cleanTools) {
  const script = path.join(plugin, 'hooks', 'run-hook.cmd').replaceAll("'", "''");
  return { type: 'command', command: path.join(cleanTools, 'pwsh.exe'),
    args: ['-NoLogo', '-NoProfile', '-NonInteractive', '-Command', "& '" + script + "' session-start; exit $LASTEXITCODE"] };
}

function adaptHook(root, plugin, cleanTools) {
  const bytes = fs.readFileSync(path.join(root, 'copies', 'superpowers-22f0b46-claude-start.json'));
  if (createHash('sha256').update(bytes).digest('hex') !== upstream.bootstrapSha256) throw new Error('Wrong startup capture.');
  const local = path.join(path.dirname(plugin), 'superpowers-claude-start.json');
  fs.writeFileSync(local, bytes);
  const file = path.join(plugin, 'hooks', 'hooks.json');
  const config = JSON.parse(fs.readFileSync(file, 'utf8'));
  const entry = config.hooks.SessionStart[0];
  if (entry.hooks.length !== 1 || !entry.hooks[0].command.endsWith('run-hook.cmd" session-start')) {
    throw new Error('Unexpected Superpowers startup hook.');
  }
  const hook = { type: 'command', command: path.join(cleanTools, 'node.exe'),
    args: ['-e', "process.stdout.write(require('node:fs').readFileSync(process.argv[1]))", local] };
  entry.hooks[0] = hook;
  fs.writeFileSync(file, JSON.stringify(config, null, 2) + '\n');
  return hook;
}

function pluginRegistered(init) {
  return (init?.plugins || []).some(p => p.name === upstream.name && p.version === upstream.version && p.source === 'superpowers@inline') &&
    (init?.skills || []).includes('superpowers:executing-plans');
}

function bootstrapReceipt(event) {
  return event.subtype === 'hook_response' && event.hook_event === 'SessionStart' && event.exit_code === 0 &&
    typeof event.stdout === 'string' && createHash('sha256').update(event.stdout).digest('hex') === upstream.bootstrapSha256;
}

function bootstrapPresent(stdout, skill) {
  try {
    const payload = JSON.parse(stdout).hookSpecificOutput;
    return payload?.hookEventName === 'SessionStart' && typeof payload.additionalContext === 'string' &&
      payload.additionalContext.replaceAll('\r\n', '\n').includes(skill.trim().replaceAll('\r\n', '\n'));
  } catch { return false; }
}

function probePlugin(dir, tools) {
  const { boundary } = require('./isolation.cjs');
  const { ROOT, cleanEnv, isolatedEnv, MODEL, SHELL_DENIALS } = require('./profile.cjs');
  const outside = path.join(dir, 'probe-canary');
  fs.writeFileSync(outside, 'outside the plugin probe');
  const sandbox = path.join(dir, 'plugin-probe');
  fs.mkdirSync(sandbox);
  const guard = boundary(sandbox, tools, outside);
  try {
    const plugin = unpackPlugin(ROOT, sandbox);
    const cliHome = path.join(sandbox, 'home');
    fs.mkdirSync(cliHome);
    fs.mkdirSync(path.join(cliHome, 'tmp'));
    fs.mkdirSync(path.join(cliHome, '.claude'));
    guard.profileTemp(cliHome);
    const env = cleanEnv({ ...isolatedEnv(cliHome), PATH: guard.toolPath, CLAUDE_PLUGIN_ROOT: plugin,
      DISABLE_AUTOUPDATER: '1', CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1' });
    const run = (bin, args, options = {}) => {
      const [launcher, ...params] = guard.command(bin, args, sandbox);
      return spawnSync(launcher, params, { cwd: sandbox, env, encoding: 'utf8', windowsHide: true, timeout: 30000, ...options });
    };
    const manifest = run(tools.bin, ['plugin', 'validate', plugin]);
    const hook = pluginHook(plugin, tools.cleanTools);
    const result = run(hook.command, hook.args);
    const skill = fs.readFileSync(path.join(plugin, 'skills', 'using-superpowers', 'SKILL.md'), 'utf8');
    const emitted = bootstrapPresent(result.stdout, skill);
    const replay = adaptHook(ROOT, plugin, tools.cleanTools);
    const replayed = run(replay.command, replay.args);
    const identical = createHash('sha256').update(replayed.stdout || '').digest('hex') === upstream.bootstrapSha256;
    // A closed local endpoint exercises CLI startup in the offline container without a paid response.
    const init = run(tools.bin, ['-p', '--model', MODEL, '--permission-mode', 'auto', '--strict-mcp-config',
      '--disallowedTools', SHELL_DENIALS.join(','), '--plugin-dir', plugin, '--output-format', 'stream-json',
      '--verbose', 'Startup probe.'], { env: { ...env, CLAUDE_CODE_OAUTH_TOKEN: 'offline-probe',
        ANTHROPIC_BASE_URL: 'http://127.0.0.1:9', CLAUDE_CODE_USE_POWERSHELL_TOOL: '1',
        CLAUDE_CODE_DISABLE_WINDOWS_SHELL_LAUNCHER: '1', API_MAX_RETRIES: '0' } });
    fs.writeFileSync(path.join(dir, 'offline-cli.jsonl'), init.stdout || '');
    fs.writeFileSync(path.join(dir, 'offline-cli.stderr'), init.stderr || init.error?.message || '');
    const events = (init.stdout || '').split(/\r?\n/).filter(Boolean).flatMap(line => {
      try { return [JSON.parse(line)]; } catch { return []; }
    });
    const registered = events.some(e => e.type === 'system' && e.subtype === 'init' && pluginRegistered(e));
    const cliBootstrap = events.some(bootstrapReceipt);
    return { ...upstream, validationExit: manifest.status, hookExit: result.status,
      bashExit: guard.evidence.bashExit, fullBootstrap: emitted,
      nativeReady: manifest.status === 0 && result.status === 0 && emitted,
      windows: { byteIdentical: identical, registered, cliBootstrap, ready: manifest.status === 0 &&
        replayed.status === 0 && identical && registered && cliBootstrap } };
  } finally { guard.dispose(); }
}

module.exports = { adaptHook, bootstrapPresent, bootstrapReceipt, pluginRegistered, probePlugin, unpackPlugin, upstream };

if (require.main === module) {
  if (process.env.STUDY6_HEADLESS !== '1') throw new Error('Use headless.cjs comparator.');
  const { ROOT } = require('./profile.cjs'), { prepareToolchain } = require('./isolation.cjs');
  const dir = fs.mkdtempSync(path.join(ROOT, 'retest-probe-'));
  const proof = probePlugin(dir, prepareToolchain(path.join(dir, 'tools')));
  fs.writeFileSync(path.join(dir, 'proof.json'), JSON.stringify(proof, null, 2) + '\n');
  console.log(JSON.stringify({ dir, ...proof }));
  if (!proof.windows.ready) process.exitCode = 1;
}
