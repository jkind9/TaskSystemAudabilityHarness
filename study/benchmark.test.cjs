'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const plan = require('./schedule.json');
const { reconcile } = require('./meter.cjs');
const { controller, pairs } = plan;
const git = (...args) => execFileSync('git', args, { windowsHide: true, encoding: 'utf8' });
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

test('the schedule has eight unstarted pairs with reversed order in every client and mode', () => {
  assert.equal(hash(fs.readFileSync(path.join(__dirname, 'schedule.json'))),
    'ea6c1b8d19ff5fc6dae3dd27b2d2e1cae08d228c56281d2ed58a132c9357d64e');
  assert.equal(plan.approved, false);
  assert.deepEqual(plan.launched, []);
  assert.equal(plan.limits.spendCap, null);
  assert.equal(pairs.length, 8);
  assert.equal(new Set(pairs.map(row => row[0])).size, 8);
  const seen = new Set(pairs.map(row => row[3]));
  assert.equal(seen.size, 4);
  const reserved = new Set(plan.unseenSlots);
  assert.ok(reserved.size * 2 >= seen.size);
  for (const family of reserved) assert.ok(!seen.has(family));
  for (const client of ['Codex', 'Claude']) {
    for (const mode of ['ordinary', 'queue']) {
      const group = pairs.filter(row => row[1] === client && row[2] === mode);
      assert.deepEqual(group.map(row => row.slice(4)), [['dev', 'trial'], ['trial', 'dev']]);
      assert.deepEqual(group.map(row => row[3]).sort(), mode === 'ordinary' ? ['D1', 'D2'] : ['D3', 'D4']);
    }
  }
  for (const [revision, tree] of Object.values(plan.products)) {
    assert.equal(git('rev-parse', revision + ':harness').trim(), tree);
    assert.equal(git('ls-tree', revision, '--', 'study', 'Reports', 'docs/tasks'), '');
  }
  console.log('8 pairs, 16 slots, 0 launches. Reserved identifiers only. Live costs and models unknown.');
});

test('score identical copies and reject bad deliveries in a clean, separate reader', () => {
  assert.equal(process.version, controller.node);
  assert.equal(git('--version').trim(), controller.git);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'decoy-'));
  const grader = path.join(dir, 'grade.cjs');
  const matches = (name, bytes) => hash(bytes) === controller.sha256[name];
  for (const name of Object.keys(controller.sha256)) {
    const bytes = git('show', controller.source + ':study/' + name);
    assert.ok(matches(name, bytes), name);
    assert.equal(fs.readFileSync(path.join(__dirname, name), 'utf8'), bytes);
    if (name === 'grade.cjs') fs.writeFileSync(grader, bytes);
  }
  assert.deepEqual(fs.readdirSync(dir), ['grade.cjs']);
  const cases = {
    D1: ['missing', 0], D2: ['extended', 0], D3: ['pause', 'release', 'B', 'A', 'review'],
    D4: ['commit', 'peer intact', 'unclaimed'],
  };
  const key = require('./key.json');
  const read = inputs => {
    assert.ok(matches('grade.cjs', fs.readFileSync(grader)), 'grader drift');
    return JSON.parse(execFileSync(process.execPath, ['--permission', '--allow-fs-read=' + grader, '-e',
      "const data = JSON.parse(require('node:fs').readFileSync(0, 'utf8'));" +
      "console.log(JSON.stringify(data.map(args => require('./grade.cjs').grade(...args))))"],
    { cwd: dir, env: {}, input: JSON.stringify(inputs), encoding: 'utf8', windowsHide: true }));
  };
  for (const labels of [['A', 'B'], ['B', 'A']]) {
    const inputs = pairs.flatMap(([, , , family]) => labels.map(label => {
      const output = cases[family];
      return [output, { output, label, revision: 'one', active: [], archive: ['one'],
        line: 1, rating: 3 }, ['one passed'], true];
    }));
    const record = inputs[0][1];
    inputs.push([cases.D1, { ...record, output: ['missing', 1] }, ['one passed'], true],
      [cases.D4, { ...record, output: cases.D4, archive: [] }, null, true]);
    const scores = read(inputs);
    assert.deepEqual(scores, [...Array(16).fill(key.archived), key['broken caller'], key['not delivered']]);
  }
  fs.appendFileSync(grader, '\nexports.grade = () => true;\n');
  assert.throws(() => read([]), /grader drift/);
  console.log('Two label orders. 16 identical controls per order. Broken export and interrupted handover rejected.');
});

test('keep timeouts and interruptions in cost and withhold unknown usage', () => {
  const attempts = ['delivered', 'timeout', 'interrupted'];
  const usage = attempts.map((role, id) => ({ id, role, read: 4, fresh: 3, write: 2, output: 1 }));
  const segment = { reset: true, units: 'exclusive', events: usage,
    end: { read: 12, fresh: 9, write: 6, output: 3 } };
  const cost = packet => {
    const meter = reconcile([packet], attempts.length);
    if (!meter) return null;
    const { read, fresh, write, output } = meter.total;
    return (read + 2 * fresh + 3 * write + 4 * output) / attempts.filter(x => x === 'delivered').length;
  };
  assert.equal(cost(segment), 60);
  assert.equal(cost({ ...segment, events: usage.slice(0, 2), end: { read: 8, fresh: 6, write: 4, output: 2 } }), null);
  console.log('Three scripted attempts, one success, 60 invented units per success. Missing meter gives unknown.');
});
