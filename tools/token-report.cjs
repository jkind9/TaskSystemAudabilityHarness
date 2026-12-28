'use strict';
// Tokens used in one repository over a time window, from Claude transcripts and Codex session files,
// read line by line (WACV's Claude folder is 2.5 GB). No model is used. Totals follow the harness's
// cost line (task-system/usage.js): fresh input (with cache writes) + cache reads + output.
//   node --max-old-space-size=2048 tools/token-report.cjs --repo <path> [--since <ISO>] [--until <ISO>]
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const readline = require('node:readline');

const total = t => t.fresh + t.cacheRead + t.output;
const empty = () => ({ messages: 0, fresh: 0, cacheRead: 0, output: 0 });
const add = (t, m) => { t.messages += m.messages || 1; t.fresh += m.fresh; t.cacheRead += m.cacheRead; t.output += m.output; return t; };

async function eachLine(file, fn) {
  const lines = readline.createInterface({ input: fs.createReadStream(file), crlfDelay: Infinity });
  for await (const line of lines) if (line) fn(line);
}
const parse = line => { try { return JSON.parse(line); } catch { return null; } };

/** Claude's project folders for a repository: its path with every other character as '-', any case. */
function claudeFolders(repo, home = os.homedir()) {
  const key = path.resolve(repo).replace(/[^A-Za-z0-9]/g, '-').toLowerCase();
  const root = path.join(home, '.claude', 'projects');
  try { return fs.readdirSync(root).filter(n => n.toLowerCase() === key).map(n => path.join(root, n)); } catch { return []; }
}

/** Main and subagent transcripts last written at or after since: { file, session, subagent }. */
function claudeTranscripts(folders, since = 0) {
  const out = [];
  for (const dir of folders) for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith('.jsonl')) out.push({ file: path.join(dir, entry.name), session: entry.name.slice(0, -6), subagent: false });
    const sub = path.join(dir, entry.name, 'subagents');
    if (entry.isDirectory() && fs.existsSync(sub)) for (const name of fs.readdirSync(sub).filter(n => n.endsWith('.jsonl'))) out.push({ file: path.join(sub, name), session: entry.name, subagent: true });
  }
  return out.filter(t => fs.statSync(t.file).mtimeMs >= since);
}

/** A transcript's assistant messages, one per message id (the last copy, which carries the final
 *  output count): { time, fresh, cacheRead, output }. onLine sees every parsed line, for other readers. */
async function claudeMessages(file, onLine = () => {}) {
  const byId = new Map();
  await eachLine(file, line => {
    const r = parse(line);
    if (!r) return;
    onLine(r);
    const m = r.message;
    if (!m || m.role !== 'assistant' || !m.usage || m.model === '<synthetic>' || !r.timestamp) return;
    const u = m.usage;
    byId.set(m.id || r.uuid, { time: Date.parse(r.timestamp), fresh: (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0), cacheRead: u.cache_read_input_tokens || 0, output: u.output_tokens || 0 });
  });
  return [...byId.values()];
}

/** Codex session files whose session ran in the repository, with each turn's usage. Codex counts
 *  cached input inside input_tokens, so fresh input is input minus cached. */
async function codexSessions(repo, since = 0, until = Infinity, home = os.homedir()) {
  const want = path.resolve(repo).toLowerCase(), out = [];
  const walk = dir => { try { return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith('.jsonl') ? [path.join(dir, e.name)] : []); } catch { return []; } };
  for (const file of walk(path.join(home, '.codex', 'sessions')).filter(f => fs.statSync(f).mtimeMs >= since)) {
    let cwd = '', session = path.basename(file, '.jsonl'), previous = '';
    const turns = [];
    await eachLine(file, line => {
      if (!cwd && line.includes('"session_meta"')) { const r = parse(line); cwd = r?.payload?.cwd || ''; session = r?.payload?.id || session; }
      if (!line.includes('"token_count"')) return;
      const r = parse(line), u = r?.payload?.info?.last_token_usage || r?.info?.last_token_usage;
      const cumulative = r?.payload?.info?.total_token_usage || r?.info?.total_token_usage;
      if (cumulative) {
        const key = [cumulative.input_tokens, cumulative.cached_input_tokens, cumulative.output_tokens].join(':');
        if (key === previous) return;  // rate-limit updates can repeat the last usage snapshot
        previous = key;
      }
      const time = Date.parse(r?.timestamp);
      if (u && time >= since && time <= until) turns.push({ time, fresh: (u.input_tokens || 0) - (u.cached_input_tokens || 0), cacheRead: u.cached_input_tokens || 0, output: u.output_tokens || 0 });
    });
    const dir = path.resolve(cwd || '.').toLowerCase();
    if (cwd && (dir === want || dir.startsWith(want + path.sep))) out.push({ session, file, turns });
  }
  return out;
}

/** Tokens per session in the window, for both assistants. */
async function tokenReport({ repo, since = 0, until = Infinity, home = os.homedir() }) {
  const sessions = new Map();
  const into = (key, provider) => sessions.get(key) || sessions.set(key, { provider, session: key.split(':')[1], ...empty() }).get(key);
  for (const t of claudeTranscripts(claudeFolders(repo, home), since)) {
    for (const m of await claudeMessages(t.file)) if (m.time >= since && m.time <= until) add(into('claude:' + t.session, 'claude'), m);
  }
  for (const s of await codexSessions(repo, since, until, home)) for (const m of s.turns) add(into('codex:' + s.session, 'codex'), m);
  const list = [...sessions.values()].filter(s => s.messages);
  const sum = provider => list.filter(s => s.provider === provider).reduce(add, empty());
  return { sessions: list, claude: sum('claude'), codex: sum('codex') };
}

const n = x => x.toLocaleString('en-US');
const line = (label, t) => label + ': ' + n(total(t)) + ' tokens (fresh input ' + n(t.fresh) + ', cache read ' + n(t.cacheRead) + ', output ' + n(t.output) + '; ' + n(t.messages) + ' messages)';

module.exports = { tokenReport, claudeFolders, claudeTranscripts, claudeMessages, eachLine, parse, total, empty, add, line };

if (require.main === module) {
  const arg = name => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
  const repo = arg('--repo');
  if (!repo) { console.error('usage: node tools/token-report.cjs --repo <path> [--since <ISO>] [--until <ISO>]'); process.exit(1); }
  const since = arg('--since') ? Date.parse(arg('--since')) : 0, until = arg('--until') ? Date.parse(arg('--until')) : Infinity;
  if (Number.isNaN(since) || Number.isNaN(until) || since > until) { console.error('Invalid time window: use ISO dates with since at or before until.'); process.exit(1); }
  tokenReport({ repo, since, until }).then(r => {
    console.log(line('Claude, ' + r.sessions.filter(s => s.provider === 'claude').length + ' sessions', r.claude));
    console.log(line('Codex, ' + r.sessions.filter(s => s.provider === 'codex').length + ' sessions', r.codex));
  });
}
