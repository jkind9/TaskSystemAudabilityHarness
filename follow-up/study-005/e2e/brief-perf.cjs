'use strict';
// Times task.js next --brief, control against variant, on boards with 1, 20, 100 and 500 finished items
// whose notes repeat or are all different. Alternates the two harness copies; 5 warm-up runs and 30
// measured runs per size, kind and arm. Reports bytes printed, median and 95th percentile milliseconds.
//   node brief-perf.cjs --control <harness copy> --variant <harness copy> --out <file.json>
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const SIZES = [1, 20, 100, 500], KINDS = ['repeated', 'distinct'], WARM = 5, RUNS = 30;
const args = {};
for (let i = 2; i < process.argv.length; i += 2) args[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const git = (root, ...a) => spawnSync('git', a, { cwd: root, encoding: 'utf8', windowsHide: true });

function board(n, kind) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'brief-perf-'));
  for (const a of [['init', '-q'], ['config', 'user.name', 'T'], ['config', 'user.email', 't@example.invalid']]) git(root, ...a);
  const queue = path.join(root, 'task_list', 'queue');
  fs.mkdirSync(queue, { recursive: true });
  fs.writeFileSync(path.join(queue, 'GOAL.md'), '# End goal\n\n## Project goal\n\nLowest count error.\n\n## Session target\n\nRun every item.\n\n## Done looks like\n\nEvery item has a verdict.\n\n## Owner steers\n\n- none yet\n');
  fs.writeFileSync(path.join(queue, 'RULES.md'), '- Run evaluate.py with --detail.\n- Commit after each item with git add of named files.\n');
  const item = (id, status, rank, title) => fs.writeFileSync(path.join(queue, id + '.md'), '---\nid: ' + id + '\ntitle: ' + title + '\nstatus: ' + status + '\nverdict: ' + (status === 'done' ? 'measured' : '') + '\nrank: ' + rank + '\nwaits_on: \nadopt_if: error is lower\n---\n# ' + title + '\n\n## Goal\n\nMeasure setting ' + rank + '.\n\n## Plan\n\n1. python evaluate.py --window ' + rank + '\n');
  const lines = [];
  for (let k = 1; k <= n; k++) {
    item('D' + k, 'done', k, 'Setting ' + k);
    const left = kind === 'repeated' ? 'Threshold 0.5 stays until the outdoor recordings arrive.' : 'Note ' + k + ': the threshold for window ' + k + ' needs the recordings of walk ' + (k % 7) + '.';
    lines.push(JSON.stringify({ item: 'D' + k, task: String(k), title: 'Setting ' + k, verdict: 'measured', summary: 'Setting ' + k + ' gave error ' + (k % 9) + '.', left }));
  }
  fs.writeFileSync(path.join(root, 'task_list', 'results.jsonl'), lines.join('\n') + '\n');
  item('R1', 'queued', n + 1, 'Final setting');
  return root;
}

const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(CLAUDE|CODEX|ECC|HARNESS|GIT_)/i.test(k)));
function once(harness, root) {
  const t = process.hrtime.bigint();
  const r = spawnSync(process.execPath, [path.join(harness, 'task-system', 'task.js'), 'next', 'R1', '--brief'], { cwd: root, env: { ...env, CLAUDE_CODE_SESSION_ID: 'perf' }, encoding: 'utf8', windowsHide: true });
  if (r.status !== 0) throw new Error(r.stderr);
  return { ms: Number(process.hrtime.bigint() - t) / 1e6, bytes: Buffer.byteLength(r.stdout, 'utf8') };
}
const quantile = (list, q) => { const s = [...list].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.ceil(q * s.length) - 1)]; };

const out = [];
for (const n of SIZES) for (const kind of KINDS) {
  const root = board(n, kind), arms = [['A control', args.control], ['B variant', args.variant]], ms = {}, bytes = {};
  for (const [name] of arms) ms[name] = [];
  for (let k = 0; k < WARM + RUNS; k++) for (const [name, harness] of k % 2 ? arms : [...arms].reverse()) {
    const r = once(harness, root);
    if (k >= WARM) ms[name].push(r.ms);
    bytes[name] = r.bytes;
  }
  fs.rmSync(root, { recursive: true, force: true });
  for (const [name] of arms) out.push({ rows: n, notes: kind, arm: name, bytes: bytes[name], medianMs: Math.round(quantile(ms[name], 0.5)), p95Ms: Math.round(quantile(ms[name], 0.95)) });
  const [a, b] = out.slice(-2);
  console.log(n, kind, 'bytes', a.bytes, '->', b.bytes, 'median ms', a.medianMs, '->', b.medianMs, 'p95', a.p95Ms, '->', b.p95Ms);
}
if (args.out) fs.writeFileSync(args.out, JSON.stringify(out, null, 2) + '\n');
