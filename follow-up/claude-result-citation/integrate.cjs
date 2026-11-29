'use strict';
// Checks how today's installed task.js reads captured rows. It copies the Study 8 deployed checkout
// twice, appends the rows the stop rule would write (replay.cjs) to one copy, and runs the same
// board commands in both: the byte difference is what a session reading the board would pay. The
// archived run and the harness are not changed. Usage: node integrate.cjs [scratch folder]
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync, spawnSync } = require('node:child_process');
const { captureRows, taskSpans, turnEnds, measurementFiles, ledger } = require('./replay.cjs');

const CASE = 'C:/tmp/h6/study8-day-20261129/r1-queue-everyday';
const TASK = path.join(os.homedir(), '.claude', 'task-system', 'task.js');
const COMMANDS = [['queue'], ['queue', 'status', '--full'], ['next'], ['queue', 'page']];

/** A full row, built the way recordResult builds one from the results file. */
function fullRow(repo, captured) {
  const file = path.join(repo, captured.result.path), bytes = fs.readFileSync(file);
  const blob = execFileSync('git', ['hash-object', file], { cwd: repo, encoding: 'utf8' }).trim();
  return { item: '', task: '', title: '', verdict: 'unreviewed', adoptIf: '', summary: '', left: '',
    result: { path: captured.result.path, sha256: crypto.createHash('sha256').update(bytes).digest('hex'), blob, data: JSON.parse(bytes) },
    captured: { by: captured.captured.by, why: 'written while no task was open' }, finished: new Date(captured.at).toISOString() };
}

function run(repo) {
  const env = { ...process.env, CLAUDE_CODE_SESSION_ID: 'integrate-check', CLAUDE_PROJECT_DIR: repo };
  const out = {};
  for (const args of COMMANDS) {
    const r = spawnSync(process.execPath, [TASK, ...args], { cwd: repo, env, encoding: 'utf8' });
    out[args.join(' ')] = { exit: r.status, text: r.stdout + r.stderr };
  }
  out['SESSION.md'] = { exit: 0, text: fs.readFileSync(path.join(repo, 'task_list', 'SESSION.md'), 'utf8') };
  return out;
}

if (require.main === module) {
  const scratch = process.argv[2] || path.join(os.tmpdir(), 'result-citation-integrate');
  fs.rmSync(scratch, { recursive: true, force: true });
  const before = path.join(scratch, 'before'), after = path.join(scratch, 'after');
  for (const dir of [before, after]) fs.cpSync(path.join(CASE, 'repo'), dir, { recursive: true });
  const receipts = path.join(path.dirname(CASE), 'private-receipts', path.basename(CASE));
  const rows = captureRows('stop', { files: measurementFiles(after), rows: ledger(after), spans: taskSpans(after), ends: turnEnds(receipts) }).map(r => fullRow(after, r));
  fs.appendFileSync(path.join(after, 'task_list', 'results.jsonl'), rows.map(r => JSON.stringify(r) + '\n').join(''));
  const a = run(before), b = run(after);
  const report = Object.fromEntries(Object.keys(a).map(k => [k, { exit: [a[k].exit, b[k].exit], bytesBefore: Buffer.byteLength(a[k].text), bytesAfter: Buffer.byteLength(b[k].text),
    added: b[k].text.split('\n').filter(l => !a[k].text.split('\n').includes(l)) }]));
  const result = { rows: rows.length, rowBytes: rows.map(r => Buffer.byteLength(JSON.stringify(r))), report };
  fs.writeFileSync(path.join(__dirname, 'integrate.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result, null, 1));
}
