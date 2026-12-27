'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { parse } = require('internal/deps/acorn/acorn/dist/acorn');

const lab = path.resolve(process.argv[2] || 'private/lab-3-code');
const file = 'harness/task-system/file-size.js';
const before = execFileSync('git', ['show', '1c82b25:' + file], { encoding: 'utf8' });
const temp = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'scan3-'));
const original = path.join(temp, 'original.cjs');
fs.writeFileSync(original, before);
const root = path.join(temp, 'tree');
const sizes = { 'src/a.js': 801, 'b.py': 802, 'ok.js': 800, '.dot.js': 799,
  'skip.txt': 803, 'node_modules/x.js': 804, '.cache/y.js': 805, 'p.egg-info/z.py': 806 };
for (const [name, lines] of Object.entries(sizes)) {
  const target = path.join(root, name);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, 'x\n'.repeat(lines));
}

function depth(node) {
  if (!node || typeof node !== 'object') return 0;
  const level = ['IfStatement', 'ForOfStatement', 'TryStatement'].includes(node.type);
  return Number(level) + Math.max(0, ...Object.values(node).map(depth));
}

for (const source of [original, path.join(lab, file)]) {
  const tree = parse(fs.readFileSync(source, 'utf8'), { ecmaVersion: 'latest' });
  const scan = tree.body.find(node => node.id?.name === 'oversizedFiles');
  const found = require(source).oversizedFiles(root);
  assert.deepEqual(found, [{ path: 'b.py', lines: 802 }, { path: 'src/a.js', lines: 801 }]);
  console.log(depth(scan), found);
  assert.equal(depth(scan), source === original ? 4 : 2);
}
