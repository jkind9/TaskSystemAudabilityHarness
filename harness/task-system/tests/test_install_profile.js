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
const profileFile = path.join(COPY, 'core/skills.json'), profile = JSON.parse(fs.readFileSync(profileFile, 'utf8'));

test('install keeps personal commands and overrides and retires old command links', { timeout: 600000 }, () => {
  const home = path.join(DIR, 'home'), record = path.join(DIR, 'installation.json');
  fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
  const personal = path.join(home, '.claude/commands');
  fs.mkdirSync(personal);
  fs.writeFileSync(path.join(personal, 'mine.md'), 'mine');
  fs.mkdirSync(path.join(home, '.codex'));
  const previous = path.join(DIR, 'dev');
  for (const dir of ['task-system', 'commands']) {
    fs.mkdirSync(path.join(previous, dir), { recursive: true });
    fs.symlinkSync(path.join(previous, dir), path.join(home, '.codex', dir), 'junction');
  }
  fs.writeFileSync(record, JSON.stringify({ home, skillOverrides: ['plan', 'tdd'] }));
  fs.writeFileSync(path.join(home, '.claude/settings.json'), JSON.stringify({ skillOverrides: { plan: 'user-invocable-only', tdd: 'on', 'own-skill': 'name-only' } }));
  fs.symlinkSync(path.join(COPY, 'agents'), path.join(home, '.claude/agents'), 'junction');
  let r = run('install.cjs', home, record);
  assert.equal(r.status, 0, r.stderr);
  let s = settings(home).skillOverrides;
  for (const name of [...profile.listed, ...profile.stockSkills]) assert.equal(s[name], undefined, name + ' stays listed');
  assert.equal(s.plan, undefined);
  assert.equal(s['source-command-plan'], undefined);
  assert.equal(s['agent-sort'], 'user-invocable-only');
  assert.equal(fs.readFileSync(path.join(personal, 'mine.md'), 'utf8'), 'mine');
  assert.equal(fs.lstatSync(path.join(home, '.codex/commands'), { throwIfNoEntry: false }), undefined);
  assert.ok(!fs.readdirSync(path.join(COPY, 'skills')).some(name => name.startsWith('source-command-')));
  assert.equal(s.tdd, 'on', 'the owner\'s value is kept');
  assert.equal(s['own-skill'], 'name-only');
  const installed = JSON.parse(fs.readFileSync(record, 'utf8'));
  assert.ok(!installed.skillOverrides.includes('plan'));
  assert.deepEqual(profile.listed, []);
  assert.ok(!fs.existsSync(path.join(home, '.claude/agents')), 'the earlier install\'s agents link is gone');
  assert.ok(fs.lstatSync(path.join(installed.backup, '.claude/agents')).isSymbolicLink(), 'and kept in the backup');

  // A name moved to the listed set loses the override the last install set, and only that one.
  fs.writeFileSync(profileFile, JSON.stringify({ ...profile, listed: [...profile.listed, 'agent-sort'] }));
  r = run('install.cjs', home, record);
  assert.equal(r.status, 0, r.stderr);
  s = settings(home).skillOverrides;
  assert.equal(s['agent-sort'], undefined);
  assert.equal(s.tdd, 'on');
  fs.writeFileSync(profileFile, JSON.stringify(profile));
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
