'use strict';
// Lean task flow: `task.js begin` writes the whole start of a task in one call; `task.js finish`
// runs the end-of-task checks once, writes Files / Checked / Left over and moves the task to done/.
// Run: node --test task-system/tests/test_lean_flow.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const CLI = path.resolve(__dirname, '..', 'task.js');
// finish reads Claude transcripts under the home folder; give every call a scratch home.
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'lean-flow-home-'));
test.after(() => fs.rmSync(HOME, { recursive: true, force: true }));
const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(GIT_|CLAUDE_CODE_SESSION_ID$|CODEX_SESSION_ID$|CODEX_THREAD_ID$)/i.test(k) && k !== 'CLAUDE_PROJECT_DIR')), USERPROFILE: HOME, HOME };
const cli = (root, ...args) => spawnSync(process.execPath, [CLI, ...args], { cwd: root, env, encoding: 'utf8', windowsHide: true });
const git = (root, ...args) => { const r = spawnSync('git', args, { cwd: root, env, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); };

function repo(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lean-flow-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  git(root, 'init', '-q'); git(root, 'config', 'user.name', 'T'); git(root, 'config', 'user.email', 't@example.invalid');
  fs.mkdirSync(path.join(root, 'pkg'));
  fs.writeFileSync(path.join(root, 'pkg/core.py'), 'def add(a, b):\n    return a + b\n');
  git(root, 'add', '.'); git(root, 'commit', '-qm', 'base');
  return root;
}
const open = root => fs.readdirSync(path.join(root, 'task_list/open')).filter(f => f.endsWith('.md'));
const read = (root, folder, file) => fs.readFileSync(path.join(root, 'task_list', folder, file), 'utf8');

test('begin writes goal, plan and files in one call and makes the task active', t => {
  const root = repo(t);
  const r = cli(root, 'begin', 'Add subtraction', '--files', 'pkg/core.py,tests/test_core.py', '--goal', 'Subtract two numbers.', '--plan', '1. add sub() 2. test it');
  assert.equal(r.status, 0, r.stderr);
  const [file] = open(root);
  const text = read(root, 'open', file);
  assert.match(text, /status: in_progress/);
  assert.match(text, /files:\n  - pkg\/core\.py\n  - tests\/test_core\.py/);
  assert.match(text, /## Goal\n\nSubtract two numbers\./);
  assert.match(text, /## Plan\n\n1\. add sub\(\) 2\. test it/);
  assert.ok(text.trimEnd().split('\n').length <= 31, 'about 30 lines (31 with the session: line)');
});

test('begin refuses while another task is open, and needs --files', t => {
  const root = repo(t);
  assert.equal(cli(root, 'begin', 'First', '--files', 'pkg/core.py').status, 0);
  const second = cli(root, 'begin', 'Second', '--files', 'pkg/core.py');
  assert.notEqual(second.status, 0);
  assert.match(second.stderr, /task\.js finish/);
  assert.equal(open(root).length, 1);
  assert.notEqual(cli(repo(t), 'begin', 'No files').status, 0);
});

test('a lean option that lacks its value leaves the board alone', t => {
  const root = repo(t);
  const r = cli(root, 'begin', 'Missing value', '--files', '--goal', 'Change x');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /--files needs a value/);
  assert.ok(!fs.existsSync(path.join(root, 'task_list/open')));
});

test('task records preserve dollar signs and template markers in arguments', t => {
  const root = repo(t);
  const title = 'Handle $& and {{PLAN}}';
  const goal = 'Keep $1 and {{FILES}}';
  const plan = 'Use $& and $$ as written';
  const first = cli(root, 'begin', title, '--files', 'pkg/$&.py', '--goal', goal, '--plan', plan);
  assert.equal(first.status, 0, first.stderr);
  const added = cli(root, 'files', 'add', 'pkg/$$.py');
  assert.equal(added.status, 0, added.stderr);
  const text = read(root, 'open', open(root)[0]);
  assert.ok(text.includes('title: ' + title + '\n'));
  assert.ok(text.includes('files:\n  - pkg/$&.py\n  - pkg/$$.py\n'));
  assert.ok(text.includes('## Goal\n\n' + goal + '\n'));
  assert.ok(text.includes('## Plan\n\n' + plan + '\n'));
  const checked = 'node verify.js -> $1 printed';
  const left = 'Leave $& as text';
  const done = cli(root, 'finish', '--checked', checked, '--left', left);
  assert.equal(done.status, 0, done.stderr);
  const record = read(root, 'done', fs.readdirSync(path.join(root, 'task_list/done'))[0]);
  assert.ok(record.includes(checked));
  assert.ok(record.includes('## Left over\n\n' + left + '\n'));
});

const doneRecord = root => read(root, 'done', fs.readdirSync(path.join(root, 'task_list/done'))[0]);
const filesOfRecord = text => text.match(/## Files\n\n([\s\S]*?)\n\n## /)[1];

test('finish compares with the checkout at begin: a commit during the task counts, an earlier change does not', t => {
  const root = repo(t);
  fs.writeFileSync(path.join(root, 'pkg/old.py'), 'x = 1\n');
  fs.writeFileSync(path.join(root, '.git/harness-task-baselines'), 'blocked');
  assert.equal(cli(root, 'begin', 'Edit core', '--files', 'pkg/core.py').status, 0);
  const saved = 'task_list/.baselines/00.json';
  assert.ok(fs.existsSync(path.join(root, saved)));
  git(root, 'check-ignore', saved);
  fs.writeFileSync(path.join(root, 'pkg/core.py'), 'def add(a, b):\n    return b + a\n');
  git(root, 'add', 'pkg/core.py'); git(root, 'commit', '-qm', 'mid-task');
  const r = cli(root, 'finish', '--checked', 'x -> y');
  assert.equal(r.status, 0, r.stderr);
  const record = doneRecord(root);
  assert.match(filesOfRecord(record), /pkg\/core\.py \(\+1 -1/);
  assert.doesNotMatch(filesOfRecord(record), /old\.py/);
  assert.doesNotMatch(record, /repo structure/);
  assert.ok(!fs.existsSync(path.join(root, saved)), 'finish removes the baseline');
});

test('finish: moving a block into a new module passes; copying it from an untouched file is refused', t => {
  const root = repo(t);
  const body = Array.from({ length: 7 }, (_, i) => '    total = total + values[' + i + '] * ' + (i + 3));
  const module = name => ['def ' + name + '(values):', '    total = 0', ...body, '    return total', ''].join('\n');
  fs.writeFileSync(path.join(root, 'pkg/sums.py'), module('total_of'));
  git(root, 'add', '.'); git(root, 'commit', '-qm', 'sums');
  cli(root, 'begin', 'Extract', '--files', 'pkg/sums.py,pkg/helpers.py');
  fs.writeFileSync(path.join(root, 'pkg/sums.py'), 'from pkg.helpers import add_up\n\ndef total_of(values):\n    return add_up(values)\n');
  fs.writeFileSync(path.join(root, 'pkg/helpers.py'), module('add_up'));
  const moved = cli(root, 'finish', '--checked', 'x -> y');
  assert.equal(moved.status, 0, moved.stderr);
  git(root, 'add', '.'); git(root, 'commit', '-qm', 'extract');
  cli(root, 'begin', 'Copy', '--files', 'pkg/again.py');
  fs.writeFileSync(path.join(root, 'pkg/again.py'), module('again'));
  const copied = cli(root, 'finish', '--checked', 'x -> y');
  assert.equal(copied.status, 1);
  assert.match(copied.stderr, /1 new duplicate block\(s\), e\.g\. pkg\/again\.py/);
});

const board = require('../board-page.js');
const page = root => fs.readFileSync(path.join(root, 'task_list', 'README.md'), 'utf8');
const listed = text => text.slice(text.indexOf(board.START), text.indexOf(board.END));

test('begin and finish keep the record list on task_list/README.md current', t => {
  const root = repo(t);
  cli(root, 'begin', 'Change x', '--files', 'pkg/core.py');
  assert.match(page(root), /^# Task board\n\n<!-- task\.js board: start/);
  assert.match(listed(page(root)), /In progress:\n- \[00\]\(open\/00_change_x\.md\) Change x \(begun \d{4}-\d\d-\d\d \d\d:\d\d\)/);
  assert.match(listed(page(root)), /Finished, newest first \(0 of 0 in done\/\):/);
  cli(root, 'finish', '--checked', 'no test exists: example');
  const s = listed(page(root));
  assert.match(s, /In progress: none\./);
  assert.match(s, /Finished, newest first \(1 of 1 in done\/\):\n- \[00\]\(done\/00_change_x\.md\) Change x \(\d{4}-\d\d-\d\d \d\d:\d\d\)/);
});

test('a hand-written board page keeps its text and line endings; the list goes under the first heading, once', t => {
  const root = repo(t);
  fs.mkdirSync(path.join(root, 'task_list'));
  const own = '# Task board\r\n\r\nWritten by the owner.\r\n\r\n## Update, 12 November\r\n\r\nNo ARCore.\r\n';
  fs.writeFileSync(path.join(root, 'task_list', 'README.md'), own);
  cli(root, 'begin', 'One', '--files', 'pkg/core.py');
  cli(root, 'finish', '--checked', 'no test exists: example');
  cli(root, 'begin', 'Two', '--files', 'pkg/core.py');
  const text = page(root);
  assert.equal(text.split(board.START).length, 2, 'one list, rewritten in place');
  assert.doesNotMatch(text, /[^\r]\n/, 'every line still ends in CRLF');
  assert.ok(text.startsWith('# Task board\r\n\r\n' + board.START), 'right under the heading');
  assert.equal(text.slice(0, text.indexOf(board.START)) + text.slice(text.indexOf(board.END) + board.END.length).replace(/^\r\n\r\n/, ''), own, 'the owner\'s text is unchanged');
  assert.match(listed(text), /\[01\]\(open\/01_two\.md\) Two/);
});

test('a record git ignores is neither listed nor counted on the board page', t => {
  const root = repo(t);
  cli(root, 'begin', 'Private register', '--files', 'pkg/core.py');
  cli(root, 'finish', '--checked', 'no test exists: example');
  fs.appendFileSync(path.join(root, '.git', 'info', 'exclude'), '/task_list/done/00_private_register.md\n');
  cli(root, 'begin', 'Public work', '--files', 'pkg/core.py');
  const text = page(root);
  assert.doesNotMatch(text, /Private register|00_private/);
  assert.match(listed(text), /Finished, newest first \(0 of 0 in done\/\):/);
  assert.match(listed(text), /\[01\]\(open\/01_public_work\.md\) Public work/);
});

test('the list: open records with their session, finished newest first by journal time and capped at 25, other folders counted', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'board-only-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const f of ['done', 'open', 'stale']) fs.mkdirSync(path.join(root, f));
  const record = (folder, id, status, created, extra = '') => fs.writeFileSync(path.join(root, folder, id + '_r' + id + '.md'),
    '---\nid: "' + id + '"\ntitle: Record ' + id + '\nstatus: ' + status + '\n' + extra + 'created: ' + created + '\n---\n');
  for (let i = 1; i <= 30; i++) record('done', String(i), 'done', '2026-11-0' + (i % 9 + 1));
  record('open', '31', 'open', '2026-10-01');
  record('open', '33', 'in_progress', '2026-11-24', 'session: c908a349-4034-456f\n');
  record('stale', '32', 'stale', '2026-10-01');
  fs.writeFileSync(path.join(root, '.journal.log'), '2026-11-24 16:54:28 finish 3 done/3_r3.md\n2026-11-24 09:00:00 finish 5 done/5_r5.md\n2026-11-24 16:56:18 begin 33 open/33_r33.md session c908a349-4034-456f\n');
  board.update(root);
  const text = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  assert.match(text, /In progress:\n- \[33\]\(open\/33_r33\.md\) Record 33 \(session c908a349, begun 2026-11-24 16:56\)/);
  const done = listed(text).split('\n').filter(l => l.startsWith('- [') && !l.includes('open/'));
  assert.equal(done.length, 25);
  assert.match(done[0], /^- \[3\].*\(2026-11-24 16:54\)$/);
  assert.match(done[1], /^- \[5\].*\(2026-11-24 09:00\)$/);
  assert.match(done[2], /^- \[26\].*\(2026-11-09\)$/, 'then by created date, higher id first');
  assert.match(text, /Also on the board: 1 in open\/ waiting, 1 in stale\/\./);
});

test('finish records the check, the numbers and what is left, then moves the task to done/', t => {
  const root = repo(t);
  cli(root, 'begin', 'Add subtraction', '--files', 'pkg/core.py,tests/test_core.py');
  fs.appendFileSync(path.join(root, 'pkg/core.py'), '\ndef sub(a, b):\n    return a - b\n');
  fs.mkdirSync(path.join(root, 'tests'));
  fs.writeFileSync(path.join(root, 'tests/test_core.py'), 'from pkg.core import sub\n\ndef test_sub():\n    assert sub(3, 1) == 2\n');
  const r = cli(root, 'finish', '--checked', 'python -m pytest -q -> 3 passed', '--left', 'Division (next session).');
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(open(root), []);
  const [file] = fs.readdirSync(path.join(root, 'task_list/done'));
  const text = read(root, 'done', file);
  assert.match(text, /status: done/);
  assert.match(text, /## Files\n\n- pkg\/core\.py \(\+3 -0, 5 lines\)/);
  assert.match(text, /`python -m pytest -q -> 3 passed`/);
  assert.match(text, /^- tests the diff adds: tests\/test_core\.py::test_sub$/m);
  assert.match(text, /new duplicate blocks: 0/);
  assert.doesNotMatch(text, /complexity share|Warning: .*nested/);
  assert.doesNotMatch(text, /dead code on added lines: /);
  assert.doesNotMatch(text, /prose patterns: /);
  assert.doesNotMatch(text, /repo structure/);
  assert.match(text, /## Left over\n\nDivision \(next session\)\./);
});

test('the next begin shows what the last finished task left over', t => {
  const root = repo(t);
  cli(root, 'begin', 'Part one', '--files', 'pkg/core.py');
  cli(root, 'finish', '--checked', 'no test exists: example task', '--left', 'Part two: timestamps.');
  const r = cli(root, 'begin', 'Part two', '--files', 'pkg/core.py');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Left over from task 00: Part two: timestamps\./);
  assert.match(open(root)[0], /^01_/);
  assert.match(read(root, 'done', fs.readdirSync(path.join(root, 'task_list/done'))[0]), /^- tests the diff adds: none$/m);
});

test('finish refuses a new duplicate block and leaves the task open', t => {
  const root = repo(t);
  cli(root, 'begin', 'Copy', '--files', 'pkg/core.py');
  const body = Array.from({ length: 6 }, (_, i) => '    total = total + values[' + i + ']').join('\n');
  fs.appendFileSync(path.join(root, 'pkg/core.py'), '\ndef one(values):\n    total = 0\n' + body + '\n    return total\n\ndef two(values):\n    total = 1\n' + body + '\n    return total\n');
  const r = cli(root, 'finish', '--checked', 'x -> y');
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /1 new duplicate block/);
  assert.equal(open(root).length, 1);
  assert.match(fs.readFileSync(path.join(root, 'task_list', '.journal.log'), 'utf8'), /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d finish-refused 00 1 new duplicate block\(s\), e\.g\. pkg\/core\.py/m, 'journaled for the optional report');
});

test('finish gives one warning per deeply nested function and none for four early returns', t => {
  const root = repo(t);
  cli(root, 'begin', 'Check nesting', '--files', 'pkg/branch.js,pkg/deep.py');
  fs.writeFileSync(path.join(root, 'pkg/branch.js'), [
    'function flat(x) { if (x.a) return 1; if (x.b) return 2; if (x.c) return 3; if (x.d) return 4; }',
    'function deep(x) { if (x) for (const y of x) if (y) while (y.next()) break; }',
  ].join('\n'));
  fs.writeFileSync(path.join(root, 'pkg/deep.py'), 'def nested(x):\n    if x:\n        for y in x:\n            if y:\n                while y.next(): break\n');
  const r = cli(root, 'finish', '--checked', 'fixture -> two nested functions');
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.stdout.match(/Warning: .*nested.*$/gm), [
    'Warning: pkg/branch.js:2 is nested 4 levels deep.',
    'Warning: pkg/deep.py:1 is nested 4 levels deep.',
  ]);
});

test('finish warns once and closes a touched code file over 800 lines', t => {
  const root = repo(t);
  cli(root, 'begin', 'Grow', '--files', 'pkg/core.py');
  fs.appendFileSync(path.join(root, 'pkg/core.py'), Array.from({ length: 801 }, (_, i) => 'v' + i + ' = ' + i).join('\n') + '\n');
  const r = cli(root, 'finish', '--checked', 'x -> y');
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.match(/Warning: pkg\/core\.py is 803 lines/g)?.length, 1);
  assert.equal(open(root).length, 0);
});

test('finish applies the size gate limit to Svelte files', t => {
  const root = repo(t);
  cli(root, 'begin', 'Grow view', '--files', 'pkg/view.svelte');
  fs.writeFileSync(path.join(root, 'pkg/view.svelte'), '\n'.repeat(801));
  const r = cli(root, 'finish', '--checked', 'x -> y');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Warning: pkg\/view\.svelte is 801 lines/);
});

test('a file already over 800 lines may be touched without growing; finish reports it and passes', t => {
  const root = repo(t);
  fs.writeFileSync(path.join(root, 'pkg/big.py'), Array.from({ length: 850 }, (_, i) => 'v' + i + ' = ' + i).join('\n') + '\n');
  git(root, 'add', '.'); git(root, 'commit', '-qm', 'big');
  cli(root, 'begin', 'Shrink', '--files', 'pkg/big.py');
  fs.writeFileSync(path.join(root, 'pkg/big.py'), Array.from({ length: 840 }, (_, i) => 'w' + i + ' = ' + i).join('\n') + '\n');
  const r = cli(root, 'finish', '--checked', 'x -> y');
  assert.equal(r.status, 0, r.stderr);
  assert.match(read(root, 'done', fs.readdirSync(path.join(root, 'task_list/done'))[0]), /Warning: pkg\/big\.py is 840 lines \(was 850\)/);
});

test('help shows the lean syntax itself, so nobody has to read lean.js', t => {
  const help = cli(repo(t), 'help').stdout;
  assert.match(help, /begin "<title>" --files a,b --goal "<line>" --plan "<steps>"/);
  assert.match(help, /finish --checked "<command> -> <result>" --left "<text>"/);
  assert.doesNotMatch(help, /see lean\.js/);
});

test('files add puts new paths under the open task, once each', t => {
  const root = repo(t);
  cli(root, 'begin', 'Add subtraction', '--files', 'pkg/core.py');
  const r = cli(root, 'files', 'add', 'tests/test_core.py,pkg/util.py', 'tests/test_core.py');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /pkg\/core\.py, tests\/test_core\.py, pkg\/util\.py/);
  const text = read(root, 'open', open(root)[0]);
  assert.match(text, /files:\n  - pkg\/core\.py\n  - tests\/test_core\.py\n  - pkg\/util\.py\ncreated:/);
});

test('files add needs an open task and a path', t => {
  const root = repo(t);
  const none = cli(root, 'files', 'add', 'pkg/core.py');
  assert.notEqual(none.status, 0);
  assert.match(none.stderr, /task\.js begin/);
  cli(root, 'begin', 'T', '--files', 'pkg/core.py');
  assert.notEqual(cli(root, 'files', 'add').status, 0);
  assert.notEqual(cli(root, 'files', 'remove', 'pkg/core.py').status, 0);
});

test('core/AGENTS.md names one way to widen a task, and only commands task.js has', () => {
  const text = fs.readFileSync(path.resolve(__dirname, '..', '..', 'core', 'AGENTS.md'), 'utf8');
  assert.match(text, /`T files add /);
  assert.doesNotMatch(text, /add the file to `files:`/);
  const named = [...text.matchAll(/\bT ([a-z]+)\b/g)].map(m => m[1]);
  assert.deepEqual([...new Set(named)].sort(), ['adopt', 'begin', 'files', 'finish', 'next', 'queue']);
});

test('help names files add', t => {
  assert.match(cli(repo(t), 'help').stdout, /files add <path>/);
});

test('finish refuses a check that did not run, once, naming the command to use', t => {
  for (const checked of ['tests not run', 'pytest -> not run', 'none -> nothing to run', 'not run -> awaiting YAML tests', '3 passed']) {
    const root = repo(t);
    cli(root, 'begin', 'T', '--files', 'pkg/core.py');
    const first = cli(root, 'finish', '--checked', checked);
    assert.notEqual(first.status, 0, checked);
    assert.match(first.stderr, /finish --checked "<command you ran> -> <result>"/);
    assert.match(first.stderr, /--checked "no test exists: <why>"/);
    assert.equal(open(root).length, 1);
    const second = cli(root, 'finish', '--checked', checked);
    assert.equal(second.status, 0, second.stderr);
    const done = read(root, 'done', fs.readdirSync(path.join(root, 'task_list/done'))[0]);
    assert.ok(done.includes('- `' + checked + '` (no check named; accepted after one refusal)'), done);
  }
});

test('finish keeps reported test failures open even after a retry', t => {
  const root = repo(t);
  ok(cli(root, 'begin', 'T', '--files', 'pkg/core.py'));
  for (const checked of ['python -m unittest -> 40 failed', 'lint -> clean; pytest → 3 failed', 'pytest 1 failed',
    'node --test -> # fail 1', 'node --test -> ℹ fail 1', 'python -m unittest -> FAILED (errors=1)', 'pytest -> 2 errors']) {
    const r = cli(root, 'finish', '--checked', checked);
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /reported failures/);
  }
});

test('finish accepts a check that ran, or a plain statement that no test exists', t => {
  for (const checked of ['git diff --check -> passed; tests not run', 'python -m pytest -q → 0 failed', 'no test exists: config only',
    'python -m unittest discover passed 326 tests', 'pytest -> 2 skipped', 'pytest 40 passed, 2 skipped',
    'node --check app.js exited 0', 'pytest -> 40 passed, skipped: 2', 'unittest -> OK (errors=0)']) {
    const root = repo(t);
    cli(root, 'begin', 'T', '--files', 'pkg/core.py');
    const r = cli(root, 'finish', '--checked', checked);
    assert.equal(r.status, 0, checked + ': ' + r.stderr);
    assert.ok(read(root, 'done', fs.readdirSync(path.join(root, 'task_list/done'))[0]).includes('- `' + checked + '` (reported by the worker)\n'));
  }
});

test('finish records the minutes since begin and the Claude tokens used in that time', t => {
  const root = repo(t);
  cli(root, 'begin', 'Cost', '--files', 'pkg/core.py');
  const project = path.join(HOME, '.claude', 'projects', 'p-' + path.basename(root));
  fs.mkdirSync(project, { recursive: true });
  const usage = { input_tokens: 10, cache_creation_input_tokens: 0, cache_read_input_tokens: 1000, output_tokens: 100 };
  fs.writeFileSync(path.join(project, 's1.jsonl'), JSON.stringify({ cwd: root }) + '\n'
    + JSON.stringify({ type: 'assistant', timestamp: new Date().toISOString(), message: { id: 'm1', role: 'assistant', model: 'claude-opus-5-5', usage } }) + '\n');
  fs.appendFileSync(path.join(root, 'pkg/core.py'), '\ndef sub(a, b):\n    return a - b\n');
  const r = cli(root, 'finish', '--checked', 'python -m pytest -q -> 1 passed');
  assert.equal(r.status, 0, r.stderr);
  const text = read(root, 'done', fs.readdirSync(path.join(root, 'task_list/done'))[0]);
  // 10 input + 1,000 cache reads at a tenth + 100 output at five times = 610 input tokens' worth.
  assert.match(text, /- cost: \d+ min from begin to finish; Claude tokens priced as 610 input tokens \(input ×1: 10; cache write ×1\.25: 0, ×2: 0; cache read ×0\.1: 1,000; output ×5: 100\); 1 session\n/);
});

test('finish says plainly when no Claude tokens were found', t => {
  const root = repo(t);
  cli(root, 'begin', 'No transcript', '--files', 'pkg/core.py');
  const r = cli(root, 'finish', '--checked', 'no test exists: example');
  assert.equal(r.status, 0, r.stderr);
  const text = read(root, 'done', fs.readdirSync(path.join(root, 'task_list/done'))[0]);
  assert.match(text, /- cost: \d+ min from begin to finish; Claude tokens: none found \(Codex sessions are not read\)/);
});

test('finish needs --checked and an open task', t => {
  const root = repo(t);
  assert.match(cli(root, 'finish', '--checked', 'x -> y').stderr, /no open task/);
  cli(root, 'begin', 'T', '--files', 'pkg/core.py');
  assert.match(cli(root, 'finish').stderr, /--checked/);
});

// Queue items (queue.js): `queue add` writes one file per item, `next` names the first ready item (or
// why none is), `begin --from` takes it, and `finish --verdict` closes it with one row in results.jsonl.
const ok = r => { assert.equal(r.status, 0, r.stderr); return r.stdout; };
const { writeGoal, measured } = require('./queue-fixture.js');
function queued(t) {
  const root = repo(t);
  writeGoal(root);
  ok(cli(root, 'queue', 'add', 'Try a wider window', '--id', 'E1', '--adopt-if', 'error drops by 0.05'));
  ok(cli(root, 'queue', 'add', 'Confirm on the second walk', '--id', 'E2', '--waits-on', 'E1'));
  ok(cli(root, 'queue', 'add', 'Run on customer videos', '--id', 'E3', '--waits-on', 'owner: customer data allowed'));
  return root;
}
const item = (root, id) => fs.readFileSync(path.join(root, 'task_list/queue', id + '.md'), 'utf8');
const rows = root => fs.readFileSync(path.join(root, 'task_list/results.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l));

test('next names the first ready item with the commands that run it, and says why the others wait', t => {
  const root = queued(t);
  const out = ok(cli(root, 'next'));
  assert.match(out, /^Next: E1 Try a wider window\nAdopt if: error drops by 0\.05/);
  assert.match(out, /begin --from E1 --files/);
  assert.match(out, /Queue: 1 ready, 0 taken, 2 waiting, 0 done\./);
  assert.notEqual(cli(root, 'begin', '--from', 'E2', '--files', 'pkg/core.py').status, 0, 'E2 waits on E1');
  assert.notEqual(cli(root, 'begin', '--from', 'E3', '--files', 'pkg/core.py').status, 0, 'E3 waits on the owner');
  assert.notEqual(cli(root, 'queue', 'add', 'Again', '--id', 'E1').status, 0, 'ids are unique');
});

test('begin --from takes the item; finish needs a verdict, then writes the row from the results file', t => {
  const root = queued(t);
  assert.match(ok(cli(root, 'begin', '--from', 'E1', '--files', 'pkg/core.py')), /--verdict <adopted\|not-adopted\|measured\|inconclusive\|failed>/);
  const record = read(root, 'open', open(root)[0]);
  assert.match(record, /^title: Try a wider window$/m);
  assert.match(record, /^item: E1$/m);
  assert.match(record, /Adopt if: error drops by 0\.05/);
  assert.match(item(root, 'E1'), /^status: taken$/m);
  assert.match(ok(cli(root, 'next')), /still open in this session/);
  fs.appendFileSync(path.join(root, 'pkg/core.py'), '\ndef sub(a, b):\n    return a - b\n');
  fs.writeFileSync(path.join(root, 'result.json'), '{"error": 0.31}');
  const noVerdict = cli(root, 'finish', '--checked', 'python run.py -> error 0.31');
  assert.notEqual(noVerdict.status, 0);
  assert.match(noVerdict.stderr, /--verdict adopted, not-adopted, measured, inconclusive, failed/);
  assert.notEqual(cli(root, 'finish', '--checked', 'python run.py -> error 0.31', '--verdict', 'adopted', '--result', 'missing.json').status, 0);
  const out = ok(cli(root, 'finish', '--checked', 'python run.py -> error 0.31', '--verdict', 'not-adopted', '--result', 'result.json'));
  assert.match(read(root, 'done', fs.readdirSync(path.join(root, 'task_list/done'))[0]), /verdict: not-adopted \(adopt if: error drops by 0\.05\); result result\.json sha256 [0-9a-f]{12}/);
  assert.match(out, /Commit the work and its records: {2}git add -- pkg\/core\.py task_list\/done\/\S+\.md task_list\/results\.jsonl task_list\/queue\/E1\.md.* result\.json; git commit -qm "<message>" -- pkg\/core\.py .* result\.json\n(?![\s\S]*Left out)/);
  const [row] = rows(root);
  assert.equal(row.item, 'E1');
  assert.equal(row.verdict, 'not-adopted');
  assert.deepEqual(row.result.data, { error: 0.31 });
  assert.match(row.ran_at, /^[0-9a-f]{40}$/);
  assert.match(row.result.blob, /^[0-9a-f]{40}$/);
  assert.match(item(root, 'E1'), /^status: done$/m);
  assert.match(ok(cli(root, 'next')), /^Next: E2 /, 'E2 is ready once E1 is done');
});

test('a queue item keeps the measures finish takes: cost, refusals, changes and checks', t => {
  const root = queued(t);
  ok(cli(root, 'begin', '--from', 'E1', '--files', 'pkg/core.py'));
  fs.appendFileSync(path.join(root, 'pkg/core.py'), '\ndef sub(a, b):\n    return a - b\n');
  assert.notEqual(cli(root, 'finish', '--checked', 'tests not run', ...measured(root)).status, 0, 'refused once: no check named');
  ok(cli(root, 'finish', '--checked', 'tests not run', ...measured(root)));
  const { metrics } = rows(root)[0];
  assert.equal(metrics.finishRefusals, 1);
  assert.equal(typeof metrics.minutes, 'number');
  assert.equal(metrics.priced, null, 'no Claude transcript in the scratch home');
  assert.deepEqual({ files: metrics.files, added: metrics.added, duplicates: metrics.duplicates }, { files: 2, added: 4, duplicates: 0 }, 'pkg/core.py and the results file');
  assert.equal(metrics.structure, null);
  const page = fs.readFileSync(path.join(root, 'task_list/SESSION.md'), 'utf8');
  assert.doesNotMatch(page, /So far:/);
  assert.match(page, /\*\*E1 Try a wider window\*\*: measured \(\d{4}-\d\d-\d\d \d\d:\d\d, task 00, \d+ min, finish refused 1 time\)/);
});

test('a failed run closes without a results file, and an empty queue says to stop', t => {
  const root = queued(t);
  ok(cli(root, 'begin', '--from', 'E1', '--files', 'pkg/core.py'));
  assert.match(cli(root, 'finish', '--checked', 'python run.py -> ValueError at load', '--verdict', 'failed').stderr, /--verdict failed needs --summary/);
  ok(cli(root, 'finish', '--checked', 'python run.py -> ValueError at load', '--verdict', 'failed', '--summary', 'The loader raised ValueError.'));
  ok(cli(root, 'begin', '--from', 'E2', '--files', 'pkg/core.py'));
  ok(cli(root, 'finish', '--checked', 'python run.py -> crashed again', '--verdict', 'failed', '--summary', 'It crashed again.'));
  assert.deepEqual(rows(root).map(r => [r.item, r.verdict, r.result]), [['E1', 'failed', null], ['E2', 'failed', null]]);
  const out = ok(cli(root, 'next'));
  assert.match(out, /^No item is ready: the rest wait on the owner or on an item still running\. Stop here/);
  assert.match(out, /E3: waits on the owner: customer data allowed/);
  assert.match(ok(cli(root, 'queue')), /E1 {2}\| {2}done {2}\| {2}failed/);
});

test('next --brief carries the rules and the results it builds on; the session page follows every change', t => {
  const root = queued(t);
  fs.writeFileSync(path.join(root, 'task_list/queue/RULES.md'), 'End every README with "Reviewed: no".\n');
  const first = ok(cli(root, 'next', '--brief'));
  assert.match(first, /^You are doing one queue item/);
  assert.match(first, /Item E1: Try a wider window\nAdopt if: error drops by 0\.05/);
  assert.match(first, /Standing rules from the owner \(task_list\/SESSION\.md\):\nEnd every README with "Reviewed: no"\./);
  assert.match(first, /Never start a background job/);
  assert.match(first, /--summary "<two or three plain sentences/);
  ok(cli(root, 'begin', '--from', 'E1', '--files', 'pkg/core.py'));
  const page = () => fs.readFileSync(path.join(root, 'task_list/SESSION.md'), 'utf8');
  assert.match(page(), /## Now\n\n- E1 Try a wider window \(task 00\)/);
  assert.match(page(), /## Waiting on you\n\n- E3 Run on customer videos: customer data allowed/);
  fs.writeFileSync(path.join(root, 'result.json'), '{"error": 0.31}');
  const out = ok(cli(root, 'finish', '--checked', 'python run.py -> error 0.31', '--verdict', 'not-adopted', '--result', 'result.json', '--summary', 'Window 9 left the error at 0.31.'));
  assert.match(out, /task_list\/SESSION\.md/, 'the page is one of the board files to commit');
  assert.match(out, /task_list\/queue\/RULES\.md/, 'so is a rule added between items');
  assert.doesNotMatch(out, /\.journal\.log/, 'the journal is a local log');
  assert.equal(rows(root)[0].summary, 'Window 9 left the error at 0.31.');
  assert.match(page(), /## Now\n\n- nothing running/);
  assert.match(page(), /- \*\*E1 Try a wider window\*\*: not-adopted \(\d{4}-\d\d-\d\d \d\d:\d\d, task 00, \d+ min\)\. Window 9 left the error at 0\.31\. \[Results\]\(\.\.\/result\.json\), self-checked\.\n/);
  assert.match(page(), /## Next\n\n1\. E2 Confirm on the second walk/);
  assert.match(ok(cli(root, 'next', '--brief')), /Results this item builds on:\n- E1 not-adopted: Window 9 left the error at 0\.31\. \(results: result\.json\)/);
  ok(cli(root, 'queue', 'skip', 'E2', 'not needed after E1'));
  assert.match(page(), /## Skipped\n\n- E2 Confirm on the second walk: not needed after E1/);
  assert.match(ok(cli(root, 'next')), /^No item is ready/);
  assert.notEqual(cli(root, 'queue', 'skip', 'E1', 'too late').status, 0, 'a done item cannot be skipped');
});

test('next lists the other ready items, and next <id> names one, so a session can pass over the first', t => {
  const root = queued(t);
  ok(cli(root, 'queue', 'add', 'Time it', '--id', 'E4'));
  assert.match(ok(cli(root, 'next')), /Queue: 2 ready, .* Also ready: E4 \(task\.js next <id> shows one\)\./);
  assert.match(ok(cli(root, 'next', 'E4')), /^Next: E4 Time it/);
  assert.match(ok(cli(root, 'next', 'E4', '--brief')), /Item E4: Time it/);
  assert.match(cli(root, 'next', 'E2').stderr, /item E2 is not ready: waits on E1\./);
});

test('a proposal waits until the queue session accepts it with rank or rejects it with skip; rank moves items', t => {
  const root = queued(t);
  assert.match(ok(cli(root, 'queue', 'add', 'Threshold 0.45', '--id', 'P1', '--proposed', '--goal', 'A smaller step.')), /^Proposed P1: Threshold 0\.45\. It runs only once the queue session accepts it/);
  assert.match(item(root, 'P1'), /^status: proposed$/m);
  assert.match(item(root, 'P1'), /^proposed_by: \S+$/m);
  ok(cli(root, 'queue', 'add', 'Window 7 again', '--id', 'P2', '--proposed'));
  const out = ok(cli(root, 'next'));
  assert.match(out, /^Proposed by another session, for you to accept or reject: P1 Threshold 0\.45; P2 Window 7 again\.\n {2}Accept: .*queue rank <id> <n>.* Reject: .*queue skip <id> "<why>"\.\n\nNext: E1 /);
  assert.match(out, /Queue: 1 ready, 0 taken, 2 waiting, 0 done, 2 proposed\./);
  assert.match(cli(root, 'begin', '--from', 'P1', '--files', 'pkg/core.py').stderr, /item P1 cannot start: proposed: accept it with task\.js queue rank P1 <n>/);
  assert.match(fs.readFileSync(path.join(root, 'task_list/SESSION.md'), 'utf8'), /## Proposed, waiting for the queue session\n\n- P1 Threshold 0\.45\n- P2 Window 7 again/);
  assert.match(ok(cli(root, 'queue', 'rank', 'P1', '0')), /^Accepted P1 to rank 0\. Queue by rank: P1, E1, E2, E3\./);
  ok(cli(root, 'queue', 'skip', 'P2', 'repeats E1'));
  assert.match(ok(cli(root, 'next')), /^Next: P1 Threshold 0\.45/);
  assert.match(ok(cli(root, 'queue', 'rank', 'P1', '2.5')), /^Moved P1 to rank 2\.5\. Queue by rank: E1, E2, P1, E3\./);
  assert.match(ok(cli(root, 'next')), /^Next: E1 /);
  assert.notEqual(cli(root, 'queue', 'rank', 'P1', 'soon').status, 0, 'a rank is a number');
  assert.match(cli(root, 'queue', 'rank', 'P2', '1').stderr, /item P2 is skipped, so it cannot be ranked/);
});

test('with nothing ready, next says proposals wait instead of saying stop', t => {
  const root = queued(t);
  ok(cli(root, 'queue', 'skip', 'E1', 'not needed'));
  ok(cli(root, 'queue', 'add', 'Threshold 0.45', '--id', 'P1', '--proposed'));
  const out = ok(cli(root, 'next'));
  assert.match(out, /^No item is ready, but proposals wait for you\. Accept or reject each, then run task\.js next again\.\nProposed by another session/);
  assert.doesNotMatch(out, /Stop here/);
  assert.doesNotMatch(out, /P1: proposed/, 'the proposal is listed once, in the note');
});

test('a verdict on a task begun without --from is refused on a queue board; --item ties it to its item', t => {
  const root = queued(t);
  ok(cli(root, 'begin', 'E1: try a wider window', '--files', 'pkg/core.py'));
  const refused = cli(root, 'finish', '--checked', 'python run.py -> error 0.2', '--verdict', 'adopted');
  assert.notEqual(refused.status, 0);
  assert.match(refused.stderr, /no queue item, so --verdict would close none \(its title names E1\)\. Add --item <id>/);
  fs.writeFileSync(path.join(root, 'result.json'), '{"error": 0.2}');
  ok(cli(root, 'finish', '--checked', 'python run.py -> error 0.2', '--verdict', 'adopted', '--result', 'result.json', '--item', 'E1'));
  assert.match(item(root, 'E1'), /^status: done$/m);
  assert.match(read(root, 'done', fs.readdirSync(path.join(root, 'task_list/done'))[0]), /^item: E1$/m);
  assert.equal(rows(root)[0].item, 'E1');
});

test('repeated options preserve checks in order and reject conflicting goals before begin', t => {
  const root = repo(t);
  const args = ['begin', 'Patch', '--files', 'pkg/core.py', '--goal', 'first'];
  assert.notEqual(cli(root, ...args, '--goal', 'other').status, 0);
  assert.ok(!fs.existsSync(path.join(root, 'task_list/open')));
  for (const [a, b] of [['A',' '], [' ','A']]) {
    assert.notEqual(cli(root, 'queue', 'add', 'test', '--id', 'X', '--waits-on', a, '--waits-on', b).status, 0);
    assert.ok(!fs.existsSync(path.join(root, 'task_list/queue/X.md')));
  }
  assert.equal(cli(root, ...args, '--files', 'spec.py').status, 0);
  const [file] = open(root);
  assert.match(read(root, 'open', file), /pkg\/core.py\n  - spec.py/);
  const a = 'node -e "print(\'x,y\')" -> failure', b = 'node --test -> passed';
  const done = cli(root, 'finish', '--checked', a, '--checked', b);
  assert.equal(done.status, 0, done.stderr);
  assert.ok(read(root, 'done', file).includes(a + '; ' + b));
});

for (const [first, second] of [['A', 'B'], ['B', 'A']]) test('repeated options wait for both results after ' + first, t => {
  const q = require('./queue-fixture.js'), root = q.repo(t);
  q.writeGoal(root);
  const run = (...args) => q.ok(q.as(root, 'W', ...args));
  for (const id of ['A', 'B']) run('queue', 'add', id, '--id', id);
  run('queue', 'add', 'Both', '--id', 'C', '--waits-on', 'A:result', '--waits-on', 'B:result');
  assert.match(read(root, 'queue', 'C.md'), /waits_on: A:result, B:result/);
  run('begin', '--from', first, '--files', 'a.py');
  const flags = ['--test', '--checked', '"x, \'y\'"', '--run'];
  run('finish', '--item', first, '--verdict', 'adopted', '--run', 'node', '-e',
    'console.log(JSON.stringify(process.argv.slice(1)))', '--', ...flags);
  const receipt = JSON.parse(read(root, 'checks', '00.json'));
  assert.deepEqual(JSON.parse(receipt.stdout), flags);
  git(root, 'add', 'task_list');
  git(root, 'commit', '-qm', first);
  assert.notEqual(q.as(root, 'W', 'begin', '--from', 'C', '--files', 'a.py').status, 0);
  run('begin', '--from', second, '--files', 'a.py');
  run('finish', '--item', second, '--checked', 'node --test -> pass', ...q.measured(root));
  assert.notEqual(q.as(root, 'W', 'begin', '--from', 'C', '--files', 'a.py').status, 0);
  git(root, 'add', 'task_list', 'out.json');
  git(root, 'commit', '-qm', second);
  run('begin', '--from', 'C', '--files', 'a.py');
});

test('a summary placed after --run stops the finish and changes nothing', t => {
  const q = require('./queue-fixture.js'), root = q.repo(t);
  q.writeGoal(root);
  const run = (...args) => q.ok(q.as(root, 'W', ...args));
  run('queue', 'add', 'A', '--id', 'A');
  // Like most test programs, this one ignores arguments it does not know.
  fs.writeFileSync(path.join(root, 'check.js'), "console.log('ok');\n");
  run('begin', '--from', 'A', '--files', 'a.py,check.js');
  const check = ['--run', 'node', 'check.js'], words = ['--summary', 'Counted one.', '--left', 'none'];
  const late = q.as(root, 'W', 'finish', '--item', 'A', '--verdict', 'adopted', ...check, ...words);
  assert.notEqual(late.status, 0);
  assert.match(late.stderr, /--summary came after --run.*before --run/);
  assert.equal(open(root).length, 1);
  assert.ok(!fs.existsSync(path.join(root, 'task_list/checks')));
  run('finish', '--item', 'A', '--verdict', 'adopted', ...words, ...check);
  assert.match(fs.readFileSync(path.join(root, 'task_list/results.jsonl'), 'utf8'), /"summary":"[^"]*Counted one\./);
});

test('combined C++ size warns on an .inl edit without blocking finish', t => {
  const root = repo(t);
  const write = (file, text) => fs.writeFileSync(path.join(root, file), text);
  write('pkg/WoodlandStrike.cpp', '#include "a.inl"\n#include "a.inl"\n#include "missing.inl"\n\n');
  write('pkg/a.inl', '# include "b.inl"\n' + '\n'.repeat(399));
  write('pkg/b.inl', '#include "a.inl"\n' + '\n'.repeat(395));
  write('other.cpp', '#include "pkg/a.inl"\n\n\n');
  git(root, 'add', '.'); git(root, 'commit', '-qm', '800 lines');
  ok(cli(root, 'begin', 'Edit inline code', '--files', 'pkg/b.inl'));
  fs.appendFileSync(path.join(root, 'pkg/b.inl'), 'int n;\n');
  const out = ok(cli(root, 'finish', '--checked', 'x -> y'));
  const warning = /warning.*pkg\/WoodlandStrike\.cpp.*801 lines.*\.inl/i;
  assert.equal(out.split('\n').filter(line => warning.test(line)).length, 1);
  assert.match(doneRecord(root), warning);
  assert.doesNotMatch(out, /other\.cpp/);
  assert.deepEqual(require('../file-size.js').oversizedFiles(root).map(f => f.path), ['pkg/WoodlandStrike.cpp']);
});

test('begin flags missing literal paths and still permits new files and globs', t => {
  const root = repo(t);
  const out = ok(cli(root, 'begin', 'Paths', '--files', 'pkg/croe.py,pkg/core.py,tests/**,new.py'));
  assert.match(out, /Missing paths.*pkg\/croe\.py, new\.py$/m);
});

test('a runner flag is not a reported failure count', t => {
  const root = repo(t);
  ok(cli(root, 'begin', 'Run proof', '--files', 'proof.js'));
  fs.writeFileSync(path.join(root, 'proof.js'), 'console.log(JSON.stringify([{claim:"value",actual:1,expected:1}]))\n');
  ok(cli(root, 'finish', '--run', 'node', 'proof.js', '--max-errors=1'));
});
