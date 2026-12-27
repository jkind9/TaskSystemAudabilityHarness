'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { quality, score, sources, needsGrade } = require('../coding.cjs');
const { prompt, writePlan, PLAN } = require('../queue.cjs');

test('a retry preserves the first grading failure and leaves valid grades alone', t => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'grades-'));
  t.after(() => fs.rmSync(folder, { recursive: true }));
  const write = grade => fs.writeFileSync(path.join(folder, 'grade.json'), JSON.stringify(grade));
  assert.ok(needsGrade(folder));
  write({ valid: true });
  assert.ok(!needsGrade(folder));
  const first = { valid: false, error: 'offline' };
  write(first);
  assert.ok(needsGrade(folder));
  write({ valid: false, error: 'grader timeout' });
  assert.ok(!needsGrade(folder));
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(folder, 'grade-first.json'))), first);
});

test('Codex loads the queue guide only when the build supplies it', t => {
  const { installInProject } = require('../codex.cjs');
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'guide-'));
  t.after(() => fs.rmSync(home, { recursive: true }));
  const harness = path.join(home, 'harness'), skill = 'skills/experiment-queue';
  for (const dir of ['.codex', 'checks', 'core', 'scripts', 'state']) fs.mkdirSync(path.join(home, dir === '.codex' ? '' : '.claude', dir), { recursive: true });
  for (const f of ['AGENTS.md', 'hooks.json']) fs.writeFileSync(path.join(home, '.codex', f), '{}');
  for (const present of [false, true]) {
    const folder = path.join(home, String(present));
    fs.mkdirSync(folder);
    if (present) {
      fs.mkdirSync(path.join(harness, skill), { recursive: true });
      fs.writeFileSync(path.join(harness, skill, 'SKILL.md'), 'queue');
    }
    installInProject({ home, harness }, folder);
    assert.equal(fs.existsSync(path.join(folder, '.agents', skill, 'SKILL.md')), present);
  }
});

test('only the program is measured, not its tests or the set-up', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'coding-'));
  for (const f of ['app.py', 'lib/core.py', 'tests/test_app.py', 'test_more.py', 'items/1/x.py', '.venv/y.py', 'task_list/z.py']) {
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.writeFileSync(path.join(dir, f), 'x = 1\n');
  }
  assert.deepEqual(Object.keys(sources(dir)).sort(), ['app.py', 'lib/core.py']);
  fs.rmSync(dir, { recursive: true });
});

test('a tangled function and a copied block both show', () => {
  const block = Array.from({ length: 6 }, (_, i) => `    value_${i} = load(${i})`).join('\n');
  const tangled = 'def f(x):\n' + Array.from({ length: 12 }, (_, i) => `    if x == ${i}: return ${i}`).join('\n') + '\n';
  const plain = quality({ 'a.py': 'def f(x):\n    return x\n' });
  assert.deepEqual([plain.share, plain.repeated], [0, 0]);
  assert.equal(quality({ 'a.py': tangled }).share, 1);
  assert.equal(quality({ 'a.py': `def f():\n${block}\n`, 'b.py': `def g():\n${block}\n` }).repeated, 12);
});

test('checks of the first change are counted apart', () => {
  assert.deepEqual(score({ tests: { 'checkpoint_1-Core/a': 'passed', 'checkpoint_1-Regression/b': 'failed', 'checkpoint_2-Core/c': 'passed' } }), { passed: 2, all: 3, first: 1, firstAll: 2 });
});

test('coding queues give every set-up the same steps', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'coding-')), added = [];
  for (const s of ['stock', 'superpowers', 'harness']) writePlan(dir, s, 2, (...a) => added.push(a.join(' ')), 'coding');
  const wanted = ['Read items/2/request.md and make the change', 'Run your tests.', 'Commit the change for item 2.'];
  for (const text of [fs.readFileSync(path.join(dir, 'QUEUE.md'), 'utf8'), fs.readFileSync(path.join(dir, 'docs/superpowers/plans/2026-12-22-analyses.md'), 'utf8'), added.join('\n')]) for (const w of wanted) assert.ok(text.includes(w), w);
  for (const s of ['stock', 'superpowers', 'harness']) assert.doesNotMatch(prompt(s, 2, 'coding').replace(PLAN, ''), /answer\.json|analys/i);
  fs.rmSync(dir, { recursive: true });
});
