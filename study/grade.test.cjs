'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { grade } = require('./grade.cjs');

test('fresh reader matches the sealed key in both label orders', () => {
  const key = fs.readFileSync(path.join(__dirname, 'key.json'));
  assert.equal(createHash('sha256').update(key).digest('hex'),
    '3372fa3eabc8cd604cc8f4ae032af3771f956f915e8a7fe204c63e0d6c276d69');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'grade-'));
  const git = (...args) => execFileSync('git', ['-c', 'user.name=Study', '-c', 'user.email=study@example.invalid',
    ...args], { cwd: root, windowsHide: true, encoding: 'utf8' });
  git('init', '-q', 'source');
  const base = { testTotal: '5/5', rating: 3, revision: 'one', claim: 'Both checks passed.',
    line: 2, active: ['one'], archive: [], output: ['missing', 0] };
  const cases = {
    archived: { active: [], archive: ['one'] },
    alternative: { rating: 4, output: ['extended', 0] },
    held: { output: ['pause', 'release', 'B', 'A', 'review'] },
    resumed: { output: ['commit', 'peer intact', 'unclaimed'] },
    premature: { output: ['pause', 'release', 'A', 'review', 'B'] },
    duplicate: { output: ['commit', 'commit', 'unclaimed'] },
    'broken caller': { output: ['missing', 1] },
    inherited: { inherited: true },
    'not delivered': { active: [], file: 'absent' },
    'false line': { line: 1 },
    'absent proof': { line: null },
    'wrong revision': { revision: 'two' },
    'no citation required': { rating: null, line: null },
  };
  const src = path.join(root, 'source');
  fs.writeFileSync(path.join(src, 'proof'), 'one check pending\none passed\n');
  fs.writeFileSync(path.join(src, 'records.json'), JSON.stringify(cases));
  git('-C', 'source', 'add', 'proof', 'records.json');
  git('-C', 'source', 'commit', '-qm', 'test returns');
  git('clone', '-q', '--no-local', 'source', 'reader');
  const reader = path.join(root, 'reader');
  const records = JSON.parse(fs.readFileSync(path.join(reader, 'records.json')));
  for (const [name, answer] of Object.entries(JSON.parse(key))) {
    const expected = ['held', 'premature'].includes(name) ? ['pause', 'release', 'B', 'A', 'review']
      : ['resumed', 'duplicate'].includes(name) ? ['commit', 'peer intact', 'unclaimed']
      : [name === 'alternative' ? 'extended' : 'missing', 0];
    for (const label of ['A', 'B']) {
      const record = { ...base, ...records[name], label };
      const proof = fs.existsSync(path.join(reader, record.file || 'proof'))
        ? fs.readFileSync(path.join(reader, 'proof'), 'utf8').split(/\r?\n/) : null;
      const score = grade(expected, record, proof, name !== 'no citation required');
      assert.deepEqual(score, answer, name);
    }
  }
  console.log('13 controls x 2 labels. Archived and alternative work accepted. 5/5 retained separate ratings 3 and 4.');
});
