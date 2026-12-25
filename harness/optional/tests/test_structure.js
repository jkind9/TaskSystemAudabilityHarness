'use strict';
// Repository structure measure (optional/structure.cjs): file lengths, folders, repeated lines,
// imports and import cycles, the record line and its parser, and reading a past commit.
// Run: node --test optional/tests/test_structure.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { snapshot, snapshotAt, structureLine, parseStructureLine, importsOf } = require('../structure.cjs');

const lines = (n, word = 'x') => Array.from({ length: n }, (_, i) => 'const ' + word + i + ' = ' + i + ';').join('\n') + '\n';

test('lengths and folders: median, 90th percentile, over 400 and 800, deepest level, fullest folder, largest file', () => {
  const files = [10, 20, 30, 40, 50, 60, 70, 80, 500, 900].map((n, i) => ({ path: (i < 3 ? 'src/' : 'src/a/b/') + 'f' + i + '.js', text: lines(n, 'v' + i + '_') }));
  const s = snapshot(files);
  assert.deepEqual({ codeFiles: s.codeFiles, lines: s.lines, median: s.median, p90: s.p90, over400: s.over400, over800: s.over800, depth: s.depth },
    { codeFiles: 10, lines: 1760, median: 50, p90: 500, over400: 2, over800: 1, depth: 3 });
  assert.deepEqual(s.largest, { path: 'src/a/b/f9.js', lines: 900 });
  assert.deepEqual(s.fullestFolder, { path: 'src/a/b', files: 7 });
  assert.equal(snapshot([]).median, 0);
  assert.deepEqual(snapshot([{ path: 'a.py', text: 'x = 1\n' }]).fullestFolder, { path: 'the top folder', files: 1 });
});

test('repeated lines: a copy counts both places; editing its middle lowers the count, never raises it', () => {
  const block = lines(12, 'shared');
  const copy = snapshot([{ path: 'a.js', text: block }, { path: 'b.js', text: block }]).repeatedLines;
  assert.equal(copy, 24);
  const edited = block.split('\n'); edited[6] = 'const changed = true;';
  assert.ok(snapshot([{ path: 'a.js', text: block }, { path: 'b.js', text: edited.join('\n') }]).repeatedLines < copy);
  assert.equal(snapshot([{ path: 'a.js', text: lines(12, 'one') }, { path: 'b.js', text: lines(12, 'two') }]).repeatedLines, 0);
});

test('imports: relative JS and Python imports that name a repository file; others are ignored', () => {
  const known = new Set(['lib/util.js', 'lib/index.ts', 'app.cjs', 'pkg/__init__.py', 'pkg/core.py', 'pkg/sub/leaf.py', 'src/tool/run.py']);
  const js = "const u = require('./lib/util');\nimport x from './lib';\nexport { y } from './missing';\nconst fs = require('fs');\n";
  assert.deepEqual([...importsOf('app.cjs', js, known)].sort(), ['lib/index.ts', 'lib/util.js']);
  const py = 'from . import core\nfrom .sub.leaf import thing as t\nimport os, pkg.core\nfrom tool import run\n';
  assert.deepEqual([...importsOf('pkg/__init__.py', py, known)].sort(), ['pkg/core.py', 'pkg/sub/leaf.py', 'src/tool/run.py']);
  assert.deepEqual([...importsOf('pkg/sub/leaf.py', 'from ..core import (\n    a,\n    b,\n)\n', known)], ['pkg/core.py']);
});

test('fan-in and cycles: the most imported file, and each loop of files counted once', () => {
  const s = snapshot([
    { path: 'a.js', text: "require('./b'); require('./c');\n" },
    { path: 'b.js', text: "require('./a'); require('./c');\n" },
    { path: 'c.js', text: '\n' },
    { path: 'd.js', text: "require('./e');\n" }, { path: 'e.js', text: "require('./f');\n" }, { path: 'f.js', text: "require('./d'); require('./c');\n" },
  ]);
  assert.equal(s.imports, 8);
  assert.equal(s.cycles, 2);
  assert.deepEqual(s.mostImported, { path: 'c.js', by: 3 });
});

test('the record line shows changes as before → after, single numbers otherwise, and parses back', () => {
  const before = snapshot([{ path: 'a.js', text: lines(10) }]);
  const after = snapshot([{ path: 'a.js', text: lines(10) }, { path: 'b/c.js', text: lines(1200, 'big') + "require('../a');\n" }]);
  const line = structureLine(before, after);
  assert.match(line, /^repo structure, last commit → now: code files 1 → 2; lines 10 → 1,211; /);
  assert.match(line, /; over 800 lines 0 → 1; deepest folder level 0 → 1; lines in repeated 6-line blocks 0; internal imports 0 → 1; import cycles 0; largest b\/c\.js \(1,201 lines\); /);
  const parsed = parseStructureLine(line);
  assert.deepEqual(parsed.lines, { before: 10, after: 1211 });
  assert.deepEqual(parsed.cycles, { before: 0, after: 0 });
  assert.equal(Object.keys(parsed).length, 10);
});

test('the optional report counts both copies after one line completes a matching window', t => {
  const { repo, ok, env } = require('../../task-system/tests/queue-fixture.js');
  const { spawnSync } = require('node:child_process');
  const cwd = repo(t);
  const count = () => JSON.parse(ok(spawnSync(process.execPath, [require.resolve('../report.js'), '--json'],
    { cwd, env, windowsHide: true, encoding: 'utf8' }))).structure.now.repeatedLines;
  const six = 'a = x\nb = a\nc = b\nd = c\ne = d\nf = e\n';
  fs.writeFileSync(path.join(cwd, 'a.py'), six);
  const other = path.join(cwd, 'b.py');
  fs.writeFileSync(other, six.slice(0, six.indexOf('f = e')));
  assert.equal(count(), 0);
  fs.writeFileSync(other, six);
  assert.equal(count(), 12);
});

test('a past commit is read with git, code files only', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'structure-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const { spawnSync } = require('node:child_process');
  const git = (...args) => { const r = spawnSync('git', args, { cwd: root, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return r.stdout.trim(); };
  git('init', '-q');
  fs.writeFileSync(path.join(root, 'a.py'), 'import b\r\n');
  fs.writeFileSync(path.join(root, 'b.py'), lines(3));
  fs.writeFileSync(path.join(root, 'notes.md'), lines(50));
  git('add', '.'); git('-c', 'user.name=T', '-c', 'user.email=t@example.invalid', 'commit', '-qm', 'one');
  const first = git('rev-parse', 'HEAD');
  fs.writeFileSync(path.join(root, 'c.py'), lines(5));
  git('add', '.'); git('-c', 'user.name=T', '-c', 'user.email=t@example.invalid', 'commit', '-qm', 'two');
  const s = snapshotAt(root, first, /\.py$/);
  assert.deepEqual({ files: s.codeFiles, lines: s.lines, imports: s.imports }, { files: 2, lines: 4, imports: 1 });
  assert.equal(snapshotAt(root, 'HEAD', /\.py$/).codeFiles, 3);
});
