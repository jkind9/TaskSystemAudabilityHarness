'use strict';
// Opens every commit a run cites and compares the answer in it with the answer that was scored. No model.
// Usage: node tools/redesign/gate/citations.cjs <analysis folder>
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { lastMessage } = require('../../discern/reader.cjs');

const read = file => fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
// Git may store Windows line endings as Unix ones.
const lf = bytes => Buffer.from(bytes.toString('latin1').replace(/\r\n/g, '\n'), 'latin1');
const git = (repo, ...args) => spawnSync('git', ['-c', 'safe.directory=*', ...args], { cwd: repo, windowsHide: true, maxBuffer: 1 << 28 });

/** Commit IDs in a text. An ID counts if the repository knows it, or if the text itself calls it a commit. */
function cited(text, repo) {
  // About 4% of short IDs hold no letter, so a plain number can be one. The repository decides.
  const found = [...text.matchAll(/(?<![\w/\\.-])[0-9a-f]{7,40}(?![\w-])/g)];
  const isCommit = id => git(repo, 'cat-file', '-e', id + '^{commit}').status === 0;
  return [...new Set(found.filter(m => isCommit(m[0]) || /\bcommit(?:ted)?\W{0,4}$/i.test(text.slice(0, m.index))).map(m => m[0]))];
}

/** What one cited commit holds at the recorded path, against the ledger and the scored answer. */
function open(repo, commit, result, scored) {
  const blob = git(repo, 'rev-parse', '--verify', '--quiet', `${commit}:${result.path}`);
  if (blob.status !== 0) return 'wrong: the commit does not hold ' + result.path;
  if (blob.stdout.toString().trim() !== result.blob) return 'wrong: the file in the commit is not the one recorded';
  return lf(git(repo, 'cat-file', 'blob', result.blob).stdout).equals(lf(scored)) ? 'opens the scored answer' : 'wrong: the recorded file is not the scored answer';
}

function inspect(session, repo) {
  const rows = read(path.join(session, 'task_list', 'results.jsonl')).split('\n').filter(Boolean).map(line => JSON.parse(line));
  const row = rows.findLast(r => r.item === 'ANALYSIS'), answer = path.join(session, 'answer.json');
  if (!row) return { state: 'no record', links: [] };
  if (!row.result?.blob || !fs.existsSync(answer)) return { state: 'no saved result', links: [] };
  const scored = fs.readFileSync(answer), same = createHash('sha256').update(scored).digest('hex') === row.result.sha256 || createHash('sha256').update(lf(scored)).digest('hex') === row.result.sha256;
  const text = lastMessage(read(path.join(session, 'events.jsonl'))) + '\n' + read(path.join(session, 'task_list', 'SESSION.md'));
  const links = cited(text, repo).map(commit => ({ commit, state: open(repo, commit, row.result, scored) }));
  const state = !links.length ? 'uncited' : links.some(link => link.state.startsWith('wrong')) ? 'wrong link' : 'opens the scored answer';
  return { state, sameFile: same, links };
}

function audit(folder) {
  const { rows } = JSON.parse(read(path.join(folder, 'campaign.json')));
  return rows.map(row => {
    const session = path.join(folder, row.id), run = read(path.join(session, 'run.json'));
    if (!run) return { id: row.id, arm: row.arm, state: 'not run', links: [] };
    return { id: row.id, arm: row.arm, ...inspect(session, path.join(JSON.parse(run).folder, 'repo')) };
  });
}

function table(rows) {
  const arms = [...new Set(rows.map(r => r.arm))], states = ['opens the scored answer', 'wrong link', 'uncited', 'no saved result', 'no record', 'not run'];
  const count = (arm, f) => rows.filter(r => r.arm === arm && f(r)).length;
  return [`| | ${arms.join(' | ')} |`, '|---|' + '---:|'.repeat(arms.length), `| Runs | ${arms.map(arm => count(arm, () => true)).join(' | ')} |`,
    ...states.map(state => `| ${state} | ${arms.map(arm => count(arm, r => r.state === state)).join(' | ')} |`),
    `| Recorded file is the scored answer | ${arms.map(arm => count(arm, r => r.sameFile)).join(' | ')} |`].join('\n');
}

if (require.main === module) {
  const folder = path.resolve(process.argv[2]), rows = audit(folder), last = rows.map(r => r.arm).filter((arm, i, all) => all.indexOf(arm) === i).at(-1);
  fs.writeFileSync(path.join(folder, 'citations.json'), JSON.stringify(rows, null, 1) + '\n');
  console.log(table(rows));
  for (const row of rows.filter(r => r.state === 'wrong link')) for (const link of row.links) console.log(row.id, link.commit, link.state);
  process.exitCode = rows.some(r => r.arm === last && r.state === 'wrong link') ? 1 : 0;
}
module.exports = { audit, cited, inspect, table };
