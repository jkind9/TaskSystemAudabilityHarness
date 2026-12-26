'use strict';
// Run against a copy and a scratch home so a missing argument cannot touch the real home.
// Run: node --test task-system/tests/test_install_profile.js
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { spawnSync } = require('node:child_process');
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-profile-'));
test.after(() => fs.rmSync(DIR, { recursive: true, force: true }));
const COPY = path.join(DIR, 'harness'), SAFE_HOME = path.join(DIR, 'safe-home');
fs.cpSync(path.resolve(__dirname, '..', '..'), COPY, { recursive: true, filter: from => !/[\\/](\.git|state|generated|installation\.json|validation\.json)$/.test(from) });
const run = (tool, ...args) => spawnSync(process.execPath, [path.join(COPY, 'tools', tool), ...args],
  { env: { ...process.env, USERPROFILE: SAFE_HOME, HOME: SAFE_HOME }, encoding: 'utf8', windowsHide: true, timeout: 300000 });
const settings = home => JSON.parse(fs.readFileSync(path.join(home, '.claude/settings.json'), 'utf8'));

test('install keeps personal commands and overrides and retires old command links', { timeout: 600000 }, () => {
  const home = path.join(DIR, 'home'), record = path.join(DIR, 'installation.json');
  fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
  const personal = path.join(home, '.claude/commands');
  fs.mkdirSync(personal);
  fs.writeFileSync(path.join(personal, 'mine.md'), 'mine');
  fs.mkdirSync(path.join(home, '.codex'));
  const previous = path.join(DIR, 'dev');
  for (const dir of ['task-system', 'commands', 'skills']) {
    fs.mkdirSync(path.join(previous, dir), { recursive: true });
    fs.symlinkSync(path.join(previous, dir), path.join(home, '.codex', dir), 'junction');
  }
  const restore = path.join(home, '.agents/harness-backups/first');
  fs.mkdirSync(restore, { recursive: true });
  fs.writeFileSync(record, JSON.stringify({ home, restore, skillOverrides: ['plan', 'tdd', 'agent-sort'] }));
  const overrides = { plan: 'user-invocable-only', tdd: 'on', 'own-skill': 'name-only', 'agent-sort': 'user-invocable-only' };
  fs.writeFileSync(path.join(home, '.claude/settings.json'), JSON.stringify({ skillOverrides: overrides, outputStyle: 'plain-language' }));
  fs.mkdirSync(path.join(previous, 'output-styles'));
  fs.symlinkSync(path.join(previous, 'output-styles'), path.join(home, '.claude/output-styles'), 'junction');
  fs.mkdirSync(path.join(previous, 'agents'));
  fs.mkdirSync(path.join(previous, 'rules'));
  fs.symlinkSync(path.join(previous, 'rules'), path.join(home, '.claude/rules'), 'junction');
  fs.symlinkSync(path.join(previous, 'task-system'), path.join(home, '.claude/task-system'), 'junction');
  fs.symlinkSync(path.join(previous, 'agents'), path.join(home, '.claude/agents'), 'junction');
  for (let pass = 0; pass < 2; pass++) {
    const r = run('install.cjs', home, record);
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(settings(home).skillOverrides, { tdd: 'on', 'own-skill': 'name-only' });
    assert.equal(settings(home).outputStyle, undefined);
    assert.equal(fs.lstatSync(path.join(home, '.claude/output-styles'), { throwIfNoEntry: false }), undefined);
    assert.equal(fs.readFileSync(path.join(personal, 'mine.md'), 'utf8'), 'mine');
    for (const name of ['commands', 'skills']) {
      assert.equal(fs.lstatSync(path.join(home, '.codex', name), { throwIfNoEntry: false }), undefined);
    }
    const installed = JSON.parse(fs.readFileSync(record, 'utf8'));
    assert.deepEqual(installed.skillOverrides ?? [], []);
    assert.ok(!fs.existsSync(path.join(home, '.claude/agents')));
    assert.ok(!fs.existsSync(path.join(home, '.claude/rules')));
    if (!pass) {
      assert.ok(fs.lstatSync(path.join(installed.backup, '.claude/agents')).isSymbolicLink());
      assert.ok(fs.lstatSync(path.join(installed.backup, '.claude/rules')).isSymbolicLink());
    }
  }
});

test('an upgrade in a separate checkout retires only the managed style and can undo the switch', () => {
  for (const choice of ['default', 'dedicated', 'personal', 'unknown', 'custom']) {
    const home = path.join(DIR, choice), prior = path.join(DIR, choice + '-prior');
    const restore = path.join(home, '.agents/harness-backups/original');
    const current = path.join(home, '.claude/settings.json');
    const record = choice === 'dedicated' ? path.join(home, '.agents/harness-installation.json') : path.join(prior, 'installation.json');
    fs.mkdirSync(path.dirname(current), { recursive: true });
    fs.mkdirSync(path.join(restore, '.claude'), { recursive: true });
    for (const name of ['task-system', 'output-styles']) {
      fs.mkdirSync(path.join(prior, name), { recursive: true });
      fs.symlinkSync(path.join(prior, name), path.join(home, '.claude', name), 'junction');
    }
    const selected = choice === 'custom' ? 'my-style' : 'plain-language';
    const keep = choice !== 'default' && choice !== 'dedicated';
    const style = path.join(home, '.claude/output-styles', selected + '.md');
    fs.writeFileSync(style, 'prior style');
    const bytes = JSON.stringify({ outputStyle: selected, other: 7 });
    fs.writeFileSync(current, bytes);
    if (choice === 'personal') fs.writeFileSync(path.join(restore, '.claude/settings.json'), bytes);
    if (choice !== 'unknown') fs.writeFileSync(record, JSON.stringify({ home, restore }));
    for (let pass = 0; pass < 2; pass++) {
      const result = run('install.cjs', home);
      assert.equal(result.status, 0, result.stderr);
      assert.equal(settings(home).other, 7);
      assert.equal(settings(home).outputStyle, keep ? selected : undefined);
      assert.equal(fs.existsSync(style), keep);
      if (keep && !pass) assert.match(result.stderr, /Kept the previous style link/);
    }
    const removed = run('uninstall.cjs', home);
    assert.equal(removed.status, 0, removed.stderr);
    assert.equal(fs.readFileSync(current, 'utf8'), bytes);
    assert.equal(fs.readFileSync(style, 'utf8'), 'prior style');
  }
});

test('personal agents and rules survive install and removal', () => {
  const home = path.join(DIR, 'personal-agents'), record = path.join(DIR, 'personal.json');
  const files = ['.claude/agents/planner.md', '.codex/agents/planner.toml', '.claude/rules/mine.md'].map(name => path.join(home, name));
  for (const file of files) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, 'mine');
  }
  for (const tool of ['install.cjs', 'uninstall.cjs']) {
    const result = run(tool, home, record);
    assert.equal(result.status, 0, result.stderr);
    for (const file of files) assert.equal(fs.readFileSync(file, 'utf8'), 'mine');
  }
});
