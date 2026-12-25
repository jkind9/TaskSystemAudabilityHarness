'use strict';
// The everyday profile keeps personal commands and overrides. It leaves
// custom agents to the projects that link them (tools/agents.cjs). Runs from a copy of this folder
// with scratch homes; HOME and USERPROFILE point at a scratch folder too.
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
  fs.writeFileSync(record, JSON.stringify({ home, skillOverrides: ['plan', 'tdd', 'agent-sort'] }));
  const overrides = { plan: 'user-invocable-only', tdd: 'on', 'own-skill': 'name-only', 'agent-sort': 'user-invocable-only' };
  fs.writeFileSync(path.join(home, '.claude/settings.json'), JSON.stringify({ skillOverrides: overrides }));
  fs.symlinkSync(path.join(COPY, 'agents'), path.join(home, '.claude/agents'), 'junction');
  for (let pass = 0; pass < 2; pass++) {
    const r = run('install.cjs', home, record);
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(settings(home).skillOverrides, { tdd: 'on', 'own-skill': 'name-only' });
    assert.equal(fs.readFileSync(path.join(personal, 'mine.md'), 'utf8'), 'mine');
    for (const name of ['commands', 'skills']) {
      assert.equal(fs.lstatSync(path.join(home, '.codex', name), { throwIfNoEntry: false }), undefined);
    }
    const installed = JSON.parse(fs.readFileSync(record, 'utf8'));
    assert.deepEqual(installed.skillOverrides ?? [], []);
    assert.ok(!fs.existsSync(path.join(home, '.claude/agents')));
    if (!pass) assert.ok(fs.lstatSync(path.join(installed.backup, '.claude/agents')).isSymbolicLink());
  }
});

test('agents.cjs links named agents into a project, keeps its own files and refuses unknown names', () => {
  const project = path.join(DIR, 'project'), agents = path.join(project, '.claude/agents');
  fs.mkdirSync(agents, { recursive: true });
  fs.writeFileSync(path.join(agents, 'planner.md'), 'mine\n');
  let r = run('agents.cjs', project, 'planner', 'architect');
  assert.equal(r.status, 0, r.stderr);
  assert.equal(fs.readFileSync(path.join(agents, 'planner.md'), 'utf8'), 'mine\n');
  assert.equal(fs.readFileSync(path.join(agents, 'architect.md'), 'utf8'), fs.readFileSync(path.join(COPY, 'agents/architect.md'), 'utf8'));
  assert.match(r.stdout, /Linked 1 agent .*kept the project's own planner/);
  r = run('agents.cjs', project, 'no-such-agent');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /No agent no-such-agent/);
});
