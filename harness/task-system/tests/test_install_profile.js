'use strict';
// The everyday profile: install.cjs hides specialist skills and commands behind /<name> and leaves
// custom agents to the projects that link them (tools/agents.cjs). Runs from a copy of this folder
// with scratch homes; HOME and USERPROFILE point at a scratch folder too.
// Run: node --test task-system/tests/test_install_profile.js
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { spawnSync } = require('node:child_process');
const { repo, env, as, ok, writeGoal } = require('./queue-fixture.js');
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-profile-'));
test.after(() => fs.rmSync(DIR, { recursive: true, force: true }));
const COPY = path.join(DIR, 'harness'), SAFE_HOME = path.join(DIR, 'safe-home');
fs.cpSync(path.resolve(__dirname, '..', '..'), COPY, { recursive: true, filter: from => !/[\\/](\.git|state|generated|installation\.json|validation\.json)$/.test(from) });
const run = (tool, ...args) => spawnSync(process.execPath, [path.join(COPY, 'tools', tool), ...args],
  { env: { ...process.env, USERPROFILE: SAFE_HOME, HOME: SAFE_HOME }, encoding: 'utf8', windowsHide: true, timeout: 300000 });
const settings = home => JSON.parse(fs.readFileSync(path.join(home, '.claude/settings.json'), 'utf8'));
const profileFile = path.join(COPY, 'core/skills.json'), profile = JSON.parse(fs.readFileSync(profileFile, 'utf8'));

test('isolated install leaves the ordinary assistant homes intact', () => {
  const home = path.join(DIR, 'isolated');
  fs.mkdirSync(path.join(home, '.codex'), { recursive: true });
  fs.writeFileSync(path.join(home, '.codex', 'config.toml'), 'model = "example"\n');
  ok(run('install.cjs', '--isolated', '--home', home));
  const coding = path.join(home, '.agents', 'coding-harness');
  assert.equal(fs.readFileSync(path.join(home, '.codex', 'config.toml'), 'utf8'), 'model = "example"\n');
  assert.equal(fs.existsSync(path.join(home, '.codex', 'AGENTS.md')), false);
  assert.equal(fs.existsSync(path.join(home, '.agents', 'skills')), false);
  assert.equal(fs.realpathSync(path.join(coding, '.codex', 'skills')), fs.realpathSync(path.join(COPY, 'skills')));
  assert.ok(fs.existsSync(path.join(coding, '.codex', 'hooks.json')));
});

for (const provider of ['claude', 'codex']) {
  test('fresh installed ' + provider + ' CLI begins and verifies work with preserved junctions', t => {
    const home = path.join(DIR, 'cli-' + provider), work = repo(t);
    ok(run('install.cjs', '--home', home));
    writeGoal(work);
    ok(as(work, 'owner', 'queue', 'add', 'Check the installed CLI', '--id', 'repair'));
    const cli = path.join(home, '.' + provider, 'task-system', 'task.js');
    const call = (...args) => spawnSync(process.execPath, ['--preserve-symlinks', '--preserve-symlinks-main', cli, ...args], {
      cwd: work, encoding: 'utf8', windowsHide: true, env: { ...env, HOME: home, USERPROFILE: home,
        [provider === 'claude' ? 'CLAUDE_CODE_SESSION_ID' : 'CODEX_THREAD_ID']: 'installed-worker' },
    });
    ok(call('begin', '--from', 'repair', '--files', 'verify.cjs'));
    fs.writeFileSync(path.join(work, 'verify.cjs'), "console.log('installed check passed');\n");
    ok(call('finish', '--item', 'repair', '--verdict', 'adopted', '--run', 'node', 'verify.cjs'));
    const result = JSON.parse(fs.readFileSync(path.join(work, 'task_list', 'results.jsonl'), 'utf8'));
    const receipt = JSON.parse(fs.readFileSync(path.join(work, result.result.path), 'utf8'));
    assert.deepEqual([result.verdict, receipt.exit, receipt.stdout.trim()], ['adopted', 0, 'installed check passed']);
  });
}

test('dedicated installs and hooks use only the active home for instructions', t => {
  const work = repo(t), primary = path.join(DIR, 'primary'), trial = path.join(DIR, 'trial'), second = path.join(DIR, 'second-trial');
  // The Windows AppContainer can open the installed junction but cannot stat its drive root.
  const guard = path.join(DIR, 'guarded-junction.cjs');
  fs.writeFileSync(guard, `
    const fs = require('node:fs'), resolve = fs.realpathSync;
    fs.realpathSync = Object.assign((file, ...rest) => {
      if (file === process.env.TEST_GUARDED_JUNCTION) throw Object.assign(new Error('Cannot stat drive root'), { code: 'EPERM' });
      return resolve(file, ...rest);
    }, { native: resolve.native });
  `);
  for (const [home, marker] of [[primary, 'Primary note'], [trial, 'Trial note'], [second, 'Second note']]) {
    fs.mkdirSync(path.join(home, '.agents'), { recursive: true });
    fs.writeFileSync(path.join(home, '.agents/harness-local.md'), marker);
  }
  const primaryRecord = path.join(COPY, 'installation.json');
  const installed = run('install.cjs', primary);
  assert.equal(installed.status, 0, installed.stderr);
  const initialRecord = fs.readFileSync(primaryRecord);
  const initial = fs.readFileSync(path.join(primary, '.claude/CLAUDE.md'));
  const first = run('install.cjs', '--home', trial, path.join(DIR, 'external-record.json'));
  assert.equal(first.status, 0, first.stderr);
  const other = run('install.cjs', '--home', second);
  assert.equal(other.status, 0, other.stderr);
  assert.ok(fs.readFileSync(primaryRecord).equals(initialRecord), 'the dedicated home replaced the primary record');
  fs.writeFileSync(path.join(primary, '.agents/harness-local.md'), 'Pending primary change');
  for (const [home, note] of [[trial, 'Trial note'], [second, 'Second note']]) {
    for (const provider of ['claude', 'codex']) {
      const config = path.join(home, '.' + provider), claude = provider === 'claude';
      const file = path.join(config, claude ? 'CLAUDE.md' : 'AGENTS.md');
      const before = fs.readFileSync(file, 'utf8');
      assert.ok(before.includes(note));
      const digest = require('node:crypto').createHash('sha256').update(before).digest('hex');
      for (const event of ['SessionStart', 'UserPromptSubmit']) {
        const hook = spawnSync(process.execPath, ['--require', guard, path.join(COPY, 'tools/dispatch.cjs'), provider, event], {
          cwd: work, encoding: 'utf8', env: { ...env, USERPROFILE: primary, HOME: primary,
            TEST_GUARDED_JUNCTION: path.join(config, 'task-system'), [claude ? 'CLAUDE_CONFIG_DIR' : 'CODEX_HOME']: config },
          input: JSON.stringify({ cwd: work, session_id: path.basename(home) + provider + event, source: 'startup' }),
        });
        assert.equal(hook.status, 0, hook.stderr);
        assert.ok(hook.stdout.includes(digest), hook.stdout);
      }
      assert.equal(fs.readFileSync(file, 'utf8'), before);
    }
  }
  assert.deepEqual(fs.readFileSync(path.join(primary, '.claude/CLAUDE.md')), initial);
  assert.deepEqual(fs.readFileSync(path.join(primary, '.codex/AGENTS.md')), initial);
  const removed = run('uninstall.cjs', second);
  assert.equal(removed.status, 0, removed.stderr);
  assert.ok(fs.readFileSync(primaryRecord).equals(initialRecord));
  assert.equal(run('render.cjs').status, 0);
  assert.match(fs.readFileSync(path.join(primary, '.claude/CLAUDE.md'), 'utf8'), /Pending primary change/);
  assert.match(fs.readFileSync(path.join(trial, '.claude/CLAUDE.md'), 'utf8'), /Trial note/);
});

test('a fresh shared install loads identical working rules and the queue guide in both assistants', t => {
  const home = path.join(DIR, 'shared-rules'), work = repo(t);
  const result = run('install.cjs', '--home', home, path.join(DIR, 'rules-installation.json'));
  assert.equal(result.status, 0, result.stderr);
  const rules = fs.readFileSync(path.join(home, '.claude/CLAUDE.md'), 'utf8');
  assert.equal(fs.readFileSync(path.join(home, '.codex/AGENTS.md'), 'utf8'), rules);
  assert.match(rules, /Preserve input combinations the request allows\. When it provides a worked example, run it through the public entry point and compare the result with the expected output\./);
  assert.match(rules, /Wait for the go-ahead before claiming or starting a job/);
  for (const folder of ['.codex', '.agents', '.claude']) {
    const guide = path.join(home, folder, 'skills/experiment-queue/SKILL.md');
    assert.equal(fs.realpathSync(guide), fs.realpathSync(path.join(COPY, 'skills/experiment-queue/SKILL.md')));
    assert.match(fs.readFileSync(guide, 'utf8'), /Claim nothing until the owner's go/);
  }
  const hooks = JSON.parse(fs.readFileSync(path.join(home, '.codex/hooks.json'))).hooks;
  assert.deepEqual(Object.keys(hooks).sort(), ['PreToolUse', 'SessionStart', 'Stop', 'UserPromptSubmit']);
  const event = (name, extra) => {
    const binding = /^node "(.+)" codex (\w+)$/.exec(hooks[name][0].hooks[0].command);
    assert.equal(binding[2], name);
    const hook = spawnSync(process.execPath, [binding[1], 'codex', name], { cwd: work, encoding: 'utf8',
      env: { ...env, HOME: home, USERPROFILE: home, CODEX_HOME: path.join(home, '.codex') },
      input: JSON.stringify({ session_id: 'shared-profile', cwd: work, source: 'startup', ...extra }) });
    assert.equal(hook.status, 0, hook.stderr);
    return JSON.parse(hook.stdout || '{}');
  };
  const digest = require('node:crypto').createHash('sha256').update(rules).digest('hex');
  assert.ok(event('SessionStart').hookSpecificOutput.additionalContext.includes(digest));
  assert.deepEqual(event('UserPromptSubmit'), {});
  const patch = '*** Begin Patch\n*** Add File: first.js\n+const a = 1;\n*** Add File: second.js\n+const b = 2;\n*** End Patch';
  assert.equal(event('PreToolUse', { tool_name: 'apply_patch', tool_input: { command: patch } }).hookSpecificOutput.permissionDecision, 'deny');
  assert.deepEqual(event('Stop'), {});
});

test('install hides specialist skills and commands, keeps the queue skill, stock names and the owner\'s overrides', { timeout: 600000 }, () => {
  const home = path.join(DIR, 'home'), record = path.join(DIR, 'installation.json');
  fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
  fs.writeFileSync(path.join(home, '.claude/settings.json'), JSON.stringify({ skillOverrides: { tdd: 'on', 'own-skill': 'name-only' } }));
  fs.symlinkSync(path.join(COPY, 'agents'), path.join(home, '.claude/agents'), 'junction');
  let r = run('install.cjs', home, record);
  assert.equal(r.status, 0, r.stderr);
  let s = settings(home).skillOverrides;
  for (const name of [...profile.listed, ...profile.stockSkills]) assert.equal(s[name], undefined, name + ' stays listed');
  assert.equal(s.plan, 'user-invocable-only', 'a harness command');
  assert.equal(s['source-command-plan'], 'user-invocable-only', 'a generated command skill');
  assert.equal(s.tdd, 'on', 'the owner\'s value is kept');
  assert.equal(s['own-skill'], 'name-only');
  const installed = JSON.parse(fs.readFileSync(record, 'utf8'));
  assert.ok(installed.skillOverrides.includes('plan') && !installed.skillOverrides.includes('experiment-queue'));
  assert.ok(!fs.existsSync(path.join(home, '.claude/agents')), 'the earlier install\'s agents link is gone');
  assert.ok(fs.lstatSync(path.join(installed.backup, '.claude/agents')).isSymbolicLink(), 'and kept in the backup');

  // A name moved to the listed set loses the override the last install set, and only that one.
  fs.writeFileSync(profileFile, JSON.stringify({ ...profile, listed: [...profile.listed, 'plan'] }));
  r = run('install.cjs', home, record);
  assert.equal(r.status, 0, r.stderr);
  s = settings(home).skillOverrides;
  assert.equal(s.plan, undefined);
  assert.equal(s.tdd, 'on');
  assert.equal(s['source-command-plan'], 'user-invocable-only');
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
