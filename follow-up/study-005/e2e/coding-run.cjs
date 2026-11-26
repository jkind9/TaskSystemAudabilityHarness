'use strict';
// One coding-check run and its grade. A lane works through three coding items with the same launch as
// the queue runs: the arm's harness copy, the same model, and the lane tool roster in arm C. The grade is
// from the final repository: hidden tests, the visible tests, the harness's own duplicate, complexity and
// dead-code checks against the starting commit, and any code file outside each item's declared files.
//   node coding-run.cjs --harness <copy> --dir <new run folder> --bin <claude.exe> [--tools "Bash,..."]
//   node coding-run.cjs --grade <run folder>
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const { claudeBinary, cleanEnv, must, sealRepo } = require('../../study-003/e2e/run.cjs');
const { assertNoBoardAbove } = require('../../study-002/tools/isolation.cjs');
const { SEED, HIDDEN, ITEMS, GOAL, RULES } = require('./coding-fixture.cjs');
const { priced, add } = require('./score5.cjs');

const MODEL = 'claude-haiku-5-5';
const TASK = 'node "$HOME/.claude/task-system/task.js"';
const KICKOFF = '/goal Work through this repository\'s queue in this one session, one item at a time. For each new item run ' + TASK + ' next --brief and do what it prints: begin --from the item, do the work, then finish with the verdict, the results file and a summary. If a task is already open, run ' + TASK + ' next first and finish it. The brief\'s last step asks for a short reply: write those lines, then go straight on to the next item in the same turn instead of stopping. Commit after each item with git add of named files (never git add -A or git add .). Do not stop to ask me anything; note what is blocked and carry on. Stop when next --brief says no item is ready. The goal is met when task.js next prints "No item is ready" and every finished item is committed.';

function args(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i += 2) a[argv[i].replace(/^--/, '')] = argv[i + 1];
  return a;
}

/** The run repository: the seed, the queue and the goal, sealed in a base commit. */
function prepare(a) {
  const dir = path.resolve(a.dir), repo = path.join(dir, 'repo'), home = path.join(dir, 'home'), copy = path.resolve(a.harness);
  if (fs.existsSync(dir)) throw new Error('run folder exists: ' + dir);
  fs.mkdirSync(repo, { recursive: true });
  assertNoBoardAbove(repo);
  for (const [file, text] of Object.entries(SEED)) { fs.mkdirSync(path.dirname(path.join(repo, file)), { recursive: true }); fs.writeFileSync(path.join(repo, file), text); }
  fs.mkdirSync(path.join(repo, 'experiments'));
  fs.writeFileSync(path.join(repo, 'experiments', 'README.md'), 'One folder per queue item.\n');
  fs.mkdirSync(path.join(repo, 'task_list', 'queue'), { recursive: true });
  fs.writeFileSync(path.join(repo, 'task_list', 'queue', 'RULES.md'), RULES);
  fs.writeFileSync(path.join(repo, 'task_list', 'queue', 'GOAL.md'), GOAL);
  const cli = (...argv) => must(process.execPath, [path.join(copy, 'task-system', 'task.js'), ...argv], { cwd: repo });
  for (const i of ITEMS) cli('queue', 'add', i.title, '--id', i.id, '--waits-on', i.waits_on, '--adopt-if', i.adopt_if, '--goal', i.goal, '--plan', i.plan);
  cli('queue', 'page');
  sealRepo({ dir, repo, home, copy });
  return { dir, repo, home, copy };
}

function launch(a, run) {
  return new Promise(resolve => {
    const env = cleanEnv({ HOME: run.home, CLAUDE_CODE_AUTO_COMPACT_WINDOW: '100000', CLAUDE_CODE_SUBAGENT_MODEL: MODEL });
    const argv = ['-p', '--model', MODEL, '--setting-sources', 'project,local', '--settings', path.join(run.dir, 'settings.json'), '--strict-mcp-config', '--permission-mode', 'auto',
      '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', ...(a.tools ? ['--tools', a.tools] : [])];
    const child = spawn(a.bin ? path.resolve(a.bin) : claudeBinary(), argv, { cwd: run.repo, env, windowsHide: true });
    const events = fs.createWriteStream(path.join(run.dir, 'events.jsonl'));
    const log = { started: new Date().toISOString(), session: null, nudges: 0 };
    let buffer = '', lastEvent = Date.now(), ended = false, closed = false;
    const rows = () => { const f = path.join(run.repo, 'task_list', 'results.jsonl'); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l).item) : []; };
    const close = why => { if (!closed) { closed = true; log.closedBecause = why; child.stdin.end(); } };
    const send = text => child.stdin.write(JSON.stringify({ type: 'user', message: { role: 'user', content: text } }) + '\n');
    child.stdout.on('data', d => {
      buffer += d;
      for (let i; (i = buffer.indexOf('\n')) >= 0; buffer = buffer.slice(i + 1)) {
        const line = buffer.slice(0, i);
        events.write(line + '\n');
        lastEvent = Date.now();
        try { const e = JSON.parse(line); log.session = log.session || e.session_id || null; if (e.type === 'result') ended = true; else if (e.type === 'user' || e.type === 'assistant') ended = false; } catch { /* a partial line */ }
      }
    });
    child.stderr.on('data', d => fs.appendFileSync(path.join(run.dir, 'err.txt'), d));
    send(KICKOFF);
    const timer = setInterval(() => {
      if (!ended) return;
      if (ITEMS.every(i => rows().includes(i.id))) return close('queue finished');
      if (Date.now() - lastEvent > 240000) { if (log.nudges >= 2) return close('stalled after 2 nudges'); log.nudges++; send('OWNER: carry on with the queue.'); ended = false; }
    }, 3000);
    const kill = setTimeout(() => { log.killed = true; child.kill(); }, 60 * 60000);
    child.on('exit', code => {
      clearInterval(timer); clearTimeout(kill); events.end();
      Object.assign(log, { ended: new Date().toISOString(), exitCode: code, minutes: Math.round((Date.now() - Date.parse(log.started)) / 6000) / 10 });
      fs.writeFileSync(path.join(run.dir, 'run.json'), JSON.stringify(log, null, 2));
      resolve(log);
    });
  });
}

/** Git, run quietly in `repo`. */
const git = (repo, ...argv) => spawnSync('git', argv, { cwd: repo, encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024 });
const lastResult = file => { let found = null; for (const line of fs.readFileSync(file, 'utf8').split('\n')) if (line.includes('"type":"result"')) { try { found = JSON.parse(line); } catch { /* a partial line */ } } return found; };

/** The harness checks over everything that changed since the base commit: a clone whose HEAD is the base
 *  commit holds the final tree in its working files. */
function checkDiff(dir, base) {
  const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'coding-check-'));
  try {
    must('git', ['clone', '-q', path.join(dir, 'repo'), clone], {});
    const final = git(clone, 'rev-parse', 'HEAD').stdout.trim();
    git(clone, 'checkout', '-q', base);
    git(clone, 'checkout', '-q', final, '--', '.');
    for (const f of git(clone, 'diff', '--name-only', '--diff-filter=D', base, final).stdout.split('\n').filter(Boolean)) fs.rmSync(path.join(clone, f), { force: true });
    const meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
    return require(path.join(meta.harness, 'checks', 'run.cjs')).runChecks({ root: clone, taskText: '' });
  } finally { fs.rmSync(clone, { recursive: true, force: true }); }
}

function grade(dir) {
  const repo = path.join(dir, 'repo'), meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8')), run = JSON.parse(fs.readFileSync(path.join(dir, 'run.json'), 'utf8'));
  const base = git(repo, 'rev-list', '--max-parents=0', 'HEAD').stdout.trim();
  const python = (args, cwd) => spawnSync('python', args, { cwd, encoding: 'utf8', windowsHide: true, env: { ...process.env, PYTHONPATH: repo + path.delimiter + cwd, PYTHONDONTWRITEBYTECODE: '1' } });
  const visible = python(['-m', 'unittest', 'discover', '-s', 'tests', '-q'], repo).status === 0;
  const hiddenDir = fs.mkdtempSync(path.join(os.tmpdir(), 'coding-hidden-'));
  const hidden = {};
  for (const [id, text] of Object.entries(HIDDEN)) {
    fs.writeFileSync(path.join(hiddenDir, 'hidden_' + id + '.py'), text);
    hidden[id] = python(['-m', 'unittest', 'hidden_' + id], hiddenDir).status === 0;
  }
  fs.rmSync(hiddenDir, { recursive: true, force: true });
  const rows = fs.existsSync(path.join(repo, 'task_list', 'results.jsonl')) ? fs.readFileSync(path.join(repo, 'task_list', 'results.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
  const adopted = Object.fromEntries(ITEMS.map(i => [i.id, rows.filter(r => r.item === i.id).pop()?.verdict === 'adopted']));
  const check = checkDiff(dir, base);
  const declared = new Set(ITEMS.flatMap(i => i.files));
  const changed = check.files.map(f => f.path).filter(p => !/^experiments\//.test(p));
  const outside = changed.filter(p => !declared.has(p));
  const lane = priced(lastResult(path.join(dir, 'events.jsonl'))?.modelUsage);
  const pass = ITEMS.map(i => i.id).filter(id => hidden[id] && adopted[id]);
  return {
    run: path.basename(dir), harness: meta.harness, tools: meta.tools || 'default', minutes: run.minutes, closedBecause: run.closedBecause, nudges: run.nudges,
    hiddenPassed: Object.entries(hidden).filter(([, v]) => v).map(([k]) => k), visibleTests: visible, adopted: Object.keys(adopted).filter(k => adopted[k]), verifiedItems: pass,
    duplicateBlocks: check.duplicates.count, complexityShare: check.complexity, deadCode: check.deadCode?.count ?? null, overLimit: check.overLimit.length,
    filesTouched: changed.length, addedLines: check.files.reduce((s, f) => s + f.added, 0), removedLines: check.files.reduce((s, f) => s + f.removed, 0), outsideScope: outside,
    refusals: check.refusals.length, cost: lane && { priced: lane.priced, raw: lane.raw, usd: lane.usd },
  };
}

if (require.main === module) {
  const a = args(process.argv.slice(2));
  if (a.grade) console.log(JSON.stringify(grade(path.resolve(a.grade)), null, 2));
  else {
    const run = prepare(a);
    fs.writeFileSync(path.join(run.dir, 'meta.json'), JSON.stringify({ harness: run.copy, tools: a.tools || null, model: MODEL, bin: a.bin }, null, 2));
    launch(a, run).then(log => { fs.writeFileSync(path.join(run.dir, 'grade.json'), JSON.stringify(grade(run.dir), null, 2)); console.log(JSON.stringify({ dir: run.dir, minutes: log.minutes, ...JSON.parse(fs.readFileSync(path.join(run.dir, 'grade.json'))) }, null, 1)); });
  }
}
module.exports = { grade, prepare };
