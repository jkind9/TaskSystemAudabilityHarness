'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { root, render, POLICY } = require('./render.cjs');
const { envKeysOf, retireEnv, installVersion } = require('./install-version.cjs');
const USAGE = 'usage: node tools/install.cjs [--version <tag>] [home] [installation.json]';
const args = [];
let version = null;
for (let i = 2; i < process.argv.length; i++) {
  const arg = process.argv[i];
  if (arg === '--version' || arg.startsWith('--version=')) {
    version = arg === '--version' ? process.argv[++i] : arg.slice('--version='.length);
    if (!version || version.startsWith('-')) { console.error('--version needs a tag.\n' + USAGE); process.exit(1); }
  } else if (arg.startsWith('-')) { console.error('Unknown option ' + arg + '.\n' + USAGE); process.exit(1); }
  else args.push(arg);
}
if (args.length > 2) { console.error('Too many arguments.\n' + USAGE); process.exit(1); }
const home = path.resolve(args[0] || require('node:os').homedir());
const installationFile = args[1] || path.join(root, 'installation.json');
if (version) process.exit(installVersion({ root, tag: version, home, installationFile, spawnSync }));
const backup = path.join(home, '.agents', 'harness-backups', new Date().toISOString().replace(/[:.]/g, '-'));
const undo = [];
const instructionSnapshots = new Map();
// Snapshot independent bytes BEFORE render, which can write through installed hardlinks.
function snapshotInstructions() {
  const previous = path.join(root, 'installation.json');
  const live = fs.existsSync(previous) ? JSON.parse(fs.readFileSync(previous, 'utf8')).instructions || [] : [];
  for (const target of new Set([...live, path.join(home, '.claude', 'CLAUDE.md'), path.join(home, '.codex', 'AGENTS.md'), path.join(home, '.claude', 'AGENTS.md')])) {
    if (!fs.existsSync(target) || !fs.statSync(target).isFile()) continue;
    const relative = path.relative(home, target);
    const outside = relative.startsWith('..') || path.isAbsolute(relative);
    const saved = path.join(backup, outside ? '.external-instructions/' + instructionSnapshots.size : relative);
    fs.mkdirSync(path.dirname(saved), { recursive: true });
    fs.copyFileSync(target, saved);
    instructionSnapshots.set(target, saved);
  }
}
function removeBinding(target) {
  if (!fs.lstatSync(target, { throwIfNoEntry: false })) return;
  try { fs.unlinkSync(target); } catch (error) {
    if (!fs.lstatSync(target).isSymbolicLink()) throw error;
    fs.rmdirSync(target);
  }
}
function preserve(target) {
  if (!fs.lstatSync(target, { throwIfNoEntry: false })) { undo.push(() => removeBinding(target)); return; }
  const relative = path.relative(home, target);
  if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('Backup target outside home');
  const dest = path.join(backup, relative);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (instructionSnapshots.has(target)) {
    const binding = path.join(backup, '.bindings', relative);
    fs.mkdirSync(path.dirname(binding), { recursive: true });
    fs.renameSync(target, binding);
    undo.push(() => { removeBinding(target); fs.renameSync(binding, target); });
  } else {
    fs.renameSync(target, dest);
    undo.push(() => { removeBinding(target); fs.renameSync(dest, target); });
  }
}
function link(target, source, directory) {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  if (fs.existsSync(target) && fs.realpathSync(target).toLowerCase() === fs.realpathSync(source).toLowerCase()) return;
  preserve(target);
  if (directory) fs.symlinkSync(source, target, 'junction');
  else fs.linkSync(source, target);
}
function saveConfig(file, content) {
  if (fs.existsSync(file)) {
    const destination = path.join(backup, path.relative(home, file));
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.copyFileSync(file, destination);
    const previous = fs.readFileSync(file);
    undo.push(() => fs.writeFileSync(file, previous));
  } else undo.push(() => removeBinding(file));
  fs.writeFileSync(file, content);
}
const HIDDEN = 'user-invocable-only';
function hiddenNames() {
  const profile = JSON.parse(fs.readFileSync(path.join(root, 'core', 'skills.json'), 'utf8'));
  const keep = new Set([...profile.listed, ...profile.stockSkills]);
  const skills = fs.readdirSync(path.join(root, 'skills')).filter(name => fs.existsSync(path.join(root, 'skills', name, 'SKILL.md')));
  return skills.filter(name => !keep.has(name)).sort();
}
/** The owner's overrides kept, a previous install's unchanged ones retired, then this install's added. */
function skillOverrides(current = {}) {
  const previous = fs.existsSync(installationFile) ? JSON.parse(fs.readFileSync(installationFile, 'utf8')).skillOverrides || [] : [];
  const next = Object.fromEntries(Object.entries(current).filter(([name, value]) => !(previous.includes(name) && value === HIDDEN)));
  for (const name of hiddenNames()) next[name] ??= HIDDEN;
  return next;
}
// An earlier install can point to another checkout. Leave unrelated links and real folders alone.
function retireLink(client, name) {
  const target = path.join(home, client, name);
  if (!fs.lstatSync(target, { throwIfNoEntry: false })?.isSymbolicLink()) return;
  const tasks = path.join(home, client, 'task-system');
  if (!fs.existsSync(tasks)) return;
  const expected = path.join(path.dirname(fs.realpathSync(tasks)), name);
  const actual = path.resolve(path.dirname(target), fs.readlinkSync(target));
  if (!path.relative(expected, actual)) preserve(target);
}

// Dev linked approvals into its own checkout. Keep only the currently active rules in the user's home.
function keepCodexRules(previous, restore) {
  const rules = path.join(home, '.codex', 'rules');
  const older = restore && path.join(restore, '.codex', 'rules');
  if (older && fs.lstatSync(older, { throwIfNoEntry: false })) {
    console.error('Review older Codex rules before removal. They remain inactive in ' + older);
  }
  if (!previous?.home || path.resolve(previous.home) !== home) return;
  if (!fs.lstatSync(rules, { throwIfNoEntry: false })?.isSymbolicLink()) return;
  const tasks = path.join(home, '.codex', 'task-system');
  if (!fs.existsSync(tasks) || !fs.existsSync(rules)) return;
  const dev = path.dirname(fs.realpathSync(tasks));
  if (path.relative(path.join(dev, 'rules'), fs.realpathSync(rules))) return;

  const active = fs.readdirSync(rules).filter(name => name.endsWith('.rules'));
  if (!active.length) return preserve(rules);
  const copy = path.join(backup, '.active-rules');
  fs.mkdirSync(copy, { recursive: true });
  for (const name of active) fs.copyFileSync(path.join(rules, name), path.join(copy, name));
  preserve(rules);
  fs.renameSync(copy, rules);
  undo.push(() => fs.renameSync(rules, copy));
}
try {
  const previous = fs.existsSync(installationFile) ? JSON.parse(fs.readFileSync(installationFile, 'utf8')) : null;
  // A reinstall must restore the first backup, even after an earlier failed attempt.
  const restore = previous && path.resolve(previous.home) === home ? previous.restore : backup;
  keepCodexRules(previous, restore);
  snapshotInstructions();
  const revision = render(home);
  preserve(path.join(home, ".claude", "AGENTS.md"));
  for (const client of ['.claude', '.codex']) retireLink(client, 'commands');
  for (const dir of ['scripts', 'skills', 'task-system', 'output-styles']) {
    for (const provider of ['claude', 'codex']) link(path.join(home, '.' + provider, dir), path.join(root, dir), true);
  }
  // Claude would load every Markdown file in the old shared rules folder.
  const claudeRules = path.join(home, '.claude', 'rules');
  if (fs.lstatSync(claudeRules, { throwIfNoEntry: false })) preserve(claudeRules);
  link(path.join(home, '.agents', 'skills'), path.join(root, 'skills'), true);
  // Claude lists every agent in every chat (13,006 bytes for these 50 in Study 6), so a project that
  // uses them links them with tools/agents.cjs. An earlier install's link moves into the backup.
  const claudeAgents = path.join(home, '.claude', 'agents');
  if (fs.existsSync(claudeAgents) && fs.realpathSync(claudeAgents).toLowerCase() === fs.realpathSync(path.join(root, 'agents')).toLowerCase()) preserve(claudeAgents);
  link(path.join(home, '.codex', 'agents'), path.join(root, 'generated', 'codex-agents'), true);
  // One instruction file per assistant. Claude's omits the rules and style it loads natively.
  const instructions = [path.join(home, '.claude', 'CLAUDE.md'), path.join(home, '.codex', 'AGENTS.md')];
  link(instructions[0], path.join(root, 'generated', 'CLAUDE.md'), false);
  link(instructions[1], path.join(root, 'generated', 'INSTRUCTIONS.md'), false);
  const settingsFile = path.join(home, '.claude', 'settings.json');
  const settings = fs.existsSync(settingsFile) ? JSON.parse(fs.readFileSync(settingsFile, 'utf8')) : {};
  if (!Object.hasOwn(settings, 'outputStyle')) settings.outputStyle = 'plain-language';
  settings.hooks = JSON.parse(fs.readFileSync(path.join(root, 'generated', 'claude-hooks.json'), 'utf8')).hooks;
  const policyEnv = JSON.parse(fs.readFileSync(path.join(root, POLICY), 'utf8')).env;
  settings.env = { ...retireEnv(settings.env, envKeysOf(installationFile, root, spawnSync), policyEnv), ...policyEnv };
  settings.skillOverrides = skillOverrides(settings.skillOverrides);
  // Its hooks and assets are now loaded through the shared adapter; avoid double execution.
  if (settings.enabledPlugins) for (const name of Object.keys(settings.enabledPlugins)) if (/^(everything-claude-code|ecc)@/.test(name)) settings.enabledPlugins[name] = false;
  saveConfig(settingsFile, JSON.stringify(settings, null, 2) + '\n');
  link(path.join(home, '.codex', 'hooks.json'), path.join(root, 'generated', 'codex-hooks.json'), false);
  const configFile = path.join(home, '.codex', 'config.toml');
  let config = fs.existsSync(configFile) ? fs.readFileSync(configFile, 'utf8') : '';
  const firstTable = config.search(/^\s*\[/m);
  const header = firstTable < 0 ? config : config.slice(0, firstTable);
  config = header.replace(/^[ \t]*(?:project_doc_max_bytes|"project_doc_max_bytes"|'project_doc_max_bytes')\s*=[^\r\n]*(?:\r?\n|$)/gm, '') + (firstTable < 0 ? '' : config.slice(firstTable));
  config = 'project_doc_max_bytes = 131072\n' + config;
  // Existing native plugin integrations and approval settings are preserved.
  saveConfig(configFile, config);
  fs.mkdirSync(backup, { recursive: true });
  fs.writeFileSync(installationFile, JSON.stringify({ home, backup, restore, instructions, env: Object.keys(policyEnv), skillOverrides: hiddenNames(), revision }, null, 2) + '\n');
  console.log(JSON.stringify({ installed: root, backup, ...revision }));
} catch (error) {
  for (const restore of undo.reverse()) { try { restore(); } catch (failure) { console.error('Rollback failed:', failure.message); } }
  for (const [target, saved] of instructionSnapshots) {
    try { fs.writeFileSync(target, fs.readFileSync(saved)); } catch (failure) { console.error('Instruction byte restoration failed:', failure.message); }
  }
  throw error;
}
