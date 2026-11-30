'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { root, hash, hookConfig, POLICY } = require('./render.cjs');

const header = '# Fyld lean Codex profile';
const stat = file => fs.lstatSync(file, { throwIfNoEntry: false });
const release = { skills: '1c934ac979ecde0ad268dd5d5ff3c4c434d6500c4e1ea7534970f352506fb1cf',
  '.codex-plugin': 'aba8cf727c14a98d318a009556970a84bf57a4dc1ee4e5a13283c4b0e837f068' };

function treeHash(rootDir) {
  const files = [];
  function visit(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) visit(file);
      else if (entry.isFile()) files.push([path.relative(rootDir, file).replaceAll('\\', '/'), hash(fs.readFileSync(file))]);
      else throw new Error('Unexpected release entry: ' + file);
    }
  }
  visit(rootDir);
  files.sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
  return hash(JSON.stringify(files));
}

// A shared installation can bind these paths to the live harness. Only create children of real directories.
function directory(parent, name) {
  const target = path.join(parent, name), entry = stat(target);
  if (entry && !entry.isDirectory()) throw new Error('Choose a dedicated profile home. Existing path: ' + target);
  if (!entry) fs.mkdirSync(target);
  return target;
}

function save(file, content) {
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === content) return;
  const temp = file + '.' + randomUUID() + '.tmp';
  try {
    fs.writeFileSync(temp, content, { flag: 'wx' });
    fs.renameSync(temp, file);
  } finally {
    if (fs.existsSync(temp)) fs.unlinkSync(temp);
  }
}

function install(home, superpowers) {
  for (const [dir, digest] of Object.entries(release)) {
    if (treeHash(path.join(superpowers, dir)) !== digest) throw new Error('Superpowers 7.0.2 checksum mismatch for ' + dir);
  }
  return bindProfile(home, superpowers);
}

function bindProfile(home, superpowers) {
  const plugin = JSON.parse(fs.readFileSync(path.join(superpowers, '.codex-plugin', 'plugin.json'), 'utf8'));
  if (plugin.name !== 'superpowers' || plugin.version !== '7.0.2') throw new Error('Expected Superpowers 7.0.2');
  const collection = path.join(superpowers, 'skills');
  const links = fs.readdirSync(collection).filter(n => fs.existsSync(path.join(collection, n, 'SKILL.md')))
    .map(n => [n, fs.realpathSync(path.join(collection, n))]);
  if (!links.some(([name]) => name === 'using-superpowers')) throw new Error('Missing using-superpowers skill');
  links.push(['experiment-queue', path.join(root, 'core', 'codex-queue')]);
  fs.mkdirSync(home, { recursive: true });
  home = fs.realpathSync(home);
  const codex = directory(home, '.codex'), agents = directory(home, '.agents');
  const catalogs = [directory(codex, 'skills'), directory(agents, 'skills')];
  const receipt = path.join(codex, 'fyld-lean.json');
  if (stat(receipt) && !stat(receipt).isFile()) throw new Error('Unexpected profile receipt: ' + receipt);
  const previous = fs.existsSync(receipt) ? JSON.parse(fs.readFileSync(receipt, 'utf8')) : {};
  const cli = path.join(root, 'task-system', 'task.js').replaceAll('\\', '/');
  const noteFile = path.join(agents, 'harness-local.md');
  const notes = fs.existsSync(noteFile) ? '\n## Machine notes\n\n' + fs.readFileSync(noteFile, 'utf8').trim() + '\n' : '';
  const instructions = fs.readFileSync(path.join(root, 'core', 'CODEX-LEAN.md'), 'utf8').replaceAll('\r\n', '\n').replace('{{TASK_CLI}}', () => cli) + notes;
  const files = { 'AGENTS.md': instructions, 'hooks.json': hookConfig('codex', JSON.parse(fs.readFileSync(path.join(root, POLICY), 'utf8'))) };
  const hashes = {};
  for (const [name, content] of Object.entries(files)) {
    hashes[name] = hash(content);
    const file = path.join(codex, name), entry = stat(file);
    if (entry && (!entry.isFile() || ![hashes[name], previous.hashes?.[name]].includes(hash(fs.readFileSync(file))))) {
      throw new Error('Existing user file at ' + file + '. Choose a separate profile home.');
    }
  }
  const bindings = catalogs.flatMap(catalog => links.map(([name, source]) => [path.join(catalog, name), source]));
  for (const [target, source] of bindings) {
    if (stat(target) && fs.realpathSync(target) !== fs.realpathSync(source)) throw new Error('Existing skill at ' + target);
  }
  for (const [target, source] of bindings) {
    if (!stat(target)) fs.symlinkSync(source, target, 'junction');
  }
  for (const [name, content] of Object.entries(files)) save(path.join(codex, name), content);
  const installed = { home, harness: root, superpowers: plugin.version, skills: links.map(([name]) => name).sort(), hashes };
  save(receipt, JSON.stringify(installed, null, 2) + '\n');
  return installed;
}

function loadedRevision() {
  const config = process.env.CODEX_HOME || path.join(require('node:os').homedir(), '.codex');
  const file = path.join(config, 'AGENTS.md');
  if (!fs.existsSync(file)) return null;
  const instructions = fs.readFileSync(file, 'utf8');
  return instructions.startsWith(header + '\n') ? { instructionsSha256: hash(instructions) } : null;
}

module.exports = { install, bindProfile, loadedRevision };
if (require.main === module) {
  const [homeFlag, home, pluginFlag, plugin, ...extra] = process.argv.slice(2);
  if (homeFlag !== '--home' || !home || pluginFlag !== '--superpowers' || !plugin || extra.length) {
    console.error('Usage: node tools/install-codex-lean.cjs --home <dedicated home> --superpowers <Superpowers 7.0.2 root>');
    process.exitCode = 1;
  } else {
    (async () => {
      const result = install(path.resolve(home), path.resolve(plugin));
      const hiddenHostSkills = await require('./codex-lean-skills.cjs').configure(result.home, result.skills);
      console.log(JSON.stringify({ ...result, hiddenHostSkills }));
    })().catch(error => { console.error(error.message); process.exitCode = 1; });
  }
}
