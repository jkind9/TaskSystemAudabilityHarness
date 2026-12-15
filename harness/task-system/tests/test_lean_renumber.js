'use strict';
// task.js renumber on the lean board: done/ records with a duplicated id can be given an unused one.
// Run: node --test task-system/tests/test_lean_renumber.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const CLI = path.resolve(__dirname, '..', 'task.js');
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(GIT_|CLAUDE_CODE_SESSION_ID$|CODEX_SESSION_ID$|CODEX_THREAD_ID$)/i.test(k) && k !== 'CLAUDE_PROJECT_DIR'));

function board(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lean-renumber-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  spawnSync('git', ['init', '-q'], { cwd: root });
  const done = path.join(root, 'task_list/done');
  fs.mkdirSync(done, { recursive: true });
  for (const [file, title] of [['5_james_work.md', 'James work'], ['5_owner_work.md', 'Owner work'], ['6_other.md', 'Other']])
    fs.writeFileSync(path.join(done, file), '---\nid: "' + file.split('_')[0] + '"\ntitle: ' + title + '\nstatus: done\n---\n\n# ' + title + '\n');
  return { root, done };
}
const cli = (root, ...args) => spawnSync(process.execPath, [CLI, 'renumber', ...args], { cwd: root, env, encoding: 'utf8', windowsHide: true });

test('renumber moves one of two duplicated done records by path and rewrites its id', t => {
  const { root, done } = board(t);
  const r = cli(root, 'task_list/done/5_owner_work.md', '9');
  assert.equal(r.status, 0, r.stderr);
  assert.ok(fs.existsSync(path.join(done, '9_owner_work.md')));
  assert.ok(!fs.existsSync(path.join(done, '5_owner_work.md')));
  assert.match(fs.readFileSync(path.join(done, '9_owner_work.md'), 'utf8'), /^id: "9"$/m);
  assert.match(fs.readFileSync(path.join(done, '5_james_work.md'), 'utf8'), /^id: "5"$/m);
  assert.match(fs.readFileSync(path.join(root, 'task_list/.journal.log'), 'utf8'), /renumber 5->9 done\/9_owner_work\.md/);
});

test('renumber onto a taken id is refused and names the holder', t => {
  const { root, done } = board(t);
  const r = cli(root, 'task_list/done/5_owner_work.md', '6');
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /already used by done\/6_other\.md/);
  assert.ok(fs.existsSync(path.join(done, '5_owner_work.md')));
});

test('renumber by an id shared by two records asks for a path', t => {
  const { root } = board(t);
  const r = cli(root, '5', '9');
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /on 2 records/);
});
