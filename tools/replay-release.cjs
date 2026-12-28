'use strict';
// Counterfactual checks on private logs and records. This does not reconstruct historical code or
// prove a refused finish would pass. R2 sees only the example paths printed by the old checker.
//   node --max-old-space-size=2048 tools/replay-release.cjs --repo <path> --since <ISO> --until <ISO> --out private/replays-20261115/report.json
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { eachLine, parse } = require('./token-report.cjs');
const { journal, listedFiles, transcripts } = require('./weekly-check.cjs');
const { readText, filesOf, globMatch, tasks } = require('../harness/task-system/lean-board.js');

async function stopReplay(file, since, until) {
  const pending = new Map(), seen = new Set();
  let refused = 0, paired = 0, repeats = 0;
  await eachLine(file, line => {
    const e = parse(line), time = Date.parse(e?.time);
    if (e?.event !== 'Stop' || !(time >= since && time <= until) || !/^[0-9a-f]{8}-[0-9a-f]{4}-/.test(e.session || '')) return;
    const key = [e.provider, e.session, e.cwd || ''].join('\0');
    if (e.blocked) { refused++; pending.set(key, true); return; }
    const task = e.gaveUp && String(e.missing || '').match(/Task (\S+) is still open/);
    if (!task) { pending.delete(key); return; }
    if (!pending.has(key)) return;
    const pair = key + '\0' + task[1];
    paired++;
    repeats += seen.has(pair) ? 1 : 0;
    seen.add(pair);
    pending.delete(key);
  });
  return { refused, paired, unpaired: refused - paired, repeatsRemoved: repeats, retained: refused - repeats };
}

function attributionReplay(board, finishedFiles) {
  let count = 0, before = 0, affected = 0;
  const missing = [];
  for (const file of finishedFiles.keys()) {
    let text;
    try { text = readText(path.join(board, 'done', file)); } catch (e) { if (e.code !== 'ENOENT') throw e; missing.push(file); continue; }
    const declared = filesOf(text), listed = listedFiles(text);
    const own = file => declared.some(g => globMatch(g, file));
    const bad = listed.filter(file => !own(file));
    count++;
    before += bad.length;
    affected += Boolean(bad.length);
  }
  return { records: count, affected, undeclaredBefore: before, projectedUndeclaredAfter: 0, missing };
}

async function duplicateReplay(repo, since, until, home = os.homedir()) {
  const board = path.join(repo, 'task_list');
  const declarations = new Map(tasks(board).map(t => [t.id, filesOf(readText(t.path))]));
  const { finishRefusals } = await transcripts(repo, since, until, home);
  const copies = finishRefusals.filter(r => /duplicate block/.test(r.reason));
  const examples = copies.flatMap(r => r.files.map(file => ({ task: r.task, file,
    declared: declarations.has(r.task) ? declarations.get(r.task).some(g => globMatch(g, file)) : null })));
  return { finishRefusals: finishRefusals.length, duplicateRefusals: copies.length,
    examples, undeclaredExamples: examples.filter(e => e.declared === false).length,
    unknownTasks: [...new Set(examples.filter(e => e.declared === null).map(e => e.task))],
    limit: 'Only printed example paths; historical file contents are not reconstructed. The owner must approve any copy exception.' };
}

async function replay({ repo, since, until, hookLog = path.join(os.homedir(), '.agents/harness/state/hook-runs.jsonl') }) {
  const board = path.join(repo, 'task_list');
  const stops = await stopReplay(hookLog, since, until);
  const attribution = attributionReplay(board, journal(board, since, until).finishedFiles);
  const duplicates = await duplicateReplay(repo, since, until);
  return { repo, since: new Date(since).toISOString(), until: new Date(until).toISOString(), stops, duplicates, attribution };
}

module.exports = { stopReplay, attributionReplay, duplicateReplay, replay };
if (require.main === module) {
  const arg = name => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
  const repo = arg('--repo'), since = Date.parse(arg('--since') || ''), until = Date.parse(arg('--until') || '');
  if (!repo || !Number.isFinite(since) || !Number.isFinite(until) || since > until) {
    console.error('usage: replay-release.cjs --repo <path> --since <ISO> --until <ISO> [--hook-log <file>] [--out <file>]');
    process.exit(1);
  }
  replay({ repo, since, until, ...(arg('--hook-log') && { hookLog: arg('--hook-log') }) }).then(r => {
    const text = JSON.stringify(r, null, 2) + '\n';
    if (arg('--out')) { fs.mkdirSync(path.dirname(arg('--out')), { recursive: true }); fs.writeFileSync(arg('--out'), text); }
    console.log(text);
  }).catch(e => { console.error(e.message); process.exitCode = 1; });
}
