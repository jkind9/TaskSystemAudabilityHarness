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
function instructionTexts(home = installedHome()) {
  const source = root.replace(/\\/g, '/');
  const text = '# Shared harness (v2)\n\nInstalled from ' + source + '; both assistants use this copy. After it changes, run `node tools/render.cjs` there.\n\n'
    + read('core/AGENTS.md').replaceAll('$HOME/.claude/task-system/task.js', () => source + '/task-system/task.js') + localNotes(home)
    + '\n\n# Tool adapters\n\nUse the available skill loader or read the named SKILL.md directly. Use the native agent tool for delegation. Claude slash commands are compatibility entry points; Codex uses the equivalent source-command skills.\n';
  return { claude: text, codex: text };
}
function instructionText() { return instructionTexts().codex; }
function isClaudeInstructionFile(file) { return /[\\/]\.claude[\\/]CLAUDE\.md$/i.test(file); }
function hookConfig(provider, policy) {
  const events = [...new Set(['SessionStart', 'UserPromptSubmit', ...policy.hooks.map(h => h.event)])];
  const hooks = {};
  for (const event of events) {
    const command = 'node "' + path.join(root, 'tools', 'dispatch.cjs').replace(/\\/g, '/') + '" ' + provider + ' ' + event;
    hooks[event] = [{ matcher: '*', hooks: [{ type: 'command', command, timeout: event === 'SessionEnd' ? 3 : 300 }] }];
  }
  return JSON.stringify({ hooks }, null, 2) + '\n';
}
function render(home, instructionDir = path.join(root, 'generated')) {
  require('./propagation-state.cjs').recover(root);
  const texts = instructionTexts(home);
  writeChanged(path.join(instructionDir, 'INSTRUCTIONS.md'), texts.codex);
  writeChanged(path.join(instructionDir, 'CLAUDE.md'), texts.claude);
  for (const name of fs.readdirSync(path.join(root, 'agents')).filter(n => n.endsWith('.md'))) {
    const raw = read('agents/' + name);
    const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!match) throw new Error('Missing agent frontmatter: ' + name);
    const desc = match[1].match(/^description:\s*(.+)$/m)?.[1] || name;
    const instructions = match[2];
    const agentName = name.replace(/\.md$/, '');
    // JSON quoted strings are valid TOML basic strings, including escaped newlines.
    writeChanged(path.join(root, 'generated', 'codex-agents', agentName + '.toml'), 'name = ' + JSON.stringify(agentName) + '\ndescription = ' + JSON.stringify(desc.replace(/^"|"$/g, '')) + '\ndeveloper_instructions = ' + JSON.stringify(instructions) + '\n');
  }
  for (const name of fs.readdirSync(path.join(root, 'commands')).filter(n => n.endsWith('.md'))) {
    const raw = read('commands/' + name);
    const command = name.replace(/\.md$/, '');
    const description = raw.match(/^description:\s*(.+)$/m)?.[1]?.replace(/^"|"$/g, '') || 'Run the shared /' + command + ' workflow.';
    const body = raw.replace(/^---\n[\s\S]*?\n---\n/, '');
    const skillName = 'source-command-' + command;
    writeChanged(path.join(root, 'skills', skillName, 'SKILL.md'), '---\nname: ' + skillName + '\ndescription: ' + JSON.stringify(description) + '\n---\n\n' + body);
  }
  const policy = JSON.parse(read(POLICY));
  for (const provider of ['claude', 'codex']) {
    writeChanged(path.join(root, 'generated', provider + '-hooks.json'), hookConfig(provider, policy));
  }
  // Restore instruction parity even if an editor replaced a linked file atomically.
  const install = path.join(root, 'installation.json');
  if (instructionDir === path.join(root, 'generated') && fs.existsSync(install)) {
    for (const file of JSON.parse(fs.readFileSync(install, 'utf8')).instructions) writeChanged(file, isClaudeInstructionFile(file) ? texts.claude : texts.codex);
  }
  return {
    instructionsSha256: hash(texts.codex), bytes: Buffer.byteLength(texts.codex),
    claudeInstructionsSha256: hash(texts.claude), claudeBytes: Buffer.byteLength(texts.claude),
    agents: fs.readdirSync(path.join(root, 'agents')).filter(n => n.endsWith('.md')).length,
  };
}
function hookRevision(provider) {
  const claude = provider === 'claude';
  const config = (claude ? process.env.CLAUDE_CONFIG_DIR : process.env.CODEX_HOME) || path.join(os.homedir(), '.' + provider);
  const file = path.join(config, claude ? 'CLAUDE.md' : 'AGENTS.md');
  const tasks = path.join(config, 'task-system');
  // Native resolution opens the junction directly. Restricted Windows sessions cannot stat the drive root.
  if (fs.existsSync(tasks) && !path.relative(path.join(root, 'task-system'), fs.realpathSync.native(tasks))) {
    const record = path.join(root, 'installation.json');
    const primary = fs.existsSync(record) && JSON.parse(fs.readFileSync(record, 'utf8')).instructions?.some(f => !path.relative(f, file));
    // A dedicated profile loads its own installed bytes even when the caller kept their ordinary HOME.
    if (!primary) return fs.existsSync(file) ? { [claude ? 'claudeInstructionsSha256' : 'instructionsSha256']: hash(fs.readFileSync(file)) } : {};
  }
  return render();
}
module.exports = { root, render, hash, hookConfig, hookRevision, instructionText, instructionTexts, isClaudeInstructionFile, writeChanged, POLICY };
if (require.main === module) console.log(JSON.stringify(render()));
