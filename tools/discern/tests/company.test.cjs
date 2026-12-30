'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { follow, load, comparable } = require('../company.cjs');
const { dispatch } = require('../meter.cjs');

test('company is measured over the whole of each session', () => {
  let time = 0;
  const beside = follow(3, () => time);
  beside.start('a'); beside.start('b'); beside.start('c');
  time = 80;
  assert.deepEqual(beside.end('b'), { mean: 2, full: 2, share: 1 });
  time = 100;
  assert.deepEqual(beside.end('a'), { mean: 1.8, full: 2, share: .8 });
  time = 180;
  assert.deepEqual(beside.end('c'), { mean: 1, full: 2, share: .444 });
});

test('one at a time, every session has equal company', () => {
  let time = 0;
  const beside = follow(1, () => time);
  beside.start('a');
  time = 5;
  assert.equal(beside.end('a').share, 1);
});

test('a session from an old log is still timed, and one from a narrower run is not', () => {
  const rows = [{}, { company: { full: 3, share: .9 } }, { company: { full: 3, share: .89 } }, { company: { full: 0, share: 1 } }];
  assert.deepEqual(rows.map(comparable(rows)), [true, true, false, false]);
});

test('a campaign saves the company of each session, and why the last command ended', async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'company-')), folder = path.join(root, 'c');
  t.after(() => fs.rmSync(root, { recursive: true }));
  t.mock.method(os, 'freemem', () => 4 * 2 ** 30);
  const rows = ['a', 'b', 'c'].map(arm => ({ id: arm + '.t.1', task: 't', arm, pass: 1 }));
  const launch = async (kit, { row, out, record }) => {
    const paid = { tokens: 1, tokensPartial: false, usd: 1, exit: 0, invalid: null };
    record(paid);
    await new Promise(resolve => setTimeout(resolve, 60));
    fs.writeFileSync(path.join(out, 'run.json'), JSON.stringify({ ...row, ...paid, seconds: 1 }));
  };
  const job = first => ({ folder, campaign: { name: 'c', rows }, arms: { a: 'a', b: 'b', c: 'c' }, options: { width: '2', client: 'claude', first }, launch, prepare: () => ({}) });
  const status = () => JSON.parse(fs.readFileSync(path.join(folder, 'status.json'), 'utf8'));
  await dispatch(job('a'));
  assert.deepEqual([load(path.join(folder, 'a.t.1')).share, status()], [0, { stop: null, first: 'a' }]);
  await dispatch(job());
  assert.deepEqual(status(), { stop: null, first: null });
  for (const id of ['b.t.1', 'c.t.1']) assert.ok(load(path.join(folder, id)).share > 0, id);
});
