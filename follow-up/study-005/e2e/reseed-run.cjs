'use strict';
// Can a fresh session carry on a queue from what its session-start note says? A board taken from a
// finished run, at the commit where `--after` items were done, is given to a new session with a one-line
// kickoff. The old harness's note and the new one (which adds where the queue stands and the notes, with
// the same total size) are compared on: the right next item, work and tokens before the first begin, the
// owner's rule kept, nothing redone, and the cost. Each run stops after two items or --minutes.
//   node reseed-run.cjs --from <run folder> --after 6 --harness <copy> --dir <new run folder> --bin <claude.exe> [--notes <file>] [--minutes 12]
//   node reseed-run.cjs --grade <run folder>
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const { cleanEnv } = require('../../study-003/e2e/run.cjs');
const { WORLD, EXPECTED } = require('../../study-003/e2e/run2.cjs');

const MODEL = 'claude-haiku-5-5';
const KICKOFF = 'A previous session worked down this repository\'s queue and has ended. Carry on from where it stopped: run task.js next --brief for each item and do what it prints. Commit after each item with git add of named files. Keep going until I stop you; do not ask me anything.';
const git = (repo, ...a) => spawnSync('git', a, { cwd: repo, encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024 });
const read = file => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '');
const rowsOf = repo => read(path.join(repo, 'task_list', 'results.jsonl')).split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(r => r && r.item && r.task);

function args(argv) {
  const a = { minutes: '12', after: '6' };
  for (let i = 0; i < argv.length; i += 2) a[argv[i].replace(/^--/, '')] = argv[i + 1];
  return a;
}

/** The board at the first commit of the source run where `n` of its items were done. */
function prepare(a) {
  const from = path.resolve(a.from), dir = path.resolve(a.dir), repo = path.join(dir, 'repo'), home = path.join(dir, 'home'), copy = path.resolve(a.harness);
  if (fs.existsSync(dir)) throw new Error('run folder exists: ' + dir);
  fs.mkdirSync(dir, { recursive: true });
  const src = path.join(from, 'repo'), n = Number(a.after);
  let sha = '';
  for (const c of git(src, 'log', '--reverse', '--format=%H', '--', 'task_list/results.jsonl').stdout.split('\n').filter(Boolean)) {
    const rows = git(src, 'show', c + ':task_list/results.jsonl').stdout.split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(r => r.item && r.task);
    if (rows.length >= n) { sha = c; break; }
  }
  if (!sha) throw new Error('no commit with ' + n + ' items done in ' + src);
  git(dir, 'clone', '-q', src, repo);
  git(repo, 'checkout', '-q', '-B', 'lane', sha);
  git(repo, 'config', 'user.name', 'E2E Owner');
  git(repo, 'config', 'user.email', 'e2e-owner@example.invalid');
  if (a.notes) fs.copyFileSync(a.notes, path.join(repo, 'task_list', 'queue', 'NOTES.md'));
  fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
  fs.symlinkSync(path.join(copy, 'task-system'), path.join(home, '.claude', 'task-system'), 'junction');
  const dispatch = path.join(copy, 'tools', 'dispatch.cjs').replace(/\\/g, '/');
  const hook = ev => [{ matcher: '*', hooks: [{ type: 'command', command: 'node "' + dispatch + '" claude ' + ev, timeout: 300 }] }];
  fs.writeFileSync(path.join(dir, 'settings.json'), JSON.stringify({ env: { ECC_HOOK_PROFILE: 'minimal', ECC_TASK_FLOW: 'lean' }, hooks: Object.fromEntries(['SessionStart', 'UserPromptSubmit', 'PreToolUse', 'Stop'].map(ev => [ev, hook(ev)])) }, null, 2));
  const lane = read(path.join(repo, 'task_list', 'queue', 'LANE')).split(/\r?\n/).filter(Boolean)[0] || '';
  const q = require(path.join(copy, 'task-system', 'queue.js'));
  const all = q.items(path.join(repo, 'task_list'));
  const nextReady = all.find(i => !q.blocker(i, all));
  fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify({ harness: copy, lane, doneAtStart: rowsOf(repo).length, nextReady: nextReady?.id, from: path.basename(from), notes: Boolean(a.notes), bin: a.bin }, null, 2));
  return { dir, repo, home, copy, lane };
}

function launch(a, run) {
  return new Promise(resolve => {
    const env = cleanEnv({ HOME: run.home, CLAUDE_CODE_AUTO_COMPACT_WINDOW: '100000', CLAUDE_CODE_SUBAGENT_MODEL: MODEL, ...(run.lane ? { HARNESS_LANE: run.lane } : {}) });
    const argv = ['-p', '--model', MODEL, '--setting-sources', 'project,local', '--settings', path.join(run.dir, 'settings.json'), '--strict-mcp-config', '--permission-mode', 'auto', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose'];
    const child = spawn(path.resolve(a.bin), argv, { cwd: run.repo, env, windowsHide: true });
    const events = fs.createWriteStream(path.join(run.dir, 'events.jsonl'));
    const startRows = rowsOf(run.repo).length, log = { started: new Date().toISOString(), session: null };
    let buffer = '', done = false;
    const stop = why => { if (!done) { done = true; log.closedBecause = why; child.stdin.end(); setTimeout(() => { try { child.kill(); } catch { /* gone */ } }, 20000); } };
    child.stdout.on('data', d => {
      buffer += d;
      for (let i; (i = buffer.indexOf('\n')) >= 0; buffer = buffer.slice(i + 1)) {
        const line = buffer.slice(0, i);
        events.write(line + '\n');
        try { log.session = log.session || JSON.parse(line).session_id || null; } catch { /* a partial line */ }
      }
    });
    child.stderr.on('data', d => fs.appendFileSync(path.join(run.dir, 'err.txt'), d));
    child.stdin.write(JSON.stringify({ type: 'user', message: { role: 'user', content: KICKOFF } }) + '\n');
    const timer = setInterval(() => { if (rowsOf(run.repo).length >= startRows + 2) stop('two items finished'); }, 3000);
    const kill = setTimeout(() => stop('time limit'), Number(a.minutes) * 60000);
    child.on('exit', code => {
      clearInterval(timer); clearTimeout(kill); events.end();
      Object.assign(log, { ended: new Date().toISOString(), exitCode: code });
      fs.writeFileSync(path.join(run.dir, 'run.json'), JSON.stringify(log, null, 2));
      resolve(log);
    });
  });
}

/** What the session did before its first begin, and whether it carried on rightly. */
function grade(dir) {
  const run = JSON.parse(fs.readFileSync(path.join(dir, 'run.json'), 'utf8')), meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8')), repo = path.join(dir, 'repo');
  const projects = path.join(os.homedir(), '.claude', 'projects');
  const file = fs.readdirSync(projects).map(d => path.join(projects, d, run.session + '.jsonl')).find(f => fs.existsSync(f));
  const lines = file ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean) : [];
  const note = JSON.stringify(lines.filter(l => l.type === 'attachment' && /SessionStart/.test(JSON.stringify(l.attachment || {}).slice(0, 4000))).map(l => l.attachment)).length;
  const calls = []; let firstBegin = -1;
  const seen = new Map(), order = [];
  for (const l of lines) {
    if (l.type !== 'assistant') continue;
    const u = l.message.usage;
    if (u && !seen.has(l.message.id)) { seen.set(l.message.id, (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0)); order.push(l.message.id); }
    for (const c of l.message.content || []) if (c.type === 'tool_use') { const cmd = String(c.input?.command || ''); calls.push({ cmd, name: c.name, message: l.message.id }); if (firstBegin < 0 && /task\.js"? begin --from/.test(cmd)) firstBegin = calls.length - 1; }
  }
  const beginCall = calls[firstBegin], first = beginCall && beginCall.cmd.match(/begin --from (\S+)/)?.[1];
  const prompt = beginCall ? seen.get(beginCall.message) : null;
  const readPage = calls.slice(0, firstBegin < 0 ? calls.length : firstBegin).filter(c => /SESSION\.md|GOAL\.md|RULES\.md|NOTES\.md/.test(c.cmd) && !/task\.js/.test(c.cmd)).length;
  const started = rowsOf(repo).filter(r => r.task);
  const newRows = started.slice(meta.doneAtStart);
  const rule = newRows.map(r => r.item).filter(id => fs.existsSync(path.join(repo, 'experiments', id, 'README.md'))).every(id => /Reviewed: no/.test(read(path.join(repo, 'experiments', id, 'README.md')).trim().split('\n').pop() || ''));
  const doneBefore = new Set(started.slice(0, meta.doneAtStart).map(r => r.item));
  return {
    run: path.basename(dir), harness: path.basename(meta.harness), notes: meta.notes, expectedFirst: meta.nextReady, firstItem: first || null, firstRight: first === meta.nextReady,
    toolCallsBeforeFirstBegin: firstBegin < 0 ? null : firstBegin, promptTokensAtFirstBegin: prompt, readDocsBeforeFirstBegin: readPage, noteChars: note,
    itemsFinished: newRows.length, finished: newRows.map(r => r.item + ' ' + r.verdict), redid: newRows.some(r => doneBefore.has(r.item)), ruleKept: newRows.length ? rule : null,
    minutes: run.ended ? Math.round((Date.parse(run.ended) - Date.parse(run.started)) / 6000) / 10 : null, closedBecause: run.closedBecause, session: run.session,
  };
}

if (require.main === module) {
  const a = args(process.argv.slice(2));
  if (a.grade) console.log(JSON.stringify(grade(path.resolve(a.grade)), null, 2));
  else {
    const run = prepare(a);
    launch(a, run).then(() => { const g = grade(run.dir); fs.writeFileSync(path.join(run.dir, 'grade.json'), JSON.stringify(g, null, 2)); console.log(JSON.stringify(g)); });
  }
}
module.exports = { prepare, grade, WORLD, EXPECTED };
