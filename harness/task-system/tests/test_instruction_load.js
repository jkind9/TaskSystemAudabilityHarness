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

test('Codex task commands run without shell variable expansion', () => {
  const home = path.resolve('home with spaces');
  const { codex } = render.instructionTexts(home);
  const command = 'node "' + home.replace(/\\/g, '/') + '/.claude/task-system/task.js"';
  for (const action of ['begin', 'finish', 'files add', 'adopt']) assert.ok(codex.includes(command + ' ' + action));
});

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
    assert.ok(text.includes(name === 'codex' ? require('../command.js').taskCommand(core, os.homedir()) : core), name + ': core/AGENTS.md');
    assert.ok(!text.includes('# Shared rules'), name);
    assert.ok(!text.includes('Task workflow (all projects)'), name);
    assert.ok(!text.includes('Everything Claude Code'), name);
    assert.ok(text.length < 25000, name + ': ' + text.length + ' characters');
  }
});

// 12 of WACV's 192 tasks were left open by their session and closed only by adoption (docs/release-1-plan.md R1.4):
// 4 sessions waited on purpose for a run, a decision or a reviewer, and 2 read "edit nothing" as
// covering the record. The budget leaves out this machine's own notes.
test('the instructions say when to close a task, and stay under 6,300 bytes', t => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-no-notes-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const text = render.instructionTexts(home).claude;
  assert.match(text, /When your part is done and the rest waits on the owner, a run or another session, run `finish` with the rest in `--left`\./);
  assert.match(text, /Leave a task open only to hand it to a fresh session\./);
  assert.match(text, /`finish` writes the task record, not project files\. If the user has told you to stop editing, ask once whether you may close the record\./);
  assert.ok(Buffer.byteLength(text) < 6300, Buffer.byteLength(text) + ' bytes');
});

test('install no longer targets ~/.claude/AGENTS.md', () => {
  // Upgrade migration may mention the obsolete path, but it is never a live target.
  if (!fs.existsSync(path.join(ROOT, 'installation.json'))) return;
  const install = JSON.parse(read('installation.json'));
  assert.ok(!install.instructions.some(f => /[\\/]\.claude[\\/]AGENTS\.md$/i.test(f)));
});

test('every web rule is limited to web files by a paths filter', () => {
  for (const name of fs.readdirSync(path.join(ROOT, 'rules', 'web')).filter(n => n.endsWith('.md'))) {
    assert.match(read('rules/web/' + name), /^---\npaths:\n/, name);
  }
});

test('the installed Claude file holds the Claude text and no duplicate AGENTS.md exists', () => {
  const home = os.homedir();
  const claudeFile = path.join(home, '.claude', 'CLAUDE.md');
  if (!fs.existsSync(path.join(ROOT, 'installation.json')) || !fs.existsSync(claudeFile)) return;
  assert.strictEqual(fs.readFileSync(claudeFile, 'utf8'), render.instructionTexts().claude);
  assert.ok(!fs.existsSync(path.join(home, '.claude', 'AGENTS.md')));
});
