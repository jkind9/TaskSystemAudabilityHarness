'use strict';
// Runs the result-capture.js prototype through the harness's real hook dispatcher, with no model.
// It copies the parts of the pinned deployed harness that a Stop event needs into a scratch folder, adds
// the prototype to that copy's policy only, and sends the dispatcher the Stop input Claude Code
// sends. The live harness and the archived run are not changed. Usage: node hook.cjs <scratch folder>
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync, spawn } = require('node:child_process');
const { scan } = require('./corpus.cjs');

const LIVE = require('../study-009/deployed-source.cjs').deployedPath();
const CASE = 'C:/tmp/h6/study8-day-20261129/r1-queue-everyday/repo';
const WORKER = '0d9d6f95-6484-414e-a337-5f6d15c3dcad';
const PARTS = ['tools', 'core', 'scripts', 'task-system', 'generated', 'rules', 'instructions', 'agents', 'commands', 'output-styles', 'installation.json', 'validation.json'];

function harnessCopy(dir, order) {
  fs.rmSync(dir, { recursive: true, force: true });
  for (const part of PARTS) if (fs.existsSync(path.join(LIVE, part))) fs.cpSync(path.join(LIVE, part), path.join(dir, part), { recursive: true });
  for (const file of ['result-capture.js', 'shapes.cjs']) fs.copyFileSync(path.join(__dirname, file), path.join(dir, 'scripts', 'hooks', file));
  const file = path.join(dir, 'core', 'policy.json'), policy = JSON.parse(fs.readFileSync(file, 'utf8'));
  const hook = { id: 'result-capture', event: 'Stop', matcher: '*', args: ['node', 'scripts/hooks/result-capture.js'], timeout: 30 };
  const gate = policy.hooks.findIndex(h => h.id === 'lean-stop-gate');
  if (order !== 'none') policy.hooks.splice(order === 'first' ? gate : gate + 1, 0, hook);
  fs.writeFileSync(file, JSON.stringify(policy, null, 2) + '\n');
  return dir;
}
function repoCopy(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.cpSync(CASE, dir, { recursive: true, preserveTimestamps: true });
  return dir;
}
const stopInput = (repo, session = WORKER) => JSON.stringify({ session_id: session, cwd: repo, hook_event_name: 'Stop', stop_hook_active: false, transcript_path: '' });
function stop(harness, repo, session) {
  const t = process.hrtime.bigint();
  const r = spawnSync(process.execPath, [path.join(harness, 'tools', 'dispatch.cjs'), 'claude', 'Stop'], { input: stopInput(repo, session), encoding: 'utf8', windowsHide: true });
  return { ms: Number(process.hrtime.bigint() - t) / 1e6, status: r.status, stdout: r.stdout, stderr: r.stderr };
}
const ledgerRows = repo => fs.readFileSync(path.join(repo, 'task_list', 'results.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
const lastLog = harness => JSON.parse(fs.readFileSync(path.join(harness, 'state', 'hook-runs.jsonl'), 'utf8').trim().split('\n').pop());
const median = xs => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
/** An open task for the worker, so lean-stop-gate refuses the stop. */
function openTask(repo) {
  const rec = path.join(repo, 'task_list', 'open', '09_probe.md');
  fs.mkdirSync(path.dirname(rec), { recursive: true });
  fs.writeFileSync(rec, '---\nid: "09"\ntitle: Probe\nstatus: in_progress\nsession: ' + WORKER + '\nfiles:\n  - notes.txt\ncreated: 2026-11-29\n---\n# Probe\n');
}

function main(scratch) {
  fs.mkdirSync(scratch, { recursive: true });
  const out = {};
  const first = harnessCopy(path.join(scratch, 'harness-first'), 'first');
  const after = harnessCopy(path.join(scratch, 'harness-after'), 'after');
  const none = harnessCopy(path.join(scratch, 'harness-none'), 'none');

  // 1. One Stop on the final Study 8 board: rows written, nothing sent to the model, then idempotent.
  let repo = repoCopy(path.join(scratch, 'repo-a'));
  const s1 = stop(first, repo), log1 = lastLog(first), rows1 = ledgerRows(repo);
  const s2 = stop(first, repo), rows2 = ledgerRows(repo);
  const graded = scan(repo);
  out.capture = { status: s1.status, stdout: s1.stdout, contextChars: log1.contextChars, hooks: log1.hooks.map(h => h.id + ':' + h.status),
    rowsBefore: 1, rowsAfterFirstStop: rows1.length, rowsAfterSecondStop: rows2.length, captured: rows1.slice(1).map(r => r.result.path),
    citedAfter: graded.cited + '/' + graded.numeric, rowBlobsSet: rows1.slice(1).every(r => r.result.blob && r.result.sha256 && r.result.data) };

  // 2. Hook order: with a task open, lean-stop-gate refuses; a capture placed after it never runs.
  for (const [name, harness] of [['first', first], ['after', after]]) {
    repo = repoCopy(path.join(scratch, 'repo-order-' + name));
    openTask(repo);
    const s = stop(harness, repo), log = lastLog(harness);
    out['order_' + name] = { status: s.status, blocked: log.blocked, ran: log.hooks.map(h => h.id + ':' + h.status), rows: ledgerRows(repo).length };
  }

  // 3. Files the rule must leave alone: one still being written, one half-written, one from a task.
  repo = repoCopy(path.join(scratch, 'repo-guards'));
  const m = name => path.join(repo, 'measurements', name);
  fs.writeFileSync(m('fresh-run.result.json'), '{"mae": 1}\n');
  fs.writeFileSync(m('broken-run.result.json'), '{"mae": 1');
  const old = new Date('2026-11-29T15:20:00Z');
  fs.utimesSync(m('broken-run.result.json'), old, old);
  fs.writeFileSync(m('tasked-run.result.json'), '{"mae": 2}\n');
  const during = new Date('2026-11-29T15:00:30Z');
  fs.utimesSync(m('tasked-run.result.json'), during, during); // inside task 00 (14:59:10 to 15:00:50)
  stop(first, repo);
  const paths = ledgerRows(repo).map(r => r.result?.path);
  out.guards = { fresh: paths.includes('measurements/fresh-run.result.json'), halfWritten: paths.includes('measurements/broken-run.result.json'),
    duringTask: paths.includes('measurements/tasked-run.result.json'), startMarkers: paths.filter(p => p.endsWith('.start.json')).length };

  // 4. Two sessions ending a turn at the same moment.
  repo = repoCopy(path.join(scratch, 'repo-race'));
  const both = [WORKER, 'c593b81a-6cf5-48e6-b151-978010225d62'].map(session => new Promise(resolve => {
    const child = spawn(process.execPath, [path.join(first, 'tools', 'dispatch.cjs'), 'claude', 'Stop'], { windowsHide: true });
    child.on('exit', resolve);
    child.stdin.end(stopInput(repo, session));
  }));
  return Promise.all(both).then(() => {
    const rows = ledgerRows(repo).slice(1);
    out.race = { rows: rows.length, distinctPaths: new Set(rows.map(r => r.result.path)).size };

    // 5. Stop latency, 15 runs each, on a board with nothing left to capture.
    const timed = harness => { const r = repoCopy(path.join(scratch, 'repo-time')); stop(harness, r); return median(Array.from({ length: 15 }, () => stop(harness, r).ms)); };
    out.latencyMs = { without: Math.round(timed(none)), withCapture: Math.round(timed(first)) };
    fs.writeFileSync(path.join(__dirname, 'hook.json'), JSON.stringify(out, null, 2) + '\n');
    console.log(JSON.stringify(out, null, 1));
  });
}

if (require.main === module) main(process.argv[2]);
