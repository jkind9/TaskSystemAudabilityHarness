'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { root, render, POLICY } = require('./render.cjs');
const { envKeysOf, retireEnv, installVersion } = require('./install-version.cjs');
const USAGE = 'usage: node tools/install.cjs [--isolated | --system-wide] [--version <tag>] [--superpowers <release> | --without-superpowers] [--home <home> | home] [installation.json]';
let options, positional;
try {
  ({ values: options, positionals: positional } = require('node:util').parseArgs({
    options: { home: { type: 'string' }, version: { type: 'string' }, superpowers: { type: 'string' }, 'without-superpowers': { type: 'boolean' }, isolated: { type: 'boolean' }, 'system-wide': { type: 'boolean' } },
    allowPositionals: true,
  }));
  if ([options.home, options.superpowers, options.version].includes('')) throw new Error('Expected a non-empty option value');
  if (options.isolated && (options['system-wide'] || options.version || options.superpowers || options['without-superpowers'])) throw new Error('Incompatible isolated install arguments');
  if (positional.length > (options.home ? 1 : 2) || (options.superpowers && (options['without-superpowers'] || options.version))) {
    throw new Error('Incompatible install arguments');
  }
} catch (error) { console.error(error.message + '\n' + USAGE); process.exit(1); }
const version = options.version;
const home = path.resolve(options.home || positional.shift() || require('node:os').homedir());
if (options.isolated) {
  if (positional.length) { console.error('Isolated installation does not accept an installation record.'); process.exit(1); }
  const profile = path.join(home, '.agents', 'coding-harness');
  render(home);
  const backup = require('./coding-profile.cjs').upgrade(home, profile);
  console.log(JSON.stringify({ installed: root, profile, mode: 'isolated', backup }));
  process.exit(0);
}
const primaryRecord = path.join(root, 'installation.json');
const primaryHome = fs.existsSync(primaryRecord) && JSON.parse(fs.readFileSync(primaryRecord, 'utf8')).home;
const dedicated = options.home && !(primaryHome && !path.relative(primaryHome, home));
const installationFile = positional[0] || (dedicated ? path.join(home, '.agents/harness-installation.json') : primaryRecord);
if (dedicated && !path.relative(primaryRecord, installationFile)) {
  console.error('A dedicated home needs its own installation record.');
  process.exit(1);
}
if (version) process.exit(installVersion({ root, tag: version, home, installationFile, spawnSync }));
const backup = path.join(home, '.agents', 'harness-backups', new Date().toISOString().replace(/[:.]/g, '-'));
const undo = [];
const instructionSnapshots = new Map();
// Snapshot independent bytes BEFORE render, which can write through installed hardlinks.
function snapshotInstructions() {
  const live = !dedicated && fs.existsSync(primaryRecord) ? JSON.parse(fs.readFileSync(primaryRecord, 'utf8')).instructions || [] : [];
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
// core/skills.json says which skills and commands stay listed in every chat; the rest run by /<name>.
const HIDDEN = 'user-invocable-only';
const profile = JSON.parse(fs.readFileSync(path.join(root, 'core', 'skills.json'), 'utf8'));
function hiddenNames() {
  const keep = new Set([...profile.listed, ...profile.stockSkills]);
  const skills = fs.readdirSync(path.join(root, 'skills')).filter(name => fs.existsSync(path.join(root, 'skills', name, 'SKILL.md')));
  const commands = fs.readdirSync(path.join(root, 'commands')).filter(name => name.endsWith('.md')).map(name => name.slice(0, -3));
  return [...new Set([...skills, ...commands])].filter(name => !keep.has(name)).sort();
}
/** The owner's overrides kept, a previous install's unchanged ones retired, then this install's added. */
function skillOverrides(current = {}) {
  const previous = fs.existsSync(installationFile) ? JSON.parse(fs.readFileSync(installationFile, 'utf8')).skillOverrides || [] : [];
  const next = Object.fromEntries(Object.entries(current).filter(([name, value]) => !(previous.includes(name) && value === HIDDEN)));
  for (const name of hiddenNames()) next[name] ??= HIDDEN;
  return next;
}
async function install() {
  const previous = fs.existsSync(installationFile) ? JSON.parse(fs.readFileSync(installationFile, 'utf8')) : null;
  const sameHome = previous && path.resolve(previous.home || '') === home;
  const { verifiedSkills, skillCatalog } = require('./superpowers.cjs');
  const extras = options.superpowers ? verifiedSkills(path.resolve(options.superpowers)) : [];
  const sourceSkills = path.join(root, 'skills');
  snapshotInstructions();
  const instructionDir = dedicated ? path.join(backup, '.instructions') : path.join(root, 'generated');
  const revision = render(home, instructionDir);
  const catalog = skillCatalog(sourceSkills, backup, extras, sameHome ? previous.backup : null);
  preserve(path.join(home, ".claude", "AGENTS.md"));
  for (const dir of ['scripts', 'rules', 'skills', 'commands', 'task-system', 'output-styles']) {
    for (const provider of ['claude', 'codex']) {
      if (dir === 'rules' && provider === 'claude') continue;
      link(path.join(home, '.' + provider, dir), dir === 'skills' ? catalog : path.join(root, dir), true);
    }
  }
  // v2 loads no general rules: Claude would read every .md under ~/.claude/rules, so that link is
  // moved into the backup. ~/.codex/rules stays: it holds Codex's own approvals (rules/default.rules).
  const claudeRules = path.join(home, '.claude', 'rules');
  if (fs.lstatSync(claudeRules, { throwIfNoEntry: false })) preserve(claudeRules);
  link(path.join(home, '.agents', 'skills'), catalog, true);
  // Claude lists every agent in every chat (13,006 bytes for these 50 in Study 6), so a project that
  // uses them links them with tools/agents.cjs. An earlier install's link moves into the backup.
  const claudeAgents = path.join(home, '.claude', 'agents');
  if (fs.existsSync(claudeAgents) && fs.realpathSync(claudeAgents).toLowerCase() === fs.realpathSync(path.join(root, 'agents')).toLowerCase()) preserve(claudeAgents);
  link(path.join(home, '.codex', 'agents'), path.join(root, 'generated', 'codex-agents'), true);
  // One instruction file per assistant. Claude's omits the rules and style it loads natively.
  const instructions = [path.join(home, '.claude', 'CLAUDE.md'), path.join(home, '.codex', 'AGENTS.md')];
  link(instructions[0], path.join(instructionDir, 'CLAUDE.md'), false);
  link(instructions[1], path.join(instructionDir, 'INSTRUCTIONS.md'), false);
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
  const oldSkills = sameHome ? previous.codexSkills || [] : [];
  const codexSkills = await require('./install-skill-config.cjs').installerConfig(home, config, profile.listed, oldSkills, sourceSkills);
  saveConfig(configFile, codexSkills.text);
  fs.mkdirSync(backup, { recursive: true });
  // restore names the backup that holds the home as it was before the harness: this install's, or the
  // one a reinstall carries forward. A failed install also leaves a folder, so uninstall.cjs cannot pick
  // by date. A record from before this field has none, and uninstall.cjs then picks by date as before.
  const restore = sameHome ? previous.restore : backup;
  fs.writeFileSync(installationFile, JSON.stringify({ home, backup, restore, instructions, env: Object.keys(policyEnv), skillOverrides: hiddenNames(), codexSkills: codexSkills.owned, revision }, null, 2) + '\n');
  console.log(JSON.stringify({ installed: root, backup, ...revision }));
}
install().catch(error => {
  for (const restore of undo.reverse()) { try { restore(); } catch (failure) { console.error('Rollback failed:', failure.message); } }
  for (const [target, saved] of instructionSnapshots) {
    try { fs.writeFileSync(target, fs.readFileSync(saved)); } catch (failure) { console.error('Instruction byte restoration failed:', failure.message); }
  }
  console.error(error.message);
  process.exitCode = 1;
});
