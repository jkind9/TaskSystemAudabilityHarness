'use strict';
// How faithfully a run's committed session page (task_list/SESSION.md) tracked the project: at every commit
// that touches the board, the page is compared with the item files and results rows at that commit. Nothing
// is taken from the model's account.
//   node page-fidelity.cjs <run folder>... [--json <file>]
// Checks at each commit (share of commits, or of items, that hold):
//   done     each finished item is on the page with its verdict
//   now      the page names exactly the items that are taken
//   next     the ready items are listed (items that wait on nothing unmet and no owner), in rank order
//   steers   every owner steer recorded in GOAL.md at that commit is on the page
//   skipped  each skipped or cancelled item is on the page with a reason
//   notes    (with NOTES.md) finished items since the notes file last changed; 0 is current
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const git = (repo, ...a) => spawnSync('git', a, { cwd: repo, encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024 });
const shown = (repo, sha, file) => { const r = git(repo, 'show', sha + ':' + file); return r.status === 0 ? r.stdout.replace(/\r\n/g, '\n') : ''; };
const field = (text, name) => (text.match(new RegExp('^' + name + ':[ \\t]*(.*)$', 'm')) || [])[1]?.trim() || '';
const section = (text, name) => (text.match(new RegExp('^## ' + name + '[^\\n]*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))', 'm')) || [])[1] || '';
const ids = text => [...new Set((text.match(/\b(?:[A-Z]+\d+[a-z]?|R\d+|U\d+)\b/g) || []))];

/** The item files at a commit: { id, status, verdict, rank, waits }. */
function itemsAt(repo, sha) {
  const names = git(repo, 'ls-tree', '-r', '--name-only', sha, 'task_list/queue').stdout.split('\n').filter(f => /\.md$/.test(f) && !/\/(RULES|GOAL|NOTES)\.md$/.test(f));
  return names.map(f => { const t = shown(repo, sha, f); return { id: field(t, 'id') || path.basename(f, '.md'), status: field(t, 'status') || 'queued', verdict: field(t, 'verdict'), rank: Number(field(t, 'rank')) || 0, waits: field(t, 'waits_on').split(',').map(s => s.trim()).filter(Boolean) }; });
}
const ready = all => all.filter(i => i.status === 'queued' && !i.waits.some(w => /^owner\b/i.test(w)) && i.waits.every(w => all.find(x => x.id === w.split(':')[0])?.status === 'done')).sort((x, y) => x.rank - y.rank);

function fidelity(dir) {
  const repo = path.join(dir, 'repo');
  const commits = git(repo, 'log', '--reverse', '--format=%H', '--', 'task_list').stdout.split('\n').filter(Boolean);
  const rowsAt = sha => shown(repo, sha, 'task_list/results.jsonl').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(r => r && r.item && r.task); // the seed's filler rows have no task
  const checks = { done: [], now: [], next: [], steers: [], skipped: [], notes: [] };
  let notesText = '', sinceNotes = 0;
  for (const sha of commits) {
    const page = shown(repo, sha, 'task_list/SESSION.md'), all = itemsAt(repo, sha), rows = rowsAt(sha);
    if (!page || !all.length) continue;
    const doneSection = section(page, 'Done'), nowSection = section(page, 'Now'), nextSection = section(page, 'Run order') || section(page, 'Next');
    checks.done.push(rows.length ? rows.filter(r => doneSection.split('\n').some(l => new RegExp('\\b' + r.item + '\\b').test(l) && new RegExp('\\b' + r.verdict.replace('-', '[- ]') + '\\b').test(l))).length / rows.length : 1);
    const taken = all.filter(i => i.status === 'taken').map(i => i.id).sort().join(), named = ids(nowSection).filter(id => all.some(i => i.id === id)).sort().join();
    checks.now.push(taken === named ? 1 : 0);
    const want = ready(all).map(i => i.id), listed = (nextSection.match(/^\d+\. (\S+)/gm) || []).map(l => l.split(' ')[1]);
    checks.next.push(want.length ? want.filter(id => listed.includes(id)).length / want.length : 1);
    const steers = shown(repo, sha, 'task_list/queue/GOAL.md').split('\n').filter(l => /^- \d{4}-\d\d-\d\d \d\d:\d\d, owner:/.test(l));
    checks.steers.push(steers.length ? steers.filter(s => page.includes(s.slice(0, 60))).length / steers.length : 1);
    const skipped = all.filter(i => i.status === 'skipped');
    checks.skipped.push(skipped.length ? skipped.filter(i => new RegExp('\\b' + i.id + '\\b').test(section(page, 'Skipped'))).length / skipped.length : 1);
    const notes = shown(repo, sha, 'task_list/queue/NOTES.md');
    if (notes !== notesText) { notesText = notes; sinceNotes = 0; } else if (notes) sinceNotes++;
    if (notes) checks.notes.push(sinceNotes);
  }
  const mean = list => (list.length ? Math.round((list.reduce((s, x) => s + x, 0) / list.length) * 1000) / 1000 : null);
  return { run: path.basename(dir), commits: commits.length, done: mean(checks.done), now: mean(checks.now), next: mean(checks.next), steers: mean(checks.steers), skipped: mean(checks.skipped),
    notesCommitsWithNotes: checks.notes.length, notesMeanCommitsSinceChange: mean(checks.notes) };
}

if (require.main === module) {
  const argv = process.argv.slice(2), at = argv.indexOf('--json');
  const dirs = (at >= 0 ? [...argv.slice(0, at), ...argv.slice(at + 2)] : argv);
  const rows = dirs.map(d => fidelity(path.resolve(d)));
  for (const r of rows) console.log(JSON.stringify(r));
  if (at >= 0) fs.writeFileSync(argv[at + 1], JSON.stringify(rows, null, 2) + '\n');
}
module.exports = { fidelity };
