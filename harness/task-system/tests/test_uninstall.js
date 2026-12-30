'use strict';
// tools/uninstall.cjs undoes tools/install.cjs. Both run from a copy of this folder with no install
// record, as in a fresh clone. Homes are scratch folders, and HOME and USERPROFILE point at one too,
// so a mishandled argument can never reach the real home.
// Run: node --test task-system/tests/test_uninstall.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-uninstall-'));
test.after(() => fs.rmSync(DIR, { recursive: true, force: true }));
const COPY = path.join(DIR, 'harness'), SAFE_HOME = path.join(DIR, 'safe-home');
fs.cpSync(ROOT, COPY, { recursive: true, filter: from => !/[\\/](\.git|state|generated|installation\.json|validation\.json)$/.test(from) });
const run = (tool, ...args) => spawnSync(process.execPath, [path.join(COPY, 'tools', tool), ...args], { env: { ...process.env, USERPROFILE: SAFE_HOME, HOME: SAFE_HOME }, encoding: 'utf8', windowsHide: true, timeout: 300000 });

/** Every path under home except the backups, mapped to its text, 'dir' or 'link'. */
function listing(home) {
  const out = {};
  (function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name), relative = path.relative(home, full).replace(/\\/g, '/');
      if (relative === '.agents/harness-backups') continue;
      if (entry.isSymbolicLink()) out[relative] = 'link';
      else if (entry.isDirectory()) { if (relative !== '.agents') out[relative] = 'dir'; walk(full); }
      else out[relative] = fs.readFileSync(full, 'utf8');
    }
  })(home);
  return out;
}

test('a personal Codex approval folder stays active during install and after removal', () => {
  const home = path.join(DIR, 'personal'), record = path.join(DIR, 'personal.json');
  const rules = path.join(home, '.codex/rules'), file = path.join(rules, 'default.rules');
  fs.mkdirSync(rules, { recursive: true });
  fs.writeFileSync(file, '# personal');
  assert.equal(run('install.cjs', home, record).status, 0);
  assert.equal(fs.readFileSync(file, 'utf8'), '# personal');
  fs.appendFileSync(file, '\n# new');
  assert.equal(run('uninstall.cjs', home, record).status, 0);
  assert.equal(fs.readFileSync(file, 'utf8'), '# personal\n# new');
});

test('upgrade keeps active rules and flags original rules until removal', () => {
  const home = path.join(DIR, 'upgrade'), record = path.join(DIR, 'upgrade.json');
  const codex = path.join(home, '.codex'), dev = path.join(DIR, 'dev');
  const restore = path.join(home, '.agents/harness-backups/first');
  const old = path.join(restore, '.codex/rules');
  fs.mkdirSync(old, { recursive: true });
  fs.writeFileSync(path.join(old, 'default.rules'), '# original');
  fs.writeFileSync(record, JSON.stringify({ home, restore }));
  fs.mkdirSync(codex);
  for (const part of ['rules', 'task-system']) {
    fs.mkdirSync(path.join(dev, part), { recursive: true });
    fs.symlinkSync(path.join(dev, part), path.join(codex, part), 'junction');
  }
  fs.writeFileSync(path.join(dev, 'rules/default.rules'), '# current');
  fs.writeFileSync(path.join(dev, 'rules/guide.md'), 'bundled');
  const file = path.join(codex, 'rules/default.rules');
  const settings = path.join(home, '.claude/settings.json');
  fs.mkdirSync(path.dirname(settings));
  fs.writeFileSync(settings, '{broken');
  assert.equal(run('install.cjs', home, record).status, 1);
  assert.ok(fs.lstatSync(path.dirname(file)).isSymbolicLink());
  assert.equal(fs.readFileSync(file, 'utf8'), '# current');
  fs.writeFileSync(settings, '{}');
  for (let pass = 0; pass < 2; pass++) {
    const r = run('install.cjs', home, record);
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stderr, /Review.*rules/);
    assert.equal(fs.readFileSync(file, 'utf8'), '# current');
    assert.ok(!fs.existsSync(path.join(codex, 'rules/guide.md')));
    assert.ok(!fs.lstatSync(path.dirname(file)).isSymbolicLink());
  }
  const removed = run('uninstall.cjs', home, record);
  assert.equal(removed.status, 0, removed.stderr);
  assert.equal(fs.readFileSync(file, 'utf8'), '# original');
  const saved = JSON.parse(removed.stdout).saved;
  assert.equal(fs.readFileSync(path.join(saved, '.codex/rules/default.rules'), 'utf8'), '# current');
});

test('uninstall puts the home back as it was, keeps the harness files it moved, and runs once', { timeout: 600000 }, () => {
  const home = path.join(DIR, 'home-owned'), record = path.join(DIR, 'owned.json');
  const own = { '.claude/settings.json': '{"env":{"OWNER_KEY":"keep"}}', '.claude/CLAUDE.md': 'mine\n', '.claude/skills/own/SKILL.md': 'own\n', '.codex/config.toml': 'model = "x"\n' };
  for (const [file, text] of Object.entries(own)) {
    fs.mkdirSync(path.dirname(path.join(home, file)), { recursive: true });
    fs.writeFileSync(path.join(home, file), text);
  }
  const before = listing(home);
  let r = run('install.cjs', home, record);
  assert.equal(r.status, 0, r.stderr);
  assert.notEqual(fs.readFileSync(path.join(home, '.claude/CLAUDE.md'), 'utf8'), 'mine\n');
  r = run('uninstall.cjs', home, record);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(listing(home), before);
  const { saved } = JSON.parse(r.stdout);
  assert.ok(JSON.parse(fs.readFileSync(path.join(saved, '.claude/settings.json'), 'utf8')).hooks, 'the harness settings are kept');
  assert.ok(!fs.existsSync(record));
  assert.ok(fs.readdirSync(path.join(COPY, 'scripts')).length > 0, 'the links were removed without following them');
  r = run('uninstall.cjs', home, record);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /nothing to undo/);
  assert.deepEqual(listing(home), before);
});

test('after two installs into an empty home, uninstall brings none of the harness files back', { timeout: 600000 }, () => {
  const home = path.join(DIR, 'home-empty'), record = path.join(DIR, 'empty.json');
  fs.mkdirSync(home);
  for (let i = 0; i < 2; i++) { const r = run('install.cjs', home, record); assert.equal(r.status, 0, r.stderr); }
  const r = run('uninstall.cjs', home, record);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(listing(home), { '.claude': 'dir', '.codex': 'dir' });
});

test('uninstall uses the recorded home and refuses a different one', { timeout: 600000 }, () => {
  const home = path.join(DIR, 'home-recorded'), record = path.join(COPY, 'installation.json');
  fs.mkdirSync(path.join(SAFE_HOME, '.claude'), { recursive: true });
  const otherSettings = path.join(SAFE_HOME, '.claude/settings.json');
  fs.writeFileSync(otherSettings, '{"unrelated":true}');
  const installed = run('install.cjs', home);
  assert.equal(installed.status, 0, installed.stderr);

  const refused = run('uninstall.cjs', SAFE_HOME, record);
  assert.equal(refused.status, 1);
  assert.match(refused.stderr, /recorded home/);
  assert.equal(fs.readFileSync(otherSettings, 'utf8'), '{"unrelated":true}');
  assert.ok(fs.existsSync(record));

  const removed = run('uninstall.cjs');
  assert.equal(removed.status, 0, removed.stderr);
  assert.ok(!fs.existsSync(path.join(home, '.claude/settings.json')));
  assert.equal(fs.readFileSync(otherSettings, 'utf8'), '{"unrelated":true}');
});

test('install replaces a dangling junction and uninstall restores it', { timeout: 600000 }, () => {
  const home = path.join(DIR, 'home-dangling'), record = path.join(DIR, 'dangling.json');
  const scripts = path.join(home, '.claude/scripts');
  const target = path.join(DIR, 'missing-scripts');
  fs.mkdirSync(path.dirname(scripts), { recursive: true });
  fs.symlinkSync(target, scripts, 'junction');
  assert.ok(!fs.existsSync(scripts));
  const installed = run('install.cjs', home, record);
  assert.equal(installed.status, 0, installed.stderr);
  assert.equal(fs.realpathSync(scripts), fs.realpathSync(path.join(COPY, 'scripts')));
  const removed = run('uninstall.cjs', home, record);
  assert.equal(removed.status, 0, removed.stderr);
  assert.ok(fs.lstatSync(scripts).isSymbolicLink());
  assert.equal(fs.readlinkSync(scripts), target);
});

test('after a failed install and a retry, uninstall restores the home from before the retry', { timeout: 600000 }, () => {
  const home = path.join(DIR, 'home-retry'), record = path.join(DIR, 'retry.json');
  fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
  fs.writeFileSync(path.join(home, '.claude/CLAUDE.md'), 'mine\n');
  fs.writeFileSync(path.join(home, '.claude/settings.json'), '{bad json');
  assert.equal(run('install.cjs', home, record).status, 1, 'settings.json does not parse, so the install stops and rolls back');
  fs.writeFileSync(path.join(home, '.claude/settings.json'), '{"env":{"OWNER_KEY":"keep"}}');
  const before = listing(home);
  let r = run('install.cjs', home, record);
  assert.equal(r.status, 0, r.stderr);
  r = run('uninstall.cjs', home, record);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(listing(home), before);
});

test('an install into another home takes that home\'s machine notes, not the caller\'s', { timeout: 600000 }, () => {
  const home = path.join(DIR, 'home-notes'), record = path.join(DIR, 'notes.json');
  const callerNotes = path.join(SAFE_HOME, '.agents/harness-local.md');
  fs.mkdirSync(path.dirname(callerNotes), { recursive: true });
  fs.writeFileSync(callerNotes, 'Caller only.\n');
  fs.mkdirSync(path.join(home, '.agents'), { recursive: true });
  fs.writeFileSync(path.join(home, '.agents/harness-local.md'), 'Target home.\n');
  const r = run('install.cjs', home, record);
  fs.rmSync(callerNotes);
  assert.equal(r.status, 0, r.stderr);
  const text = fs.readFileSync(path.join(home, '.claude/CLAUDE.md'), 'utf8');
  assert.match(text, /Target home\./);
  assert.doesNotMatch(text, /Caller only\./);
  assert.equal(run('uninstall.cjs', home, record).status, 0);
});
