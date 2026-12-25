'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { prosePatterns } = require('../prose.cjs');

test('prose: a banned word is a hit, the same word in quotes or backticks is not', () => {
  assert.equal(prosePatterns('We leverage the cache.').hits.length, 1);
  assert.equal(prosePatterns('The checker flags "leverage" and `leverage` as examples.').hits.length, 0);
});

test('prose: contrast cliche, three same openings, one-line closer and bold labels fire', () => {
  const kinds = text => prosePatterns(text).hits.map(h => h.pattern);
  assert.deepEqual(kinds("It's not a cache, it's a ledger of reads."), ['contrast']);
  assert.deepEqual(kinds('Tests run first. Tests run fast. Tests run often.'), ['same-opening']);
  assert.deepEqual(kinds('The storage keeps a version marker and old files load.\n\nThat changes everything.'), ['one-line-closer']);
  assert.deepEqual(kinds('- **Speed:** fast\n- **Size:** small\n- **Cost:** low\n'), ['bold-labels']);
});

test('prose: near misses stay quiet', () => {
  const quiet = text => prosePatterns(text).hits.length;
  assert.equal(quiet('It is not cached, so the second read hits the disk.'), 0);
  assert.equal(quiet('Tests run first. Then the build runs. Tests run again at the end.'), 0);
  assert.equal(quiet('Old files load unchanged; tested by test_read_old_format with 3 fixtures.'), 0);
  assert.equal(quiet('- **Speed:** fast\n- Size: small\n- Cost: low\n'), 0);
  assert.equal(prosePatterns('one two three').words, 3);
});

test('the prose command reads a named file and refuses a missing argument', t => {
  const { spawnSync } = require('node:child_process');
  const { ok, repo, env } = require('../../task-system/tests/queue-fixture.js');
  const cwd = repo(t);
  const run = (...args) => spawnSync(process.execPath, [require.resolve('../prose.cjs'), ...args],
    { cwd, env, encoding: 'utf8', windowsHide: true });
  require('node:fs').writeFileSync(require('node:path').join(cwd, 'notes.md'), 'We leverage the cache.');
  assert.equal(JSON.parse(ok(run('notes.md'))).hits.length, 1);
  assert.notEqual(run().status, 0);
});
