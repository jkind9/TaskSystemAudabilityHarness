'use strict';
// The commit reminder (docs/release-1-plan.md R1.5): with uncommitted work, the session-start note and finish add one
// line with the file count and the hours since the last commit. Quiet on a clean tree.
// Run: node --test task-system/tests/test_commit_note.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'commit-note-home-'));
test.after(() => fs.rmSync(HOME, { recursive: true, force: true }));
const COMMITTED = '2026-11-12T12:00:00Z', NOW = '2026-11-13T19:00:00Z';
const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(GIT_|CLAUDE_|CODEX_|HARNESS_)/i.test(k))),
  USERPROFILE: HOME, HOME, HARNESS_NOW: NOW, GIT_AUTHOR_DATE: COMMITTED, GIT_COMMITTER_DATE: COMMITTED, CLAUDE_CODE_SESSION_ID: 'commit-note' };
const git = (root, ...args) => { const r = spawnSync('git', args, { cwd: root, env, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); };
const note = root => {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts/hooks/lean-session-note.js')], { cwd: root, env, input: JSON.stringify({ cwd: root, session_id: 'commit-note' }), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput.additionalContext : '';
};
const cli = (root, ...args) => spawnSync(process.execPath, [path.join(ROOT, 'task-system/task.js'), ...args], { cwd: root, env, encoding: 'utf8', windowsHide: true });

function repo(t, commit = true) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'commit-note-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  git(root, 'init', '-q'); git(root, 'config', 'user.name', 'T'); git(root, 'config', 'user.email', 't@example.invalid');
  fs.writeFileSync(path.join(root, 'a.py'), 'a = 1\n');
  if (commit) { git(root, 'add', '-A'); git(root, 'commit', '-qm', 'base'); }
  return root;
}

test('a dirty tree with a 31-hour-old commit gets one line at session start and after finish', t => {
  const root = repo(t);
  fs.writeFileSync(path.join(root, 'b.py'), 'b = 1\n');
  assert.match(note(root), /^1 file uncommitted, 31 hours since the last commit\. Ask the user whether to commit\.$/);
  assert.equal(cli(root, 'begin', 'Edit a', '--files', 'a.py').status, 0);
  fs.writeFileSync(path.join(root, 'a.py'), 'a = 2\n');
  const r = cli(root, 'finish', '--checked', 'python a.py -> ok');
  assert.equal(r.status, 0, r.stderr);
  // a.py, b.py, the journal, the board's README and the finished record
  assert.match(r.stdout, /\n5 files uncommitted, 31 hours since the last commit\. Ask the user whether to commit\.\n$/);
});

test('a clean tree gets no line', t => {
  const root = repo(t);
  assert.equal(note(root), '');
});

test('a repository with no commits yet says so', t => {
  const root = repo(t, false);
  assert.match(note(root), /^1 file uncommitted, and the repository has no commits yet\. Ask the user whether to commit\.$/);
});

test('a commit under an hour old is named as such', t => {
  const root = repo(t);
  fs.writeFileSync(path.join(root, 'b.py'), 'b = 1\n');
  const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts/hooks/lean-session-note.js')], { cwd: root, env: { ...env, HARNESS_NOW: '2026-11-12T12:40:00Z' }, input: JSON.stringify({ cwd: root }), encoding: 'utf8' });
  assert.match(JSON.parse(r.stdout).hookSpecificOutput.additionalContext, /^1 file uncommitted, under an hour since the last commit\./);
});

test('a damaged away log does not hide the note', t => {
  const root = repo(t), state = path.join(root, 'state');
  fs.mkdirSync(state);
  fs.writeFileSync(path.join(state, 'away-log.jsonl'), '{broken\n');
  const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts/hooks/lean-session-note.js')], { cwd: root, env: { ...env, HARNESS_STATE: state }, input: JSON.stringify({ cwd: root }), encoding: 'utf8' });
  assert.match(JSON.parse(r.stdout).hookSpecificOutput.additionalContext, /^1 file uncommitted/);
});
