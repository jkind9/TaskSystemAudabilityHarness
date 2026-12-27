'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { test } = require('node:test');
const { as, env, repo, ok, writeGoal, measured, CLI } =
  require(path.resolve(process.argv[2] || 'private/lab-7-flows', 'harness/task-system/tests/queue-fixture.js'));

function load(t, name) {
  const root = repo(t);
  writeGoal(root);
  const file = path.join(__dirname, name + '.json');
  const apply = input => execFileSync(process.execPath, [path.join(path.dirname(CLI), 'add-flow.js'), input],
    { cwd: root, env: { ...env, CLAUDE_CODE_SESSION_ID: 'runner' } });
  const steps = require(file);
  if (process.argv[2]) {
    const partial = path.join(root, 'partial.json');
    fs.writeFileSync(partial, JSON.stringify(steps.slice(0, 1)));
    apply(partial);
  }
  apply(file);
  const items = fs.readdirSync(path.join(root, 'task_list/queue')).filter(name => name.endsWith('.md') && name !== 'GOAL.md');
  assert.deepEqual(items.sort(), steps.map(step => step.id + '.md').sort());
  for (const { id, model, after } of steps) {
    const lines = fs.readFileSync(path.join(root, 'task_list/queue', id + '.md'), 'utf8').split(/\r?\n/);
    assert.ok(lines.includes('model: ' + model), lines.slice(0, 10).join('\n'));
    assert.ok(lines.includes('waits_on: ' + (after || '')));
  }
  return { root, steps };
}

for (const name of ['research', 'build']) test(name, t => load(t, name));

function actions(reviews, agreed) {
  return [...new Set(agreed)].map(key => {
    const sources = Object.keys(reviews).filter(id => reviews[id].includes(key));
    assert.ok(sources.length);
    return { key, sources };
  });
}

test('review and act', t => {
  const { root, steps } = load(t, 'review');
  const run = (...args) => ok(as(root, 'runner', ...args));
  function work({ id, model }, result) {
    const file = id + '.json';
    run('begin', '--from', id, '--model', model, '--files', file);
    const flags = result ? measured(root, file, result) : ['--verdict', 'failed'];
    run('finish', '--item', id, ...flags, '--checked', 'script -> ' + id,
      '--summary', result ? 'Saved one result.' : 'Worker stopped.', '--left', 'none', '--commit', id);
    if (result) return JSON.parse(fs.readFileSync(path.join(root, file)));
  }
  const prompts = work(steps[0], steps.slice(1, 4).map(step => step.title));
  const reviews = {};
  const responses = { 'Check the totals': ['sum'], 'Check the units': ['sum', 'unit', 'other'] };
  for (const [i, step] of steps.slice(1, 4).entries()) {
    const answer = work(step, responses[prompts[i]]);
    if (answer) reviews[step.id] = answer;
  }
  assert.deepEqual(actions(reviews, []), []);
  assert.throws(() => actions(reviews, ['unknown']));
  const list = work(steps[4], actions(reviews, ['sum', 'unit', 'sum']));
  assert.deepEqual(list, [{ key: 'sum', sources: ['first', 'third'] }, { key: 'unit', sources: ['third'] }]);
  for (const action of list) {
    run('queue', 'add', 'Fix ' + action.key + ' from ' + action.sources.join(' and '),
      '--id', action.key, '--model', 'luna', '--waits-on', 'merge:result');
    work({ id: action.key, model: 'luna' }, action);
  }
  assert.match(run('next'), /No item is ready/);
  console.log('first sum | second failed | third sum unit other | actions', JSON.stringify(list));
});

test('recount the saved reviews', () => {
  const file = path.resolve(__dirname, '../../../kept-data/redesign/7-flows/results.txt');
  const rows = fs.readFileSync(file, 'utf8').trim().split(/\r?\n/).slice(1);
  const groups = new Map();
  const alarms = [0, 0];
  let tokens = 0;
  for (const row of rows) {
    const [task, weak, alarm, cost] = row.split(' ').map(Number);
    const key = task + '-' + weak;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(alarm);
    alarms[weak] += alarm;
    tokens += cost;
  }
  const repeats = [...groups.values()].filter(group => group.length > 1);
  console.log({ alarms, tokens, repeats });
  assert.deepEqual(alarms, [4, 5]);
});
