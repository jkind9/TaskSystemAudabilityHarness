'use strict';
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { HARNESS, as, env, git, measured, ok, repo } = require('./queue-fixture.js');
const { section } = require('../lean-board.js');

const file = (root, name) => path.join(root, 'task_list', name);
const read = (root, name) => fs.readFileSync(file(root, name), 'utf8');
const task = (root, session, ...args) => ok(as(root, session, ...args));
const checked = ['--checked', 'node check.cjs -> exit 0'];
const firstPlan = ['--goal', 'Measure the old calibration.', '--target', 'Save the baseline.', '--done', 'Two baseline readings saved.'];
const secondPlan = ['--goal', 'Check the revised calibration.', '--target', 'Verify the new setting.', '--done', 'Three results with receipts.'];

function start(root, session) {
  const output = ok(spawnSync(process.execPath, [path.join(HARNESS, 'scripts/hooks/lean-session-note.js')], {
    cwd: root, env, encoding: 'utf8', windowsHide: true,
    input: JSON.stringify({ cwd: root, session_id: session, source: 'startup' }),
  }));
  return output ? JSON.parse(output).hookSpecificOutput.additionalContext : '';
}

function finishStage(root, session, item, value, summary) {
  const result = item.toLowerCase() + '.json';

  task(root, session, 'begin', '--from', item, '--files', result);
  task(root, session, 'finish', ...checked, ...measured(root, result, { value }), '--summary', summary);
  ok(git(root, 'add', '--', result));
  ok(git(root, 'commit', '-qm', 'save ' + item + ' proof', '--', result));
}

function assertSharedPage(root) {
  assert.deepEqual(fs.readdirSync(file(root, '')).filter(name => name.endsWith('.md')).sort(), ['README.md', 'SESSION.md']);
  assert.equal(read(root, 'README.md'), '# Owner handbook\n');
  assert.equal(read(root, 'queue/RULES.md'), 'Save the evidence file.\n');
}

test('two sequential plans share one live page, keep old receipts and run new items in rank order', t => {
  const root = repo(t, 'task_list');
  fs.mkdirSync(file(root, 'queue'));
  fs.writeFileSync(file(root, 'README.md'), '# Owner handbook\n');
  fs.writeFileSync(file(root, 'queue/RULES.md'), 'Save the evidence file.\n');

  task(root, 'first', 'queue', 'goal', ...firstPlan);
  task(root, 'first', 'queue', 'steer', 'Raw instruction about the first run.', '--change', 'Use the baseline calibration.');
  task(root, 'first', 'queue', 'add', 'Capture baseline', '--id', 'BASE', '--rank', '90');
  task(root, 'first', 'queue', 'add', 'Confirm baseline', '--id', 'REPEAT', '--rank', '100');
  assert.match(start(root, 'first'), /task_list\/SESSION\.md/);
  task(root, 'first', 'queue', 'note', 'Baseline checks', 'Old stage detail from the first run.');
  finishStage(root, 'first', 'BASE', 12, 'First baseline reading was 12.');
  finishStage(root, 'first', 'REPEAT', 14, 'Second baseline reading was 14.');
  assert.match(task(root, 'first', 'next'), /the queue is finished/);
  task(root, 'first', 'queue', 'leave');
  const first = read(root, 'SESSION.md');
  assert.equal(section(first, 'Project goal'), 'Measure the old calibration.');
  assert.match(section(first, 'Done, newest first'), /Second baseline reading was 14\.[\s\S]+First baseline reading was 12\./);
  assert.match(section(first, 'Latest changes'), /Use the baseline calibration\./);
  assert.doesNotMatch(first, /Raw instruction/);
  assertSharedPage(root);

  task(root, 'planner', 'queue', 'goal', ...secondPlan);
  assert.doesNotMatch(read(root, 'SESSION.md'), /Use the baseline calibration|Old stage detail|First baseline reading/);
  task(root, 'planner', 'queue', 'steer', 'Raw follow-up instruction one.', '--change', 'Base the check on the saved reading.');
  task(root, 'planner', 'queue', 'steer', 'Raw follow-up instruction two.', '--change', 'Put calibration validation first.');
  task(root, 'planner', 'queue', 'note', 'Preparation', 'The new settings are loaded.');
  task(root, 'planner', 'queue', 'add', 'Repeat the check', '--id', 'A-LATER', '--rank', '20');
  task(root, 'planner', 'queue', 'add', 'Validate calibration', '--id', 'Z-FIRST', '--rank', '10', '--waits-on', 'BASE:result');
  task(root, 'planner', 'queue', 'add', 'Summarize the result', '--id', 'M-TAIL');

  const note = start(root, 'second');
  assert.match(note, /task_list\/SESSION\.md/);
  assert.doesNotMatch(note, /adopt|Open in another session|baseline plan/i);
  const next = read(root, 'SESSION.md');
  assert.equal(section(next, 'Project goal'), 'Check the revised calibration.');
  assert.equal(section(next, 'Session target'), 'Verify the new setting.');
  assert.match(next, /^## Done looks like\n\nThree results with receipts\.\n<!-- task\.js plan: end -->\n\n## Queue status$/m);
  assert.match(section(next, 'Latest changes'), /Base the check on the saved reading\.[\s\S]+Put calibration validation first\./);
  assert.match(section(next, 'Stage updates'), /The new settings are loaded\./);
  assert.equal(section(next, 'Next'), '1. Z-FIRST Validate calibration\n2. A-LATER Repeat the check\n3. M-TAIL Summarize the result');
  assert.deepEqual(task(root, 'second', 'queue').trim().split('\n').map(line => line.split('  |  ')[0]), ['Z-FIRST', 'A-LATER', 'M-TAIL']);
  assert.match(read(root, 'queue/M-TAIL.md'), /^rank: 21$/m);
  assert.deepEqual(fs.readdirSync(file(root, 'queue')).filter(n => n.endsWith('.md')).sort(), ['A-LATER.md', 'M-TAIL.md', 'RULES.md', 'Z-FIRST.md']);
  assert.deepEqual(fs.readdirSync(file(root, 'queue/archive')).sort(), ['BASE.md', 'REPEAT.md']);
  assert.match(task(root, 'second', 'next', '--brief'), /Results this item builds on:\n- BASE measured: First baseline reading was 12\./);
  assert.match(section(next, 'History'), /2 archived items[\s\S]*results\.jsonl/);
  assertSharedPage(root);

  ok(as(root, 'second', 'queue', 'lane', '--owner-confirmed'));
  finishStage(root, 'second', 'Z-FIRST', 16, 'Validated at 16.');
  assert.match(task(root, 'second', 'next'), /^Next: A-LATER /);
  finishStage(root, 'second', 'A-LATER', 17, 'Repeated at 17.');
  assert.match(task(root, 'second', 'next'), /^Next: M-TAIL /);
  finishStage(root, 'second', 'M-TAIL', 33, 'Combined reading is 33.');
  task(root, 'second', 'queue', 'leave');

  const finished = read(root, 'SESSION.md');
  assert.match(section(finished, 'Done, newest first'), /Combined reading is 33\.[\s\S]+Repeated at 17\.[\s\S]+Validated at 16\./);
  assert.doesNotMatch(finished, /Raw follow-up|First baseline reading|Old stage detail/);
  assertSharedPage(root);
  const historyDir = file(root, 'archive/queue-plans');
  const snapshot = fs.readdirSync(historyDir).find(name => /^SESSION-.*\.md$/.test(name));
  assert.ok(snapshot, 'the finished first session page was archived');
  assert.equal(fs.readFileSync(path.join(historyDir, snapshot), 'utf8'), first);
  assert.match(read(root, 'archive/queue-plans/queue/STEERS'), /Raw instruction about the first run/);
  assert.doesNotMatch(read(root, 'queue/STEERS'), /Raw instruction about the first run/);
  const rows = read(root, 'results.jsonl').trim().split('\n').map(JSON.parse);
  assert.deepEqual(rows.map(row => [row.item, row.result.data.value]), [['BASE', 12], ['REPEAT', 14], ['Z-FIRST', 16], ['A-LATER', 17], ['M-TAIL', 33]]);
  const records = fs.readdirSync(file(root, 'done')).sort().map(name => read(root, 'done/' + name));
  assert.deepEqual(records.map(record => /^session: (.+)$/m.exec(record)[1]), ['first', 'first', 'second', 'second', 'second']);
});

test('starting the planner after a finished session archives its page once before the next plan', t => {
  const root = repo(t);
  task(root, 'first', 'queue', 'goal', ...firstPlan);
  task(root, 'first', 'queue', 'add', 'Capture baseline', '--id', 'BASE');
  finishStage(root, 'first', 'BASE', 12, 'Baseline reading was 12.');
  const first = read(root, 'SESSION.md');
  assert.equal(start(root, 'planner'), '');
  assert.equal(start(root, 'planner'), '');
  task(root, 'planner', 'queue', 'goal', ...secondPlan);
  const directory = file(root, 'archive/queue-plans');
  const snapshots = fs.readdirSync(directory).filter(name => /^SESSION-.*\.md$/.test(name));
  assert.equal(snapshots.length, 1);
  assert.equal(fs.readFileSync(path.join(directory, snapshots[0]), 'utf8'), first);
  const live = read(root, 'SESSION.md');
  assert.match(section(live, 'Project goal'), /Check the revised calibration/);
  assert.match(section(live, 'History'), /1 archived item\. 1 saved result\./);
});
