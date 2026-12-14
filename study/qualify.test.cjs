'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { summary } = require('./qualify.cjs');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

test('both label orders agree with the named release tests and their separate history checks', () => {
  const records = ['A1', 'B1', 'B2', 'A2'].map(label => {
    const data = fs.readFileSync(path.resolve(__dirname, '../kept-data/qualified-120', label + '.json'));
    const manifest = fs.readFileSync(path.resolve(__dirname, '../kept-data/MANIFEST.md'), 'utf8');
    assert.ok(manifest.includes(createHash('sha256').update(data).digest('hex')));
    const { run, result } = JSON.parse(data);
    const suites = run.split(/^.+?node\.exe --test /m).slice(1);
    assert.equal(suites.length, 3);
    assert.deepEqual(suites.map(summary), [result.smoke, result.main, result.tagged]);
    assert.equal(result.tree, 'c7b2115cccfac037ed356150279a97385659296e');
    assert.equal(result.smoke.passed, 18);
    assert.equal(result.validation, 21);
    assert.equal(result.main.cases, '998d7289787cb51ef9686d1f1aabb46c4196784c0d80ea7e37ad38cb0bf99c20');
    assert.equal(result.tagged.cases, 'ab95224607311c9c4acc63a3fc0ee960c06f51e4e6d2bcad716dbec97d88578d');
    return result;
  });
  for (const record of records.slice(1)) assert.deepEqual(record, records[0]);
});

test('case identity ignores time but preserves changed outcomes and omissions', () => {
  const log = '✔ hold (2ms)\n﹣ history (1ms)\nℹ tests 2\nℹ pass 1\nℹ fail 0\nℹ skipped 1\nℹ cancelled 0\nℹ todo 0';
  assert.deepEqual(summary(log), summary(log.replace('2ms', '17.2ms')));
  assert.notDeepEqual(summary(log), summary(log.replace('hold', 'other')));
  for (const [before, after] of [['fail 0', 'fail 1'], ['✔', ''], ['todo 0', 'todo 1']]) {
    assert.throws(() => summary(log.replace(before, after)));
  }
});
