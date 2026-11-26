'use strict';
// Study 6 profiles use a separate home for each role.
//   deployed   the harness at 353db80, installed into the run's home by its own tools/install.cjs
//   candidate  the harness at 37670e0, installed the same way
//   stock      an empty profile: no instructions, hooks, skills, output style or task.js
// Every run gets its own home: HOME, USERPROFILE, CLAUDE_CONFIG_DIR, TEMP and TMP all point into it.
// Runs must sit outside C:\Users\<name>: Claude Code reads <folder>/.claude/CLAUDE.md for every folder
// above the working folder, so a run under the owner's home loads the live harness instructions
// whatever profile it was given (found by this study's first smoke test).
// Sign-in: the owner's current access token goes in CLAUDE_CODE_OAUTH_TOKEN and is never written to
// disk. A run holds no refresh token, so it cannot rotate the owner's login; a run that could outlive
// the token is refused.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { unpackPlugin, upstream } = require('./retest.cjs');

const ROOT = 'C:\\tmp\\h6';
const BIN = path.join(ROOT, 'bin', 'claude.exe');
const PYTHON = 'C:\\Users\\james\\AppData\\Roaming\\uv\\python\\cpython-3.11.18-windows-x86_64-none\\python.exe';
const GIT = 'C:\\Program Files\\Git';
const MODEL = 'claude-haiku-5-5';
const EFFORT = 'high';
const REVISIONS = { deployed: '353db80', candidate: '37670e0', 'candidate-slim': '075f9c2', 'deployed-current': '3677d38', 'candidate-page': '9170938' };
// Outward-facing tools are off in every setup: messages to the owner's other sessions on this machine,
// phone notifications, remote triggers and the web.
const DENIED_TOOLS = ['SendMessage', 'ListAgents', 'PushNotification', 'RemoteTrigger', 'WebSearch', 'WebFetch', 'DesignSync'];
const SHELL_DENIALS = [...DENIED_TOOLS, 'Bash'];
const privateUserFolders = ['Documents', '.claude', '.codex'].map(name => path.join(os.homedir(), name).replaceAll('\\', '/'));

const sha256 = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
function must(command, argv, options = {}) {
  const r = spawnSync(command, argv, { encoding: 'utf8', windowsHide: true, maxBuffer: 256 * 1024 * 1024, ...options });
  if (r.status !== 0) throw new Error(command + ' ' + argv.join(' ') + ' failed: ' + (r.stderr || r.error?.message || r.status));
  return r.stdout;
}

/** The owner's access token and the minutes it has left. */
function token() {
  const o = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.claude', '.credentials.json'), 'utf8')).claudeAiOauth;
  return { value: o.accessToken, minutesLeft: (o.expiresAt - Date.now()) / 60000 };
}

/** A new profile for one setup at <dir>/home. The harness setups get their own copy of the revision. */
function makeProfile(setup, dir) {
  const home = path.join(dir, 'home'), claude = path.join(home, '.claude');
  fs.mkdirSync(path.join(home, 'tmp'), { recursive: true });
  for (const name of ['local', 'roaming']) fs.mkdirSync(path.join(home, name));
  let harness = null, plugin = null;
  if (setup === 'stock' || setup === 'superpowers-windows') {
    fs.mkdirSync(claude, { recursive: true });
    if (setup === 'superpowers-windows') plugin = unpackPlugin(ROOT, dir);
  }
  else if (REVISIONS[setup]) {
    const exported = path.join(ROOT, 'copies', REVISIONS[setup], 'harness');
    harness = path.join(dir, 'harness');
    fs.cpSync(exported, harness, { recursive: true });
    must(process.execPath, [path.join(harness, 'tools', 'install.cjs'), home, path.join(dir, 'installation.json')], { env: cleanEnv({ HOME: home, USERPROFILE: home }) });
  } else throw new Error('unknown setup ' + setup);
  const file = path.join(claude, 'settings.json');
  const settings = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  settings.permissions = { ...(settings.permissions || {}), deny: privateUserFolders.flatMap(p =>
    ['Read', 'Edit', 'Write'].map(tool => tool + '(//' + p.replace(':', '').toLowerCase() + '/**)')) };
  fs.writeFileSync(file, JSON.stringify(settings, null, 2) + '\n');
  return { setup, revision: plugin ? upstream.commit : REVISIONS[setup] || null, home, harness, plugin,
    task: harness ? path.join(harness, 'task-system', 'task.js') : null };
}

/** Only Windows runtime variables and the explicitly selected toolchain reach a trial. */
function cleanEnv(extra) {
  const permitted = /^(SystemRoot|SystemDrive|windir|COMSPEC|PATHEXT|PROCESSOR_ARCHITECTURE|NUMBER_OF_PROCESSORS|OS)$/i;
  const dirs = [path.dirname(process.execPath), path.join(GIT, 'cmd'), path.join(GIT, 'bin'), path.dirname(PYTHON)];
  return { ...Object.fromEntries(Object.entries(process.env).filter(([key]) => permitted.test(key))),
    PATH: [...dirs, path.join(process.env.SystemRoot, 'System32'),
      path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0')].join(path.delimiter),
    GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: 'NUL', ...extra };
}

/** Environment and arguments for one Claude Code session of a profile. */
function launch(profile, { budgetUsd, minutes, bin = BIN }) {
  const t = token();
  if (t.minutesLeft < minutes + 20) throw new Error('the access token has ' + Math.round(t.minutesLeft) + ' minutes left; this run may need ' + minutes + '. Wait for the owner\'s sessions to refresh it.');
  const h = profile.home;
  const env = cleanEnv(isolatedEnv(h));
  Object.assign(env, {
    CLAUDE_CODE_OAUTH_TOKEN: t.value, CLAUDE_CODE_SUBAGENT_MODEL: MODEL, USE_BUILTIN_RIPGREP: '0',
    CLAUDE_CODE_USE_POWERSHELL_TOOL: '1', CLAUDE_CODE_DISABLE_WINDOWS_SHELL_LAUNCHER: '1',
    DISABLE_AUTOUPDATER: '1',
    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1', DISABLE_TELEMETRY: '1', DISABLE_ERROR_REPORTING: '1',
  });
  const args = ['-p', '--model', MODEL, '--effort', EFFORT, '--permission-mode', 'auto', '--strict-mcp-config', '--disallowedTools', SHELL_DENIALS.join(','),
    '--max-budget-usd', String(budgetUsd), '--input-format', 'stream-json',
    '--output-format', 'stream-json', '--verbose', '--replay-user-messages'];
  if (profile.plugin) args.push('--plugin-dir', profile.plugin);
  return { bin, env, args, tokenMinutesLeft: Math.floor(t.minutesLeft) };
}

function isolatedEnv(home) {
  const tmp = path.join(home, 'tmp');
  return { HOME: home, USERPROFILE: home, CLAUDE_CONFIG_DIR: path.join(home, '.claude'),
    PYTHONDONTWRITEBYTECODE: '1',
    TEMP: tmp, TMP: tmp, APPDATA: path.join(home, 'roaming'), LOCALAPPDATA: path.join(home, 'local') };
}

/** What every run records about its inputs. */
function pins(profile) {
  return { setup: profile.setup, revision: profile.revision, model: MODEL, effort: EFFORT, bin: BIN, binSha256: sha256(BIN), deniedTools: DENIED_TOOLS,
    instructionsSha256: fs.existsSync(path.join(profile.home, '.claude', 'CLAUDE.md')) ? sha256(path.join(profile.home, '.claude', 'CLAUDE.md')) : null };
}

/** Git, quietly, in `cwd`, with this study's local identity. */
function git(cwd, ...argv) {
  return must(path.join(GIT, 'cmd', 'git.exe'), ['-c', 'safe.directory=' + cwd.replaceAll('\\', '/'), ...argv],
    { cwd, env: cleanEnv({ TEMP: os.tmpdir(), TMP: os.tmpdir() }) });
}
function initRepo(repo) {
  git(repo, 'init', '-q');
  git(repo, 'config', 'user.name', 'Study Owner');
  git(repo, 'config', 'user.email', 'owner@example.invalid');
  git(repo, 'config', 'core.autocrlf', 'false');
  git(repo, 'add', '-A');
  git(repo, 'commit', '-qm', 'base');
}

module.exports = { ROOT, BIN, PYTHON, GIT, MODEL, EFFORT, REVISIONS, DENIED_TOOLS, SHELL_DENIALS,
  sha256, must, token, makeProfile, cleanEnv, isolatedEnv, launch, pins, git, initRepo };
