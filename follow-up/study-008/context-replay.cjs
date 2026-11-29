'use strict';
const path = require('node:path');
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');
const { HARNESS, as, env, ok, repo, writeGoal } = require('../../harness/task-system/tests/queue-fixture.js');
const queue = require('../../harness/task-system/queue.js');

function coverage(text, steers) {
  return { bytes: Buffer.byteLength(text), wholeSteers: steers.filter(s => text.includes(s)).length, latest: text.includes(steers.at(-1)) };
}

function run(mode) {
  let cleanup;
  const root = repo({ after: fn => { cleanup = fn; } });
  const cli = (session, ...args) => ok(as(root, session, ...args));
  const steer = text => cli('owner', 'queue', 'steer', text, '--change', text.slice(0, 65));
  const latest = 'Use the small validation dataset before the next job';
  const rows = [];
  const add = (event, text) => rows.push({ event, bytes: Buffer.byteLength(text), latest: text.includes(latest),
    single: text.includes('Process the green batch'), detailPointer: /more in task_list\/SESSION\.md/.test(text) });
  function hook(event, source = 'startup', session = 'runner') {
    const script = event === 'SessionStart' ? 'lean-session-note.js' : 'board-changes.js';
    const result = spawnSync(process.execPath, [path.join(HARNESS, 'scripts/hooks', script)], {
      input: JSON.stringify({ cwd: root, session_id: session, hook_event_name: event, source }),
      env: { ...env, HARNESS_BOARD_CONTEXT: mode }, encoding: 'utf8', windowsHide: true });
    const text = ok(result);
    return text.trim() ? JSON.parse(text).hookSpecificOutput.additionalContext : '';
  }
  try {
    writeGoal(root);
    cli('runner', 'queue', 'add', 'First dataset', '--id', 'E1');
    cli('runner', 'begin', '--from', 'E1', '--files', 'a.py');
    add('fresh worker', hook('SessionStart'));
    add('first tool', hook('PreToolUse'));
    for (let i = 0; i < 10; i++) add('unchanged tool', hook('PreToolUse'));
    steer('Process the green batch');
    add('one owner steer', hook('PreToolUse'));
    add('immediate next tool', hook('PreToolUse'));
    add('unrelated reader', hook('PreToolUse', 'startup', 'other'));
    const burst = [...Array.from({ length: 7 }, (_, i) => ('Batch ' + (i + 1) + ' ' + 'calibrate the recording window before estimating error. '.repeat(4))), latest];
    burst.forEach(steer);
    const automatic = hook('PreToolUse');
    add('eight owner steers', automatic);
    add('next tool after overflow', hook('PreToolUse'));
    const explicit = cli('runner', 'queue', 'status', '--full');
    add('explicit full status', explicit);
    add('resume', hook('SessionStart', 'resume'));
    add('compaction', hook('SessionStart', 'compact'));
    const taskRoot = path.join(root, 'task_list'), steers = queue.steerLines(taskRoot);
    const board = fs.readFileSync(path.join(root, 'task_list/SESSION.md'), 'utf8');
    const texts = { automatic, explicitStatus: explicit, sessionPage: board,
      latestSummary: 'Latest plan change: ' + queue.latestChange(taskRoot), fullSteerRecord: steers.join('\n') };
    return { mode, rows, hookBytes: rows.filter(r => r.event !== 'explicit full status').reduce((n, r) => n + r.bytes, 0),
      afterBurst: Object.fromEntries(Object.entries(texts).map(([k, s]) => [k, coverage(s, burst.map(b => b.trim()))])),
      durableSteersHaveLatest: steers.some(line => line.includes(latest)), sessionPageHasLatest: board.includes(latest) };
  } finally { cleanup(); }
}

module.exports = { coverage };

if (require.main === module) {
  const outcomes = ['on', 'off'].flatMap(mode => [1, 2].map(repeat => ({ repeat, ...run(mode) })));
  fs.writeFileSync(path.join(__dirname, 'context-results.json'), JSON.stringify(outcomes, null, 2) + '\n');
  for (const o of outcomes) console.log(o.mode, o.repeat, o.hookBytes, o.rows.filter(r => r.latest).map(r => r.event).join(', '));
}
