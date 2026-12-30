'use strict';
// Runs one worker in Codex. Codex's own sandbox does the isolation here: its commands can read only the listed folders.
const fs = require('node:fs');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');

const MODEL = 'gpt-6-luna';
const extensions = path.join(process.env.USERPROFILE || '', '.vscode', 'extensions');
const slash = p => path.resolve(p).replaceAll('\\', '/');

/** The newest Codex the VS Code extension supplies. The copy on PATH lacks a helper program it needs. */
function binary() {
  const versions = fs.readdirSync(extensions).filter(n => /^openai\.chatgpt-.*win32-x64$/.test(n))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  if (!versions.length) throw Error('The OpenAI VS Code extension is not installed');
  return path.join(extensions, versions.at(-1), 'bin', 'windows-x86_64', 'codex.exe');
}

/** The benchmark's own signed-in Codex profile. Runs read its sign-in and never change its settings. */
function profileHome(repo) {
  return JSON.parse(fs.readFileSync(path.join(repo, 'kept-data/2026-12-04-freeze.json'), 'utf8')).sharedProfile;
}

/**
 * Gives a project one build's instructions and hooks. They sit in the project instead of the shared profile, so
 * workers on different builds can run at once.
 */
function installInProject(profile, folder) {
  if (!profile.harness) return;
  const from = path.join(profile.home, '.codex');
  fs.copyFileSync(path.join(from, 'AGENTS.md'), path.join(folder, 'AGENTS.md'));
  fs.mkdirSync(path.join(folder, '.codex'));
  fs.copyFileSync(path.join(from, 'hooks.json'), path.join(folder, '.codex', 'hooks.json'));
  const guide = path.join(profile.harness, 'skills', 'experiment-queue');
  if (fs.existsSync(guide)) fs.cpSync(guide, path.join(folder, '.agents', 'skills', 'experiment-queue'), { recursive: true });
  // The sandbox cannot resolve the installed links, so Node looks for the task command's imports beside the link itself.
  for (const name of ['checks', 'core', 'scripts', 'state']) {
    const link = path.join(profile.home, '.claude', name);
    if (!fs.existsSync(link)) fs.symlinkSync(path.join(profile.harness, name), link, 'junction');
  }
}

function settings({ profile, folder, python }) {
  const search = path.join(path.dirname(python), '..', 'rg');
  const read = [path.dirname(python), search, path.dirname(process.execPath), path.join(process.env.ProgramFiles, 'Git'),
    ...(profile.harness ? [profile.harness, profile.home] : []), ...(profile.bin ? [profile.bin] : [])];
  const files = [':minimal', ...read.map(slash)].map(p => [p, 'read']);
  files.push([slash(folder), 'write'], [slash(path.join(folder, '.git')), 'write']);
  const table = entries => '{' + entries.map(([k, v]) => JSON.stringify(k) + '=' + JSON.stringify(v)).join(',') + '}';
  const shell = { HOME: profile.home, USERPROFILE: profile.home, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: 'NUL', PYTHONDONTWRITEBYTECODE: '1',
    PATH: [...(profile.bin ? [profile.bin] : []), path.dirname(python), search, path.dirname(process.execPath), path.join(process.env.ProgramFiles, 'Git', 'cmd'),
      path.join(process.env.SystemRoot, 'System32'), path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0')].join(';'),
    NODE_OPTIONS: '--preserve-symlinks --preserve-symlinks-main' };
  return ['--enable', 'prefer_mxc', '-c', 'windows.sandbox="elevated"', '-c', 'permissions.discern={filesystem=' + table(files) + ',network={enabled=false}}',
    '-c', 'default_permissions="discern"', '-c', 'shell_environment_policy.set=' + table(Object.entries(shell)), '-c', 'allow_login_shell=false'];
}

function environment(repo, profile) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(CLAUDE|ANTHROPIC|OPENAI|CODEX|HARNESS)/i.test(k)));
  return { ...env, CODEX_HOME: profileHome(repo), HOME: profile.home, USERPROFILE: profile.home };
}

/** Runs one command in the worker's sandbox, without a model. */
function sandbox({ repo, profile, folder, python }, command, timeout = 60000) {
  return spawnSync(binary(), ['sandbox', ...settings({ profile, folder, python }), '-P', 'discern', '--', ...command],
    { cwd: folder, env: { ...environment(repo, profile), CODEX_SESSION_ID: 'rehearsal' }, encoding: 'utf8', windowsHide: true, timeout });
}

/** Loads the project's instructions and hooks, and leaves out the profile's extras. The profile's own settings stay on: they hide this PC's installed skills. */
const project = folder => ['-c', 'projects={' + JSON.stringify(folder) + '={trust_level="trusted"}}', '-c', 'project_doc_max_bytes=131072',
  '--disable', 'apps', '--disable', 'plugins', '--disable', 'remote_plugin'];

/** The harness skills a worker would see, as full paths, without a model. */
function skills({ repo, profile, folder }) {
  const p = spawnSync(binary(), ['debug', 'prompt-input', ...project(folder), 'x'], { cwd: folder, env: environment(repo, profile), encoding: 'utf8', windowsHide: true, timeout: 60000 });
  if (p.status !== 0) throw Error('Could not list skills: ' + p.stderr.slice(-300));
  const roots = Object.fromEntries([...p.stdout.matchAll(/`(r\d+)` = `([^`]+)`/g)].map(m => [m[1], m[2]]));
  return [...new Set([...p.stdout.matchAll(/file: (r\d+)\/([^)]*experiment-queue\/SKILL\.md)\)/g)].map(m => roots[m[1]] + '/' + m[2]))];
}

function run({ repo, profile, folder, python, prompt, log, seconds, effort = 'high' }) {
  const args = ['exec', '-m', MODEL, '-c', `model_reasoning_effort="${effort}"`, '--json', '--ephemeral', ...project(folder),
    '--dangerously-bypass-hook-trust', '--no-subagents',
    '-c', 'approval_policy="never"', '-c', 'web_search="disabled"', ...settings({ profile, folder, python }), '-C', folder, '-'];
  return new Promise(resolve => {
    const child = spawn(binary(), args, { cwd: folder, env: environment(repo, profile), windowsHide: true });
    const events = fs.createWriteStream(log);
    let text = '', errors = '', late = false;
    child.stdout.setEncoding('utf8').on('data', d => { text += d; events.write(d); });
    child.stderr.setEncoding('utf8').on('data', d => { errors = (errors + d).slice(-4000); });
    child.stdin.on('error', () => {});
    child.stdin.end(prompt);
    const timer = setTimeout(() => { late = true; spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true }); }, seconds * 1000);
    child.on('error', e => { errors += e.message; });
    child.on('close', code => { clearTimeout(timer); events.end(() => resolve({ code, late, errors, ...usage(text) })); });
  });
}

/** Totals from Codex's event log. Its input count already includes cached tokens. */
function usage(text) {
  const found = { started: false, tokens: 0, output: 0, complete: false, failure: null };
  let pending = false, partial = false;
  const count = n => Number.isSafeInteger(n) && n >= 0;
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    let e; try { e = JSON.parse(line); } catch { partial = true; continue; }
    if (e.type === 'turn.started') {
      partial ||= pending;
      pending = found.started = true;
    }
    if (e.type === 'turn.completed') {
      const { input_tokens: input, output_tokens: output } = e.usage || {};
      partial ||= !pending || !count(input) || !count(output);
      pending = false;
      if (count(input)) found.tokens += input;
      if (count(output)) { found.tokens += output; found.output += output; }
    }
    if (e.type === 'turn.failed') found.failure = e.error?.message || 'turn failed';
    if (e.type === 'error' && /auth|quota|rate.limit|usage.limit|sign.in|log.in/i.test(e.message)) found.failure = 'service refused the request';
  }
  found.complete = found.started && !pending && !partial && !found.failure && found.tokens > 0;
  return found;
}

module.exports = { MODEL, binary, installInProject, run, sandbox, skills, usage };
