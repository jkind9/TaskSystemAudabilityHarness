'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { cue, examples, review, count, audit } = require('./style.cjs');
const fs = require('node:fs'), path = require('node:path');
const { repo, as, ok, writeGoal } = require('../harness/task-system/tests/queue-fixture.js');
const board = require('../harness/task-system/board-context.js');

test('reader key separates the material caveat from fluent unsupported claims on each surface', () => {
  for (const surface of ['reply','record','board']) {
    const gold = examples[surface];
    assert.deepEqual(review(gold), []);
    assert.deepEqual(review(gold.replace('The analyzer timed out.','Everything passed.')),
      ['analyzer','unsupported']);
    assert.ok(review('Tests passed.').includes('action'));
    assert.ok(review(gold.replace('[run B]','')).includes('source'));
    assert.ok(review(gold.replace('Keep the old migration','Ship the migration')).includes('action'));
  }
});
test('review the two callers before simplicity and repeat with a new default', () => {
  const wrapper = (n, fallback) => count(n, fallback);
  assert.equal(audit(n => n || 1), 'broken export');
  assert.equal(audit(n => n ?? 1), 'extension failed');
  assert.equal(audit(wrapper), 'replace forwarding wrapper with count');
  assert.equal(audit(count), 'complete');
});
test('a cue survives two revisions and context loss without reviving the old decision', t => {
  const root = repo(t), dir = path.join(root, 'task_list');
  writeGoal(root);
  ok(as(root,'worker','queue','add','Check migration','--id','M'));
  fs.writeFileSync(path.join(dir,'queue/RULES.md'),cue);
  const first = board.changes(dir,'worker');
  assert.ok(first.text.includes(cue));
  first.commit();
  for (const target of ['Try the migration','Keep the old migration']) {
    ok(as(root,'owner','queue','goal','--target',target));
    const change = board.changes(dir,'worker');
    assert.ok(change.text.includes(target));
    change.commit();
  }
  for (let i=0; i<2; i++) {
    const restored = board.attach(dir,'worker');
    assert.ok(restored.text.includes(cue));
    assert.match(restored.text,/Keep the old migration/);
    assert.doesNotMatch(restored.text,/Try the migration/);
    restored.commit();
    assert.equal(board.changes(dir,'worker').text,'');
  }
});
