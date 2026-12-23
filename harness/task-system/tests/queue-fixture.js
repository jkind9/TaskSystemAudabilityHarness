'use strict';
// Shared set-up for the queue tests: a scratch home (finish reads Claude transcripts there), a git
// repository with one commit, task.js run as a named session, and the owner's end goal that
// task.js next needs before any item starts.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const HARNESS = path.resolve(__dirname, '..', '..');
const CLI = path.join(HARNESS, 'task-system', 'task.js');
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'queue-home-'));
process.on('exit', () => fs.rmSync(HOME, { recursive: true, force: true }));
const inherited = Object.entries(process.env).filter(([k]) => !/^(GIT_.*|CLAUDE_CODE_SESSION_ID|CODEX_SESSION_ID|CODEX_THREAD_ID|CLAUDE_PROJECT_DIR|HARNESS_LANE|ECC_TASK_FLOW)$/i.test(k));
const env = { ...Object.fromEntries(inherited), USERPROFILE: HOME, HOME };

/** task.js in `root` as `session`. */
const as = (root, session, ...args) => spawnSync(process.execPath, [CLI, ...args], { cwd: root, env: { ...env, CLAUDE_CODE_SESSION_ID: session }, encoding: 'utf8', windowsHide: true });
const ok = r => { assert.equal(r.status, 0, r.stderr); return r.stdout; };
const git = (root, ...args) => spawnSync('git', args, { cwd: root, env, encoding: 'utf8', windowsHide: true });

/** A repository holding a.py in one commit, removed after the test. `board` (docs/tasks) is made first. */
function repo(t, board) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'queue-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const args of [['init', '-q'], ['config', 'user.name', 'T'], ['config', 'user.email', 't@example.invalid']]) git(root, ...args);
  fs.writeFileSync(path.join(root, 'a.py'), 'x = 1\n');
  if (board) fs.mkdirSync(path.join(root, board), { recursive: true });
  git(root, 'add', '.');
  git(root, 'commit', '-qm', 'base');
  return root;
}

const GOAL = ['# End goal', '', '## Project goal', '', 'One bump count per walk (owner, 25 November).', '', '## Session target', '',
  'Find the smoothing that halves the count error.', '', '## Done looks like', '', 'Each setting measured on all three recordings.', '', '## Owner steers', '', '- none yet', ''].join('\n');
/** The owner's end goal, written the way the queue skill asks. */
function writeGoal(root, board = 'task_list') {
  fs.mkdirSync(path.join(root, board, 'queue'), { recursive: true });
  fs.writeFileSync(path.join(root, board, 'queue', 'GOAL.md'), GOAL);
}

/** finish flags for a measured run: writes `file` in `root` as the run's results file. */
function measured(root, file = 'out.json', data = { error: 2 }) {
  fs.writeFileSync(path.join(root, file), JSON.stringify(data) + '\n');
  return ['--verdict', 'measured', '--rely', 'yes: the check agrees', '--result', file];
}

module.exports = { HARNESS, CLI, env, as, ok, git, repo, writeGoal, measured };
