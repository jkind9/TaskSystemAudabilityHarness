'use strict';
// Replays owner-steer bursts for each variant in variants.cjs and records what the runner is told at
// every tool boundary. No model is involved. The study-008 scenario also runs through the spawned hook
// processes, the deployed one included, to check the in-process replay gives the same bytes.
// Run: node follow-up/claude-newest-steer/replay.cjs   (writes results.json beside this file)
const fs = require('node:fs'), path = require('node:path');
const { spawnSync } = require('node:child_process');
const { deployedPath } = require('../study-009/deployed-source.cjs');
const { HARNESS, as, env, ok, repo, writeGoal } = require(deployedPath('task-system/tests/queue-fixture.js'));
const context = require(deployedPath('task-system/board-context.js'));
const variants = require('./variants.cjs');

const RUNNER = 'runner', QUIET = 10, MAX_CALLS = 30;
const pad = n => 'Batch ' + n + ' ' + 'calibrate the recording window before estimating error. '.repeat(4);
const SHORT = 'Use the small validation dataset before the next job';
const pads = n => Array.from({ length: n }, (_, i) => pad(i + 1).trim());
// Each scenario: the owner's steers in one burst (the last is the newest), and owner actions at
// given tool calls after it. `quiet` steers are words the runner must also receive.
const SCENARIOS = {
  study8: { burst: [...pads(7), SHORT] },
  'long-newest': { burst: [...pads(7), SHORT + '. Keep the full dataset for the final run only and record both dataset sizes in the results file for the owner.'] },
  twenty: { burst: [...pads(19), SHORT] },
  overlong: { burst: [...pads(7), SHORT + '. ' + 'Record the dataset size, the seed and the window length beside every error estimate. '.repeat(4)] },
  mixed: { burst: [...pads(5), { pause: 'Owner review at 16:00 before any new claim' }, { cancel: 'E1', why: 'wrong window length', steer: 'Stop E1 now, the window is wrong' }, SHORT] },
  trickle: { burst: [...pads(7), SHORT], at: { 1: ['Trickle 1: log the seed'], 2: ['Trickle 2: log the window'], 3: ['Trickle 3: stop after E2'] } },
  'own-command': { burst: [...pads(7), SHORT], at: { 1: [{ runner: ['queue', 'add', 'Runner follow-up', '--id', 'E4', '--waits-on', 'owner: needs the new data'] }] } },
  'proposal-flip': { burst: [...pads(6), { propose: 'E3' }, SHORT], at: { 1: [{ reject: 'E3' }] } },
};
const words = list => list.filter(s => typeof s === 'string');

function board() {
  let cleanup;
  const root = repo({ after: fn => { cleanup = fn; } });
  const cli = (session, ...args) => ok(as(root, session, ...args));
  writeGoal(root);
  cli(RUNNER, 'queue', 'add', 'First dataset', '--id', 'E1');
  cli(RUNNER, 'queue', 'add', 'Second dataset', '--id', 'E2');
  cli(RUNNER, 'begin', '--from', 'E1', '--files', 'a.py');
  return { root, taskRoot: path.join(root, 'task_list'), cli, cleanup };
}
function act(b, a) {
  if (typeof a === 'string') return b.cli('owner', 'queue', 'steer', a, '--change', a.slice(0, 65));
  if (a.pause) return b.cli('owner', 'queue', 'pause', a.pause);
  if (a.cancel) return b.cli('owner', 'queue', 'skip', a.cancel, a.why, '--steer', a.steer);
  if (a.propose) return b.cli('research', 'queue', 'add', 'Extra run', '--id', a.propose, '--proposed');
  if (a.reject) return b.cli(RUNNER, 'queue', 'skip', a.reject, 'not this week');
  if (a.runner) return b.cli(RUNNER, ...a.runner);
}

/** One reader call: in-process, or through the hook process the way Claude Code runs it. */
function call(b, variant, spawned) {
  if (!spawned) { const note = variants.changes(variant, b.taskRoot, RUNNER); note.commit(); return note.text; }
  const script = variant === 'deployed' ? path.join(HARNESS, 'scripts/hooks/board-changes.js') : path.join(__dirname, 'hook.cjs');
  const r = spawnSync(process.execPath, [script], { input: JSON.stringify({ cwd: b.root, session_id: RUNNER, hook_event_name: 'PreToolUse' }),
    env: { ...env, NEWEST_STEER_VARIANT: variant }, encoding: 'utf8', windowsHide: true });
  return ok(r).trim() ? JSON.parse(r.stdout).hookSpecificOutput.additionalContext : '';
}

function run(name, variant, { spawned = false, interrupt = false } = {}) {
  const s = SCENARIOS[name], b = board(), mode = variant === 'deployed' ? 'current' : variant;
  try {
    const before = [call(b, mode, spawned)];
    for (let i = 0; i < QUIET; i++) before.push(call(b, mode, spawned));
    s.burst.forEach(a => act(b, a));
    const lost = interrupt ? variants.changes(mode, b.taskRoot, RUNNER).text : null;
    const notes = [];
    for (let n = 1; n <= MAX_CALLS && !(notes.length >= QUIET && notes.slice(-QUIET).every(t => !t)); n++) {
      notes.push(variant === 'deployed' ? call(b, variant, true) : call(b, mode, spawned));
      for (const a of s.at?.[n] || []) act(b, a);
    }
    const sent = [...words(s.burst), ...Object.values(s.at || {}).flatMap(words)];
    const at = w => notes.findIndex(t => t.includes(w));
    const cursor = JSON.parse(fs.readdirSync(path.join(b.taskRoot, '.ids')).filter(f => f.startsWith('session-owner-'))
      .map(f => fs.readFileSync(path.join(b.taskRoot, '.ids', f), 'utf8'))[0]).facts;
    const now = context.facts(b.taskRoot);
    return {
      scenario: name, variant, spawned,
      unchangedBeforeBytes: before.slice(1).reduce((n, t) => n + Buffer.byteLength(t), 0),
      notes: notes.map((t, i) => ({ call: i + 1, bytes: Buffer.byteLength(t), text: t })),
      newestAt: at(words(s.burst).at(-1)) + 1 || null,
      laterSteersAt: Object.values(s.at || {}).flatMap(words).map(w => ({ steer: w, at: at(w) + 1 || null })),
      wholeDelivered: sent.filter(w => at(w) >= 0).length, sent: sent.length,
      duplicates: sent.filter(w => notes.filter(t => t.includes(w)).length > 1).length,
      holdAt: notes.findIndex(t => /^Hold: /m.test(t)) + 1 || null,
      cancelAt: notes.findIndex(t => /^Cancelled: /m.test(t)) + 1 || null,
      maxBytes: Math.max(...notes.map(t => Buffer.byteLength(t))),
      bytesUntilDrained: notes.reduce((n, t) => n + Buffer.byteLength(t), 0),
      callsWithText: notes.filter(Boolean).length,
      trailingZeros: notes.length - 1 - notes.map(Boolean).lastIndexOf(true),
      cursorMatchesBoard: Object.keys(now).every(k => JSON.stringify([...now[k]].sort()) === JSON.stringify([...(cursor[k] || [])].sort())),
      interruptedRepeated: lost === null ? null : lost === notes[0],
    };
  } finally { b.cleanup(); }
}

function main() {
  const out = [];
  for (const name of Object.keys(SCENARIOS)) for (const v of variants.NAMES) out.push(run(name, v));
  for (const v of variants.NAMES) out.push({ ...run('study8', v, { interrupt: true }), scenario: 'interrupt' });
  for (const v of ['deployed', ...variants.NAMES]) out.push(run('study8', v, { spawned: true }));
  fs.writeFileSync(path.join(__dirname, 'results.json'), JSON.stringify(out, null, 2) + '\n');
  const cols = ['scenario', 'variant', 'spawned', 'newestAt', 'wholeDelivered', 'sent', 'duplicates', 'holdAt', 'cancelAt', 'maxBytes', 'bytesUntilDrained', 'callsWithText', 'trailingZeros', 'unchangedBeforeBytes', 'cursorMatchesBoard', 'interruptedRepeated'];
  console.log(cols.join('\t'));
  for (const r of out) console.log(cols.map(c => r[c] ?? '-').join('\t') + (r.laterSteersAt.length ? '\tlater:' + r.laterSteersAt.map(l => l.at).join(',') : ''));
}

module.exports = { SCENARIOS, RUNNER, run, board, act, pads };
if (require.main === module) main();
