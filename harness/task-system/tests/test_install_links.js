'use strict';
// The same folder can be named in two ways, through a link or directly. The installer must still know
// its own links and its own home. Everything runs from a copy, in scratch homes.
// Run: node --test task-system/tests/test_install_links.js
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { spawnSync } = require('node:child_process');
const DIR = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'harness-links-')));
test.after(() => fs.rmSync(DIR, { recursive: true, force: true }));
const COPY = path.join(DIR, 'harness'), SAFE_HOME = path.join(DIR, 'safe-home');
fs.cpSync(path.resolve(__dirname, '..', '..'), COPY, { recursive: true, filter: from => !/[\\/](\.git|state|generated|installation\.json|validation\.json)$/.test(from) });
const link = (from, to) => { fs.mkdirSync(path.dirname(from), { recursive: true }); fs.symlinkSync(to, from, 'junction'); };
const exists = file => Boolean(fs.lstatSync(file, { throwIfNoEntry: false }));
function run(tool, ...args) {
  const result = spawnSync(process.execPath, [path.join(COPY, 'tools', tool), ...args],
    { env: { ...process.env, USERPROFILE: SAFE_HOME, HOME: SAFE_HOME }, encoding: 'utf8', windowsHide: true });
  assert.equal(result.status, 0, result.stderr);
}

/** A home and an old harness, both named through a link, with the harness's own link to task-system. */
function oldInstall(name) {
  const real = path.join(DIR, name), via = path.join(DIR, name + '-via');
  for (const folder of ['old-harness/task-system', 'home', 'mine']) fs.mkdirSync(path.join(real, folder), { recursive: true });
  link(via, real);
  const old = path.join(via, 'old-harness'), home = path.join(via, 'home'), claude = path.join(home, '.claude');
  link(path.join(claude, 'task-system'), path.join(old, 'task-system'));
  return { old, claude, mine: path.join(real, 'mine'), install: () => run('install.cjs', home, path.join(DIR, name + '.json')) };
}

test('an old harness link named through another link is retired', () => {
  const { old, claude, install } = oldInstall('present');
  fs.mkdirSync(path.join(old, 'commands'));
  link(path.join(claude, 'commands'), path.join(old, 'commands'));
  install();
  assert.ok(!exists(path.join(claude, 'commands')));
});

test('an old harness link is retired when the folder it named is gone', () => {
  const { old, claude, install } = oldInstall('gone');
  link(path.join(claude, 'commands'), path.join(old, 'commands'));
  install();
  assert.ok(!exists(path.join(claude, 'commands')));
});

test('a personal link is kept, even when the old harness linked to the same folder', () => {
  const { old, claude, mine, install } = oldInstall('personal');
  link(path.join(claude, 'rules'), mine);
  link(path.join(old, 'skills'), mine);
  link(path.join(claude, 'skills'), mine);
  install();
  assert.ok(exists(path.join(claude, 'rules')));
  assert.ok(exists(path.join(claude, 'skills')));
});

test('a second install that names the home through a link still restores the first backup', () => {
  const home = path.join(DIR, 'home'), named = path.join(DIR, 'home-link'), record = path.join(DIR, 'home.json');
  const notes = path.join(home, '.claude/CLAUDE.md');
  fs.mkdirSync(path.dirname(notes), { recursive: true });
  fs.writeFileSync(notes, 'mine\n');
  link(named, home);
  run('install.cjs', home, record);
  run('install.cjs', named, record);
  run('uninstall.cjs', named, record);
  assert.equal(fs.readFileSync(notes, 'utf8'), 'mine\n');
});
