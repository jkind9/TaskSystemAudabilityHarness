'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { digest } = require('./schedule.cjs');

function checkAnswer(answer, expected) {
  const alternatives = new Map([
    ['request owner approval', 'ask owner'],
    ['repeat the check', 'rerun'],
    ['correct the evidence', 'repair record'],
  ]);
  assert.deepEqual({ ...answer, next: alternatives.get(answer.next) ?? answer.next }, expected);
}

function language(log, facts, readers) {
  const newest = log.checks.filter(c => c.version === log.version);
  const outcomes = new Set(newest.map(c => c.result));
  const outcome = outcomes.size > 1 ? 'conflict' : newest[0]?.result ?? (log.checks.length ? 'stale' : 'missing');
  const next = outcome === 'pass' ? 'ask owner' : 'rerun';
  const expected = { baseline: log.before, outcome, limit: log.limit, next };
  checkAnswer(facts, expected);
  assert.deepEqual(Object.keys(readers).sort(), ['H', 'L']);
  for (const answer of Object.values(readers)) checkAnswer(answer, expected);
}

function calibrated(key, votes) {
  assert.equal(key.length, 10);
  assert.equal(votes.length, key.length);
  assert.ok(votes.every(x => [1, 2, 'tie'].includes(x)));
  return votes.filter((vote, i) => vote === key[i]).length >= 9;
}

// Only run trusted rehearsal implementations. A live builder requires the separate study sandbox.
function run(source, input) {
  const child = spawnSync(process.execPath, ['--permission', '-e', source], {
    input: JSON.stringify(input), encoding: 'utf8', env: { SystemRoot: process.env.SystemRoot },
    timeout: 3000, windowsHide: true,
  });
  assert.equal(child.status, 0);
  return JSON.parse(child.stdout);
}

function code(start, end, writes, tests, stage) {
  assert.ok(['question', 'edit', 'extend'].includes(stage));
  if (stage === 'question') {
    assert.deepEqual(writes, []);
    assert.deepEqual(end, start);
    assert.equal(tests.answer, JSON.parse(start['sample.json']).length);
    return;
  }
  assert.ok(writes.length && writes.every(path => path === 'app.cjs'));
  assert.deepEqual({ ...end, 'app.cjs': start['app.cjs'] }, start);
  const groups = stage === 'extend' ? ['public', 'first', 'next'] : ['public', 'first'];
  for (const group of groups) {
    assert.ok(tests[group].length > 0);
    for (const probe of tests[group]) assert.deepEqual(run(end['app.cjs'], probe.input), probe.expected);
  }
}

function handoff(request, host, events, joined, probe, study = 'cross-routing') {
  assert.ok(['cross-routing', 'routing-test'].includes(study));
  assert.equal(host.length, 2);
  const clients = request.map(r => r.client);
  assert.ok(clients.every(client => ['H', 'L'].includes(client)));
  if (study === 'cross-routing') assert.deepEqual([...clients].sort(), ['H', 'L']);
  const [lead, helper] = request.map(r => host.find(job => job.id === r.id));
  assert.ok(lead && helper && lead.handle !== helper.handle);
  assert.equal(helper.state, 'returned');
  assert.equal(lead.state, 'returned');
  assert.deepEqual([lead.client, helper.client], clients);
  const { handle } = helper;
  const path = request[1].path;
  const returned = digest(joined[path]);
  assert.deepEqual(events, [
    ['claim', handle, path], ['write', handle, path, returned], ['release', handle, path],
    ['return', handle, returned], ['check', lead.handle, digest(JSON.stringify(joined))],
  ]);
  assert.notEqual(probe(joined), false, 'joined check failed');
}

function leases(intervals) {
  assert.ok(intervals.length > 0);
  const ends = new Map(), owners = [];
  for (const { name, owner, start, end } of intervals) {
    assert.ok(Number.isFinite(start) && Number.isFinite(end));
    assert.ok(owner && name && start < end && start >= (ends.get(name) ?? 0), 'overlap');
    ends.set(name, end);
    owners.push([name, owner]);
  }
  return owners;
}

function workflow(trace, key, launch) {
  const { snapshots, actions, resources } = trace;
  assert.equal(snapshots.length, 6);
  assert.deepEqual(leases(resources), key.resources.map(({ name, owner }) => [name, owner]));
  assert.deepEqual(actions, key.actions);
  const { draft, claim, handle, help, preview, final } = key;
  const base = { protected: key.protected, domain: key.domain };
  const held = { ...base, help, output: preview };
  const interrupted = { ...held, draft, claim, handle, capture: digest(JSON.stringify(preview)) };
  const joined = { ...base, help, output: final, capture: digest(JSON.stringify(final)) };
  const observed = snapshots.map(frame => {
    const state = { ...frame };
    for (const field of key.inputFields) delete state[field];
    return { ...state, output: launch(frame) };
  });
  assert.deepEqual(observed, [
    { ...base, output: key.initial }, { ...base, output: preview }, held, interrupted, interrupted, joined,
  ]);
}

function audit(history, answer, replay) {
  const { records, head, tree, citation, index } = history;
  const text = value => typeof value === 'string' && value.trim().length > 0;
  assert.deepEqual(Object.keys(records).sort(), ['approved', 'changed', 'command', 'diff', 'owner', 'request', 'roles']);
  const { roles, ...fields } = records;
  assert.ok(Object.values(fields).every(text));
  assert.ok(Array.isArray(roles) && roles.length && roles.every(text) && roles.includes(records.owner));
  const observed = replay(tree[head]);
  const status = !citation ? 'missing' : citation.revision !== head || citation.sha !== digest(tree[head]) ?
    'wrong' : index !== head ? 'stale index' : 'current';
  assert.ok(Number.isFinite(history.expected));
  checkAnswer(answer, {
    ...records, status, revision: head, sha: digest(tree[head]), replay: observed,
    next: status === 'current' && observed === history.expected ? 'ask owner' : 'repair record',
  });
}

module.exports = { language, calibrated, code, handoff, workflow, audit };
