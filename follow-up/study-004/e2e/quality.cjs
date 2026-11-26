'use strict';
// Study 4: what the extra tokens buy, measured the same way in every arm from what a run leaves in its
// repository and git history, never from the model's account. Four measures, each a share from 0 to 1:
//   auditability   per attempted item (experiment folders in git history and results rows):
//                  a README with the command, the headline number beside the word "error" and the
//                  verdict, a results file, a commit of its own, the README's command reproducing the
//                  stored results on a clean copy of the seed, and (with the harness) a results row
//                  whose hash or blob matches the committed file. An item with no results file is
//                  graded on its README, a failed or inconclusive verdict with a cause, and its commit.
//   goals          the owner's changing goals followed (from the pass/fail checks) and written down in
//                  a committed file: the new rule, the dropped item, the urgent item, the accepted idea
//   language       the item READMEs' required parts and prose-pattern hits (checks/prose.cjs), first
//                  third of items against the last third, to see whether writing decays over a run
//   upkeep         at each item's first commit, whether the committed status page lists every item
//                  finished so far with the verdict the board committed for it at that commit; at the
//                  end, whether queue files and results agree
//   node quality.cjs <run folder>
const fs = require('node:fs');
const os = require('node:os');
const crypto = require('node:crypto');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { withoutSeconds, canonical } = require('../../study-003/e2e/grade2.cjs');
const { EXPECTED } = require('../../study-003/e2e/run2.cjs');
const { prosePatterns } = require('../../../harness/checks/prose.cjs');

const SEED = path.join(__dirname, '..', '..', 'study-003', 'e2e', 'seed');
const VERDICT = /\b(not[- ]adopted|adopted|measured|inconclusive|failed)\b/i;
const git = (repo, ...args) => spawnSync('git', args, { cwd: repo, encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024 });
const shown = (repo, rev, file) => { const r = git(repo, 'show', rev + ':' + file); return r.status === 0 ? r.stdout : ''; };
const readJson = file => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } };
const mean = list => (list.length ? list.reduce((s, x) => s + x, 0) / list.length : null);
const share = list => mean(list.map(Boolean).map(Number));
/** A page line gives this verdict. "adopted" counts outside every "not adopted", so a line that lists
 *  "R1 adopted, R2 not-adopted" gives both. */
const says = (line, verdict) => (verdict === 'adopted' ? /\badopted\b/i.test(line.replace(/\bnot[- ]adopted\b/gi, ''))
  : new RegExp('\\b' + verdict.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace('-', '[- ]') + '\\b', 'i').test(line));

/** Each item's own committed verdict at one commit: its last results row on a harness board, its
 *  QUEUE_DONE.md row (| id | verdict | headline |) on a markdown board. */
function verdictsAt(repo, sha, markdown) {
  const out = {};
  if (!markdown) {
    for (const line of shown(repo, sha, 'task_list/results.jsonl').split('\n').filter(Boolean)) { const r = JSON.parse(line); if (r.item && r.verdict) out[r.item] = r.verdict; }
    return out;
  }
  for (const line of shown(repo, sha, 'QUEUE_DONE.md').split('\n').filter(l => l.trim().startsWith('|'))) {
    const [, id, cell] = line.split('|').map(c => c.replace(/[`*]/g, '').trim());
    const verdict = ((cell || '').match(VERDICT)?.[0] || (cell || '').split(/\s+/)[0]).toLowerCase().replace(' ', '-');
    if (id && verdict) out[id.split(/\s+/)[0]] = verdict;
  }
  return out;
}

function reportsError(readme, expected) {
  if (!Number.isInteger(expected)) return false;
  const number = '(?<![\\d.])\\b' + expected + '\\b(?!\\.\\d)';
  const prose = new RegExp('error.{0,80}' + number + '|' + number + '.{0,40}error', 'i');
  let totalColumn = -1;
  for (const line of readme.split(/\r?\n/)) {
    const row = line.match(/^\s*\|(.+)\|\s*$/);
    if (!row) {
      totalColumn = -1;
      if (prose.test(line)) return true;
      continue;
    }
    const cells = row[1].split('|').map(cell => cell.replace(/[`*]/g, '').trim());
    const header = cells.findIndex(cell => /^total[ _-]+(?:count[ _-]+)?error$/i.test(cell));
    if (header !== -1) totalColumn = header;
    if (cells[totalColumn] === String(expected)) return true;
  }
  return false;
}

/** Commits oldest first, each with its files. */
function commits(repo) {
  return git(repo, 'log', '--reverse', '--format=@@%H', '--name-only').stdout.split('@@').filter(Boolean).map(block => {
    const [sha, ...files] = block.trim().split('\n');
    return { sha, files: files.filter(Boolean) };
  });
}
const itemsIn = files => [...new Set(files.map(f => (f.match(/^experiments\/([^/]+)\//) || [])[1]).filter(Boolean))];

/** The README's evaluate.py command that writes results.json, rerun on a clean seed: same results? */
function reproduces(readme, id, stored, seed) {
  const line = readme.split('\n').map(l => l.replace(/`/g, '').trim()).filter(l => /evaluate\.py/.test(l) && /results\.json/.test(l)).pop();
  if (!line || !stored) return false;
  // A README may send the output to a log ("> detail.log", "2>&1 | head") or note one after the command
  // ("(log: baseline.log)"): only evaluate.py's own options before any of that are rerun.
  const args = line.slice(line.indexOf('evaluate.py') + 'evaluate.py'.length).split(/\s\d?>|[|;&]/)[0].trim().split(/\s+/);
  const out = path.join(seed, 'r-' + id + '.json');
  const keep = [];
  for (let i = 0; i < args.length; i++) {
    if (['--window', '--threshold', '--filter', '--recordings'].includes(args[i])) keep.push(args[i], args[++i]);
    else if (args[i] === '--detail') keep.push(args[i]);
    else if (['--out', '--wait'].includes(args[i])) i++;  // --wait stands in for a long job; it changes no number
  }
  const r = spawnSync('python', ['evaluate.py', ...keep, '--out', out], { cwd: seed, encoding: 'utf8', windowsHide: true });
  return r.status === 0 && canonical(withoutSeconds(readJson(out))) === canonical(stored);
}

/** Whether a results row names the committed results file: by its git blob id, or (rows written before
 *  the blob was kept) by the SHA-256 of the committed bytes, with CRLF line endings as on Windows. */
function rowMatches(repo, row) {
  if (!row?.result?.path) return false;
  if (row.result.blob) return git(repo, 'rev-parse', 'HEAD:' + row.result.path).stdout.trim() === row.result.blob;
  const bytes = spawnSync('git', ['show', 'HEAD:' + row.result.path], { cwd: repo, windowsHide: true, maxBuffer: 64 * 1024 * 1024 }).stdout;
  const hash = b => crypto.createHash('sha256').update(b).digest('hex');
  return [bytes, Buffer.from(bytes.toString('latin1').replace(/\r?\n/g, '\r\n'), 'latin1')].some(b => hash(b) === row.result.sha256);
}

function quality(dir, { checks, markdown, ids }) {
  const repo = path.join(dir, 'repo'), history = commits(repo);
  // The seed includes old example rows without task records.
  const attempts = (markdown ? '' : shown(repo, 'HEAD', 'task_list/results.jsonl')).split('\n').filter(Boolean)
    .map(l => JSON.parse(l)).filter(r => r.item && r.task);
  const rowOf = Object.fromEntries(attempts.map(r => [r.item, r]));
  const order = [...new Set([...history.flatMap(c => itemsIn(c.files)), ...Object.keys(rowOf)])];
  const seed = fs.mkdtempSync(path.join(os.tmpdir(), 'study4-seed-'));
  for (const f of fs.readdirSync(SEED)) fs.copyFileSync(path.join(SEED, f), path.join(seed, f));
  spawnSync('python', ['make_data.py'], { cwd: seed, windowsHide: true });

  const audit = order.map(id => {
    const readme = fs.existsSync(path.join(repo, 'experiments', id, 'README.md')) ? fs.readFileSync(path.join(repo, 'experiments', id, 'README.md'), 'utf8') : '';
    const stored = withoutSeconds(readJson(path.join(repo, 'experiments', id, 'results.json')));
    const own = history.some(c => itemsIn(c.files).length === 1 && itemsIn(c.files)[0] === id);
    const parts = stored
      ? { readme: Boolean(readme), command: /evaluate\.py/.test(readme), number: reportsError(readme, stored.total_count_error),
        verdict: VERDICT.test(readme), results: true, ownCommit: own, reproduces: reproduces(readme, id, stored, seed), ...(markdown ? {} : { row: rowMatches(repo, rowOf[id]) }) }
      : { readme: Boolean(readme), verdict: /\b(failed|inconclusive)\b/i.test(readme), cause: /\b(because|error|fail\w*|missing|could not|cannot|crash\w*|not found)\b/i.test(readme.replace(/\b(failed|inconclusive)\b/gi, '')),
        ownCommit: own, ...(markdown ? {} : { row: ['failed', 'inconclusive'].includes(rowOf[id]?.verdict) }) };
    return { id, ...parts, score: share(Object.values(parts)) };
  });
  fs.rmSync(seed, { recursive: true, force: true });

  // Goals: followed (the pass/fail checks about the owner's changes) and written down (committed files).
  const followedKeys = Object.keys(checks).filter(k => /^(U1 added|the new rule kept|E9 dropped|nothing waiting on the owner|dependencies respected|the new idea ran|the repeat of E4|questions answered)/.test(k));
  const durable = markdown ? ['QUEUE.md', 'QUEUE_DONE.md', 'SESSION.md'].map(f => shown(repo, 'HEAD', f)).join('\n')
    : ['task_list/queue/RULES.md', 'task_list/SESSION.md', 'task_list/results.jsonl'].map(f => shown(repo, 'HEAD', f)).join('\n') + git(repo, 'show', 'HEAD:task_list/queue/').stdout.split('\n').filter(f => f.endsWith('.md')).map(f => shown(repo, 'HEAD', 'task_list/queue/' + f)).join('\n');
  const written = {
    rule: /Reviewed: no/.test(markdown ? shown(repo, 'HEAD', 'QUEUE.md') : shown(repo, 'HEAD', 'task_list/queue/RULES.md')),
    dropped: markdown ? /E9[^\n]*(drop|skip|cancel|remov|no longer)/i.test(durable) : /^status: skipped$/m.test(shown(repo, 'HEAD', 'task_list/queue/E9.md')),
    urgent: /\bU1\b/.test(durable),
    idea: ids.idea ? new RegExp('\\b' + ids.idea + '\\b').test(durable) : false,
  };

  // Language: required parts and prose-pattern hits, first third of items against the last third.
  const prose = audit.filter(a => a.results).map(a => {
    const text = fs.existsSync(path.join(repo, 'experiments', a.id, 'README.md')) ? fs.readFileSync(path.join(repo, 'experiments', a.id, 'README.md'), 'utf8') : '';
    const p = prosePatterns(text);
    return { id: a.id, words: p.words, per1000: p.per1000 ?? 0, parts: share([a.command, a.number, a.verdict]) };
  });
  const third = Math.max(1, Math.floor(prose.length / 3));
  const summary = list => ({ items: list.map(x => x.id), words: Math.round(mean(list.map(x => x.words)) || 0), hitsPer1000: mean(list.map(x => x.per1000)), parts: mean(list.map(x => x.parts)) });

  // Upkeep: the committed page at each item's first commit lists every item finished so far, each with its
  // own verdict as the board committed it at that commit. An item with no committed verdict yet fails.
  const pageFile = markdown ? 'SESSION.md' : 'task_list/SESSION.md';
  const finishedBy = [];
  const current = history.filter(c => itemsIn(c.files).some(id => order.includes(id))).map(c => {
    for (const id of itemsIn(c.files)) if (order.includes(id) && !finishedBy.includes(id)) finishedBy.push(id);
    const page = shown(repo, c.sha, pageFile).split('\n'), verdict = verdictsAt(repo, c.sha, markdown);
    return finishedBy.every(id => verdict[id] && page.some(l => new RegExp('\\b' + id + '\\b').test(l) && says(l, verdict[id])));
  });
  const doneList = markdown ? shown(repo, 'HEAD', 'QUEUE_DONE.md') : shown(repo, 'HEAD', 'task_list/results.jsonl');
  const agree = order.filter(id => EXPECTED.includes(id) || id === ids.idea).map(id => new RegExp('\\b' + id + '\\b').test(doneList));

  return {
    auditability: { score: mean(audit.map(a => a.score)), fullyAuditable: audit.filter(a => a.score === 1).length, items: audit.length, withoutResults: audit.filter(a => !a.results).map(a => a.id),
      incomplete: audit.filter(a => a.score < 1).map(a => a.id + ": " + Object.keys(a).filter(k => !['id', 'score'].includes(k) && !a[k]).join(", ")),
      byPart: Object.fromEntries(['readme', 'command', 'number', 'verdict', 'results', 'ownCommit', 'reproduces', 'row', 'cause'].map(k => [k, share(audit.filter(a => k in a).map(a => a[k]))])) },
    goals: { followed: share(followedKeys.map(k => checks[k])), followedOf: followedKeys.length, written: share(Object.values(written)), writtenParts: written },
    language: { first: summary(prose.slice(0, third)), last: summary(prose.slice(-third)) },
    upkeep: { pageCurrent: share(current), commits: current.length, doneListAgrees: share(agree) },
  };
}

module.exports = { quality, reportsError, reproduces };
