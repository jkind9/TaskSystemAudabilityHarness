'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const os = require('node:os');
// Node reports a Windows drive as C: or c: depending on how it was started. The path is written into
// the instructions and hook commands, so either case would change their bytes and hash.
const root = path.resolve(__dirname, '..').replace(/^[a-z](?=:)/, drive => drive.toUpperCase());
// Notes for one machine (local tools, where its harness repository is) live outside every harness
// copy, in <home>/.agents/harness-local.md, so no machine's paths ship to another and a reinstall or
// deploy keeps them. The home is the one this copy is installed into, so an install into another home
// never carries the caller's notes; with no install record it is the current user's.
function installedHome() {
  const record = path.join(root, 'installation.json');
  return fs.existsSync(record) ? JSON.parse(fs.readFileSync(record, 'utf8')).home : os.homedir();
}
function read(file) { return fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n'); }
function localNotes(home) {
  const notes = path.join(home, '.agents', 'harness-local.md');
  if (!fs.existsSync(notes)) return '';
  return '\n\n# Notes for this machine\n\nFrom ' + notes.replace(/\\/g, '/') + ', which is not part of the harness.\n\n'
    + fs.readFileSync(notes, 'utf8').replace(/\r\n/g, '\n').trim();
}
function hash(value) { return crypto.createHash('sha256').update(value).digest('hex'); }
function writeChanged(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== value) fs.writeFileSync(file, value);
}
// v2: both assistants get the same short text: core/AGENTS.md (what is enforced, the task
// commands, the style card) and this machine's notes, if it has any. The general rules in
// rules/ are no longer loaded (v1 loaded them; FINDINGS.md "The lean harness as built (v2)").
const POLICY = 'core/policy.json';
const CODEX_DOC_LIMIT = 131072;
// The hooks the installer gives each client. Validation compares an installed home with the same list.
function hookSettings(provider) {
  const policy = JSON.parse(read(POLICY));
  const events = [...new Set(['SessionStart', 'UserPromptSubmit', ...policy.hooks.map(h => h.event)])];
  const hooks = {};
  for (const event of events) {
    hooks[event] = [{ matcher: '*', hooks: [{ type: 'command', command: 'node "' + path.join(root, 'tools', 'dispatch.cjs').replace(/\\/g, '/') + '" ' + provider + ' ' + event, timeout: event === 'SessionEnd' ? 3 : 300 }] }];
  }
  return { hooks };
}
function taskCommand(text) {
  return text.replaceAll('node "$HOME/.claude/task-system/task.js"', () => require('../task-system/queue-routing.js').TASK);
}
function instructionTexts(home = installedHome()) {
  const source = root.replace(/\\/g, '/');
  const notes = localNotes(home);
  const text = core => '# Shared harness (v2)\n\nInstalled from ' + source + '; both assistants use this copy. After it changes, run `node tools/render.cjs` there.\n\n'
    + core + notes
    + '\n\nUse the native agent tool for delegation.\n';
  const core = read('core/AGENTS.md');
  return { claude: text(core), codex: text(taskCommand(core)) };
}
function instructionText() { return instructionTexts().codex; }
function isClaudeInstructionFile(file) { return /[\\/]\.claude[\\/]CLAUDE\.md$/i.test(file); }
function revisionOf(texts) {
  return {
    instructionsSha256: hash(texts.codex), bytes: Buffer.byteLength(texts.codex),
    claudeInstructionsSha256: hash(texts.claude), claudeBytes: Buffer.byteLength(texts.claude),
  };
}
function render(home) {
  require('./propagation-state.cjs').recover(root);
  const texts = instructionTexts(home);
  writeChanged(path.join(root, 'generated', 'INSTRUCTIONS.md'), texts.codex);
  writeChanged(path.join(root, 'generated', 'CLAUDE.md'), texts.claude);
  for (const provider of ['claude', 'codex']) {
    writeChanged(path.join(root, 'generated', provider + '-hooks.json'), JSON.stringify(hookSettings(provider), null, 2) + '\n');
  }
  // Restore instruction parity even if an editor replaced a linked file atomically.
  const install = path.join(root, 'installation.json');
  if (fs.existsSync(install)) {
    for (const file of JSON.parse(fs.readFileSync(install, 'utf8')).instructions) writeChanged(file, isClaudeInstructionFile(file) ? texts.claude : texts.codex);
  }
  return revisionOf(texts);
}
module.exports = { root, render, revisionOf, hash, taskCommand, instructionText, instructionTexts, isClaudeInstructionFile, writeChanged, hookSettings, POLICY, CODEX_DOC_LIMIT };
if (require.main === module) console.log(JSON.stringify(render()));
