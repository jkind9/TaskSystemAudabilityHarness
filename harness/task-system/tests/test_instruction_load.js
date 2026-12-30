// Instruction load regression tests (v2): each assistant gets one short text built from core/.
// The general rules are no longer installed; the style card in core/AGENTS.md replaces them.
// Run: node --test task-system/tests/test_instruction_load.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const render = require(path.join(ROOT, 'tools', 'render.cjs'));
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');

test('render exposes a Claude text and a Codex text', () => {
  assert.strictEqual(typeof render.instructionTexts, 'function');
  const texts = render.instructionTexts();
  assert.ok(texts.claude.length > 0 && texts.codex.length > 0);
});

test('this machine\'s notes come from the home\'s .agents/harness-local.md, and only when it exists', t => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-notes-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const texts = () => render.instructionTexts(home);
  assert.ok(!texts().claude.includes('# Notes for this machine'));
  fs.mkdirSync(path.join(home, '.agents'));
  fs.writeFileSync(path.join(home, '.agents', 'harness-local.md'), 'Use the D: drive for datasets.\r\n');
  for (const text of Object.values(texts())) assert.match(text, /# Notes for this machine\n\nFrom .*harness-local\.md, which is not part of the harness\.\n\nUse the D: drive for datasets\./);
});

test('both texts carry core/AGENTS.md, and nothing from the v1 instructions or rules', () => {
  const texts = render.instructionTexts();
  for (const [name, text] of Object.entries(texts)) {
    const core = read('core/AGENTS.md');
    assert.ok(text.includes(name === 'codex' ? render.taskCommand(core) : core), name + ': core/AGENTS.md');
    assert.ok(!text.includes('# Shared rules'), name);
    assert.ok(!text.includes('Task workflow (all projects)'), name);
    assert.ok(!text.includes('Everything Claude Code'), name);
    assert.ok(text.length < 25000, name + ': ' + text.length + ' characters');
  }
});

test('install no longer targets ~/.claude/AGENTS.md', () => {
  // Upgrade migration may mention the obsolete path, but it is never a live target.
  if (!fs.existsSync(path.join(ROOT, 'installation.json'))) return;
  const install = JSON.parse(read('installation.json'));
  assert.ok(!install.instructions.some(f => /[\\/]\.claude[\\/]AGENTS\.md$/i.test(f)));
});

test('the harness ships no general or web rules alongside personal approvals', () => {
  const rules = path.join(ROOT, 'rules');
  const files = fs.existsSync(rules) ? fs.readdirSync(rules, { recursive: true }) : [];
  assert.deepEqual(files.filter(file => file.endsWith('.md')), []);
});

test('the installed Claude file holds the Claude text and no duplicate AGENTS.md exists', () => {
  const home = os.homedir();
  const claudeFile = path.join(home, '.claude', 'CLAUDE.md');
  if (!fs.existsSync(path.join(ROOT, 'installation.json')) || !fs.existsSync(claudeFile)) return;
  assert.strictEqual(fs.readFileSync(claudeFile, 'utf8'), render.instructionTexts().claude);
  assert.ok(!fs.existsSync(path.join(home, '.claude', 'AGENTS.md')));
});

test('Codex names this task command even with a space in the home path', () => {
  const home = path.resolve('home with spaces');
  const { codex } = render.instructionTexts(home);
  const command = 'node "' + path.join(ROOT, 'task-system/task.js').replace(/\\/g, '/') + '"';
  assert.ok(codex.includes(command));
});

test('both guides distinguish waiting, handover and an editing pause', () => {
  for (const text of Object.values(render.instructionTexts())) {
    assert.match(text, /waiting.*--left/);
    assert.match(text, /open only for handover/);
    assert.match(text, /stop editing.*ask once/i);
  }
});
