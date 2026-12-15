'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { prepare, upgrade, ideConfig, trustedConfig } = require('../../tools/coding-profile.cjs');
const { detach } = require('../../tools/detach-coding-profile.cjs');

test('upgrade moves managed bindings and preserves profile configuration', t => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'coding-upgrade-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const home = path.join(folder, 'home'), profile = path.join(home, '.agents', 'coding-harness');
  const before = path.join(folder, 'before'), after = path.join(folder, 'after');
  for (const harness of [before, after]) {
    for (const dir of ['skills', 'commands', 'scripts', 'task-system', 'output-styles', 'generated/codex-agents', 'rules']) fs.mkdirSync(path.join(harness, dir), { recursive: true });
    for (const file of ['INSTRUCTIONS.md', 'CLAUDE.md']) fs.writeFileSync(path.join(harness, 'generated', file), harness);
    for (const file of ['codex-hooks.json', 'claude-hooks.json']) fs.writeFileSync(path.join(harness, 'generated', file), JSON.stringify({ hooks: { marker: harness } }));
  }
  prepare(home, profile, before);
  fs.writeFileSync(path.join(profile, '.codex', 'config.toml'), 'model = "kept"\n');
  const backup = upgrade(home, profile, after);
  assert.ok(fs.existsSync(backup));
  assert.equal(fs.realpathSync(path.join(profile, '.codex', 'task-system')), fs.realpathSync(path.join(after, 'task-system')));
  assert.equal(fs.readFileSync(path.join(profile, '.codex', 'config.toml'), 'utf8'), 'model = "kept"\n');
  assert.equal(JSON.parse(fs.readFileSync(path.join(profile, '.claude', 'settings.json'))).hooks.marker, after);
});

test('coding profiles use separate homes and keep the ordinary home intact', t => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'coding-profile-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const home = path.join(folder, 'home');
  const profile = path.join(home, '.agents', 'coding-harness');
  const harness = path.join(folder, 'harness');
  for (const dir of ['skills', 'commands', 'scripts', 'task-system', 'output-styles', 'generated/codex-agents', 'rules']) {
    fs.mkdirSync(path.join(harness, dir), { recursive: true });
  }
  const command = 'node "' + path.join(harness, 'task-system', 'task.js').replaceAll('\\', '/') + '"';
  for (const file of ['INSTRUCTIONS.md', 'CLAUDE.md']) fs.writeFileSync(path.join(harness, 'generated', file), command);
  fs.writeFileSync(path.join(harness, 'generated', 'codex-hooks.json'), '{"hooks":{}}');
  fs.writeFileSync(path.join(harness, 'generated', 'claude-hooks.json'), '{"hooks":{}}');
  fs.mkdirSync(path.join(home, '.codex'), { recursive: true });
  fs.writeFileSync(path.join(home, '.codex/config.toml'), 'model = "test"');

  prepare(home, profile, harness);
  prepare(home, profile, harness);
  assert.equal(fs.readFileSync(path.join(profile, '.codex/config.toml'), 'utf8'), 'model = "test"');
  assert.equal(fs.readFileSync(path.join(profile, '.codex/AGENTS.md'), 'utf8'), command);
  fs.appendFileSync(path.join(harness, 'generated/INSTRUCTIONS.md'), '\nupdated');
  assert.equal(fs.readFileSync(path.join(profile, '.codex/AGENTS.md'), 'utf8'), command + '\nupdated');
  assert.equal(fs.realpathSync(path.join(profile, '.claude/skills')), fs.realpathSync(path.join(harness, 'skills')));
  assert.equal(fs.existsSync(path.join(home, '.agents/skills')), false);
  assert.equal(fs.existsSync(path.join(home, '.codex/AGENTS.md')), false);

  const adapter = path.join(folder, 'adapter.js');
  fs.writeFileSync(adapter, '');
  const other = { agent_servers: { Existing: { command: 'its-command' } } };
  const config = ideConfig(other, profile, adapter, adapter);
  assert.deepEqual(config.agent_servers.Existing, other.agent_servers.Existing);
  assert.equal(config.agent_servers['Codex (Harness)'].env.CODEX_HOME, path.join(profile, '.codex'));
  assert.equal(config.agent_servers['Claude Code (Harness)'].env.CLAUDE_CONFIG_DIR, path.join(profile, '.claude'));
  assert.deepEqual(ideConfig(config, profile, adapter, adapter), config);
  assert.throws(() => ideConfig(config, home, adapter, adapter), /Existing ACP agent differs/);
  const moved = path.join(folder, 'moved-adapter.js');
  fs.writeFileSync(moved, '');
  assert.deepEqual(ideConfig(config, profile, moved, moved).agent_servers['Codex (Harness)'].args, [moved]);

  const original = path.join(home, '.agents', 'harness-backups', 'before');
  for (const dir of ['.codex/skills/personal', '.claude']) fs.mkdirSync(path.join(original, dir), { recursive: true });
  fs.mkdirSync(path.join(home, '.claude'));
  fs.mkdirSync(path.join(harness, 'core'));
  fs.mkdirSync(path.join(harness, 'skills/synced'));
  fs.writeFileSync(path.join(harness, 'skills/synced/keep'), 'current synced skill');
  fs.writeFileSync(path.join(original, '.codex/skills/personal/SKILL.md'), 'old personal skill');
  fs.writeFileSync(path.join(original, '.claude/settings.json'), '{}');
  fs.writeFileSync(path.join(harness, 'core/policy.json'), '{"env":{"ECC_TASK_FLOW":"lean"}}');
  fs.writeFileSync(path.join(harness, 'installation.json'), JSON.stringify({
    home, restore: original, env: ['ECC_TASK_FLOW'], skillOverrides: ['plan'],
  }));
  fs.writeFileSync(path.join(home, '.claude/settings.json'), JSON.stringify({
    hooks: {}, env: { ECC_TASK_FLOW: 'lean', OWNER_SETTING: 'kept' }, skillOverrides: { plan: 'user-invocable-only' },
  }));
  fs.copyFileSync(path.join(home, '.claude/settings.json'), path.join(profile, '.claude/settings.json'));
  fs.linkSync(path.join(harness, 'generated/INSTRUCTIONS.md'), path.join(home, '.codex/AGENTS.md'));
  for (const relative of ['.agents/skills', '.codex/skills']) {
    fs.symlinkSync(path.join(harness, 'skills'), path.join(home, relative), 'junction');
  }

  const backup = detach(home, harness);
  assert.equal(fs.existsSync(path.join(home, '.codex/AGENTS.md')), false);
  assert.equal(fs.existsSync(path.join(home, '.agents/skills')), false);
  assert.equal(fs.readFileSync(path.join(home, '.codex/skills/personal/SKILL.md'), 'utf8'), 'old personal skill');
  assert.equal(fs.readFileSync(path.join(home, '.codex/skills/synced/keep'), 'utf8'), 'current synced skill');
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(home, '.claude/settings.json'), 'utf8')),
    { env: { OWNER_SETTING: 'kept' } });
  assert.equal(fs.lstatSync(path.join(backup, 'previous/.codex/skills')).isSymbolicLink(), true);
  assert.equal(fs.existsSync(path.join(profile, '.codex/hooks.json')), true);
});

test('hook trust adds new entries and replaces a changed hook hash', () => {
  const pre = { key: 'C:\\p\\hooks.json:pre_tool_use:0:0', currentHash: 'sha256:new' };
  const stop = { key: 'C:\\p\\hooks.json:stop:0:0', currentHash: 'sha256:stop' };
  const before = "model = \"x\"\r\n\r\n[hooks.state.'C:\\p\\hooks.json:pre_tool_use:0:0']\r\ntrusted_hash = \"sha256:old\"\r\n\r\n[other]\r\na = 1\r\n";
  const after = trustedConfig(before, [pre, stop]);
  assert.equal(after.includes('sha256:old'), false);
  assert.equal(after.match(/pre_tool_use/g).length, 1);
  assert.match(after, /\[other\]\na = 1\n/);
  assert.match(after, /\[hooks\.state\.'C:\\p\\hooks\.json:stop:0:0'\]\ntrusted_hash = "sha256:stop"\n$/);
  assert.equal(trustedConfig(after, [pre, stop]), after);
});
