'use strict';
// Undo tools/install.cjs. Nothing is deleted: links are removed, files in use are moved into a new
// backup folder, and what the install replaced is moved back from the install's backup folder.
const fs = require('node:fs');
const path = require('node:path');
const USAGE = 'usage: node tools/uninstall.cjs [home] [installation.json]';
const args = process.argv.slice(2);
if (args.length > 2 || args.some(arg => arg.startsWith('-'))) { console.error(USAGE); process.exit(1); }
const installationFile = args[1] || path.resolve(__dirname, '..', 'installation.json');
// Without a record a second run would move the files the first run put back.
if (!fs.existsSync(installationFile)) { console.error('No install record at ' + installationFile + ': nothing to undo.'); process.exit(1); }
const { home: recordedHome, restore } = JSON.parse(fs.readFileSync(installationFile, 'utf8'));
if (typeof recordedHome !== 'string' || !recordedHome) { console.error('No home in install record at ' + installationFile + '.'); process.exit(1); }
const home = path.resolve(recordedHome);
if (args[0] && path.relative(home, path.resolve(args[0]))) {
  console.error('The supplied home does not match the recorded home: ' + home);
  process.exit(1);
}
// Every path install.cjs links, writes or moves away, relative to home.
const touched = [
  ...['scripts', 'task-system', 'output-styles', 'agents'].flatMap(dir => ['.claude/' + dir, '.codex/' + dir]),
  '.claude/rules', '.codex/rules', '.claude/CLAUDE.md', '.claude/AGENTS.md', '.codex/AGENTS.md',
  '.claude/settings.json', '.codex/hooks.json', '.codex/config.toml',
];
const backups = path.join(home, '.agents', 'harness-backups');
// The record names the backup that holds the home as it was before the harness. An older record does
// not: then it is the first folder after the last uninstall, since reinstalls back up the harness's own files.
function firstAfterUninstall() {
  const names = fs.existsSync(backups) ? fs.readdirSync(backups).sort() : [];
  const name = names.slice(names.findLastIndex(n => n.endsWith('-uninstall')) + 1).find(n => fs.statSync(path.join(backups, n)).isDirectory());
  return name && path.join(backups, name);
}
const original = restore || firstAfterUninstall();
const olderRules = original && fs.lstatSync(path.join(original, '.codex/rules'), { throwIfNoEntry: false });
const saved = path.join(backups, new Date().toISOString().replace(/[:.]/g, '-') + '-uninstall');
fs.mkdirSync(saved, { recursive: true });
for (const relative of touched) {
  // Only replace personal approvals when restoring a folder the old installer set aside.
  if (relative === '.codex/rules' && !olderRules) continue;
  const target = path.join(home, relative);
  const stat = fs.lstatSync(target, { throwIfNoEntry: false });
  if (!stat) continue;
  if (stat.isSymbolicLink()) { fs.unlinkSync(target); continue; }
  // install.cjs no longer creates ~/.claude/agents, so a real folder there is the owner's.
  if (relative === '.claude/agents') continue;
  fs.mkdirSync(path.dirname(path.join(saved, relative)), { recursive: true });
  fs.renameSync(target, path.join(saved, relative));
}
// Retired paths can still have a pre-install backup. Never move a new personal folder.
const retired = ['.claude/commands', '.codex/commands', '.claude/skills', '.codex/skills', '.agents/skills'];
for (const relative of original ? [...touched, ...retired] : []) {
  const copy = path.join(original, relative);
  if (fs.lstatSync(copy, { throwIfNoEntry: false }) && !fs.lstatSync(path.join(home, relative), { throwIfNoEntry: false })) fs.renameSync(copy, path.join(home, relative));
}
fs.rmSync(installationFile);
console.log(JSON.stringify({ uninstalled: home, restoredFrom: original || null, saved }));
