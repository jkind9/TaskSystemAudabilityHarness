'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { roomy, saved } = require('../room.cjs');

test('a task needs room both ways in every source with enough grades', () => {
  assert.equal(roomy({ a: [1, 1, 0, 0] }), true);
  assert.equal(roomy({ a: [1, 1, 1, 1, 1] }), false);
  assert.equal(roomy({ a: [0, 0, 0, 0, 0, 1] }), false);
  assert.equal(roomy({ a: [1, 1, 0, 0], b: [1, 1, 1, 1] }), false);
  assert.equal(roomy({ a: [1, 1, 0, 0], b: [1, 1, 1] }), true);
  assert.equal(roomy({ a: [1, 0] }), false, 'too few grades prove nothing');
});

test("the trial's own grades and void sessions never choose a task", t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'room-'));
  t.after(() => fs.rmSync(root, { recursive: true }));
  for (const [dir, invalid] of [['night/a.1', null], ['night/b.1', 'usage limit'], ['trial-haiku/a.1', null]]) {
    fs.mkdirSync(path.join(root, dir), { recursive: true });
    fs.writeFileSync(path.join(root, dir, 'run.json'), JSON.stringify({ id: dir, invalid }));
    fs.writeFileSync(path.join(root, dir, 'grade.json'), '{"score":3}');
  }
  assert.deepEqual(saved(root).map(r => r.id), ['night/a.1']);
});
