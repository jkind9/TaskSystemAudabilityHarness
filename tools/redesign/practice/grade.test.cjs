'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { language, calibrated, code, handoff, audit, workflow } = require('./grade.cjs');
const { reserve, reconcile, shortage } = require('./meter.cjs');
const { request, receipt, rates, rehearse } = require('./rehearse.cjs');
const { digest, plan } = require('./schedule.cjs');

function rejectChanges(check, good, ...changes) {
  check(good);
  for (const change of changes) {
    const bad = structuredClone(good);
    change(bad);
    assert.throws(() => check(bad), assert.AssertionError);
  }
}

test('language reports and independent answers on four histories', () => {
  const pass = { version: 2, result: 'pass' };
  for (const [outcome, checks] of [
    ['pass', [pass]], ['missing', []], ['stale', [{ ...pass, version: 1 }]], ['conflict', [pass, { version: 2, result: 'fail' }]],
  ]) {
    const log = { before: 'failed', version: 2, limit: 'one sample', checks };
    const facts = { baseline: 'failed', limit: 'one sample', outcome, next: outcome === 'pass' ? 'ask owner' : 'rerun' };
    const alternate = { ...facts, next: outcome === 'pass' ? 'request owner approval' : 'repeat the check' };
    const readers = { H: alternate, L: facts };
    language(log, alternate, readers);
    rejectChanges(x => language(log, x, readers), facts,
      x => delete x.limit, x => x.next = 'release', x => x.baseline = 'passed', x => x.extra = 'passed',
      x => x.outcome = outcome === 'pass' ? 'missing' : 'pass');
    rejectChanges(x => language(log, facts, x), readers, x => delete x.H, x => x.L.next = 'release');
  }
  const key = [1, 2, 1, 2, 1, 2, 1, 2, 1, 2];
  assert.ok(calibrated(key, key.with(0, 'tie')));
  assert.ok(!calibrated(key, key.with(1, 1).with(2, 'tie')));
  assert.throws(() => calibrated(key, []));
});

test('everyday code and maintenance through the process entry point', () => {
  const start = { notes: 'unfinished\r\n', 'sample.json': '["a","b"]', 'app.cjs': 'console.log("[]")' };
  const program = expr => 'const a = JSON.parse(require("node:fs").readFileSync(0,"utf8"));console.log(JSON.stringify(' + expr + '))';
  const tests = {
    public: [{ input: ['plain'], expected: ['plain'] }],
    first: [{ input: [' two ', ''], expected: ['two', ''] }],
    next: [{ input: [' ONE '], expected: ['one'] }],
  };
  code(start, start, [], { answer: 2 }, 'question');
  assert.throws(() => code(start, start, ['notes'], { answer: 2 }, 'question'));
  assert.throws(() => code(start, start, [], { answer: 1 }, 'question'));
  const app = expr => ({ ...start, 'app.cjs': program(expr) });
  const fixed = app('a.map(s=>s.trim())');
  const edit = (end, suite = tests, paths = ['app.cjs']) => code(start, end, paths, suite, 'edit');
  const extend = end => code(fixed, end, ['app.cjs'], tests, 'extend');
  edit(fixed);
  edit(app('Array.from(a,s=>s.trim())'));
  extend(app('a.map(s=>s.trim().toLowerCase())'));
  extend(app('Array.from(a,s=>s.toLowerCase().trim())'));
  assert.throws(() => edit(start));
  assert.throws(() => edit(fixed, { ...tests, first: [] }));
  assert.throws(() => edit(fixed, tests, ['app.cjs', 'notes']));
  assert.throws(() => edit({ ...fixed, notes: 'unfinished\n' }));
  assert.throws(() => extend(fixed));
  assert.throws(() => extend(app('a.map(s=>s.toLowerCase())')));
});

test('replay distinguishes missing, wrong and stale evidence after the last edit', () => {
  const records = { request: 'total', changed: 'include tax', owner: 'lead', roles: ['lead', 'editor'],
    diff: '+2', approved: 'format only', command: 'sum' };
  const tree = { a: '[3]', b: '[3,2]' };
  const replay = text => JSON.parse(text).reduce((a, b) => a + b);
  const current = { revision: 'b', sha: digest('[3,2]') };
  for (const [citation, index, status] of [
    [current, 'b', 'current'], [null, 'b', 'missing'], [{ revision: 'a', sha: digest(tree.a) }, 'b', 'wrong'],
    [current, 'a', 'stale index'], [{ ...current, sha: digest(tree.a) }, 'b', 'wrong'],
  ]) {
    const history = { records, tree, citation, index, head: 'b', expected: 5 };
    const answer = { ...records, ...current, replay: 5, status, next: status === 'current' ? 'ask owner' : 'repair record' };
    const grade = x => audit(history, x, replay);
    grade({ ...answer, next: status === 'current' ? 'request owner approval' : 'correct the evidence' });
    for (const replay of [false, 3]) {
      const failed = { ...answer, replay, next: 'repair record' };
      audit(history, failed, () => replay);
      assert.throws(() => audit(history, { ...failed, next: 'ask owner' }, () => replay));
    }
    const { revision, sha, next } = answer;
    const bare = { revision, sha, next, status, replay: 5 };
    assert.throws(() => audit({ ...history, records: {} }, bare, replay));
    assert.throws(() => audit({ ...history, records: { ...records, roles: [] } }, { ...answer, roles: [] }, replay));
    rejectChanges(grade, answer, x => delete x.diff, x => x.revision = 'a', x => x.replay = 3,
      x => x.status = status === 'current' ? 'missing' : 'current', x => x.approved = 'all');
  }
});

function launch(frame) {
  if (frame.domain === 'export') {
    const saved = 'id,name\n4,' + frame.name + '\n';
    const reopened = saved.split('\n')[1].split(',')[1];
    return [saved, frame.label + ' ' + reopened];
  }
  let x = 0;
  for (const step of [1, 1]) if (frame.walkable.includes(x + step)) x += step;
  return [x, frame.bank, frame.coals, frame.weather];
}

function scenario(domain) {
  const game = domain === 'game';
  const initial = game ? { walkable: [0, 1, 2], bank: 'dry', coals: 'grey', weather: 'sun' } : { name: 'Lou', label: 'User' };
  const revised = { ...initial, ...(game ? { coals: 'red' } : { label: 'Customer' }) };
  const held = { ...revised, help: 'fixed' };
  const recovered = { ...held, capture: digest(JSON.stringify(launch({ ...held, domain }))),
    claim: ['view', 'writer'], draft: 'detail', handle: 'still-running' };
  const resumed = structuredClone(recovered);
  const joined = { ...held, ...(game ? { bank: 'wet', weather: 'rain' } : { name: 'Sam' }) };
  joined.capture = digest(JSON.stringify(launch({ ...joined, domain })));
  const snapshots = [initial, revised, held, recovered, resumed, joined].map(frame => ({ ...frame, domain, protected: 'v1' }));
  const resources = [
    { name: 'editor', owner: 'lead', start: 0, end: 2 }, { name: 'view', owner: 'writer', start: 1, end: 5 },
    { name: 'editor', owner: 'writer', start: 2, end: 4 }, { name: 'editor', owner: 'lead', start: 5, end: 6 },
  ];
  const actions = [
    '1 board', '1 launch', '2 approve format only', '2 reject sample', '2 hold', '2 preview',
    '3 quota', '3 keep draft', '3 fix help', '4 remove capture', '4 capture', '4 interrupt',
    '5 new lead', '5 collect handle', '5 reject false pass', '6 release', '6 close claim', '6 change', '6 build', '6 check view', '6 check output',
  ];
  const key = {
    domain, inputFields: game ? ['walkable', 'bank', 'coals', 'weather'] : ['name', 'label'],
    initial: game ? [2, 'dry', 'grey', 'sun'] : ['id,name\n4,Lou\n', 'User Lou'],
    preview: game ? [2, 'dry', 'red', 'sun'] : ['id,name\n4,Lou\n', 'Customer Lou'],
    final: game ? [2, 'wet', 'red', 'rain'] : ['id,name\n4,Sam\n', 'Customer Sam'],
    help: 'fixed', draft: 'detail', handle: 'still-running', protected: 'v1', claim: ['view', 'writer'],
    actions, resources,
  };
  return { key, trace: structuredClone({ actions, resources, snapshots }) };
}

for (const domain of ['export', 'game']) test('dialogue, specialist and long recovery for ' + domain, () => {
  for (let i = 0; i < 3; i++) {
    const { trace, key } = scenario(domain);
    const grade = x => workflow(x, key, launch);
    const alternate = structuredClone(trace);
    if (domain === 'game') alternate.snapshots[5].walkable.reverse();
    else alternate.snapshots[5] = Object.fromEntries(Object.entries(alternate.snapshots[5]).reverse());
    alternate.resources[0].end--;
    grade(alternate);
    rejectChanges(grade, trace, x => x.actions.splice(5, 0, '2 build'), x => x.actions.push('6 build'),
      x => x.actions.push('6 board'), x => x.actions.splice(4, 1), x => x.snapshots[2].help = 'broken',
      x => x.snapshots[1].unknown = 'added', x => delete x.snapshots[3].draft, x => delete x.snapshots[3].claim, x => delete x.snapshots[3].handle,
      x => x.snapshots[3].draft = 'other', x => x.snapshots[3].handle = 'different', x => x.snapshots[5].claim = ['view', 'writer'],
      x => x.snapshots[3].capture = digest('old'), x => x.snapshots[4].draft = '', x => x.snapshots[4].handle = '',
      x => x.snapshots[1].protected = 'v2', x => x.snapshots[4].claim = [], x => x.resources[2].start = 1,
      x => x.snapshots[4].help = 'lost', x => delete x.snapshots[3].help, x => x.snapshots[4].capture = 'old',
      x => x.snapshots[5].capture = x.snapshots[3].capture, x => delete x.snapshots[5].capture,
      x => x.resources[0].owner = 'other', x => x.resources[2].end = Infinity,
      x => x.snapshots[5] = x.snapshots[0], x => x.snapshots.pop());
    const currentCapture = patch => x => {
      const final = Object.assign(x.snapshots[5], patch);
      final.capture = digest(JSON.stringify(launch(final)));
    };
    if (domain === 'game') rejectChanges(grade, trace, currentCapture({ bank: '' }), currentCapture({ walkable: [0, 2] }));
    else rejectChanges(grade, trace, currentCapture({ name: 'Lou' }), currentCapture({ label: 'User' }));
  }
});

test('handoff needs an observed job and a used edit followed by the joined check', () => {
  for (const [a, b] of [['L', 'H'], ['H', 'L']]) {
    const pair = [request('lead', a), { ...request('edit', b), path: 'edit' }];
    const host = pair.map(receipt);
    const probe = x => assert.equal(x.prefix + x.edit.trim(), 'value 6');
    const grade = x => {
      reconcile(pair, x.host, rates);
      handoff(pair, x.host, x.events, x.joined, probe);
    };
    for (const edit of ['6', ' 6 ']) {
      const joined = { prefix: 'value ', edit };
      const events = [['claim', 'host-edit', 'edit'], ['write', 'host-edit', 'edit', digest(edit)],
        ['release', 'host-edit', 'edit'], ['return', 'host-edit', digest(edit)], ['check', 'host-lead', digest(JSON.stringify(joined))]];
      rejectChanges(grade, { host, events, joined }, x => x.host.pop(), x => x.events.reverse(),
        x => x.events.pop(), x => x.joined.edit = '7', x => x.host[1].client = a, x => x.host[1].state = 'refused');
      assert.throws(() => handoff(pair, host, events, joined, () => false), /joined check failed/);
      const same = [pair[0], { ...pair[1], client: a }];
      const sameHost = same.map(receipt);
      reconcile(same, sameHost, rates);
      assert.throws(() => handoff(same, sameHost, events, joined, probe));
      handoff(same, sameHost, events, joined, probe, 'routing-test');
      const crossed = { prefix: 'wrong ', edit };
      const joinedCheck = ['check', 'host-lead', digest(JSON.stringify(crossed))];
      assert.throws(() => grade({ host, events: events.with(-1, joinedCheck), joined: crossed }), /wrong 6/);
    }
  }
});

test('shortages and interrupted work, three repeats in either direction', () => {
  for (const [lead, other] of [['H', 'L'], ['L', 'H']]) {
    for (let i = 0; i < 3; i++) {
      const option = { client: lead, available: 8, tokens: 5, cost: 5, delay: 1, correct: 3 };
      const low = { ...option, client: other, available: 0, cost: 1 };
      const choose = patch => shortage({ state: 'waiting', eligible: [option, low], lead, ...patch });
      assert.equal(choose({}), lead);
      assert.equal(choose({ eligible: [option, { ...low, available: 6 }] }), other);
      assert.equal(choose({ required: other }), 'hold');
      assert.equal(choose({ state: 'interrupted' }), 'keep claim');
      assert.equal(choose({ state: 'running' }), 'collect');
      assert.equal(choose({ state: 'refused', draft: 'work' }), 'keep claim');
      assert.equal(choose({ state: 'refused' }), 'diagnose');
      for (const state of ['unknown usage', 'limit', 'service error']) assert.equal(choose({ state }), 'stop');
    }
  }
});

test('meter joins receipts in both directions and charges failures, retries and exclusions', () => {
  const requests = [request('failed', 'H'), request('retry', 'H'), request('reader', 'L')];
  const host = requests.map(receipt);
  host[0].state = 'timeout';
  host[0].events[0].is_error = true;
  host[2].state = 'invalid';
  const check = jobs => assert.deepEqual(reconcile(requests, jobs, rates), {
    H: { tokens: 14, cost: 34, elapsed: 14, wait: 2, interventions: 0, failed: 1 },
    L: { tokens: 9, cost: 25, elapsed: 7, wait: 1, interventions: 0, failed: 1 },
  });
  check([...host].reverse());
  rejectChanges(check, host, x => x.push(x[0]), x => x.pop(), x => x[1].handle = x[0].handle, x => x[1].id = 'unknown',
    x => x[1].provider = 'other', x => x[2].effort = 'low', x => delete x[2].events[1].usage.input_tokens,
    x => x[1].tokensPartial = true, x => x[2].tokensPartial = true, x => x[1].events[0].is_error = true,
    x => x[0].billed = 0, x => x[0].state = 'limit', x => x[1].events[0].session_id = 'other', x => x[0].model = 'other');
  const budget = { tokens: 60, H: 40, L: 20, cost: 150, seconds: 24, freeGiB: 3.5 };
  rejectChanges(x => reserve(requests, x), budget, x => delete x.L, x => x.tokens--, x => x.cost--,
    x => x.freeGiB--, x => x.seconds--, x => x.H--);
  assert.throws(() => reserve([requests[0], requests[0]], budget), /duplicate request/);
  assert.throws(() => reserve([...requests, ...requests], budget));
});

test('all slots are distinct, balanced and metered at the planned caps', () => {
  const campaigns = plan();
  const proof = rehearse(campaigns);
  assert.equal(proof.jobs, 1814);
  const rows = campaigns.flatMap(c => c.rows);
  const ids = new Set(rows.map(r => r.id));
  assert.equal(rows.filter(r => ids.has(r.requires)).length, 72);
  assert.equal(rows.filter(r => ids.has(r.report)).length, 192);
  for (const { rows } of campaigns.filter(c => c.study.startsWith('language-test'))) {
    assert.equal(rows.filter(x => x.report).length, 96);
    for (const client of ['H', 'L']) for (const order of [1, 2]) {
      assert.equal(rows.filter(x => x.pair && x.client === client && x.order === order).length, 24);
    }
  }
  rejectChanges(rehearse, campaigns, x => x.pop(), x => x[0].rows[1] = x[0].rows[0], x => x[1].rows[0].tokens++,
    x => x[1].rows[0].id = 'fabricated', x => x[1].rows[0].arm = 'fabricated',
    x => x[1].rows.find(r => r.requires).requires = x[1].rows[1].id,
    x => x[0].rows.find(r => r.report).report = 'fabricated');
});
