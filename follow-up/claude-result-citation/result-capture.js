// Stop hook prototype for the result-citation experiment. It is not installed: hook.cjs copies it
// into a scratch copy of the harness. On a board with a queue, it gives a results.jsonl row to each
// result-shaped data file that has none and was last written while no task on the board was open,
// which is work run outside begin/finish (Study 8: 3 of the deployed run's 4 results). Result shapes
// come from paths finish already recorded: the same folder and name ending, or the same file name in
// a sibling folder. It writes nothing to the conversation and never refuses the stop.
// RESULT_CAPTURE_DRY_RUN=1 prints the rows as JSON instead of writing them.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const H = path.join(__dirname, '..', '..', 'task-system');
const { boardOf } = require(path.join(H, 'lean-board.js'));
const { items, rows } = require(path.join(H, 'queue.js'));
const { withBoardLock } = require(path.join(H, 'queue-claim.js'));
// hook.cjs copies shapes.cjs beside this file, so the same rule runs here and in the replays.
const { shapesOf, expand, intervals } = require('./shapes.cjs');

const DATA = /\.(?:json|jsonl|csv|tsv)$/i;
// A file changed this recently may still be written by a running job.
const SETTLE_MS = 2000;
/** [begin, finish] of every task in the board journal, in milliseconds; an open task runs to now. */
function spans(taskRoot) {
  try { return intervals(fs.readFileSync(path.join(taskRoot, '.journal.log'), 'utf8')); } catch { return []; }
}
const git = (root, ...args) => spawnSync('git', args, { cwd: root, encoding: 'utf8', windowsHide: true });

function capture(cwd, session, now = Date.now()) {
  const taskRoot = boardOf(cwd);
  if (!taskRoot || !items(taskRoot).length) return [];
  const root = path.dirname(taskRoot).replace(/[\\/]docs$/, ''), board = path.relative(root, taskRoot).replace(/\\/g, '/') + '/';
  const known = rows(taskRoot), recorded = new Set(known.map(r => r.result?.path).filter(Boolean));
  if (!recorded.size) return [];
  const since = Math.min(...known.map(r => Date.parse(r.finished)).filter(Number.isFinite));
  const busy = spans(taskRoot), openAt = t => busy.some(([a, b]) => t >= a && t <= b);
  let head = null; // git starts only when there is a row to write: most stops write none
  const out = [];
  for (const p of [...new Set(shapesOf('either', [...recorded]).flatMap(s => expand(root, s)))]) {
    if (recorded.has(p) || !DATA.test(p) || p.startsWith(board)) continue;
    const file = path.join(root, p), stat = fs.statSync(file);
    if (stat.mtimeMs < since || now - stat.mtimeMs < SETTLE_MS || openAt(stat.mtimeMs)) continue;
    const bytes = fs.readFileSync(file);
    let data = null;
    try { if (bytes.length <= 20000 && p.endsWith('.json')) data = JSON.parse(bytes.toString('utf8')); } catch { continue; } // half-written JSON
    const blob = git(root, 'check-ignore', '-q', '--', p).status === 1 ? git(root, 'hash-object', '--', p).stdout.trim() || null : null;
    head ??= git(root, 'rev-parse', 'HEAD').stdout.trim();
    out.push({ item: '', task: '', title: '', verdict: 'unreviewed', adoptIf: '', summary: '', left: '',
      result: { path: p, sha256: crypto.createHash('sha256').update(bytes).digest('hex'), blob, data },
      captured: { by: session || null, why: 'written while no task was open' }, ran_at: head, finished: new Date(now).toISOString() });
  }
  return out;
}

let d = '';
process.stdin.on('data', c => d += c);
process.stdin.on('end', () => {
  try {
    const inp = JSON.parse(d || '{}'), cwd = inp.cwd || process.cwd();
    const taskRoot = boardOf(cwd);
    if (!taskRoot) return;
    if (process.env.RESULT_CAPTURE_DRY_RUN === '1') { process.stderr.write(JSON.stringify(capture(cwd, inp.session_id))); return; }
    withBoardLock(taskRoot, 'results', () => {
      const add = capture(cwd, inp.session_id);
      if (add.length) fs.appendFileSync(path.join(taskRoot, 'results.jsonl'), add.map(r => JSON.stringify(r) + '\n').join(''));
    });
  } catch { /* fail open: a capture error must never end or block the session */ }
  process.exitCode = 0;
});
