'use strict';
// A pattern covers the files it names and no others: **/ stands for any number of whole folders, none included.
// Run: node --test task-system/tests/test_claim_patterns.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { HARNESS, env, as, ok, git, repo, writeGoal } = require('./queue-fixture.js');
const { globMatch } = require('../lean-board.js');
const { conflict, closeness } = require('../shared-files.js');

const FILES = ['x.py', 'notx.py', 'main.go', 'lib/x.py', 'lib/notx.py', 'lib/main.go', 'lib/deep/x.py', 'lib/deep/notx.py', 'src/a.js', 'src/deep/a.js', 'src/deep/Makefile'];
const COVERED = {
  '**/*.py': FILES.filter(file => file.endsWith('.py')),
  'lib/**/x.py': ['lib/x.py', 'lib/deep/x.py'],
  '**': FILES,
  'src/**': FILES.filter(file => file.startsWith('src/')),
  '**/': FILES,
};

function project(t, files = FILES) {
  const root = repo(t);
  for (const file of files) put(root, file, 'old;\n');
  git(root, 'add', '.');
  git(root, 'commit', '-qm', 'files');
  return root;
}
function put(root, file, text) {
  fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  fs.writeFileSync(path.join(root, file), text);
}
const begin = (root, session, files, ...more) => ok(as(root, session, 'begin', 'Work of ' + session, '--files', files, ...more));
const refusal = (root, files) => conflict(path.join(root, 'task_list'), 'B', files);
function write(root, session, file) {
  const input = JSON.stringify({ cwd: root, session_id: session, tool_name: 'Write', tool_input: { file_path: path.join(root, file), content: '1' } });
  return spawnSync(process.execPath, [path.join(HARNESS, 'scripts/hooks/task-gate.js')], { cwd: root, input, env: { ...env, ECC_TASK_FLOW: 'lean' }, encoding: 'utf8', windowsHide: true }).status;
}

for (const [claim, covered] of Object.entries(COVERED)) {
  test('a claim on ' + claim + ' refuses the files it names and leaves the rest free', t => {
    const root = project(t);
    begin(root, 'A', claim);
    const listed = fs.readFileSync(path.join(root, 'task_list/open/00_work_of_a.md'), 'utf8').match(/^files:\n {2}- (.*)$/m)[1];
    assert.deepEqual(FILES.filter(file => refusal(root, [file])), covered, 'the claim check');
    assert.deepEqual(FILES.filter(file => globMatch(listed, file)), covered, 'globMatch');
    assert.deepEqual(FILES.filter(file => closeness(root, [claim])(file) > -1), covered, 'the scope of finish');
  });

  test('the write hook agrees about ' + claim + ', for files that exist and new ones', t => {
    const root = project(t), added = { '**/*.py': ['new.py', 'lib/new/b.py', 'new.go', 'lib/new/c.go'], 'lib/**/x.py': ['lib/new/x.py', 'lib/new/notx.py'], 'src/**': ['src/new/b.js', 'srcs/b.js'] }[claim] || ['new.js'];
    begin(root, 'A', claim);
    const held = file => covered.includes(file) || (FILES.includes(file) ? false : added.indexOf(file) < Math.ceil(added.length / 2));
    // A session's first code file is free unless another session holds it, so each write is a new session.
    for (const [i, file] of ['x.py', 'main.go', 'lib/x.py', 'lib/notx.py', 'src/deep/a.js', ...added].entries()) assert.equal(write(root, 'peer' + i, file), held(file) ? 2 : 0, file);
    if (claim !== '**' && claim !== '**/') assert.equal(write(root, 'A', 'x.py'), 0, 'the first file is free');
  });
}

test('two patterns conflict when some file fits both, and only then', t => {
  const root = project(t);
  begin(root, 'A', '**/*.py');
  for (const claim of ['src/*', 'src', 'lib/', '*.py', 'x.*', 'lib/**/x.py', '**/x.*', 'lib/deep/new.py', '.', 'newfolder']) assert.ok(refusal(root, [claim]), claim);
  for (const claim of ['*.go', '**/*.js', 'src/*.js', 'main.go', 'new.go', 'lib/main.go', 'src/**/*.pyc']) assert.equal(refusal(root, [claim]), '', claim);
  ok(as(root, 'A', 'finish', '--checked', 'no test exists: example'));
  begin(root, 'A', 'lib/**/x.py');
  for (const claim of ['lib/*', 'lib/x.py', '**/x.py', 'lib/deep/**', 'lib/a/b/c/x.py']) assert.ok(refusal(root, [claim]), claim);
  for (const claim of ['lib/notx.py', 'libx.py', 'lib/not*.py', 'src/**', 'lib/deep/notx.py']) assert.equal(refusal(root, [claim]), '', claim);
});

for (const [one, two] of [['bin/*', 'bin/tool'], ['*', 'Dockerfile'], ['**/Makefile', 'Makefile'], ['bin/**', 'bin/tool'], ['bin/tool', 'bin/tool/']]) test('a new name without an extension may be a file or a folder: ' + one + ' and ' + two, t => {
  const root = project(t);
  for (const [first, second] of [[one, two], [two, one]]) {
    begin(root, 'A', first);
    const run = as(root, 'B', 'begin', 'Work of B', '--files', second);
    assert.equal(run.status, 1, first + ' then ' + second);
    assert.match(run.stderr, /in another session already lists/);
    ok(as(root, 'A', 'finish', '--checked', 'no test exists: example'));
  }
  assert.equal(closeness(root, ['Makefile'])('Makefile'), 8, 'the name itself, spelled in full');
});

test('a folder on disk is not also a file', t => {
  const root = project(t);
  begin(root, 'A', '*,src/*');
  for (const claim of ['lib', 'src/deep']) assert.equal(refusal(root, [claim]), '', claim);
});

test('finish commits a claimed file without an extension that it deleted', t => {
  const root = project(t, ['Makefile', 'src/a.js']);
  writeGoal(root);
  ok(as(root, 'A', 'queue', 'add', 'Item', '--id', 'E1'));
  ok(as(root, 'A', 'queue', 'lane', '--owner-confirmed'));
  ok(as(root, 'A', 'begin', '--from', 'E1', '--files', 'Makefile'));
  fs.unlinkSync(path.join(root, 'Makefile'));
  put(root, 'out.json', '{}');
  const out = ok(as(root, 'A', 'finish', '--checked', 'node x -> ok', '--verdict', 'measured', '--result', 'out.json', '--summary', 's', '--left', 'none', '--commit', 'Save'));
  assert.doesNotMatch(out, /Left out/);
  assert.match(git(root, 'show', '--format=', '--name-status', 'HEAD').stdout, /^D\tMakefile$/m);
});

test('a plain name is closer than any pattern, and a longer pattern than a shorter one', t => {
  const root = project(t), near = (claim, file) => closeness(root, [claim])(file);
  for (const file of ['x.py', 'lib/x.py', 'lib/deep/x.py']) {
    const order = ['**', '**/*.py', '**/x.py', file].map(claim => near(claim, file));
    assert.deepEqual(order, [...new Set(order)].sort((a, b) => a - b), file + ': ' + order);
  }
  assert.ok(near('src/deep', 'src/deep/a.js') > near('src/**', 'src/deep/a.js'));
  assert.equal(near('lib/**/x.py', 'lib/notx.py'), -1);
});

test('finish commits what its pattern names, less a file another task names plainly', t => {
  const root = project(t);
  writeGoal(root);
  ok(as(root, 'A', 'queue', 'add', 'Item', '--id', 'E1'));
  ok(as(root, 'A', 'queue', 'lane', '--owner-confirmed'));
  begin(root, 'B', 'x.py');
  ok(as(root, 'A', 'begin', '--from', 'E1', '--files', '**/*.py', '--share', '00'));
  for (const [i, file] of ['x.py', 'main.go', 'lib/x.py', 'lib/deep/notx.py', 'src/a.js'].entries()) put(root, file, 'new' + i + ';\n');
  put(root, 'out.json', '{}');
  const out = ok(as(root, 'A', 'finish', '--checked', 'node x -> ok', '--verdict', 'measured', '--result', 'out.json', '--summary', 's', '--left', 'none', '--commit', 'Save'));
  assert.deepEqual(git(root, 'show', '--format=', '--name-only', 'HEAD').stdout.split('\n').filter(name => FILES.includes(name)), ['lib/deep/notx.py', 'lib/x.py']);
  assert.match(out, /Left out, because the record does not list them: main\.go, src\/a\.js\./);
  assert.match(out, /another task lists them more closely: x\.py \(task 00\)/);
});

test('a rename inside a folder that a pattern reaches stays with its holder', t => {
  const text = Array.from({ length: 20 }, (_, i) => 'value' + i + ' = ' + i).join('\n') + '\n', root = project(t);
  put(root, 'lib/deep/old.py', text);
  git(root, 'add', '.');
  git(root, 'commit', '-qm', 'old');
  begin(root, 'A', 'lib/**/old.py');
  fs.renameSync(path.join(root, 'lib/deep/old.py'), path.join(root, 'lib/deep/fresh.py'));
  assert.match(refusal(root, ['lib/deep/fresh.py']), /fresh\.py \(renamed from lib\/deep\/old\.py\)/);
});
