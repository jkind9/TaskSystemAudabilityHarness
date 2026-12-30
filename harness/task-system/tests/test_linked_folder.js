'use strict';
// A project opened through a link (a Windows junction, macOS /var) must get the same answers as the
// project opened directly. Git reports the real folder, so comparing its path with the given one fails.
// Run: node --test task-system/tests/test_linked_folder.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { HARNESS, CLI, env, git, repo } = require('./queue-fixture.js');
const { pathInside } = require('../repository-file.js');

const { builtin } = require(path.join(HARNESS, 'tools', 'dispatch.cjs'));

const hook = name => path.join(HARNESS, 'scripts', 'hooks', name + '.js');
const code = lines => 'x = 1\n'.repeat(lines);

/** A repository whose src/a.py is listed by session `one`, and a link that leads to it. */
function linked(t, extra = '') {
  const root = repo(t), link = root + '-link';
  fs.symlinkSync(root, link, 'junction');
  t.after(() => fs.unlinkSync(link));
  fs.mkdirSync(path.join(root, 'src'));
  fs.writeFileSync(path.join(root, 'src/a.py'), code(1));
  fs.mkdirSync(path.join(root, 'task_list/open'), { recursive: true });
  fs.writeFileSync(path.join(root, 'task_list/open/01_one.md'),
    '---\nid: "01"\nstatus: in_progress\nsession: one\nfiles:\n  - src/a.py\n' + extra + '---\n\n## Receipts\n\n| closing commit | awaiting |\n');
  git(root, 'add', '.');
  git(root, 'commit', '-qm', 'task');
  return { root, link };
}
function write(name, cwd, session, file, content, pending = []) {
  const input = JSON.stringify({ tool_name: 'Write', cwd, session_id: session, tool_input: { file_path: path.join(cwd, file), content } });
  return spawnSync(process.execPath, [hook(name)], { cwd, input, encoding: 'utf8', windowsHide: true,
    env: { ...env, ECC_TASK_FLOW: 'lean', ECC_PENDING_FILES: JSON.stringify(pending) } });
}

test("a write through a link is refused when another session's task lists the file", t => {
  const { link } = linked(t);
  const r = write('task-gate', link, 'two', 'src/a.py', code(1));
  assert.equal(r.status, 2);
  assert.match(r.stderr, /This write \(src\/a\.py\) is listed by open task "?01"?, which belongs to another session/);
});

test('a write through a link inside the repository is judged by the real file', t => {
  const { root } = linked(t);
  fs.symlinkSync(path.join(root, 'src'), path.join(root, 'alias'), 'junction');
  assert.equal(write('task-gate', root, 'two', 'alias/a.py', code(1)).status, 2);
});

test('through a link a session may write its listed file and new files, but not another file', t => {
  const { root, link } = linked(t);
  assert.equal(write('task-gate', link, 'one', 'src/new/b.py', code(1)).status, 0);
  assert.match(fs.readFileSync(path.join(root, 'task_list/open/01_one.md'), 'utf8'), /- src\/new\/b\.py/);
  assert.equal(write('task-gate', link, 'one', 'src/a.py', code(1)).status, 0);
  const other = write('task-gate', link, 'one', 'a.py', code(1));
  assert.equal(other.status, 2);
  assert.match(other.stderr, /files add a\.py/);
});

test('every file of a patch counts when the folder is a link', t => {
  const { link } = linked(t);
  const r = write('task-gate', link, 'two', 'a.py', code(1), ['a.py', 'c.py']);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /2nd\+ code file/);
});

test('one file named by two routes counts once in a patch', t => {
  const { root, link } = linked(t);
  assert.equal(write('task-gate', link, 'two', 'c.py', code(1), [path.join(root, 'c.py'), path.join(link, 'c.py')]).status, 0);
});

test('a patch counts a nested repository\'s file for that repository only', t => {
  const { root, link } = linked(t);
  fs.mkdirSync(path.join(root, 'nested/deep'), { recursive: true });
  git(path.join(root, 'nested'), 'init', '-q');
  assert.equal(write('task-gate', link, 'two', 'a.py', code(1), ['a.py', 'nested/deep/b.py']).status, 0);
  assert.equal(write('task-gate', link, 'two', 'nested/b.py', code(1), ['a.py', 'nested/b.py']).status, 0);
  assert.equal(write('task-gate', link, 'three', 'nested/b.py', code(1), ['nested/b.py', 'nested/new/c.py']).status, 2);
});

test('the files of a patch are placed without starting git', t => {
  const { root, link } = linked(t), saved = process.env.PATH;
  t.after(() => { process.env.PATH = saved; });
  process.env.PATH = '';
  assert.equal(pathInside(root, path.join(link, 'src/new/b.py')), 'src/new/b.py');
  assert.equal(pathInside(link, path.join(root, '..names/b.py')), '..names/b.py');
  assert.equal(pathInside(root, path.join(root, '../b.py')), null);
});

test('the size warning uses the committed length and the shrinks list through a link', t => {
  const { root, link } = linked(t, 'shrinks:\n  - src/a.py\n');
  fs.writeFileSync(path.join(root, 'src/a.py'), code(850));
  assert.equal(write('file-size-gate', link, 'one', 'src/a.py', code(900)).stderr, '');
  assert.match(write('file-size-gate', link, 'one', 'a.py', code(900)).stderr, /^Warning: a\.py would have 900 lines/);
  git(root, 'commit', '-qam', 'long');
  fs.writeFileSync(path.join(root, 'src/a.py'), code(1));
  assert.equal(write('file-size-gate', link, 'two', 'src/a.py', code(850)).stderr, '');
});

test('a document declared under docs: may be written through a link, and no other', t => {
  const { link } = linked(t, 'docs:\n  - REPORT.md\n');
  const edit = name => builtin('documentation-policy', { cwd: link, tool_input: { file_path: path.join(link, name) } }).status;
  assert.equal(edit('REPORT.md'), 0);
  assert.equal(edit('NOTES.md'), 2);
});

test('close --commit accepts its own staged file and refuses an unrelated one through a link', t => {
  const { root, link } = linked(t);
  const close = () => spawnSync(process.execPath, [CLI, 'close', '01', '--commit'], { cwd: link, env, encoding: 'utf8', windowsHide: true });
  fs.writeFileSync(path.join(root, 'src/a.py'), code(2));
  git(root, 'add', 'src/a.py');
  fs.writeFileSync(path.join(root, 'a.py'), code(2));
  git(root, 'add', 'a.py');
  assert.match(close().stderr, /Unrelated staged paths/);
  git(root, 'reset', '-q', '--', 'a.py');
  const r = close();
  assert.equal(r.status, 0, r.stderr);
  assert.match(git(root, 'show', '--format=', '--name-only', 'HEAD').stdout, /src\/a\.py/);
});

test('the flow map links a result file by its place in the project', t => {
  const { link } = linked(t), taskRoot = path.join(link, 'task_list');
  fs.writeFileSync(path.join(link, 'run.json'), '{}');
  fs.mkdirSync(path.join(taskRoot, 'queue'));
  fs.writeFileSync(path.join(taskRoot, 'queue/run.md'), '---\nstatus: done\n---\n# Run\n');
  fs.writeFileSync(path.join(taskRoot, 'results.jsonl'), JSON.stringify({ item: 'run', verdict: 'measured', result: { path: 'run.json' } }) + '\n');
  const { build } = require('../../optional/queue-flow.js');
  const page = require('../../optional/queue-flow-view.js').render(build({ root: link, taskRoot }), taskRoot);
  assert.match(page, /href="\.\/\.\.\/run\.json"/);
});
