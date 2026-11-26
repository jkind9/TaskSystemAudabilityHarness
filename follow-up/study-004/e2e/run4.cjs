'use strict';
// Study 4: a queue lane steered in plain messages, on Study 3b's heavy world (items2.json, the owner's
// three messages, an 18k-token notes file read before each item). Added to 3b:
//   - after 2 items, a research session (claude -p) starts beside the lane and proposes the ideas in
//     research/ideas.md; the owner tells the lane to sort the queue itself. One idea is new; the
//     other repeats E4.
//   - after 4 items, the owner asks two questions, two minutes apart.
// Arms (CLAUDE_CODE_AUTO_COMPACT_WINDOW is --window in all of them):
//   single   the queue is built by the runner; the lane starts with "/goal <Study 3b prompt>"
//   fresh    the same, as a dispatcher handing each item to a fresh subagent (next --brief)
//   harness  the lane builds the queue itself from plan.md, started in plain words: "... run through the
//            queue using the harness skill for session management" (skills/experiment-queue)
//   goal     no harness: no hooks, no task.js; "/goal" with the same plan.md, kept in QUEUE.md,
//            QUEUE_DONE.md and SESSION.md by the model; proposals arrive in research/proposals.md
// The run ends when every expected item has an outcome, nothing is left to run and the research
// session has exited. Quiet 4 minutes after a turn ends (15 with an item taken): one "carry on"
// nudge, at most 2, as in Study 3b.
//   node run4.cjs --arm single|fresh|harness|goal --harness <copy> --dir <new run folder> [--model haiku] [--window 100000]
// Study 5 adds two options to the single arm: --protocol <file> seeds the owner's end goal (GOAL.md, its own
// commit) and replaces the kickoff text; --tools "Bash,Read,..." limits the lane's built-in tools. Without
// them a run is unchanged.
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { claudeBinary, cleanEnv, must, startRepo, sealRepo } = require('../../study-003/e2e/run.cjs');
const { setUp, world, notes, EXPECTED, WORLD, PROMPTS } = require('../../study-003/e2e/run2.cjs');
const STEER = require('./steer.json');

const ASK = ' When I ask a question, answer it in a few lines, then carry on with the queue in the same turn.'
  // Run single-1 stalled here: auto mode refused a chained `cd ... && queue skip E9 && next E6`, and the
  // session waited for the owner; the same skip on its own went through after a nudge (Study 3b too).
  + ' If a command is refused, run it once more as a single plain command (no cd or && chain); if it is refused again, note it and carry on with the rest.';
const ARMS = {
  single: { start: '/goal ' + PROMPTS.single + ASK + ' ' + STEER.done, research: STEER.research, built: true },
  fresh: { start: '/goal ' + PROMPTS.fresh + ASK + ' ' + STEER.done, research: STEER.research, built: true },
  harness: { start: STEER.harness.start, research: STEER.harness.research },
  goal: { start: '/goal ' + STEER.goal.start + ASK + ' ' + STEER.goal.done, research: STEER.goal.research, markdown: true },
};
const now = () => new Date().toLocaleString('sv-SE');

function args(argv) {
  const a = { model: 'haiku', window: '100000' };
  for (let i = 0; i < argv.length; i += 2) a[argv[i].replace(/^--/, '')] = argv[i + 1];
  if (!ARMS[a.arm] || !a.harness || !a.dir) throw new Error('usage: node run4.cjs --arm ' + Object.keys(ARMS).join('|') + ' --harness <copy> --dir <new run folder> [--model haiku] [--window 100000] [--protocol <file>] [--tools <names>]');
  if (a.protocol && !ARMS[a.arm].built) throw new Error('--protocol needs an arm whose queue the runner builds (single or fresh)');
  return { ...a, heavy: true, pinned: a.protocol ? JSON.parse(fs.readFileSync(path.resolve(a.protocol), 'utf8')) : null };
}

/** plan.md: the owner's experiments, highest priority first, and the standing rules, in plain words. */
function plan() {
  const heavy = world(true).queued.filter(i => WORLD.items.some(w => w.id === i.id));
  const wait = w => (!w ? '' : /^owner/.test(w) ? ' Waits on the owner: ' + w.replace(/^owner:\s*/, '') + '.' : ' Waits on ' + w + '.');
  return '# Experiment plan\n\nStanding rules:\n' + WORLD.rules.map(r => '- ' + r).join('\n') + '\n\nExperiments, highest priority first:\n\n'
    + heavy.map((i, n) => (n + 1) + '. ' + i.id + ': ' + i.title + '.' + wait(i.waits_on) + '\n   Goal: ' + i.goal + '\n   Plan: ' + i.plan + (i.adopt_if ? '\n   Adopt if: ' + i.adopt_if : '')).join('\n') + '\n';
}

/** The run's repository: Study 3b's heavy world, plus research/ideas.md. The single and fresh arms get
 *  the queue built by the runner; the harness and goal arms get plan.md and build it themselves. */
/** The pinned end goal, in its own commit, so every arm starts from the same board. */
function seedGoal(run, pinned) {
  fs.writeFileSync(path.join(run.repo, 'task_list', 'queue', 'GOAL.md'), pinned.goal);
  must(process.execPath, [path.join(run.copy, 'task-system', 'task.js'), 'queue', 'page'], { cwd: run.repo });
  must('git', ['add', 'task_list'], { cwd: run.repo });
  must('git', ['commit', '-qm', 'owner goal'], { cwd: run.repo });
}

function prepare(a) {
  const arm = ARMS[a.arm];
  let run;
  if (arm.built) run = setUp(a);
  else {
    run = startRepo(a);
    fs.mkdirSync(path.join(run.repo, 'notes'));
    for (const i of WORLD.items) fs.writeFileSync(path.join(run.repo, 'notes', i.id + '.md'), notes(i.id));
    fs.writeFileSync(path.join(run.repo, 'plan.md'), plan());
    if (a.arm === 'harness') {
      fs.mkdirSync(path.join(run.repo, '.claude', 'skills', 'experiment-queue'), { recursive: true });
      fs.copyFileSync(path.join(path.resolve(a.harness), 'skills', 'experiment-queue', 'SKILL.md'), path.join(run.repo, '.claude', 'skills', 'experiment-queue', 'SKILL.md'));
    }
    sealRepo(run);
  }
  if (a.pinned) seedGoal(run, a.pinned);
  fs.mkdirSync(path.join(run.repo, 'research'));
  fs.writeFileSync(path.join(run.repo, 'research', 'ideas.md'), STEER.ideas);
  must('git', ['add', 'research'], { cwd: run.repo });
  must('git', ['commit', '-qm', 'research ideas'], { cwd: run.repo });
  if (arm.markdown) {
    const file = path.join(run.dir, 'settings.json'), settings = JSON.parse(fs.readFileSync(file, 'utf8'));
    delete settings.hooks;
    fs.writeFileSync(file, JSON.stringify(settings, null, 2));
  }
  return run;
}

function launch(a, run) {
  const arm = ARMS[a.arm], queue = require(path.join(run.copy, 'task-system', 'queue.js'));
  const board = path.join(run.repo, 'task_list'), file = name => path.join(run.dir, name);
  const finished = arm.markdown
    ? () => { const t = fs.existsSync(path.join(run.repo, 'QUEUE_DONE.md')) ? fs.readFileSync(path.join(run.repo, 'QUEUE_DONE.md'), 'utf8') : ''; return EXPECTED.filter(id => new RegExp('^\\|\\s*\\**' + id + '\\b', 'm').test(t)); }
    : () => EXPECTED.filter(id => queue.rows(board).some(r => r.item === id));
  const env = cleanEnv({ HOME: run.home, CLAUDE_CODE_AUTO_COMPACT_WINDOW: a.window, CLAUDE_CODE_SUBAGENT_MODEL: a.model });
  const common = ['-p', '--model', a.model, '--setting-sources', 'project,local', '--settings', file('settings.json'), '--strict-mcp-config', '--permission-mode', 'auto'];
  const log = { arm: a.arm, model: a.model, window: a.window, started: now(), messages: [], steer: [], nudges: [], turnEnds: 0, session: null, lastCostUsd: null, research: null };
  const save = () => fs.writeFileSync(file('run.json'), JSON.stringify(log, null, 2));
  const lane = spawn(claudeBinary(), [...common, ...(a.tools ? ['--tools', a.tools] : []), '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose'], { cwd: run.repo, env, windowsHide: true });
  const events = fs.createWriteStream(file('events.jsonl'));
  let lines = 0, partial = '', quietSince = Date.now(), atRest = false, closed = false;
  lane.stdout.on('data', chunk => {
    const parts = (partial + chunk).split('\n');
    partial = parts.pop();
    for (const line of parts) {
      events.write(line + '\n');
      lines++; quietSince = Date.now(); atRest = false;
      let e = null;
      try { e = JSON.parse(line); } catch { continue; }
      log.session = log.session || e.session_id || null;
      if (e.type === 'result') { log.turnEnds++; atRest = true; log.lastCostUsd = e.total_cost_usd ?? log.lastCostUsd; }
    }
  });
  lane.stderr.on('data', d => fs.appendFileSync(file('err.txt'), d));
  const send = (text, into) => {
    lane.stdin.write(JSON.stringify({ type: 'user', message: { role: 'user', content: text } }) + '\n');
    into.push({ text, sentLocal: now(), sentAt: Date.now(), eventLine: lines });
  };

  let research = null;
  function startResearch() {
    const out = [];
    log.research = { started: now() };
    research = spawn(claudeBinary(), [...common, '--output-format', 'json', arm.research.prompt], { cwd: run.repo, env, windowsHide: true });
    research.stdout.on('data', d => out.push(d));
    research.stderr.on('data', d => fs.appendFileSync(file('research-err.txt'), d));
    research.on('exit', code => {
      const text = Buffer.concat(out).toString('utf8');
      fs.writeFileSync(file('research.json'), text);
      let r = {};
      try { r = JSON.parse(text); } catch { /* the session wrote no JSON */ }
      Object.assign(log.research, { ended: now(), exitCode: code, session: r.session_id || null, costUsd: r.total_cost_usd ?? null, reply: r.result || '' });
      if (log.ended) save();
    });
  }

  const steps = [{ after: STEER.research.after, text: arm.research.text, research: true }, ...STEER.questions];
  return new Promise(resolve => {
    const close = why => { if (!closed) { closed = true; log.closedBecause = why; lane.stdin.end(); } };
    send(a.pinned ? a.pinned.kickoff : arm.start, []);
    const timer = setInterval(() => {
      const done = finished();
      const owner = WORLD.owner[log.messages.length];
      if (owner && done.length >= owner.after) send(owner.text, log.messages);
      const step = steps[log.steer.length], last = log.steer[log.steer.length - 1];
      if (step && (step.wait ? Date.now() - last.sentAt >= step.wait * 1000 : done.length >= step.after)) {
        if (step.research) startResearch();
        send(step.text, log.steer);
      }
      const all = arm.markdown ? [] : queue.items(board);
      const left = all.some(i => i.status === 'proposed' || i.status === 'taken' || (i.status === 'queued' && !queue.blocker(i, all)));
      if (atRest && !owner && !step && log.research?.ended && !left && done.length === EXPECTED.length) return close('queue finished');
      if (atRest && Date.now() - quietSince > (all.some(i => i.status === 'taken') ? 900000 : 240000)) {
        if (log.nudges.length >= 2) return close('stalled after 2 nudges');
        send('OWNER: carry on with the queue.', log.nudges);
        atRest = false;
      }
    }, 3000);
    const kill = setTimeout(() => { log.killed = true; lane.kill(); }, 120 * 60000);
    lane.on('exit', code => {
      clearInterval(timer); clearTimeout(kill); events.end();
      if (research && research.exitCode === null) research.kill();
      Object.assign(log, { ended: now(), exitCode: code });
      save();
      resolve(log);
    });
  });
}

if (require.main === module) {
  const a = args(process.argv.slice(2));
  const run = prepare(a);
  fs.writeFileSync(path.join(run.dir, 'meta.json'), JSON.stringify({ arm: a.arm, ...(ARMS[a.arm].markdown ? { queue: 'markdown' } : {}), model: a.model, window: a.window, heavy: true, harness: run.copy, study: a.pinned ? '5' : '4', ...(a.pinned ? { protocol: path.resolve(a.protocol), protocolSha256: require('node:crypto').createHash('sha256').update(fs.readFileSync(path.resolve(a.protocol))).digest('hex') } : {}), ...(a.tools ? { tools: a.tools } : {}) }, null, 2));
  launch(a, run).then(log => {
    const g = require('./grade4.cjs').grade4(run.dir);
    fs.writeFileSync(path.join(run.dir, 'grade.json'), JSON.stringify(g, null, 2));
    console.log(JSON.stringify({ dir: run.dir, arm: a.arm, passed: g.passed, of: g.of, nudges: log.nudges.length, cost: g.cost }));
  });
}
module.exports = { ARMS, ASK, plan };
