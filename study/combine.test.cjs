'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { createHash } = require('node:crypto');
const base = '88db08d860fbde9c946de42a47d8099229121fcf';
const trial = 'bea03393c745335a1a7f51b038599cbaa253ff69';
const file = 'harness/task-system/check-output.js';
const git = (...args) => execFileSync('git', args, { windowsHide: true, encoding: 'utf8' }).trim();
const sum = text => createHash('sha256').update(text).digest('hex');

test('removing the only product change restores the qualified control in both label orders', () => {
  assert.equal(git('rev-parse', trial + '~1'), base);
  assert.equal(git('diff', '--name-only', base, trial), file);
  assert.equal(git('diff', '--check', base, trial), '');
  assert.equal(git('rev-parse', trial + ':harness'), git('rev-parse', 'HEAD:harness'));
  const raw = JSON.stringify({ argv: ['node', 'proof.cjs'], digest: sum('frozen caller'), exit: 1,
    omissions: 'native read', stderr: '', stdout: JSON.stringify(Array.from({ length: 80 }, (_, i) =>
      ({ claim: 'fixture:' + (i + 1), actual: Number(i === 79), expected: 0 }))) });
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'repeat-'));
  const totals = [];
  for (const [i, revision] of [base, trial, trial, base].entries()) {
    const slot = path.join(root, 'slot-' + i);
    git('clone', '--quiet', '--no-local', '--no-checkout', process.cwd(), slot);
    git('-C', slot, 'checkout', '--quiet', '--detach', revision);
    git('-C', slot, 'remote', 'remove', 'origin');
    assert.equal(git('-C', slot, 'status', '--porcelain'), '');
    const hasView = fs.existsSync(path.join(slot, file));
    assert.equal(hasView, revision === trial);
    fs.writeFileSync(path.join(slot, 'receipt.json'), raw);
    const args = hasView ? [file, 'receipt.json', sum(raw)] :
      ['-e', "process.stdout.write(require('node:fs').readFileSync('receipt.json'))"];
    const text = execFileSync(process.execPath, args, { cwd: slot, windowsHide: true, encoding: 'utf8' });
    const record = JSON.parse(text);
    const first = hasView ? record.first : JSON.parse(record.stdout).find(r => r.actual !== r.expected);
    assert.deepEqual(first, { claim: 'fixture:80', actual: 1, expected: 0 });
    assert.equal(record.exit, 1);
    assert.equal(record.omissions, 'native read');
    assert.equal(record.digest, sum('frozen caller'));
    const proof = fs.readFileSync(path.join(slot, hasView ? record.file : 'receipt.json'));
    assert.equal(sum(proof), hasView ? record.sha256 : sum(raw));
    totals.push(Buffer.byteLength(text));
  }
  assert.equal(totals[0], totals[3]);
  assert.equal(totals[1], totals[2]);
  assert.ok(totals[1] < totals[0]);
  console.log('Baseline, candidate, candidate, baseline. Returned bytes', totals);
});
