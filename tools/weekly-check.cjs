'use strict';
// The owner's weekly table for Release 1 (docs/release-1-plan.md "The weekly check"), from the task journal and
// records, the dispatcher's hook log, the Claude transcripts and git. No model is used.
//   node --max-old-space-size=2048 tools/weekly-check.cjs --repo <path> --since <time> [--until <time>] [--json]
// Times are ISO; a time without a zone is local, like the journal's. Transcripts and the hook log
// are read line by line. A refused turn end shows in a transcript as a "Stop hook feedback" message
// naming the task, and every turn end leaves a stop_hook_summary line, so the turn after a refusal
// is the assistant messages between the two.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { claudeFolders, claudeTranscripts, claudeMessages, eachLine, parse, total, empty, add, tokenReport } = require('./token-report.cjs');
const { readText, section, title, filesOf, globMatch, copyOkOf } = require('../harness/task-system/lean-board.js');

const HOUR = 3600000;
const median = xs => { const s = [...xs].sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null; };
const journalTime = line => { const m = line.match(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d) /); return m ? new Date(m[1] + 'T' + m[2]).getTime() : NaN; };
const textOf = content => (typeof content === 'string' ? content : Array.isArray(content) ? content.map(c => c.text || '').join('\n') : '');
const listedFiles = text => section(text, 'Files').split('\n').map(l => l.match(/^- (.+?) \(\+\d+ -\d+, \d+ lines?\)$/)?.[1]).filter(Boolean);

/** Journal events in the window: begin, finish and adopt lines, and copy-ok exceptions. */
function journal(board, since, until) {
  let lines = [];
  try { lines = fs.readFileSync(path.join(board, '.journal.log'), 'utf8').split(/\r?\n/); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  const events = lines.map(l => ({ line: l, time: journalTime(l), verb: l.split(' ')[2], id: l.split(' ')[3] })).filter(e => e.time >= since && e.time <= until);
  const of = verb => events.filter(e => e.verb === verb);
  // How long an adopted task sat open: from its begin to its finish (docs/release-1-plan.md's 0.5 to 19.2 hours).
  const first = verb => new Map(lines.filter(l => l.split(' ')[2] === verb).reverse().map(l => [l.split(' ')[3], journalTime(l)]));
  const begun = first('begin'), done = first('finish');
  const adopted = [...new Set(of('adopt').map(e => e.id))];
  const open = adopted.filter(id => done.has(id)).map(id => (done.get(id) - begun.get(id)) / HOUR).filter(h => h >= 0);
  const copies = events.map(e => e.line.match(/ files add (\S+) (\S+) copy-ok: (.*)$/)).filter(Boolean).map(([, id, files, reason]) => ({ id, files, reason }));
  const finished = new Map(of('finish').map(e => [e.line.match(/ done\/(\S+)/)?.[1], e.time]));
  return { begun: of('begin').length, finished: of('finish').length, adoptions: of('adopt').length, adopted: adopted.length, openHours: open, copies, finishedFiles: finished };
}

/** Records finished in the window: undeclared files in their Files lists, and their cost lines. */
function records(board, finishedFiles) {
  const out = { count: 0, withUndeclared: 0, undeclared: 0, tokens: [] };
  for (const file of finishedFiles.keys()) {
    let text;
    try { text = readText(path.join(board, 'done', file)); } catch { continue; }
    out.count++;
    const declared = filesOf(text);
    const listed = listedFiles(text);
    const undeclared = listed.filter(p => !declared.some(g => globMatch(g, p)));
    if (undeclared.length) { out.withUndeclared++; out.undeclared += undeclared.length; }
    const cost = text.match(/^- cost: .*?Claude tokens ([\d,]+)/m);
    if (cost) out.tokens.push(Number(cost[1].replace(/,/g, '')));
  }
  return out;
}

/** One pass over the repository's main Claude transcripts. */
async function transcripts(repo, since, until, home = os.homedir()) {
  const out = { finishRefusals: [], gateRefusals: [], stopRefusals: [], startUncommitted: [], afterRefusal: empty() };
  for (const t of claudeTranscripts(claudeFolders(repo, home), since).filter(t => !t.subagent)) {
    const tools = new Map(), stops = [], refusals = [];
    let startSeen = false;
    const messages = await claudeMessages(t.file, r => {
      const time = Date.parse(r.timestamp), inWindow = time >= since && time <= until;
      if (r.type === 'system' && r.subtype === 'stop_hook_summary') stops.push(time);
      if (r.attachment?.hookEvent === 'SessionStart' && !startSeen) {
        const m = String(r.attachment.stdout || '').match(/(\d+) files? uncommitted, (?:under an hour|(\d+) hours?) since/);
        if (m && inWindow) { startSeen = true; out.startUncommitted.push(Number(m[1])); }
      }
      const content = r.message?.content;
      if (!Array.isArray(content)) {
        const stop = typeof content === 'string' && content.startsWith('Stop hook feedback:') && content.match(/Task (\S+) is still open/);
        if (stop && inWindow) refusals.push({ session: t.session, task: stop[1], time });
        return;
      }
      for (const c of content) {
        if (c.type === 'tool_use') tools.set(c.id, { name: c.name, command: String(c.input?.command || ''), file: String(c.input?.file_path || '') });
        if (c.type !== 'tool_result' || !inWindow) continue;
        const use = tools.get(c.tool_use_id), text = textOf(c.content);
        if (!use) continue;
        const refused = /task\.js/.test(use.command) && /\bfinish\b/.test(use.command) && text.match(/Task (\S+) not finished:[ \t]*(.*)\n?[ \t]*(.*)/);
        if (refused) out.finishRefusals.push({ session: t.session, task: refused[1], reason: refused[2] || refused[3],
          files: [...text.matchAll(/(?:e\.g\. |; )(.+?): "/g)].map(m => m[1]) });
        if (/\.(c|m)js$/i.test(use.file) && /TASK GATE/.test(text)) out.gateRefusals.push({ session: t.session, file: use.file });
      }
    });
    // The refused stop writes its own summary line just after the feedback, so the turn that follows
    // runs from the first reply after the refusal to the next summary after that reply.
    for (const r of refusals) {
      const first = messages.filter(m => m.time > r.time).sort((a, b) => a.time - b.time)[0];
      const end = first ? stops.find(s => s >= first.time) ?? Infinity : -Infinity;
      for (const m of messages) if (m.time > r.time && m.time <= Math.min(end, until)) add(out.afterRefusal, m);
    }
    out.stopRefusals.push(...refusals);
  }
  return out;
}

/** Stop events in the hook log, all projects: turn ends, refusals, sessions, repeats in a session. */
async function stopGate(hookLog, since, until) {
  const out = { turnEnds: 0, refused: 0, gaveUp: 0, perSession: new Map() };
  if (!fs.existsSync(hookLog)) return out;
  await eachLine(hookLog, line => {
    if (!line.includes('"event":"Stop"')) return;
    const e = parse(line), time = Date.parse(e?.time);
    // Real Claude and Codex session ids are UUIDs; harness tests run in the installed copy log ids such as stop-once-*.
    if (!e || !(time >= since && time <= until) || !/^[0-9a-f]{8}-[0-9a-f]{4}-/.test(e.session || '')) return;
    out.turnEnds++;
    if (e.gaveUp) out.gaveUp++;
    if (e.blocked) { out.refused++; out.perSession.set(e.session, (out.perSession.get(e.session) || 0) + 1); }
  });
  return out;
}

function commits(repo, since, until) {
  const r = spawnSync('git', ['log', '--format=%ct'], { cwd: repo, encoding: 'utf8', windowsHide: true });
  const all = r.status === 0 ? r.stdout.split('\n').filter(Boolean).map(s => Number(s) * 1000) : [];
  const inside = all.filter(t => t >= since && t <= until).sort((a, b) => a - b);
  const last = all.filter(t => t <= until).sort((a, b) => b - a)[0];
  const points = [since, ...inside, Math.min(until, Date.now())];
  const gaps = points.slice(1).map((t, i) => (t - points[i]) / HOUR);
  return { count: inside.length, longestGap: gaps.length ? Math.max(...gaps) : null, sinceLast: last ? (Math.min(until, Date.now()) - last) / HOUR : null };
}

async function weeklyCheck({ repo, since, until = Infinity, hookLog = path.join(os.homedir(), '.agents', 'harness', 'state', 'hook-runs.jsonl') }) {
  const board = path.join(repo, 'task_list');
  const j = journal(board, since, until);
  const [t, stops, tokens] = await Promise.all([transcripts(repo, since, until), stopGate(hookLog, since, until), tokenReport({ repo, since, until })]);
  const perTask = new Map();
  for (const r of t.stopRefusals) perTask.set(r.session + ' ' + r.task, (perTask.get(r.session + ' ' + r.task) || 0) + 1);
  const recs = records(board, j.finishedFiles);
  return {
    tasks: { begun: j.begun, finished: j.finished, adopted: j.adopted, adoptions: j.adoptions, openHours: j.openHours },
    finishRefusals: { count: t.finishRefusals.length, tasks: new Set(t.finishRefusals.map(r => r.task)).size,
      byReason: t.finishRefusals.reduce((m, r) => { const k = /duplicate block/.test(r.reason) ? 'duplicate blocks' : /lines \(limit/.test(r.reason) ? 'over 800 lines' : /names no check/.test(r.reason) ? 'no check named' : 'other'; m[k] = (m[k] || 0) + 1; return m; }, {}) },
    copies: j.copies,
    records: { count: recs.count, withUndeclared: recs.withUndeclared, undeclared: recs.undeclared },
    stopsHere: { refused: t.stopRefusals.length, sessions: new Set(t.stopRefusals.map(r => r.session)).size, sameTaskRepeats: [...perTask.values()].reduce((s, n) => s + n - 1, 0), afterRefusalTokens: total(t.afterRefusal) },
    stopsAllProjects: { turnEnds: stops.turnEnds, refused: stops.refused, gaveUp: stops.gaveUp, sessions: stops.perSession.size,
      repeats: [...stops.perSession.values()].reduce((s, n) => s + n - 1, 0), mostInOneSession: Math.max(0, ...stops.perSession.values()) },
    gateRefusalsCjs: t.gateRefusals.length,
    startUncommittedMedian: median(t.startUncommitted), startsWithReminder: t.startUncommitted.length,
    commits: commits(repo, since, until),
    tokensPerTask: { median: median(recs.tokens), records: recs.tokens.length },
    tokens: { claude: total(tokens.claude), codex: total(tokens.codex), claudeSessions: tokens.sessions.filter(s => s.provider === 'claude').length, codexSessions: tokens.sessions.filter(s => s.provider === 'codex').length },
  };
}

const n = x => (x === null || x === undefined ? 'n/a' : Number(x).toLocaleString('en-US', { maximumFractionDigits: 1 }));
const M = x => (x === null ? 'n/a' : (x / 1e6).toFixed(1) + 'M');
function print(r, repo, since, until) {
  const range = r.tasks.openHours.length ? n(Math.min(...r.tasks.openHours)) + ' to ' + n(Math.max(...r.tasks.openHours)) + ' h, median ' + n(median(r.tasks.openHours)) : 'none';
  const rows = [
    ['Tasks', n(r.tasks.begun) + ' begun, ' + n(r.tasks.finished) + ' finished, ' + n(r.tasks.adopted) + ' adopted (' + n(r.tasks.adoptions) + ' adoptions); adopted tasks open from begin to finish ' + range],
    ['finish refusals', n(r.finishRefusals.count) + ' over ' + n(r.finishRefusals.tasks) + ' tasks' + (r.finishRefusals.count ? ': ' + Object.entries(r.finishRefusals.byReason).map(([k, v]) => k + ' ' + v).join(', ') : '')],
    ['--copy-ok exceptions', r.copies.length ? r.copies.map(c => 'task ' + c.id + ' ' + c.files + ': ' + c.reason).join('; ') : 'none'],
    ['Records listing undeclared files', n(r.records.withUndeclared) + ' of ' + n(r.records.count) + ' (' + n(r.records.undeclared) + ' entries)'],
    ['Stop refusals here', n(r.stopsHere.refused) + ' in ' + n(r.stopsHere.sessions) + ' sessions; ' + n(r.stopsHere.sameTaskRepeats) + ' repeated a task already reminded in that session; turns after them ' + M(r.stopsHere.afterRefusalTokens) + ' tokens'],
    ['Stop gate, all projects', n(r.stopsAllProjects.refused) + ' of ' + n(r.stopsAllProjects.turnEnds) + ' turn ends refused, in ' + n(r.stopsAllProjects.sessions) + ' sessions; ' + n(r.stopsAllProjects.repeats) + ' after a session\'s first; most in one session ' + n(r.stopsAllProjects.mostInOneSession) + '; ' + n(r.stopsAllProjects.gaveUp) + ' give-ups logged'],
    ['Task gate refusals on .cjs/.mjs', n(r.gateRefusalsCjs)],
    ['Uncommitted files at session start', r.startsWithReminder ? 'median ' + n(r.startUncommittedMedian) + ' over ' + n(r.startsWithReminder) + ' session starts' : 'not recorded (the reminder started 15 November 2026)'],
    ['Commits', n(r.commits.count) + ' in the window; longest gap ' + n(r.commits.longestGap) + ' h; ' + n(r.commits.sinceLast) + ' h since the last commit'],
    ['Tokens per finished task', 'median ' + M(r.tokensPerTask.median) + ' over ' + n(r.tokensPerTask.records) + ' records with a Claude cost line'],
    ['Tokens in this repository', 'Claude ' + M(r.tokens.claude) + ' (' + n(r.tokens.claudeSessions) + ' sessions), Codex ' + M(r.tokens.codex) + ' (' + n(r.tokens.codexSessions) + ' sessions)'],
  ];
  console.log('Weekly check: ' + path.basename(repo) + ', ' + new Date(since).toISOString() + ' to ' + (until === Infinity ? 'now' : new Date(until).toISOString()) + '\n');
  for (const [k, v] of rows) console.log(k + ': ' + v);
}

module.exports = { weeklyCheck, journal, records, median, listedFiles, transcripts };

if (require.main === module) {
  const arg = name => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
  const repo = arg('--repo'), since = Date.parse(arg('--since') || ''), until = arg('--until') ? Date.parse(arg('--until')) : Infinity;
  if (!repo || Number.isNaN(since) || Number.isNaN(until) || since > until) { console.error('usage: node tools/weekly-check.cjs --repo <path> --since <time> [--until <time>] [--json] [--hook-log <file>]'); process.exit(1); }
  weeklyCheck({ repo, since, until, ...(arg('--hook-log') && { hookLog: arg('--hook-log') }) })
    .then(r => (process.argv.includes('--json') ? console.log(JSON.stringify(r, null, 2)) : print(r, repo, since, until)));
}
