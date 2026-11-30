'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const { HARNESS, CLI, repo, env, ok } = require('./queue-fixture.js');
const { install, bindProfile } = require('../../tools/install-codex-lean.cjs');
const { hash } = require('../../tools/render.cjs');
const { exclusions } = require('../../tools/codex-lean-skills.cjs');

function release(base) {
  const root = path.join(base, 'release');
  fs.mkdirSync(path.join(root, '.codex-plugin'), { recursive: true });
  fs.writeFileSync(path.join(root, '.codex-plugin/plugin.json'), JSON.stringify({ name: 'superpowers', version: '7.0.2' }));
  fs.mkdirSync(path.join(root, 'skills/using-superpowers'), { recursive: true });
  fs.writeFileSync(path.join(root, 'skills/using-superpowers/SKILL.md'), '# Skills\n');
  return root;
}

test('dedicated Codex profile installs the supplied skills and runs its four native hooks', t => {
  const work = repo(t), home = path.join(work, 'home'), plugin = release(work);
  const config = path.join(home, '.codex'), sid = randomUUID();
  assert.throws(() => install(home, plugin), /checksum mismatch/);
  const receipt = bindProfile(home, plugin);
  assert.deepEqual(bindProfile(home, plugin), receipt);
  assert.deepEqual(receipt.skills, ['experiment-queue', 'using-superpowers']);
  for (const name of receipt.skills) {
    assert.equal(fs.realpathSync(path.join(home, '.codex', 'skills', name)), fs.realpathSync(path.join(home, '.agents', 'skills', name)));
  }
  const guide = fs.readFileSync(path.join(home, '.agents/skills/experiment-queue/SKILL.md'), 'utf8');
  assert.match(guide, /queue release/);
  assert.match(guide, /--commit "<one line>" --run/);
  const docs = fs.readFileSync(path.join(config, 'AGENTS.md'), 'utf8');
  assert.ok(docs.includes(CLI.replaceAll('\\', '/')));
  const hooks = JSON.parse(fs.readFileSync(path.join(config, 'hooks.json'), 'utf8')).hooks;
  assert.deepEqual(Object.keys(hooks).sort(), ['PreToolUse', 'SessionStart', 'Stop', 'UserPromptSubmit']);
  const run = (event, extra = {}) => {
    const command = hooks[event][0].hooks[0].command;
    const [, file, boundEvent] = command.match(/^node "(.+)" codex (\w+)$/);
    assert.equal(boundEvent, event);
    assert.equal(path.resolve(file), path.join(HARNESS, 'tools/dispatch.cjs'));
    const data = { session_id: sid, cwd: work, source: 'startup', ...extra };
    const result = spawnSync(process.execPath, [file, 'codex', event], { cwd: work, encoding: 'utf8', windowsHide: true,
      env: { ...env, HOME: home, USERPROFILE: home, CODEX_HOME: config }, input: JSON.stringify(data) });
    return JSON.parse(ok(result) || '{}');
  };
  assert.ok(run('SessionStart').hookSpecificOutput.additionalContext.includes(hash(docs)));
  assert.deepEqual(run('UserPromptSubmit'), {});
  const patch = '*** Begin Patch\n*** Add File: first.js\n+const a = 1;\n*** Add File: second.js\n+const b = 2;\n*** End Patch';
  const denial = run('PreToolUse', { tool_name: 'apply_patch', tool_input: { command: patch } }).hookSpecificOutput;
  assert.equal(denial.permissionDecision, 'deny');
  assert.ok(denial.permissionDecisionReason.includes(CLI.replaceAll('\\', '/')));
  assert.deepEqual(run('Stop'), {});
});

test('profile setup preserves unrelated files and refuses a conflicting skill before writing the profile', t => {
  const work = repo(t), plugin = release(work), home = path.join(work, 'home');
  const skills = path.join(home, '.agents/skills');
  fs.mkdirSync(path.join(skills, 'experiment-queue'), { recursive: true });
  fs.mkdirSync(path.join(home, '.codex'));
  const userConfig = path.join(home, '.codex/config.toml');
  fs.writeFileSync(userConfig, '# local settings\n');
  fs.writeFileSync(path.join(home, '.agents/harness-local.md'), 'Use the project’s build folder.\n');
  assert.throws(() => bindProfile(home, plugin), /Existing skill/);
  assert.equal(fs.existsSync(path.join(home, '.codex/AGENTS.md')), false);
  fs.rmdirSync(path.join(skills, 'experiment-queue'));
  bindProfile(home, plugin);
  assert.equal(fs.readFileSync(userConfig, 'utf8'), '# local settings\n');
  const docs = path.join(home, '.codex/AGENTS.md');
  assert.match(fs.readFileSync(docs, 'utf8'), /Use the project’s build folder/);
  fs.appendFileSync(docs, 'my instructions\n');
  assert.throws(() => bindProfile(home, plugin), /Existing user file/);
  assert.match(fs.readFileSync(docs, 'utf8'), /my instructions/);
});

test('native exclusions preserve unrelated skills, system skills and existing user settings', t => {
  const root = repo(t), plugin = release(root);
  const own = fs.realpathSync(path.join(plugin, 'skills/using-superpowers/SKILL.md'));
  const full = fs.realpathSync(path.join(HARNESS, 'skills/experiment-queue/SKILL.md'));
  const keep = [{ path: own, enabled: true }];
  const inventory = [{ path: own, scope: 'user' }, { path: full, scope: 'user' }];
  assert.deepEqual(exclusions(keep, inventory, new Set([own])), { hidden: 1, value: [...keep, { path: full, enabled: false }] });
  assert.deepEqual(exclusions(keep, [{ path: full, scope: 'system' }], new Set()), { hidden: 0, value: keep });
  assert.deepEqual(exclusions(keep, inventory, new Set([own, full])), { hidden: 0, value: keep });
});
