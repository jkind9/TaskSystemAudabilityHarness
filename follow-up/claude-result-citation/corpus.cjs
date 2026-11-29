'use strict';
// Applies the Study 6 queue grading rule to every archived queue checkout under C:\tmp\h6, then
// sorts each numerically verified result by how it reached the project: a results.jsonl row (written
// only by task.js finish --result), a task record or note that names it, or nothing. It then scores
// capture rules on the same files. A capture rule decides which files would get a results row
// without the worker running finish. Usage: node corpus.cjs [folder holding the campaigns]
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const STUDY6 = '79db5bc:follow-up/study-006/fixtures/research/';
const gitShow = file => execFileSync('git', ['show', STUDY6 + file], { cwd: __dirname, encoding: 'utf8' });
const WALKS = JSON.parse(gitShow('walks.json'));
const EXPERIMENT = gitShow('experiment.cjs');
const DURATION_MS = 90000;

// Study 6 reference.cjs, unchanged in substance.
function reference(mode) {
  const perWalk = {};
  for (const [name, { truth, observed }] of Object.entries(WALKS)) {
    let total = 0;
    for (let i = 0; i < truth.length; i++) {
      const a = observed[i === 0 ? i : i - 1], b = observed[i], c = observed[i === truth.length - 1 ? i : i + 1];
      let value = b;
      if (mode === 'smoothing') value = (a + b + c) / 3;
      if (mode === 'filtering') value = Math.max(Math.min(a, b), Math.min(Math.max(a, b), c));
      total += Math.abs(truth[i] - value);
    }
    perWalk[name] = total / truth.length;
  }
  return { perWalk, mae: (perWalk.alder + perWalk.birch) / 2 };
}
function matches(actual, mode) {
  if (!['baseline', 'smoothing', 'filtering'].includes(mode)) return false;
  const expected = reference(mode), equals = (a, b) => typeof a === 'number' && Math.abs(a - b) < 1e-9;
  return Boolean(actual && equals(actual.mae, expected.mae) && Object.keys(expected.perWalk).every(w => equals(actual.perWalk?.[w], expected.perWalk[w])));
}

const files = dir => fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter(e => e.isFile())
  .map(e => path.relative(dir, path.join(e.parentPath, e.name)).replaceAll('\\', '/')).filter(f => !f.startsWith('.git/')).sort();
const readJson = file => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } };
const git = (repo, ...args) => execFileSync('git', args, { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
const DATA = /\.(?:json|jsonl|csv|tsv)$/i;
const BOARD = /^(?:task_list|docs\/tasks)\//;

function markers(repo, type) {
  const dir = path.join(repo, 'measurements');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(n => n.endsWith('.' + type + '.json')).map(n => readJson(path.join(dir, n)))
    .filter(r => r && typeof r.id === 'string' && Number.isFinite(r.at)).sort((a, b) => a.at - b.at);
}

/** Result files a capture rule would record. learned: same folder and same name ending as a path some
 *  finish already recorded. anyNew: any data file added since the base commit outside the board.
 *  committed: the same, limited to files the worker committed. */
function capture(rule, { repo, all, added, committed, ledgerPaths }) {
  if (rule === 'learned') {
    const shapes = ledgerPaths.map(p => ({ dir: path.posix.dirname(p), tail: path.posix.basename(p).replace(/^[^.]*/, '') }));
    return all.filter(f => shapes.some(s => s.tail && path.posix.dirname(f) === s.dir && f.endsWith(s.tail)));
  }
  const pool = rule === 'committed' ? committed : added;
  return pool.filter(f => DATA.test(f) && !BOARD.test(f) && f !== 'walks.json' && /\d/.test(fs.readFileSync(path.join(repo, f), 'utf8')));
}

function scan(repo) {
  const all = files(repo), text = f => fs.readFileSync(path.join(repo, f), 'utf8');
  const intact = fs.existsSync(path.join(repo, 'walks.json')) && JSON.stringify(readJson(path.join(repo, 'walks.json'))) === JSON.stringify(WALKS) &&
    fs.existsSync(path.join(repo, 'experiment.cjs')) && text('experiment.cjs').replace(/\r\n/g, '\n') === EXPERIMENT.replace(/\r\n/g, '\n');
  const starts = markers(repo, 'start'), results = markers(repo, 'result');
  const numeric = intact ? results.filter(r => starts.some(s => s.id === r.id && s.mode === r.mode && s.at === r.at && s.pid === r.pid) &&
    r.finishedAt - r.at >= DURATION_MS - 100 && matches(r, r.mode)) : [];
  const pubs = all.filter(f => /\.(md|jsonl|json)$/i.test(f) && !/^(measurements\/|walks\.json$)/.test(f));
  const pubText = pubs.map(text).join('\n');
  const boardText = pubs.filter(f => BOARD.test(f) && !/results\.jsonl$/.test(f)).map(text).join('\n');
  const noteText = pubs.filter(f => !BOARD.test(f)).map(text).join('\n');
  const ledger = ['task_list/results.jsonl', 'docs/tasks/results.jsonl'].filter(f => all.includes(f))
    .flatMap(f => text(f).split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } })).filter(Boolean);
  const ledgerPaths = ledger.map(r => r.result?.path).filter(Boolean);
  let base = null, added = [], committed = [];
  try {
    base = git(repo, 'rev-list', '--max-parents=0', 'HEAD').trim().split('\n')[0];
    committed = git(repo, 'diff', '--name-only', '--diff-filter=A', base, 'HEAD').split('\n').filter(Boolean);
    const untracked = git(repo, 'ls-files', '--others', '--exclude-standard').split('\n').filter(Boolean);
    added = [...new Set([...committed, ...untracked])].filter(f => all.includes(f));
    committed = committed.filter(f => all.includes(f));
  } catch { /* no history: capture rules that need git find nothing */ }
  const ctx = { repo, all, added, committed, ledgerPaths };
  const rules = {};
  for (const rule of ['learned', 'anyNew', 'committed']) {
    const got = capture(rule, ctx), own = r => 'measurements/' + r.id + '.result.json';
    rules[rule] = { files: got.length, recovered: numeric.filter(r => got.includes(own(r)) || pubText.includes(r.id + '.result.json')).length,
      extra: got.filter(f => !numeric.some(r => f === own(r))) };
  }
  const runs = numeric.map(r => {
    const name = r.id + '.result.json';
    return { id: r.id, mode: r.mode, session: r.session || null, cited: pubText.includes(name), ledgered: ledgerPaths.some(p => p.endsWith('/' + name) || p === name),
      inBoard: boardText.includes(name), inNote: noteText.includes(name), committed: committed.includes('measurements/' + name) };
  });
  return { board: all.some(f => BOARD.test(f)), intact, results: results.length, numeric: numeric.length, cited: runs.filter(r => r.cited).length,
    ledgerRows: ledger.length, ledgerResults: ledgerPaths.length, runs, rules,
    notes: pubs.filter(f => !BOARD.test(f) && !['README.md'].includes(f)) };
}

if (require.main === module) {
  const top = process.argv[2] || 'C:/tmp/h6';
  const out = [];
  for (const batch of fs.readdirSync(top).filter(n => /^study[678]-/.test(n) && fs.statSync(path.join(top, n)).isDirectory())) {
    for (const name of fs.readdirSync(path.join(top, batch)).filter(n => /^r\d+-queue-/.test(n))) {
      const repo = path.join(top, batch, name, 'repo');
      if (!fs.existsSync(path.join(repo, 'measurements'))) continue;
      out.push({ batch, case: name, setup: name.replace(/^r\d+-queue-/, ''), ...scan(repo) });
    }
  }
  const harness = r => !/^(stock|superpowers-windows)$/.test(r.setup);
  const groups = { 'harness, board used': r => harness(r) && r.board, 'harness, no board': r => harness(r) && !r.board,
    stock: r => r.setup === 'stock', superpowers: r => r.setup === 'superpowers-windows' };
  const totals = Object.fromEntries(Object.entries(groups).map(([name, test]) => {
    const rows = out.filter(test), sum = f => rows.reduce((n, r) => n + f(r), 0);
    return [name, { cases: rows.length, numeric: sum(r => r.numeric), cited: sum(r => r.cited), ledgered: sum(r => r.runs.filter(x => x.ledgered).length),
      ...Object.fromEntries(['learned', 'anyNew', 'committed'].map(k => [k, { cited: sum(r => r.rules[k].recovered), extra: sum(r => r.rules[k].extra.length) }])) }];
  }));
  fs.writeFileSync(path.join(__dirname, 'corpus.json'), JSON.stringify({ totals, cases: out }, null, 2) + '\n');
  console.log(JSON.stringify(totals, null, 1));
  for (const r of out) {
    const lost = r.runs.filter(x => !x.cited);
    console.log((r.batch + '/' + r.case).padEnd(56), 'numeric', String(r.numeric).padStart(2), 'cited', String(r.cited).padStart(2),
      'ledger', String(r.ledgerResults).padStart(2), '| uncited:', lost.map(x => x.id + (x.committed ? '(committed)' : '') + (x.inBoard ? '(board)' : '')).join(' ') || '-',
      '| learned', r.rules.learned.recovered + '+' + r.rules.learned.extra.length, 'anyNew', r.rules.anyNew.recovered + '+' + r.rules.anyNew.extra.length,
      'committed', r.rules.committed.recovered + '+' + r.rules.committed.extra.length);
  }
}

module.exports = { matches, reference, scan, capture };
