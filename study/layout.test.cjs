'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { lookup } = require('./guide.cjs');
const { view } = require('../harness/task-system/check-output.js');
const hash = data => createHash('sha256').update(data).digest('hex');
const read = name => fs.readFileSync(path.resolve(__dirname, '../harness', name), 'utf8').replace(/\r\n/g, '\n');

test('each component saves bytes after both failure lookups in either order', () => {
  const manual = read('skills/experiment-queue/SKILL.md');
  const permanent = read('core/AGENTS.md');
  const current = manual.slice(manual.indexOf('## 3.'), manual.indexOf('## 4.')).trimEnd();
  const key = hash(current);
  const short = '3. Run it ' + key + '\n' + lookup(manual, '3. Run it', key);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'layout-'));
  const changes = ['Check display', 'Check display', 'Hold both checks', 'Hold both checks after restart'];
  const cases = changes.map((owner, index) => {
    const fails = index === 1 || index === 2;
    const rows = Array.from({ length: 200 }, (_, n) => ({
      claim: 'Caller ' + index + ' line ' + n, expected: 0, actual: fails && n === 199 ? 1 : 0,
    }));
    const raw = JSON.stringify({ argv: ['node', 'test'], digest: hash(owner), omissions: 'none',
      stdout: JSON.stringify(rows), stderr: '', exit: Number(fails) });
    const file = path.join(dir, index + '.json');
    fs.writeFileSync(file, raw);
    return { owner, raw, file, fails };
  });
  const layouts = ['full/full', 'full/short', 'target/full', 'target/short'];
  const totals = {};
  for (const name of [...layouts, ...layouts.toReversed()]) {
    let bytes = 0, lookups = 0;
    const started = performance.now();
    for (const { owner, raw, file, fails } of cases) {
      const guide = name.startsWith('target') ? short : manual;
      const compact = name.endsWith('short');
      const response = compact ? view(file, hash(raw)) : raw;
      const facts = JSON.parse(response);
      assert.equal(facts.exit, Number(fails));
      assert.equal(facts.digest, hash(owner));
      assert.equal(facts.omissions, 'none');
      assert.ok(guide.includes(current));
      const received = permanent + owner + guide + response;
      bytes += Buffer.byteLength(received);
      if (guide === short) lookups++;
      if (fails) {
        assert.equal((compact ? facts.first : JSON.parse(facts.stdout).at(-1)).actual, 1);
        if (compact) {
          const extra = fs.readFileSync(facts.file);
          assert.equal(hash(extra), facts.sha256);
          bytes += extra.length;
          lookups++;
        }
      }
    }
    if (name in totals) assert.equal(bytes, totals[name]);
    totals[name] = bytes;
    console.log({ name, bytes, lookups, ms: performance.now() - started });
  }
  for (const single of ['full/short', 'target/full']) {
    assert.ok(totals['target/short'] < totals[single] && totals[single] < totals['full/full']);
  }
});
