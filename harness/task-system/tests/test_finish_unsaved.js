'use strict';
// finish says so whenever some of the task's work is not in the commit, and refuses early what it can.
// Run: node --test task-system/tests/test_finish_unsaved.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { env, as, ok, git, repo, writeGoal } = require('./queue-fixture.js');

const windows = process.platform === 'win32';
const put = (root, name, text) => { fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true }); fs.writeFileSync(path.join(root, name), text); };
const run = (root, ...args) => ok(git(root, ...args));
const head = root => run(root, 'rev-parse', 'HEAD').trim();
const saved = root => run(root, 'show', '--format=', '--name-status', '--no-renames', 'HEAD').split('\n').filter(l => l && !/task_list|out\.json/.test(l));

/** Session A holds item E1 with `files` and has changed a.txt. Session B has staged their.txt. */
function claimed(t, base, files) {
  const root = repo(t);
  run(root, 'config', 'core.autocrlf', 'false');
  for (const name of ['a.txt', 'their.txt', ...base]) put(root, name, 'old\n');
  run(root, 'add', '.');
  run(root, 'commit', '-qm', 'files');
  writeGoal(root);
  ok(as(root, 'A', 'queue', 'add', 'Item', '--id', 'E1'));
  ok(as(root, 'A', 'queue', 'lane', '--owner-confirmed'));
  ok(as(root, 'A', 'begin', '--from', 'E1', '--files', ['a.txt', ...files].join(',')));
  put(root, 'a.txt', 'new\n');
  put(root, 'their.txt', 'theirs\n');
  run(root, 'add', 'their.txt');
  return root;
}
function finish(root, ...more) {
  put(root, 'out.json', '{}');
  return as(root, 'A', 'finish', '--checked', 'node x -> ok', '--verdict', 'measured', '--result', 'out.json', '--summary', 's', '--left', 'none', ...more);
}
const isOpen = root => fs.existsSync(path.join(root, 'task_list/open/00_item.md'));
const hook = (root, body) => { put(root, '.git/hooks/pre-commit', '#!/bin/sh\n' + body + '\n'); fs.chmodSync(path.join(root, '.git/hooks/pre-commit'), 0o755); };

const ignoreLogs = root => put(root, '.gitignore', '*.log\n');
const CASES = {
  'nothing is left': { act() {}, commit: ['M\ta.txt'] },
  'git rm of a file now ignored is saved': { base: ['k.log'], files: ['k.log', '.gitignore'], act: root => { ignoreLogs(root); run(root, 'rm', '-q', 'k.log'); }, commit: ['A\t.gitignore', 'M\ta.txt', 'D\tk.log'] },
  'git rm --cached of a file now ignored': { base: ['k.log'], files: ['k.log', '.gitignore'], act: root => { ignoreLogs(root); run(root, 'rm', '-q', '--cached', 'k.log'); }, commit: ['A\t.gitignore', 'M\ta.txt'], left: 'k.log' },
  'git rm --cached of an unedited file': { base: ['k.txt'], files: ['k.txt'], act: root => run(root, 'rm', '-q', '--cached', 'k.txt'), commit: ['M\ta.txt'], left: 'k.txt' },
  'git rm --cached of an edited file': { base: ['k.txt'], files: ['k.txt'], act: root => { run(root, 'rm', '-q', '--cached', 'k.txt'); put(root, 'k.txt', 'edited\n'); }, commit: ['M\ta.txt'], left: 'k.txt' },
  'a new file staged and then removed': { files: ['g.txt'], act: root => { put(root, 'g.txt', 'g\n'); run(root, 'add', 'g.txt'); fs.unlinkSync(path.join(root, 'g.txt')); }, commit: ['M\ta.txt'], left: 'g.txt' },
  'a file in a nested repository': { files: ['sub/in.txt'], act: root => { put(root, 'sub/in.txt', 'new\n'); run(path.join(root, 'sub'), 'init', '-q'); }, commit: ['M\ta.txt'], left: 'sub/in.txt' },
  'a file a hook changed again': { act: root => hook(root, 'echo more >> a.txt'), commit: ['M\ta.txt'], left: 'a.txt' },
  // Only a file system that ignores letter case confuses the two names.
  ...(windows ? {
    'a rename in letter case only': { base: ['Foo.txt'], files: ['Foo.txt'], act: root => run(root, 'mv', 'Foo.txt', 'foo.txt'), commit: ['M\ta.txt'], left: 'Foo.txt, foo.txt' },
    'a rename in letter case only, then an edit': { base: ['Foo.txt'], files: ['Foo.txt'], act: root => { run(root, 'mv', 'Foo.txt', 'foo.txt'); put(root, 'foo.txt', 'edited\n'); }, commit: ['M\tFoo.txt', 'M\ta.txt'], left: 'Foo.txt, foo.txt' },
  } : {}),
};
for (const [name, { base = [], files = [], act, commit, left }] of Object.entries(CASES)) test('finish --commit names what it did not save: ' + name, t => {
  const root = claimed(t, base, files);
  act(root);
  const out = ok(finish(root, '--commit', 'Save'));
  assert.match(out, /^Committed /m);
  assert.deepEqual(saved(root), commit);
  assert.equal(out.match(/^NOT SAVED: (.*?)\. Run git status/m)?.[1], left, out);
  assert.equal(run(root, 'diff', '--cached', '--name-only', '--', 'their.txt').trim(), 'their.txt', 'the other session\'s file stays staged');
});

test('a listed new file that git ignores is named, and the printed command names one removed only from Git', t => {
  const root = claimed(t, ['k.txt'], ['k.txt', 'n.log']);
  put(root, '.git/info/exclude', '*.log\n');
  put(root, 'n.log', 'new\n');
  run(root, 'rm', '-q', '--cached', 'k.txt');
  const out = ok(finish(root));
  assert.match(out, /^Git ignores n\.log\./m);
  assert.match(out, /^NOT SAVED: k\.txt\. Run git status/m);
  assert.doesNotMatch(out.match(/^Commit the work.*$/m)[0], /k\.txt|n\.log/);
});

const REFUSED = {
  'an empty message': { act() {}, message: ' ', why: /--commit needs a message/ },
  'an unfinished merge': { message: 'Save', why: /merge or cherry-pick is unfinished/, act(root) { fs.writeFileSync(path.join(root, '.git/MERGE_HEAD'), head(root) + '\n'); } },
  'no name to commit under': { message: 'Save', why: /Git cannot commit here: .+ Fix that, or finish without --commit/,
    act(root) { for (const args of [['--unset', 'user.name'], ['--unset', 'user.email'], ['user.useConfigOnly', 'true']]) run(root, 'config', ...args); } },
  'a result outside the repository': { message: 'Save', why: /outside this repository/, result: true, act: root => fs.writeFileSync(root + '-out.json', '{}') },
};
for (const [name, { act, message, why, result }] of Object.entries(REFUSED)) test('finish --commit is refused with the task still open: ' + name, t => {
  const root = claimed(t, [], []);
  act(root);
  t.after(() => fs.rmSync(root + '-out.json', { force: true }));
  const refused = result ? as(root, 'A', 'finish', '--checked', 'node x -> ok', '--verdict', 'measured', '--result', root + '-out.json', '--summary', 's', '--commit', message)
    : finish(root, '--commit', message);
  assert.equal(refused.status, 1, refused.stdout);
  assert.match(refused.stderr, why);
  assert.ok(isOpen(root));
});

for (const [body, why] of [['echo "lint: a.txt is bad" >&2; exit 1', 'lint: a.txt is bad.'], ['exit 1', 'Git gave no reason. A commit hook may have stopped it.']]) {
  test('a failed commit shows the reason, not the line-ending warnings: ' + why, t => {
    const root = claimed(t, [], ['n.txt']);
    run(root, 'config', 'core.autocrlf', 'true');
    put(root, 'n.txt', 'new\n');
    hook(root, body);
    const before = head(root), out = ok(finish(root, '--commit', 'Save'));
    assert.ok(out.includes('NOT COMMITTED: ' + why + ' The task is closed. Commit its files yourself once that is fixed.\nCommit the work and its records:  git '), out);
    assert.equal(head(root), before);
    fs.unlinkSync(path.join(root, '.git/hooks/pre-commit'));
    const next = out.match(/^Commit the work and its records: {2}(.*)$/m)[1];
    assert.equal(spawnSync(next.replaceAll('; ', ' && '), { cwd: root, env, shell: true, windowsHide: true }).status, 0, next);
    assert.deepEqual(saved(root), ['M\ta.txt', 'A\tn.txt']);
  });
}

test('600 new files with long names are saved, and are too many for a printed command', t => {
  const names = Array.from({ length: 600 }, (_, i) => 'many/a_rather_long_file_name_for_a_generated_output_' + i + '.txt');
  for (const flags of [['--commit', 'Save'], []]) {
    const root = claimed(t, [], ['many/']);
    for (const name of names) put(root, name, 'x\n');
    const out = ok(finish(root, ...flags));
    if (flags.length) assert.equal(saved(root).length, 601, out);
    else assert.match(out, /^Commit the work and its records in parts: 60\d names are too many for one command\./m);
  }
});

test('git that cannot start is reported, not thrown', () => {
  const { commit, blocked } = require('../finish-commit.js'), nowhere = path.join(__dirname, 'no-such-folder');
  assert.match(blocked(nowhere, 'Save'), /^Git cannot commit here: .+ Fix that, or finish without --commit\.$/);
  assert.match(commit(nowhere, 'Save', ['a.txt'], ['a.txt'], [], () => false), /^NOT COMMITTED: .+ The task is closed\./);
});

const gitBash = 'C:/Program Files/Git/bin/bash.exe';
const SHELLS = {
  Bash: [windows && fs.existsSync(gitBash) ? gitBash : 'bash', '-c'],
  PowerShell: [windows ? 'powershell.exe' : 'pwsh', '-NoProfile', '-NonInteractive', '-Command'],
};
for (const [shell, [program, ...flags]] of Object.entries(SHELLS)) test('the printed command saves names that start with a dash, and says which name it cannot quote, in ' + shell, t => {
  const names = ['-d.js', 'sub/-in.js', "sub/it's $x.js", 'sub/it\u2019s.js'], root = claimed(t, names, names);
  if (spawnSync(program, [...flags, 'exit 0'], { env }).status !== 0) return t.skip(shell + ' cannot start here');
  for (const name of names) put(root, name, 'new\n');
  put(root, 'out.json', '{}');
  const sub = path.join(root, 'sub');
  const out = ok(as(sub, 'A', 'finish', '--checked', 'node x -> ok', '--verdict', 'measured', '--result', '../out.json', '--summary', 's', '--left', 'none'));
  assert.match(out, /^NOT SAVED by that: it's \$x\.js\. Bash and PowerShell cannot quote/m);
  const command = out.match(/^Commit the work and its records: {2}(.*)$/m)[1];
  const done = spawnSync(program, [...flags, command], { cwd: sub, env: { ...env, CLAUDE_CODE_SESSION_ID: 'A' }, encoding: 'utf8', windowsHide: true });
  assert.equal(done.status, 0, command + '\n' + done.stderr);
  const files = run(root, 'show', '--format=', '--name-only', '-z', 'HEAD').split('\0').filter(name => name.endsWith('.js'));
  assert.deepEqual(files.sort(), names.filter(name => !name.includes('$')).sort());
});

test('--commit on a task without a queue item commits it the same way', t => {
  const root = repo(t);
  ok(as(root, 'A', 'begin', 'Plain', '--files', 'a.py,n.txt'));
  put(root, 'a.py', 'x = 2\n');
  put(root, 'n.txt', 'new\n');
  put(root, 'their.txt', 'theirs\n');
  run(root, 'add', 'their.txt');
  const out = ok(as(root, 'A', 'finish', '--checked', 'node x -> ok', '--left', 'none', '--commit', 'Save'));
  assert.match(out, /^Committed \w+ with 3 files\. Left out, because the record does not list them: their\.txt\.$/m);
  assert.deepEqual(saved(root), ['M\ta.py', 'A\tn.txt']);
  assert.match(run(root, 'show', '--format=', '--name-only', 'HEAD'), /task_list\/done\/00_plain\.md/);
  assert.equal(run(root, 'diff', '--cached', '--name-only').trim(), 'their.txt');
});

test('a task with nothing to name commits nothing, whatever else is staged', t => {
  const root = repo(t);
  put(root, '.git/info/exclude', 'task_list/\n');
  ok(as(root, 'A', 'begin', 'Plain', '--files', 'a.py'));
  put(root, 'their.txt', 'theirs\n');
  run(root, 'add', 'their.txt');
  const before = head(root), out = ok(as(root, 'A', 'finish', '--checked', 'node x -> ok', '--left', 'none', '--commit', 'Save'));
  assert.match(out, /^NOT COMMITTED: there is nothing to commit by name\./m);
  assert.equal(head(root), before);
});
