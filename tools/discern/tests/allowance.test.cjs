'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { check, high } = require('../allowance.cjs');
const { run } = require('../run.cjs');
const worker = require('../worker.cjs');

const now = Date.parse('2026-12-30T12:00:00Z'), minutes = n => now - n * 60000;

function pc(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'allowance-')), store = path.join(home, 'store');
  t.after(() => fs.rmSync(home, { recursive: true }));
  const client = (at, five, week, { account = 'a', limits = [] } = {}) => fs.writeFileSync(path.join(home, '.claude.json'), JSON.stringify({ oauthAccount: { accountUuid: 'a' },
    cachedUsageUtilization: { fetchedAtMs: at, accountUuid: account, utilization: { limits: [{ kind: 'session', percent: five }, { kind: 'weekly_all', percent: week }, ...limits] } } }));
  const session = (name, at, five, week) => {
    const dir = path.join(store, 'coding/campaigns', name, 'stock.x.1');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'events.jsonl'), '{"type":"system"}\n' + JSON.stringify({ type: 'rate_limit_event', receivedAt: new Date(at).toISOString(),
      rate_limit_info: { unifiedWindows: { five_hour: { utilization: five }, seven_day: { utilization: week } } } }) + '\n{"unifiedWindows" cut');
  };
  return { home, store, client, session, ask: (model = 'haiku') => check(model, { home, store, now }) };
}

test('a fresh reading with room starts, and a full one does not', t => {
  const { client, ask } = pc(t);
  client(minutes(5), 50, 80);
  assert.equal(ask().ok, true);
  client(minutes(5), 51, 10);
  assert.match(ask().text, /51% of five hours.*starts only at/);
  client(minutes(5), 10, 81);
  assert.equal(ask().ok, false);
});

test('a missing, old, future, partial or foreign reading refuses', t => {
  const { client, ask } = pc(t);
  assert.match(ask().text, /No usage reading/);
  for (const at of [minutes(31), minutes(-5)]) { client(at, 1, 1); assert.match(ask().text, /not within the last 30/); }
  for (const five of [null, '3', undefined]) { client(minutes(1), five, 1); assert.match(ask().text, /incomplete/); }
  client(minutes(1), 1, 1, { account: 'b' });
  assert.match(ask().text, /No usage reading/);
});

test('a weekly limit counts only for the model it belongs to', t => {
  const { client, ask } = pc(t);
  client(minutes(1), 1, 1, { limits: [{ kind: 'weekly_scoped', percent: 95, scope: { model: { display_name: 'Sonnet' } } }] });
  assert.deepEqual([ask('haiku').ok, ask('sonnet').ok], [true, false]);
});

test('the newest reading decides, in either direction, and a cut log line is skipped', t => {
  const { client, session, ask } = pc(t);
  client(minutes(20), 1, 1);
  session('old', minutes(25), 0.99, 0.99);
  assert.equal(ask().ok, true);
  session('new', minutes(2), 0.9, 0.1);
  assert.match(ask().text, /90% of five hours and 10%.*session's log/);
  client(minutes(1), 2, 2);
  assert.equal(ask().ok, true);
});

test('a real launch without a reading creates nothing', async t => {
  const { home } = pc(t), root = path.join(home, 'root');
  t.mock.method(os, 'homedir', () => home);
  t.mock.method(worker, 'resolve', name => name);
  t.mock.method(require('../allowance.cjs'), 'check', () => ({ ok: false, text: 'none' }));
  fs.mkdirSync(root);
  fs.writeFileSync(path.join(root, 'index.json'), JSON.stringify({ tasks: [{ id: 'a', pool: 'practice' }] }));
  await assert.rejects(run('long', { arms: 'stock,b', model: 'haiku', client: 'claude', cap: '1', width: '1' }, { root, prepare: assert.fail }), /Not started\. none/);
  assert.equal(fs.existsSync(path.join(root, 'campaigns')), false);
});

/** The figures a benchmark session logged five minutes ago. */
function logged(store, five, week, resetsAt) {
  const dir = path.join(store, 'campaigns/trial/stock.x.1');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'events.jsonl'), JSON.stringify({ type: 'rate_limit_event', receivedAt: new Date(minutes(5)).toISOString(),
    rate_limit_info: { unifiedWindows: { five_hour: { utilization: five, resetsAt }, seven_day: { utilization: week } } } }));
}

test('a running campaign holds near the limit, and a window that has reset is ignored', t => {
  const { home, store } = pc(t);
  for (const [five, week, reset, stops] of [[.85, .1, 60, false], [.86, .1, 60, true], [.99, .1, -60, false], [.1, .9, -60, true]]) {
    logged(store, five, week, now / 1000 + reset);
    assert.equal(Boolean(high('haiku', { home, store, now })), stops, five + ' ' + week);
  }
});

test('a running campaign holds when its figures are missing or old', t => {
  const { home, store } = pc(t), held = () => high('haiku', { home, store, now });
  assert.match(held(), /No usage reading/);
  for (const [five, week] of [[undefined, .1], [.1, undefined], [null, null]]) { logged(store, five, week, now / 1000 + 60); assert.match(held(), /incomplete/); }
  logged(store, .1, .1, now / 1000 + 60);
  assert.equal(held(), null);
  assert.match(high('haiku', { home, store, now: now + 56 * 60000 }), /not within the last 60/);
});

test('a newer benchmark log does not hide a separate Sonnet limit', t => {
  const { home, store, client } = pc(t), at = { home, store, now }, own = percent => ({ limits: [{ kind: 'weekly_scoped', percent, scope: { model: { display_name: 'Sonnet' } } }] });
  logged(store, .1, .1, now / 1000 + 60);
  assert.deepEqual([check('haiku', at).ok, check('sonnet', at).ok], [true, false], 'no /usage reply');
  client(minutes(60), 1, 1, own(95));
  assert.deepEqual([check('haiku', at).ok, check('sonnet', at).ok, Boolean(high('sonnet', at))], [true, false, true]);
  client(minutes(60), 1, 1, own(20));
  assert.deepEqual([check('sonnet', at).ok, high('sonnet', at)], [true, null]);
  client(minutes(60 * 25), 1, 1, own(20));
  assert.match(check('sonnet', at).text, /weekly limit of its own/);
});
