'use strict';
// One file can be named by a relative path, its real path, a path through a link or a Windows short
// name. A claim made by any of them must hold against every other, for claims and for writes.
// Run: node --test task-system/tests/test_claimed_names.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const { HARNESS, CLI, env, as, ok, git, repo, writeGoal } = require('./queue-fixture.js');

const FILE = 'source files/application.js';
const TARGETS = { file: FILE, folder: 'source files', glob: 'source files/*.js' };

/** The 8.3 name of an existing path, or null where the drive or the system makes none. */
function shortName(file) {
  if (process.platform !== 'win32') return null;
  const name = execFileSync('cmd.exe', ['/d', '/s', '/c', `for %I in ("${file}") do @echo %~sI`], { encoding: 'utf8', windowsVerbatimArguments: true }).trim();
  return path.basename(name).includes('~') ? name : null;
}

/** A repository, a link to it, and a function for each way of naming a path in it. */
function named(t) {
  const real = path.join(fs.realpathSync.native(repo(t)), 'long repository folder'), link = path.join(path.dirname(real), 'link');
  fs.mkdirSync(path.join(real, 'source files'), { recursive: true });
  fs.writeFileSync(path.join(real, FILE), 'x = 1;\n');
  git(real, 'init', '-q');
  git(real, 'add', '.');
  git(real, '-c', 'user.name=T', '-c', 'user.email=t@example.invalid', 'commit', '-qm', 'base');
  fs.symlinkSync(real, link, 'junction');
  const short = name => {
    const [fixed, glob] = name.includes('*') ? [path.dirname(name), '/' + path.basename(name)] : [name, ''];
    return shortName(path.join(real, fixed)) + glob;
  };
  return { real, link, names: { relative: name => name, link: name => path.join(link, name), real: name => path.join(real, name), short } };
}

function run(cwd, session, script, args, input = '') {
  return new Promise(resolve => {
    const child = spawn(process.execPath, [script, ...args], { cwd, env: { ...env, CLAUDE_CODE_SESSION_ID: session, ECC_TASK_FLOW: 'lean' }, windowsHide: true });
    let stderr = '';
    child.stderr.on('data', text => { stderr += text; });
    child.on('close', status => resolve({ status, stderr }));
    child.stdin.end(input);
  });
}
const claim = (cwd, session, name) => run(cwd, session, CLI, ['begin', 'Work of ' + session, '--files', name]);
const write = (cwd, session, name) => run(cwd, session, path.join(HARNESS, 'scripts/hooks/task-gate.js'), [],
  JSON.stringify({ cwd, session_id: session, tool_name: 'Write', tool_input: { file_path: path.resolve(cwd, name), content: 'y' } }));
const records = root => fs.readdirSync(path.join(root, 'task_list/open')).map(name => fs.readFileSync(path.join(root, 'task_list/open', name), 'utf8'));

/** A claims a target by one name. B then claims and writes the file by each of `others`. Returns the pairs that got through. */
async function through(place, opened, target, name, others) {
  const cwd = place[opened], { names } = place;
  ok(as(cwd, 'A', 'begin', 'Work of A', '--files', names[name](TARGETS[target])));
  assert.ok(records(place.real)[0].includes('\n  - ' + TARGETS[target] + '\n'), `${target} claimed by ${name}: ${records(place.real)[0]}`);
  const tries = others.flatMap(other => [['claim', claim, /already lists/], ['write', write, /belongs to another session/]].map(async ([act, call, reason]) => {
    const result = await call(cwd, 'B', names[other](FILE));
    return result.status !== 0 && reason.test(result.stderr) ? [] : [`${target}: A ${name}, B ${other}, ${act}`];
  }));
  const found = (await Promise.all(tries)).flat();
  if (target !== 'folder') assert.equal((await write(cwd, 'A', names[others[0]](FILE))).status, 0, 'A may write its own file');
  ok(as(cwd, 'A', 'finish', '--checked', 'no test exists: example'));
  return found;
}

const LONG = ['relative', 'link', 'real'], ALL = [...LONG, 'short'];
for (const opened of ['real', 'link']) {
  test('a claim by any long name holds against the others, opened by the ' + opened + ' path', async t => {
    const place = named(t), found = [];
    for (const target of Object.keys(TARGETS)) for (const name of LONG) found.push(...await through(place, opened, target, name, LONG));
    assert.deepEqual(found, []);
  });

  test('a claim by a short name holds, and holds against one, opened by the ' + opened + ' path', async t => {
    const place = named(t), found = [];
    if (!shortName(path.join(place.real, FILE))) return t.skip('this drive makes no 8.3 short names, so they were not tested');
    for (const target of Object.keys(TARGETS)) for (const name of ALL) found.push(...await through(place, opened, target, name, name === 'short' ? ALL : ['short']));
    assert.deepEqual(found, []);
  });
}

test('Git Bash drive paths name the same file in a claim and in a shell write', { skip: process.platform !== 'win32' && 'only Git Bash on Windows writes C:/ as /c/' }, async t => {
  const { real } = named(t), shell = name => path.join(real, name).replace(/\\/g, '/').replace(/^([A-Z]):/i, (_, drive) => '/' + drive.toLowerCase());
  fs.mkdirSync(path.join(real, 'c'));
  // The shell converts only the first path of a list.
  ok(as(real, 'A', 'begin', 'Work of A', '--files', [path.join(real, FILE), shell('source files/second.js'), 'c/third.js', '/c/away.js'].join(',')));
  assert.match(records(real)[0], /\n {2}- source files\/application\.js\n {2}- source files\/second\.js\n {2}- c\/third\.js\n {2}- \/c\/away\.js\n/);
  assert.match((await claim(real, 'B', shell('source files/second.js'))).stderr, /already lists/);
  const state = path.join(path.dirname(real), 'state'), saved = env.HARNESS_STATE;
  t.after(() => { if (saved === undefined) delete env.HARNESS_STATE; else env.HARNESS_STATE = saved; });
  env.HARNESS_STATE = state;
  const type = command => run(real, 'B', path.join(HARNESS, 'tools/dispatch.cjs'), ['claude', 'PreToolUse'],
    JSON.stringify({ cwd: real, session_id: 'B', hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command } }));
  for (const command of [`echo 1 > "${shell(FILE)}"`, `cp x.js "${shell('source files/second.js')}"`, 'echo 1 > c/third.js']) {
    const result = await type(command);
    assert.equal(result.status, 2, command);
    assert.match(result.stderr, /belongs to another session/);
  }
  assert.equal((await type(`echo 1 > "${shell('c/free.js')}"`)).status, 0);
});

test('only Windows reads /c/ as a drive', () => {
  const { fromShell } = require('../repository-file.js');
  assert.deepEqual(['/c/x/a.js', '/D/a.js', '/c', 'c/a.js', './c/a.js', '/cc/a.js', '//c/a.js'].map(name => fromShell(name, 'win32')),
    ['c:/x/a.js', 'D:/a.js', 'c:/', 'c/a.js', './c/a.js', '/cc/a.js', '//c/a.js']);
  for (const system of ['linux', 'darwin']) assert.equal(fromShell('/c/x/a.js', system), '/c/x/a.js');
});

test('finish commits the files inside a claimed folder and leaves out a folder another session claimed', t => {
  const root = repo(t), put = (name, text) => { fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true }); fs.writeFileSync(path.join(root, name), text); };
  for (const name of ['src/a.js', 'lib/b.js']) put(name, 'old\n');
  git(root, 'add', '.');
  git(root, 'commit', '-qm', 'two folders');
  writeGoal(root);
  ok(as(root, 'A', 'queue', 'add', 'Item', '--id', 'E1'));
  ok(as(root, 'A', 'queue', 'lane', '--owner-confirmed'));
  ok(as(root, 'A', 'begin', '--from', 'E1', '--files', 'src'));
  ok(as(root, 'B', 'begin', 'Work of B', '--files', 'lib'));
  for (const name of ['src/a.js', 'src/new.js', 'lib/b.js']) put(name, 'new ' + name + '\n');
  put('out.json', '{}');
  const out = ok(as(root, 'A', 'finish', '--checked', 'node x -> ok', '--verdict', 'measured', '--result', 'out.json', '--summary', 's', '--left', 'none', '--commit', 'Save'));
  assert.doesNotMatch(out, /Left out/);
  assert.deepEqual(git(root, 'show', '--format=', '--name-only', 'HEAD').stdout.split('\n').filter(name => name.endsWith('.js')), ['src/a.js', 'src/new.js']);
  const done = fs.readFileSync(path.join(root, 'task_list/done', fs.readdirSync(path.join(root, 'task_list/done'))[0]), 'utf8');
  assert.match(done, /- src\/a\.js \(/);
  assert.doesNotMatch(done, /lib\/b\.js/);
});

test('a record that already holds an absolute path is compared by the file it names', async t => {
  const { real, link, names } = named(t);
  ok(as(real, 'A', 'begin', 'Work of A', '--files', FILE));
  const [name] = fs.readdirSync(path.join(real, 'task_list/open')), record = path.join(real, 'task_list/open', name);
  fs.writeFileSync(record, fs.readFileSync(record, 'utf8').replace('  - ' + FILE, '  - ' + names.link(FILE)));
  assert.match((await claim(real, 'B', FILE)).stderr, /already lists/);
  assert.match((await write(link, 'B', FILE)).stderr, /belongs to another session/);
});

test('a link inside the repository is recorded as the folder it leads to, by every command that takes paths', async t => {
  const { real, link, names } = named(t);
  fs.symlinkSync(path.join(real, 'source files'), path.join(real, 'alias'), 'junction');
  for (const id of ['E1', 'E2']) ok(as(real, 'A', 'queue', 'add', 'Item ' + id, '--id', id));
  ok(as(real, 'A', 'queue', 'goal', '--goal', 'g', '--target', 't', '--done', 'd'));
  ok(as(real, 'A', 'queue', 'lane', '--owner-confirmed'));
  ok(as(link, 'A', 'begin', '--from', 'E1', '--files', path.join(link, 'alias')));
  ok(as(link, 'A', 'files', 'add', names.link('new folder/*.js')));
  assert.match(records(real)[0], /\n {2}- source files\n {2}- new folder\/\*\.js\n/);
  fs.writeFileSync(path.join(real, 'out.json'), '{}');
  ok(as(link, 'A', 'finish', '--checked', 'node x -> ok', '--verdict', 'measured', '--result', 'out.json', '--summary', 's', '--left', 'none', '--next', '--files', path.join(link, 'alias/application.js')));
  assert.match(records(real)[0], /\n {2}- source files\/application\.js\n/);
});

test('a link to a file is the file it leads to, unless that lies outside the repository', async t => {
  const { real, names } = named(t), away = path.join(path.dirname(real), 'away.js');
  fs.writeFileSync(away, 'x\n');
  try {
    fs.symlinkSync(names.real(FILE), path.join(real, 'inner.js'));
    fs.symlinkSync(away, path.join(real, 'outer.js'));
  } catch (error) {
    if (error.code !== 'EPERM') throw error;
    return t.skip('this account may not make links to files');
  }
  ok(as(real, 'A', 'begin', 'Work of A', '--files', 'inner.js,outer.js'));
  assert.match(records(real)[0], /\n {2}- source files\/application\.js\n {2}- outer\.js\n/);
  for (const name of [FILE, 'inner.js', 'outer.js']) assert.match((await write(real, 'B', name)).stderr, /belongs to another session/, name);
});

test('a claim by a link is recorded the same way where git cannot start', async t => {
  const { real, link, names } = named(t), saved = { ...env };
  t.after(() => Object.assign(env, saved));
  for (const key of Object.keys(env)) if (key.toLowerCase() === 'path') env[key] = '';
  ok(as(link, 'A', 'begin', 'Work of A', '--files', names.real(FILE)));
  assert.match((await claim(real, 'B', names.link(FILE))).stderr, /already lists/);
});
