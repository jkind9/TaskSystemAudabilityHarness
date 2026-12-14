'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { CLI, env, repo, writeGoal, ok, measured } = require('./queue-fixture.js');
function worker(root, model, id = 'W') {
  return (...args) => spawnSync(process.execPath, [CLI, ...args], { cwd: root, encoding: 'utf8',
    env: { ...env, CLAUDE_CODE_SESSION_ID: id, HARNESS_MODEL: model }, windowsHide: true });
}

test('an ordinary model request stays with the task across restarts and adoption', t => {
  const root = repo(t), other = worker(root, 'other');
  const start = ['begin', 'Tax', '--files', 'a.py', '--model', 'model-v1'];
  assert.match(worker(root)(...start).stderr, /HARNESS_MODEL/);
  assert.match(other(...start).stderr, /requires model-v1/);
  const begun = ok(worker(root, 'model-v1')(...start));
  assert.match(begun, /model-v1/);
  assert.match(worker(root, 'other', 'new')('adopt', '00').stderr, /requires model-v1/);
  assert.match(other('finish', '--checked', 'node verify -> passed').stderr, /requires model-v1/);
  ok(worker(root, 'model-v1', 'new')('adopt', '00'));
  ok(worker(root, 'model-v1', 'new')('finish', '--checked', 'node verify -> passed'));
  const saved = fs.readFileSync(path.join(root, 'task_list/done/00_tax.md'), 'utf8');
  assert.match(saved, /^model: model-v1$/m);
  assert.match(saved, /provider execution unverified/);
});

test('a queue label cannot override a different worker identity at claim or finish', t => {
  const root = repo(t), right = worker(root, 'review-v1'), wrong = worker(root, 'other');
  writeGoal(root);
  ok(right('queue', 'add', 'Review', '--id', 'review', '--model', 'review-v1'));
  const claim = ['begin', '--from', 'review', '--model', 'review-v1', '--files', 'out.json'];
  assert.notEqual(wrong('next', 'review', '--model', 'review-v1').status, 0);
  assert.match(wrong(...claim).stderr, /requires review-v1/);
  ok(right(...claim));
  const finish = ['finish', '--item', 'review', '--checked', 'node verify -> passed', ...measured(root)];
  assert.notEqual(wrong(...finish).status, 0);
  ok(right(...finish));
  const row = JSON.parse(fs.readFileSync(path.join(root, 'task_list/results.jsonl')));
  assert.equal(row.requestedModel, 'review-v1');
  assert.equal(row.workerModel, 'review-v1');
  assert.equal(row.executionVerified, false);
});

function sample() {
  const now = Math.floor(Date.now() / 1000);
  const account = { observed: now, session: { reset: now + 100, left: 5 }, week: { reset: now + 1000, left: 8 } };
  const model = { id: 'mid-v2', account: 'shared', provider: 'local', role: 'review', effort: 'low',
    access: 'read', tools: ['test'], launchable: true, context: 1000, seconds: 20,
    unit: 'points', cost: 3, required: 5, evidence: { source: 'independent', at: now, expires: now + 60,
      id: 'mid-v2', role: 'review', effort: 'low', quality: 0.92, critical: 0 } };
  const variants = ['small-v1', 'large-v1'].map(id => ({ ...model, id, evidence: { ...model.evidence, id } }));
  variants[0].cost = 1;
  variants[0].evidence.quality = 0.75;
  variants[1].cost = 4;
  return { target: 'review', role: 'review', effort: 'low', access: 'read', provider: 'local',
    tools: ['test'], context: 900, deadline: 30, unit: 'points', maxCost: 4, minQuality: 0.9,
    approved: ['mid-v2', 'small-v1', 'large-v1'], accounts: { shared: account }, candidates: [model, ...variants] };
}

test('offline recommendations respect a stage pin and never start an item or spend an allowance', t => {
  const root = repo(t), run = worker(root);
  writeGoal(root);
  const packet = sample(), file = path.join(root, 'inputs.json');
  const save = () => fs.writeFileSync(file, JSON.stringify(packet));
  save();
  ok(run('queue', 'add', 'Review', '--id', 'review', '--model', 'large-v1'));
  assert.match(ok(run('begin', 'review', '--recommend', file)), /Recommendation only.*mid-v2/);
  assert.match(run('begin', 'other', '--recommend', file).stderr, /different task/);
  const ask = () => run('next', 'review', '--recommend', file);
  assert.match(ok(ask()), /Recommendation only.*large-v1/);
  assert.deepEqual(JSON.parse(fs.readFileSync(file)), packet);
  assert.match(ok(run('queue')), /review.*queued/);
  assert.equal(fs.existsSync(path.join(root, 'task_list/open/00_review.md')), false);
  packet.accounts.shared.week.left = 4;
  save();
  assert.match(ask().stderr, /allowance/i);
  ok(run('queue', 'pause', 'Still waiting'));
  assert.match(ok(ask()), /Still waiting/);
});

test('the lowest comparable cost wins only after every eligibility check', () => {
  const { recommend } = require('../model-route.js');
  const data = sample(), now = data.accounts.shared.observed;
  assert.equal(recommend(data, undefined, now).id, 'mid-v2');
  const reject = edit => {
    const trial = structuredClone(data);
    edit(trial.candidates[0], trial);
    assert.throws(() => recommend(trial, 'mid-v2', now));
  };
  reject(m => m.evidence.critical++);
  reject(m => m.evidence.at++);
  reject(m => m.evidence.role = 'coding');
  reject(m => m.access = 'write');
  reject(m => m.launchable = false);
  reject(m => m.cost = null);
  reject(m => m.unit = 'money');
  reject(m => m.context = 10);
  reject(m => m.seconds = 80);
  reject((m, d) => d.minQuality = null);
  reject((m, d) => d.approved = []);
  reject(m => m.account = 'absent');
  reject(m => m.tools = []);
  reject((m, d) => d.accounts.shared.observed -= 300);
  reject((m, d) => d.accounts.shared.session.reset = now);
  reject((m, d) => d.candidates.push(m));
});
