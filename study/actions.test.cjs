'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const { freeze, seal } = require('./review-packet.cjs');
const { reconcile } = require('./actions.cjs');
const { wrapper, broken, reused } = require('./callers.cjs');

const migration = 'CREATE TABLE contacts(email TEXT)';
function duplicateAccepted() {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(migration);
    const add = db.prepare('INSERT INTO contacts VALUES (?)');
    add.run('a@example.invalid');
    add.run('a@example.invalid');
    return db.prepare('SELECT COUNT(*) AS n FROM contacts').get().n;
  } finally { db.close(); }
}

test('executable evidence decides the action list even when both reviewers agree', () => {
  const source = require('node:fs').readFileSync(require.resolve('./callers.cjs'), 'utf8').split(/\r?\n/);
  assert.match(source[13], /broken:.+value \|\| 1/);
  assert.match(source[8], /const screen =/);
  assert.match(source[12], /wrapper:/);
  assert.equal(source[98], undefined);
  const packet = freeze({ request: 'Keep emails unique and preserve zero', corrections: ['Preserve display'],
    base: 'original', delivery: 'test1', diff: migration, callers: source,
    tests: ['display'], outputs: ['1'], limits: ['missing insert test'] });
  const revision = packet.digest;
  const observation = (requirement, behavior, source, status, owner, actual, expected, recheck) =>
    ({ requirement, behavior, source, status, owner, actual, expected, recheck, revision });
  const same = [null, 0, 5].every(n => wrapper.display(n) === reused.display(n) &&
    wrapper.exportRow(n)[0] === reused.exportRow(n)[0]);
  const checks = [
    observation('unique', 'duplicate rows', 'migration:1', 'block', 'database', duplicateAccepted(), 1, 'Reject the duplicate and preserve the first row'),
    observation('zero', 'export 0', 'callers.cjs:14', 'repair', 'author', broken.exportRow(0)[0], 0, 'Export zero and display a missing count'),
    observation('display', 'missing', 'callers.cjs:9', 'repair', 'author', broken.display(null), '1', 'Default missing values to one'),
    observation('simple', 'remove wrapper', 'callers.cjs:13', 'optional', 'author', same, true, 'Compare both callers again'),
  ];
  const requests = ['X', 'Y'].map(id => ({ id, version: '1', job: { revision, attempt: id, role: 'review', effort: 'fixed' } }));
  const replies = requests.map(({ job, id, version }) => {
    const finding = (i, decision) => {
      const { requirement, behavior, source } = checks[i];
      return { requirement, behavior, source, decision };
    };
    return seal(packet, { ...job, id, version }, { decision: 'inspect', scope: ['callers'],
      tools: 'read', writes: false, budget: 6, cost: 5, effort: 'fixed',
      findings: [finding(1, id === 'X' ? 'reject' : 'accept'), finding(2, 'reject'),
        ...(id === 'X' ? [finding(3, 'simplify'), { ...finding(1, 'reject'), source: 'callers.cjs:99' }]
          : [{ requirement: 'other', behavior: 'missing trace', source: 'missing.log', decision: 'reject' }])] });
  });
  const result = reconcile(packet, requests, replies, checks);
  const { actions, disproved } = result;
  assert.deepEqual(actions.map(a => a.status), ['block', 'repair', 'unverified', 'unverified', 'optional']);
  assert.equal(actions[0].reports.length, 0);
  assert.deepEqual(actions[1].reports.map(r => r.decision), ['reject', 'accept']);
  assert.equal(disproved.length, 1);
  assert.equal(disproved[0].reports.length, 2);
  assert.ok(actions.every(a => a.owner && a.source && a.recheck));
  assert.equal(result.cost, 13);
  console.log(JSON.stringify(result));
  checks[0].revision = 'older';
  assert.throws(() => reconcile(packet, requests, replies, checks), /changed/);
  assert.throws(() => reconcile(packet, requests, replies.slice(1), checks), /Incomplete/);
});
