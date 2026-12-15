'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { isDeepStrictEqual } = require('node:util');

function json(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
}

function matches(target, source) {
  const current = fs.lstatSync(target, { throwIfNoEntry: false });
  if (!current) return false;
  if (current.isSymbolicLink()) return fs.realpathSync(target) === fs.realpathSync(source);
  if (!current.isFile()) return false;
  const expected = fs.statSync(source);
  return current.dev === expected.dev && current.ino === expected.ino;
}

function restoreKey(settings, original, name) {
  if (Object.hasOwn(original, name)) settings[name] = original[name];
  else delete settings[name];
}

function restoredClaude(settings, original, install, policy, expectedHooks) {
  if (isDeepStrictEqual(settings.hooks, expectedHooks)) restoreKey(settings, original, 'hooks');
  else throw new Error('Claude hooks differ from the installed harness; inspect before detaching.');
  for (const [group, entries] of [
    ['env', install.env.map(name => [name, policy.env[name]])],
    ['skillOverrides', install.skillOverrides.map(name => [name, 'user-invocable-only'])],
    ['enabledPlugins', Object.keys(settings.enabledPlugins || {}).filter(name => /^(everything-claude-code|ecc)@/.test(name)).map(name => [name, false])],
  ]) {
    if (!settings[group]) continue;
    for (const [name, value] of entries) {
      if (Object.hasOwn(settings[group], name) && settings[group][name] === value) {
        restoreKey(settings[group], original[group] || {}, name);
      }
    }
    if (Object.keys(settings[group]).length === 0 && !Object.hasOwn(original, group)) delete settings[group];
  }
  if (settings.outputStyle === 'plain-language') restoreKey(settings, original, 'outputStyle');
  return settings;
}

function detach(home, root) {
  const record = path.join(root, 'installation.json');
  const install = json(record);
  if (path.resolve(install.home) !== path.resolve(home)) throw new Error('Install record belongs to another home.');
  const profile = path.join(home, '.agents', 'coding-harness');
  for (const file of ['.codex/AGENTS.md', '.codex/hooks.json', '.codex/skills', '.claude/CLAUDE.md', '.claude/settings.json', '.claude/skills']) {
    if (!fs.existsSync(path.join(profile, file))) throw new Error('Coding profile is incomplete: ' + file);
  }
  const backups = fs.realpathSync(path.join(home, '.agents', 'harness-backups'));
  const original = fs.realpathSync(install.restore);
  if (path.dirname(original) !== backups) throw new Error('Original backup is outside the harness backup folder.');
  const saved = fs.mkdtempSync(path.join(backups, 'coding-detach-'));
  const pending = [];
  const links = {
    '.agents/skills': 'skills', '.codex/AGENTS.md': 'generated/INSTRUCTIONS.md',
    '.codex/hooks.json': 'generated/codex-hooks.json', '.codex/agents': 'generated/codex-agents',
    '.codex/rules': 'rules', '.claude/CLAUDE.md': 'generated/CLAUDE.md',
  };
  for (const provider of ['.codex', '.claude']) {
    for (const dir of ['skills', 'scripts', 'commands', 'task-system', 'output-styles']) links[provider + '/' + dir] = dir;
  }
  const config = '.claude/settings.json';
  const restored = restoredClaude(json(path.join(home, config)), json(path.join(original, config)), install,
    json(path.join(root, 'core/policy.json')), json(path.join(root, 'generated/claude-hooks.json')).hooks);

  function stage(relative, target, source) {
    const replacement = path.join(saved, 'replacement', relative);
    const prior = path.join(saved, 'previous', relative);
    fs.mkdirSync(path.dirname(replacement), { recursive: true });
    fs.mkdirSync(path.dirname(prior), { recursive: true });
    if (source && fs.existsSync(source)) fs.cpSync(source, replacement, { recursive: true, verbatimSymlinks: true });
    pending.push({ target, replacement, prior });
    return replacement;
  }

  for (const [relative, source] of Object.entries(links)) {
    const target = path.join(home, relative);
    if (!matches(target, path.join(root, source))) continue;
    const replacement = stage(relative, target, path.join(original, relative));
    const carry = relative === '.codex/skills' ? ['.system', 'synced'] : relative === '.codex/rules' ? ['default.rules'] : [];
    for (const name of carry) {
      const from = path.join(target, name);
      if (!fs.existsSync(from)) continue;
      fs.mkdirSync(replacement, { recursive: true });
      fs.cpSync(from, path.join(replacement, name), { recursive: true, verbatimSymlinks: true });
    }
  }
  fs.writeFileSync(stage(config, path.join(home, config)), JSON.stringify(restored, null, 2) + '\n');
  stage('installation.json', record);

  const moved = [];
  try {
    for (const item of pending) {
      fs.renameSync(item.target, item.prior);
      moved.push(item);
      if (fs.existsSync(item.replacement)) fs.renameSync(item.replacement, item.target);
    }
  } catch (error) {
    for (const item of moved.reverse()) {
      if (fs.lstatSync(item.target, { throwIfNoEntry: false })) fs.renameSync(item.target, item.replacement);
      fs.renameSync(item.prior, item.target);
    }
    throw error;
  }
  return saved;
}

module.exports = { detach, restoredClaude };
if (require.main === module) process.stdout.write('Backed up shared bindings in ' + detach(os.homedir(), path.resolve(__dirname, '..')) + '\n');
