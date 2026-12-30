'use strict';
// What finish commits is what it says it committed, and never another task's file.
// Run: node --test task-system/tests/test_finish_scope.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { env, as, ok, git, repo, writeGoal } = require('./queue-fixture.js');

const put = (root, name, text) => { fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true }); fs.writeFileSync(path.join(root, name), text); };
const change = (root, names) => { for (const name of names) put(root, name, '"' + name.replace(/\W/g, '_') + '";\n'); };

/** A repository with `names` committed, and one queue item for session A. */
function project(t, names) {
  const root = repo(t);
  for (const name of names) put(root, name, 'old;\n');
  git(root, 'add', '.');
  git(root, 'commit', '-qm', 'files');
  writeGoal(root);
  ok(as(root, 'A', 'queue', 'add', 'Item', '--id', 'E1'));
  ok(as(root, 'A', 'queue', 'lane', '--owner-confirmed'));
  return root;
}
const take = (root, files, ...more) => ok(as(root, 'A', 'begin', '--from', 'E1', '--files', files, ...more));
const begin = (root, session, files, ...more) => ok(as(root, session, 'begin', 'Work of ' + session, '--files', files, ...more));
function finish(root, ...more) {
  put(root, 'out.json', '{}');
  return ok(as(root, 'A', 'finish', '--checked', 'node x -> ok', '--verdict', 'measured', '--result', 'out.json', '--summary', 's', '--left', 'none', ...more));
}
const names = text => text.split(/[\0\n]/).filter(Boolean);
const code = list => list.filter(name => name.endsWith('.js')).sort();

/** The code files in the last commit, once the commit is shown to match the output and the record. */
function committed(root, out) {
  const saved = names(git(root, 'show', '--format=', '--name-only', '--no-renames', '-z', 'HEAD').stdout);
  assert.equal(Number(out.match(/^Committed \w+ with (\d+) files\./m)[1]), saved.length, out);
  const left = [...out.matchAll(/Left out, because [^:]*: (.*?)\.(?= |$)/gm)].flatMap(m => m[1].split(', ')).map(name => name.replace(/ \(task \d+\)$/, ''));
  for (const name of left) assert.ok(!saved.includes(name), name + ' was committed and reported as left out');
  const record = git(root, 'show', 'HEAD:' + saved.find(name => name.startsWith('task_list/done/') && name.endsWith('_item.md'))).stdout;
  const listed = [...record.matchAll(/^- (.+) \(\+\d+ -\d+, \d+ lines\)$/gm)].map(m => m[1]);
  assert.deepEqual(code(saved), code(listed.filter(name => !left.includes(name))), 'the commit holds the files the record lists');
  return code(saved);
}

for (const first of ['folder', 'file']) test('a file another task lists more closely is left out of a folder claim, with the ' + first + ' claimed first', t => {
  const root = project(t, ['src/a.js', 'src/b.js', 'src/deep/c.js', 'src/done.js']);
  const others = (...share) => {
    begin(root, 'B', 'src/b.js', ...share);
    begin(root, 'C', 'src/deep/*.js', ...share);
    begin(root, 'D', 'src/done.js', ...share);
  };
  if (first === 'file') others();
  take(root, 'src', '--share', '00,01,02');
  if (first === 'folder') others('--share', '00');
  ok(as(root, 'B', 'files', 'add', 'src/new.js', '--share', '00,03'));
  change(root, ['src/a.js', 'src/b.js', 'src/new.js', 'src/deep/c.js', 'src/done.js']);
  ok(as(root, 'D', 'finish', '--checked', 'no test exists: example'));
  const out = finish(root, '--commit', 'Save');
  assert.deepEqual(committed(root, out), ['src/a.js']);
  for (const name of ['src/b.js', 'src/new.js', 'src/deep/c.js', 'src/done.js']) {
    assert.match(out, new RegExp('Left out, because another task lists them more closely: .*' + name + ' \\(task \\d+\\)'));
  }
});

test('a file both tasks list as closely is this task\'s to commit', t => {
  const root = project(t, ['src/a.js', 'src/b.js']);
  begin(root, 'B', 'src/b.js');
  take(root, 'src,src/b.js', '--share', '00');
  change(root, ['src/a.js', 'src/b.js']);
  assert.deepEqual(committed(root, finish(root, '--commit', 'Save')), ['src/a.js', 'src/b.js']);
});

for (const held of [true, false]) test('brackets in a file name are not a pattern, with the matching file ' + (held ? 'claimed by another task' : 'unclaimed'), t => {
  const root = project(t, ['app/[id].js', 'app/i.js', 'app/$id.js']);
  take(root, 'app/[id].js,app/$id.js');
  if (held) begin(root, 'B', 'app/i.js');
  change(root, ['app/[id].js', 'app/i.js', 'app/$id.js']);
  const out = finish(root, '--commit', 'Save');
  assert.deepEqual(committed(root, out), ['app/$id.js', 'app/[id].js']);
  if (!held) assert.match(out, /Left out, because the record does not list them: app\/i\.js\./);
});

const windows = process.platform === 'win32', gitBash = 'C:/Program Files/Git/bin/bash.exe';
const SHELLS = {
  Bash: [windows && fs.existsSync(gitBash) ? gitBash : 'bash', '-c'],
  PowerShell: [windows ? 'powershell.exe' : 'pwsh', '-NoProfile', '-NonInteractive', '-Command'],
};
for (const [shell, [program, ...flags]] of Object.entries(SHELLS)) for (const claim of ['committed', 'staged']) test('the commit command that finish prints takes only this task\'s files, run in ' + shell + ' with the open record ' + claim, t => {
  const kept = ['app/$id.js', 'app/[id].js', "app/it's.js", 'app/my file.js'], gone = ['app/gone.js', 'app/removed.js', 'app/old name.js'];
  const mine = [...kept, ...gone, 'app/new.js', 'app/new name.js'].sort(), theirs = ['app/i.js', 'other.js'], theirNew = 'their new.js';
  const root = project(t, [...kept, ...gone, ...theirs]);
  if (spawnSync(program, [...flags, 'exit 0'], { env }).status !== 0) return t.skip(shell + ' cannot start here');
  take(root, mine.join(','));
  // Once the open record is tracked, its move to done/ is a deletion the command must save.
  git(root, 'add', claim === 'committed' ? 'task_list' : 'task_list/open');
  if (claim === 'committed') git(root, 'commit', '-qm', 'claim');
  change(root, [...kept, 'app/new.js', ...theirs, theirNew]);
  fs.unlinkSync(path.join(root, 'app/gone.js'));
  git(root, 'rm', '-q', 'app/removed.js');
  git(root, 'mv', 'app/old name.js', 'app/new name.js');
  git(root, 'add', '--', ...theirs, theirNew);
  const command = finish(root).match(/^Commit the work and its records: {2}(.*)$/m)[1];
  const run = spawnSync(program, [...flags, command], { cwd: root, env: { ...env, CLAUDE_CODE_SESSION_ID: 'A' }, encoding: 'utf8', windowsHide: true });
  assert.equal(run.status, 0, command + '\n' + run.stderr);
  const saved = names(git(root, 'show', '--format=', '--name-only', '--no-renames', '-z', 'HEAD').stdout);
  assert.deepEqual(code(saved), mine, command);
  for (const name of ['task_list/done/00_item.md', 'task_list/results.jsonl', 'out.json']) assert.ok(saved.includes(name), name);
  assert.equal(saved.includes('task_list/open/00_item.md'), claim === 'committed');
  assert.deepEqual(names(git(root, 'diff', '--cached', '--name-only', '-z').stdout), [...theirs, theirNew], 'the other session\'s files stay staged');
});
