'use strict';
// Runs optional/validate.cjs against a home installed from a throwaway copy of this harness.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../..');
const NOT_COPIED = ['state', 'task_list', 'installation.json', 'validation.json'].map(name => path.join(ROOT, name));

function installedCopy(t) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-validate-'));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true, maxRetries: 5 }));
  const copy = path.join(temp, 'harness'), home = path.join(temp, 'home');
  fs.cpSync(ROOT, copy, { recursive: true, filter: source => !NOT_COPIED.includes(source) });
  const file = relative => path.join(home, relative);
  const write = (relative, text) => { fs.mkdirSync(path.dirname(file(relative)), { recursive: true }); fs.writeFileSync(file(relative), text); };
  const run = script => spawnSync(process.execPath, [path.join(copy, script)], {
    cwd: copy, encoding: 'utf8', windowsHide: true, env: { ...process.env, HOME: home, USERPROFILE: home },
  });
  const change = (relative, edit) => {
    const value = JSON.parse(fs.readFileSync(file(relative), 'utf8'));
    edit(value);
    write(relative, JSON.stringify(value));
  };
  return { file, write, run, change, install: () => { const r = run('tools/install.cjs'); assert.equal(r.status, 0, r.stderr); } };
}

const moveCommands = config => { for (const [group] of Object.values(config.hooks)) group.hooks[0].command = group.hooks[0].command.replace('/tools/dispatch.cjs', '/elsewhere/dispatch.cjs'); };
const FAULTS = [
  ['Claude hooks removed', h => h.change('.claude/settings.json', s => { delete s.hooks; }), /settings\.json has no PreToolUse hook/],
  ['one Claude hook event removed', h => h.change('.claude/settings.json', s => { delete s.hooks.Stop; }), /settings\.json has no Stop hook/],
  ['Claude hooks point at another folder', h => h.change('.claude/settings.json', moveCommands), /settings\.json has no PreToolUse hook/],
  ['Claude hooks turned off', h => h.change('.claude/settings.json', s => { s.disableAllHooks = true; }), /disableAllHooks/],
  ['a Claude env setting removed', h => h.change('.claude/settings.json', s => { delete s.env.ECC_TASK_FLOW; }), /env does not set ECC_TASK_FLOW/],
  ['Codex hook file deleted', h => fs.rmSync(h.file('.codex/hooks.json')), /hooks\.json cannot be read/],
  ['one Codex hook event removed', h => h.change('.codex/hooks.json', c => { delete c.hooks.PreToolUse; }), /hooks\.json has no PreToolUse hook/],
  ['Codex hooks point at another folder', h => h.change('.codex/hooks.json', moveCommands), /hooks\.json has no PreToolUse hook/],
  ['Codex document limit removed', h => h.write('.codex/config.toml', 'model = "x"\n'), /project_doc_max_bytes/],
  ['Codex document limit inside a table', h => h.write('.codex/config.toml', '[mine]\nproject_doc_max_bytes = 131072\n'), /project_doc_max_bytes/],
  ['Codex instructions altered', h => fs.appendFileSync(h.file('.codex/AGENTS.md'), 'altered\n'), /AGENTS\.md does not hold the current instructions/],
  ['Claude instructions deleted', h => fs.rmSync(h.file('.claude/CLAUDE.md')), /CLAUDE\.md does not hold the current instructions/],
];

test('validation names each missing connection and repairs nothing', t => {
  const home = installedCopy(t);
  for (const [name, plant, message] of FAULTS) {
    home.install();
    plant(home);
    // A second run would pass if the first had repaired the fault.
    for (const time of ['first', 'second']) {
      const result = home.run('optional/validate.cjs');
      assert.equal(result.status, 1, name + ', ' + time + ' run');
      assert.match(result.stderr, message, name + ', ' + time + ' run');
    }
  }
});

test('validation passes beside the user\'s own hooks and settings and keeps this machine\'s notes', t => {
  const home = installedCopy(t);
  const own = { matcher: 'Bash', hooks: [{ type: 'command', command: 'echo mine' }] };
  home.write('.claude/settings.json', JSON.stringify({ model: 'x', env: { MINE: '1' }, hooks: { Stop: [own] } }));
  home.write('.codex/config.toml', 'model = "y"\n\n[mcp_servers.z]\ncommand = "z"\n');
  home.write('.agents/harness-local.md', 'My machine note\n');
  home.install();
  for (const file of ['.claude/settings.json', '.codex/hooks.json']) {
    home.change(file, config => { config.hooks.PreToolUse.unshift(own); config.hooks.Notification = [own]; });
  }
  const result = home.run('optional/validate.cjs');
  assert.equal(result.status, 0, result.stderr);
  for (const file of ['.claude/CLAUDE.md', '.codex/AGENTS.md']) assert.match(fs.readFileSync(home.file(file), 'utf8'), /My machine note/);
});
