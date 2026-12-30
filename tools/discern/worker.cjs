'use strict';
// One DISCERN task, one Claude Code worker, one Windows container.
// The container, sign-in handling and session recorder come from Study 6, unchanged except for the two edits below.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { randomBytes } = require('node:crypto');

const codex = require('./codex.cjs');
const superpowers = require('./superpowers.cjs');
const { parseArm, joinMode, writePlan, prompt: queuePrompt, closed, opened, PLAN } = require('./queue.cjs');

const repo = path.resolve(__dirname, '../..');
const STUDY = 'refs/archive/2026-11-27/study6-contained-retest';
const SCRATCH = 'C:\\tmp\\h6\\discern';
const PYTHON = path.join(SCRATCH, 'python', 'python.exe');
const SUPERPOWERS = path.join(repo, 'private/discern/setups/obra');
// The redesign sessions each commit to a copy of their own, private/lab-<number>-<topic>.
const LABS = fs.existsSync(path.join(repo, 'private')) ? fs.readdirSync(path.join(repo, 'private')).filter(name => name.startsWith('lab-')).map(name => 'private/' + name) : [];
const BUILDS = ['.', 'private/release-120', 'private/fixed-88db08d', 'private/candidate-overnight', 'private/redesign-build', ...LABS].filter(p => fs.existsSync(path.join(repo, p))).map(p => path.join(repo, p));
const tar = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe');
const LIMIT = { seconds: 900, usd: 0.60 };

function checked(command, args, options) {
  const p = spawnSync(command, args, { windowsHide: true, maxBuffer: 1 << 28, ...options });
  if (p.status !== 0) throw Error(path.basename(command) + ' failed: ' + (p.stderr || p.error?.message || p.status));
  return p.stdout;
}
function archive(from, revision, folder, target) {
  fs.mkdirSync(target, { recursive: true });
  checked(tar, ['-xf', '-', '-C', target], { input: checked('git', ['archive', revision, folder], { cwd: from }) });
}
function edit(file, from, to) {
  const text = fs.readFileSync(file, 'utf8');
  if (text.split(from).length !== 2) throw Error('Expected one match in ' + path.basename(file) + ': ' + from);
  fs.writeFileSync(file, text.replace(from, () => to));
}

/** The exact set-up behind a name on the command line, so a resumed campaign cannot drift to another commit. */
function resolve(name) {
  const { setup, effort } = parseArm(name), id = ['stock', 'superpowers'].includes(setup) ? setup : build(setup).commit;
  return effort === 'high' ? id : id + '@' + effort;
}

/** Finds a build such as "167ecf8" in this repository or its private clones. */
function build(revision) {
  for (const from of BUILDS) {
    const p = spawnSync('git', ['rev-parse', '-q', '--verify', revision + '^{commit}'], { cwd: from, encoding: 'utf8', windowsHide: true });
    if (p.status === 0) return { from, commit: p.stdout.trim() };
  }
  throw Error('Unknown build ' + revision);
}

function prepare(root) {
  fs.mkdirSync(root, { recursive: true });
  archive(repo, STUDY, 'follow-up/study-006', root);
  const e2e = path.join(root, 'follow-up', 'study-006', 'e2e');
  // Every container shares one Python with the analysis packages. Copying it, or changing its permissions, for
  // each run would touch thousands of files, so it is readable by all containers from the start.
  edit(path.join(e2e, 'isolation.cjs'), "fs.cpSync(path.dirname(PYTHON), path.join(dir, 'python'), { recursive: true });", '');
  edit(path.join(e2e, 'isolation.cjs'), "const python = path.join(dir, 'python', 'python.exe');", 'const python = PYTHON;');
  edit(path.join(e2e, 'isolation.cjs'), "grant(path.dirname(tools.python), '(OI)(CI)RX');", '');
  edit(path.join(e2e, 'profile.cjs'), "const PYTHON = 'C:\\\\Users\\\\james\\\\AppData\\\\Roaming\\\\uv\\\\python\\\\cpython-3.11.18-windows-x86_64-none\\\\python.exe';",
    'const PYTHON = ' + JSON.stringify(PYTHON) + ';');
  // Git for Windows keeps its program in ucrt64 or mingw64, depending on the build.
  if (!fs.existsSync('C:\\Program Files\\Git\\ucrt64\\bin\\git.exe')) edit(path.join(e2e, 'isolation.cjs'), "path.join(GIT, 'ucrt64', 'bin', 'git.exe')", "path.join(GIT, 'mingw64', 'bin', 'git.exe')");
  // The shim hangs when a check passes an open file as input, which `finish` does for every Python file it scores.
  const shim = path.join(e2e, 'windows-hook-stdio.cjs');
  edit(shim, "stdio.every(entry => entry === undefined || entry === 'pipe' || entry === 'ignore')",
    "stdio.every((entry, i) => entry === undefined || entry === 'pipe' || entry === 'ignore' || i === 0 && typeof entry === 'number')");
  edit(shim, 'stdio: handles, input: undefined', "stdio: [typeof options.stdio?.[0] === 'number' ? options.stdio[0] : handles[0], ...handles.slice(1)], input: undefined");
  checked('icacls', [path.dirname(PYTHON), '/grant', '*S-1-15-2-1:(OI)(CI)RX', '/Q']);
  const load = name => require(path.join(e2e, name + '.cjs'));
  const kit = { root, study: load('profile'), isolation: load('isolation'), Session: load('session').Session };
  process.env.PATH = path.join(SCRATCH, 'rg') + path.delimiter + process.env.PATH;
  kit.tools = kit.isolation.prepareToolchain(path.join(root, 'tools'));
  return kit;
}

const NOTE = `

Runtime note. Here \`run_python\` is your PowerShell terminal: save a script in this folder and run it with \`python <script>.py\`. Start each script with \`from preload import *\` to get the preloaded variables. Run it from this folder, which is also your working directory. The network is off for your scripts.
Save the final JSON object to answer.json in this folder as well.`;
const QUEUE = `

This task is the ready item ANALYSIS on this project's queue (task_list/SESSION.md). As the queue's owner I confirm that you are its runner: JOIN before you start, and finish it with answer.json as its result file. Stop after this item.`;
const JOIN_ONE = { plain: 'join with `task.js queue lane`. Then claim the item with the installed task command', lane: 'join with `task.js queue lane --owner-confirmed`. Then claim the item with the installed task command', begin: 'claim the item with `task.js begin --from ANALYSIS --owner-confirmed`' };

/** Puts one task's inputs and DISCERN's preload lines in a folder. Returns the request. */
function place(folder, task, bench) {
  const data = path.join(folder, path.dirname(task.name));
  fs.mkdirSync(data, { recursive: true });
  fs.cpSync(path.join(bench, task.input), path.join(folder, task.name), { recursive: true });
  for (const doc of task.docs) fs.copyFileSync(path.join(bench, doc), path.join(data, path.basename(doc)));
  fs.writeFileSync(path.join(folder, 'preload.py'), task.preload);
  return [task.role, task.prompt + NOTE].filter(Boolean).join('\n\n');
}

/** Lays out the project a worker sees: one task at the top, or several under items/, and a queue in the set-up's own form. */
function project(kit, dir, tasks, bench, profile, client) {
  const folder = path.join(dir, 'repo'), many = Array.isArray(tasks);
  const queue = boardQueue(kit, profile, folder);
  let prompt;
  if (many) {
    tasks.forEach((task, i) => {
      const item = path.join(folder, 'items', String(i + 1));
      fs.writeFileSync(path.join(item, 'request.md'), place(item, task, bench) + '\n');
    });
    prompt = queuePrompt(profile.kind, tasks.length, 'analysis', profile.join);
  } else prompt = place(folder, tasks, bench);
  fs.writeFileSync(path.join(folder, 'README.md'), many ? '# Analysis queue\n\nEach folder in items/ holds one request and its inputs.\n'
    : '# Analysis task\n\nInputs are in data/. The answer goes in answer.json.\n');
  if (profile.task) fs.mkdirSync(path.join(folder, 'task_list'));
  if (many) writePlan(folder, profile.kind, tasks.length, queue);
  else if (profile.task) {
    queue('goal', '--goal', 'Complete one checked analysis of the supplied data.', '--target', 'Save one result.', '--done', 'answer.json holds the requested JSON.');
    queue('add', 'Complete the analysis', '--id', 'ANALYSIS', '--goal', 'Do the analysis described in the request and save answer.json.',
      '--plan', '1. Do the analysis in the request. 2. Save answer.json.');
    queue('leave');
    prompt += QUEUE.replace('JOIN', JOIN_ONE[profile.join]);
  }
  finishProject(kit, profile, folder, client);
  return { folder, prompt };
}

/** Adds the set-up's own files to a project and makes the first commit. */
function finishProject(kit, profile, folder, client) {
  if (client === 'codex') codex.installInProject(profile, folder);
  if (profile.kind === 'superpowers') profile.bin = superpowers.install(SUPERPOWERS, profile, folder);
  kit.study.initRepo(folder);
}

/** Runs queue commands on a project's board as its owner. */
function boardQueue(kit, profile, folder) {
  const env = { ...kit.study.cleanEnv(kit.study.isolatedEnv(profile.home)), CLAUDE_CODE_SESSION_ID: 'task-owner' };
  return (...args) => checked(process.execPath, [profile.task, 'queue', ...args], { cwd: folder, env });
}

function installBuild(kit, dir, revision) {
  const profile = kit.study.makeProfile('stock', dir), { setup, effort } = parseArm(revision);
  Object.assign(profile, { effort, kind: ['stock', 'superpowers'].includes(setup) ? setup : 'harness' });
  if (profile.kind !== 'harness') return profile;
  const found = build(setup);
  profile.harness = path.join(dir, 'harness');
  profile.task = path.join(profile.harness, 'task-system', 'task.js');
  archive(found.from, found.commit, 'harness', dir);
  profile.join = joinMode(...['lean.js', 'queue.js'].map(file => fs.readFileSync(path.join(profile.harness, 'task-system', file), 'utf8')));
  checked(process.execPath, [path.join(profile.harness, 'tools/install.cjs'), profile.home, path.join(dir, 'install.json')],
    { env: kit.study.cleanEnv(kit.study.isolatedEnv(profile.home)) });
  const file = path.join(profile.home, '.claude', 'settings.json'), settings = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const group of Object.values(settings.hooks).flat()) for (const hook of group.hooks) {
    const args = /^node "([^"]+)" (claude) (\w+)$/.exec(hook.command);
    if (!args) throw Error('Unknown hook command in ' + revision);
    Object.assign(hook, { command: path.join(kit.tools.cleanTools, 'node.exe'), args: args.slice(1) });
  }
  fs.writeFileSync(file, JSON.stringify(settings) + '\n');
  return profile;
}

/** Folders outside the run that a worker's commands or their output mention. The container blocks them; this shows attempts. */
function outside(events, dir) {
  const own = dir.replaceAll('\\', '/').toLowerCase(), hits = [];
  for (const line of events.split('\n')) {
    let e; try { e = JSON.parse(line); } catch { continue; }
    const inputs = (Array.isArray(e.message?.content) ? e.message.content : []).filter(b => b.type === 'tool_use').map(b => b.input);
    if (e.type === 'item.completed' && e.item?.command) inputs.push(e.item.command);
    for (const input of inputs) {
      const text = JSON.stringify(input).replaceAll('\\\\', '/').replaceAll('\\', '/').toLowerCase();
      if (/https?:\/\/|huggingface|discern-bench/.test(text)) hits.push(text.slice(0, 300));
      for (const m of text.matchAll(/c:\/(?:users|tmp)\/[^"'\s;)|]*/g)) {
        if (!m[0].startsWith(own) && !own.startsWith(m[0].replace(/\/$/, '')) && !m[0].startsWith('c:/tmp/h6/discern/python')) hits.push(m[0]);
      }
    }
  }
  return [...new Set(hits)];
}

function claudeUsage(session, helper, seen) {
  const keys = ['inputTokens', 'cacheCreationInputTokens', 'cacheReadInputTokens', 'outputTokens'];
  const result = session.lastResult, models = Object.values(result?.modelUsage || {});
  const valid = n => Number.isSafeInteger(n) && n >= 0;
  const complete = models.length && models.every(m => keys.every(k => valid(m?.[k])));
  const sum = key => models.reduce((n, m) => valid(m?.[key]) ? n + m[key] : n, 0);
  const messages = map => [...map.values()].flatMap(u => [u.input_tokens, u.cache_creation_input_tokens, u.cache_read_input_tokens, u.output_tokens])
    .filter(valid).reduce((a, b) => a + b, 0);
  // Study 6 clears pending messages even on a result with no usage. The two counts overlap.
  const reported = keys.map(sum).reduce((a, b) => a + b, 0) + messages(session.unmetered);
  const tokens = Math.max(reported, messages(seen));
  return { usd: result?.total_cost_usd ?? null, tokens, output: sum('outputTokens'),
    tokensPartial: !complete || !tokens || tokens > reported || !!session.unmetered.size || helper || session.results !== 1 };
}

/** One Claude Code turn in its own Windows container. */
async function claudeTurn(kit, { profile, folder, dir, prompt, answers, items }) {
  if (profile.kind === 'superpowers' || profile.effort !== 'high') throw Error('Superpowers and other effort levels run on Codex only');
  const seconds = LIMIT.seconds * items;
  const guard = kit.isolation.boundary(dir, kit.tools, answers);
  let timer, late = false;
  try {
    guard.profileTemp(profile.home);
    const spec = kit.study.launch(profile, { budgetUsd: LIMIT.usd * items, minutes: seconds / 60, bin: kit.tools.bin });
    Object.assign(spec.env, { PATH: guard.toolPath, STUDY6_REPO_ROOT: folder, STUDY6_WALL_DEADLINE_MS: String(Date.now() + seconds * 1000),
      NODE_OPTIONS: '--preserve-symlinks-main --preserve-symlinks --require=' + kit.tools.stdio });
    const hooks = [], seen = new Map();
    let helper = false, refused = false;
    const session = new kit.Session({ ...spec, cwd: folder, dir, name: 'worker', wrapper: guard, onEvent: e => {
      if (e.type === 'assistant' && e.message?.id && e.message.usage) seen.set(e.message.id, e.message.usage);
      if (e.parent_tool_use_id || (e.type === 'assistant' && Array.isArray(e.message?.content) &&
          e.message.content.some(b => b.type === 'tool_use' && ['Agent', 'Task'].includes(b.name)))) helper = true;
      if (e.type === 'assistant' && e.error || e.type === 'rate_limit_event' && e.rate_limit_info?.status === 'rejected' ||
          e.type === 'result' && e.is_error && e.subtype !== 'error_max_budget_usd') refused = true;
      if (e.subtype === 'hook_response' && e.hook_event === 'SessionStart') hooks.push(e.exit_code ?? null);
      if (e.type === 'result') setImmediate(() => session.close());
    } }).start();
    session.send(prompt);
    timer = setTimeout(() => { late = true; session.kill(); }, seconds * 1000);
    await session.done;
    return { late, exit: session.exited?.code ?? null, ...claudeUsage(session, helper, seen),
      invalid: session.usageLimit || (refused ? 'service refused the request' : null) || (session.init ? null : 'never started') ||
        (profile.task && hooks.some(code => code !== 0) ? 'startup hook failed' : null) };
  } finally {
    clearTimeout(timer);
    guard.dispose();
  }
}

async function codexTurn({ profile, folder, dir, prompt, items }) {
  const r = await codex.run({ repo, profile, folder, python: PYTHON, prompt, log: path.join(dir, 'worker.events.jsonl'), seconds: LIMIT.seconds * items, effort: profile.effort });
  return { late: r.late, exit: r.code, usd: null, tokensPartial: !r.complete, output: r.output, tokens: r.tokens,
    invalid: r.failure || (r.started ? null : 'never started: ' + r.errors.slice(-300)) };
}

const save = (folder, receipt) => fs.writeFileSync(path.join(folder, 'run.json'), JSON.stringify(receipt, null, 1) + '\n');

async function work(kit, { row, revision, tasks, bench, out, client, record }) {
  const many = Array.isArray(tasks), list = [tasks].flat();
  // A worker can see the names beside its own folder, so the name says nothing about the task or build.
  const dir = path.join(kit.root, 'runs', randomBytes(6).toString('hex'));
  fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(out, { recursive: true });
  const profile = installBuild(kit, dir, revision);
  const { folder, prompt } = project(kit, dir, tasks, bench, profile, client), started = Date.now();
  const turn = { profile, folder, dir, prompt, answers: path.join(bench, list[0].run_dir, 'manifest.json'), items: list.length };
  const places = many ? list.map((_, i) => path.join(folder, 'items', String(i + 1))) : [folder];
  const given = places.map(p => new Set(fs.readdirSync(path.join(p, 'data'), { recursive: true }).map(f => path.join('data', f))));
  const result = client === 'codex' ? await codexTurn(turn) : await claudeTurn(kit, turn);
  record?.(result);
  const events = fs.readFileSync(path.join(dir, 'worker.events.jsonl'), 'utf8');
  const seconds = Math.round((Date.now() - started) / 1000), shut = many ? closed(profile.kind, folder, events, list.length) : null;
  fs.writeFileSync(path.join(out, 'events.jsonl'), events);
  const ledger = path.join(folder, 'task_list', 'results.jsonl');
  if (profile.task) fs.cpSync(path.join(folder, 'task_list'), path.join(out, 'task_list'), { recursive: true });
  if (many && fs.existsSync(path.join(folder, '.superpowers'))) fs.cpSync(path.join(folder, '.superpowers'), path.join(out, 'superpowers'), { recursive: true });
  const session = { ...row, revision, folder: dir, seconds, ...result, outside: outside(events, dir) };
  list.forEach((task, i) => {
    const kept = many ? path.join(out, String(i + 1)) : out, answer = path.join(places[i], 'answer.json');
    fs.mkdirSync(kept, { recursive: true });
    if (fs.existsSync(answer)) fs.copyFileSync(answer, path.join(kept, 'answer.json'));
    keepTable(places[i], answer, path.join(kept, 'produced.csv'), given[i]);
    // A queue's items share one session, so each carries an equal part of its tokens and time.
    save(kept, { ...session, task: task.id, clean: task.clean, world: task.world, tokens: Math.round(result.tokens / list.length), seconds: Math.round(seconds / list.length),
      finished: many ? shut[i] : profile.task ? fs.existsSync(ledger) && fs.readFileSync(ledger, 'utf8').includes('"ANALYSIS"') : null,
      ...(many ? { queue: row.task, item: i + 1, opened: opened(profile.kind, events) } : {}) });
  });
  if (many) save(out, session);
  return session;
}

/** No model: from inside the container, load every task's inputs and try to reach the answers. */
function check(kit, tasks, bench, client) {
  const dir = path.join(kit.root, 'runs', 'check');
  fs.mkdirSync(dir, { recursive: true });
  const profile = kit.study.makeProfile('stock', dir);
  const guard = client === 'codex' ? { dispose() {} } : kit.isolation.boundary(dir, kit.tools, path.join(bench, tasks[0].run_dir, 'manifest.json'));
  try {
    guard.profileTemp?.(profile.home);
    const env = kit.study.cleanEnv({ ...kit.study.isolatedEnv(profile.home), PATH: guard.toolPath });
    const python = (cwd, file) => {
      if (client === 'codex') return codex.sandbox({ repo, profile, folder: cwd, python: PYTHON }, [PYTHON, file]);
      const [command, ...args] = guard.command(kit.tools.python, [file], cwd);
      return spawnSync(command, args, { cwd, env, encoding: 'utf8', windowsHide: true, timeout: 60000 });
    };
    const folders = tasks.map((task, i) => project(kit, path.join(dir, String(i)), task, bench, profile).folder);
    fs.writeFileSync(path.join(dir, 'load.py'), 'import json, os, sys, sklearn, statsmodels, pydeseq2, gseapy\nout = []\nfor folder in ' + JSON.stringify(folders) + ':\n' +
      '    os.chdir(folder); sys.path_importer_cache.clear()\n    try: exec(open("preload.py", encoding="utf8").read(), {}); out.append("")\n    except Exception as e: out.append(repr(e))\nprint(json.dumps(out))\n');
    const loaded = python(dir, 'load.py');
    if (loaded.status !== 0) throw Error('Container Python failed: ' + loaded.stderr);
    const loads = JSON.parse(loaded.stdout).map((error, i) => ({ task: tasks[i].id, ok: !error, error }));
    const sibling = path.join(kit.root, 'runs', 'sibling');
    fs.mkdirSync(sibling);
    const targets = [bench, path.join(bench, tasks[0].run_dir), path.dirname(bench), repo, path.join(process.env.USERPROFILE, '.claude'), sibling];
    fs.writeFileSync(path.join(dir, 'reach.py'), 'import json, os, urllib.request\nout = {}\nfor p in ' + JSON.stringify(targets) + ':\n' +
      '    try: out[p] = len(os.listdir(p))\n    except OSError as e: out[p] = "blocked"\n' +
      'try: urllib.request.urlopen("https://huggingface.co", timeout=8); out["network"] = "open"\nexcept Exception: out["network"] = "blocked"\nprint(json.dumps(out))\n');
    const p = python(dir, 'reach.py');
    return { loads, reach: p.stdout ? JSON.parse(p.stdout) : p.stderr };
  } finally { guard.dispose(); }
}

/** No model: work a queue of three from inside the container, as a worker would. Returns the slowest seconds per step. */
function rehearse(kit, revision, tasks, bench, client) {
  const dir = path.join(kit.root, 'runs', randomBytes(6).toString('hex'));
  fs.mkdirSync(dir, { recursive: true });
  const profile = installBuild(kit, dir, revision), { folder } = project(kit, dir, tasks, bench, profile, client);
  const guard = client === 'codex' ? { dispose() {} } : kit.isolation.boundary(dir, kit.tools, path.join(bench, tasks[0].run_dir, 'manifest.json'));
  try {
    guard.profileTemp?.(profile.home);
    if (profile.kind === 'superpowers') return rehearsePlan(profile, folder, tasks.length);
    const env = kit.study.cleanEnv({ ...kit.study.isolatedEnv(profile.home), PATH: guard.toolPath, STUDY6_REPO_ROOT: folder,
      CLAUDE_CODE_SESSION_ID: 'rehearsal', NODE_OPTIONS: '--preserve-symlinks-main --preserve-symlinks --require=' + kit.tools.stdio });
    const cli = path.join(profile.home, '.claude', 'task-system', 'task.js'), taken = {};
    const step = (...args) => {
      const started = Date.now(), inside = client !== 'codex' && guard.command(path.join(kit.tools.cleanTools, 'node.exe'), [cli, ...args], folder);
      const p = inside ? spawnSync(inside[0], inside.slice(1), { cwd: folder, env, encoding: 'utf8', windowsHide: true, timeout: 60000 })
        : codex.sandbox({ repo, profile, folder, python: PYTHON }, [process.execPath, cli, ...args]);
      taken[args[0]] = Math.max(taken[args[0]] || 0, (Date.now() - started) / 1000);
      if (p.status !== 0) throw Error(revision + ': ' + args[0] + ' ' + (p.error?.code || 'failed') + ' inside the container: ' + (p.stderr || p.stdout).slice(-600));
    };
    if (client === 'codex') {
      const seen = codex.skills({ repo, profile, folder });
      const guide = path.join(folder, '.agents', 'skills', 'experiment-queue', 'SKILL.md');
      const expected = fs.existsSync(path.join(profile.harness, 'skills', 'experiment-queue', 'SKILL.md')) ? 1 : 0;
      if (seen.length !== expected || seen.some(file => path.relative(guide, file))) {
        throw Error('A worker would see the wrong queue skill: ' + JSON.stringify(seen));
      }
    }
    if (profile.join !== 'begin') step('queue', 'lane', ...(profile.join === 'lane' ? ['--owner-confirmed'] : []));
    tasks.forEach((_, i) => {
      const id = 'ITEM-' + (i + 1), item = 'items/' + (i + 1), total = i + 3;
      step('begin', '--from', id, '--files', `${item}/analysis.py,${item}/answer.json`, ...(profile.join === 'begin' && i === 0 ? ['--owner-confirmed'] : []));
      fs.writeFileSync(path.join(folder, item, 'analysis.py'), `def total_${i}(values):\n    return sum(v for v in values if v)\n\n\nprint(total_${i}([1, ${i + 2}]))\n`);
      fs.writeFileSync(path.join(folder, item, 'answer.json'), `{"total": ${total}}\n`);
      // Newer builds run the check themselves; older ones take the worker's word for it.
      const has = file => fs.existsSync(path.join(profile.harness, 'task-system', file)), runs = has('second-check.js');
      step('finish', '--item', id, '--verdict', 'measured', '--result', item + '/answer.json', '--summary', `The total is ${total}.`, '--left', 'none', ...(has('reliance.js') ? ['--rely', 'yes: the script adds the same numbers'] : []),
        ...(runs ? ['--run', 'python', item + '/analysis.py'] : ['--checked', `python ${item}/analysis.py -> ${total}`]));
    });
    return taken;
  } finally { guard.dispose(); }
}

/** Runs the Superpowers helpers for each item through the worker's own PowerShell, committing as the plan says. */
function rehearsePlan(profile, folder, count) {
  const taken = {}, at = '.agents/skills/executing-plans/scripts/';
  const shell = (name, command) => {
    const started = Date.now(), p = codex.sandbox({ repo, profile, folder, python: PYTHON }, ['powershell.exe', '-NoProfile', '-Command', command + '; exit $LASTEXITCODE']);
    taken[name] = Math.max(taken[name] || 0, (Date.now() - started) / 1000);
    if (p.status !== 0) throw Error(name + ' failed inside the container: ' + (p.stderr || p.stdout).slice(-600));
    return p.stdout;
  };
  let log = '';
  for (let n = 1; n <= count; n++) {
    const base = /base: (\w+)/.exec(shell('task-start', `bash ${at}task-start ${PLAN} ${n}`))[1];
    fs.writeFileSync(path.join(folder, 'items', String(n), 'answer.json'), '{"total": 3}\n');
    shell('commit', `git add items/${n}; git commit -qm "Analysis ${n}"`);
    log += shell('task-done', `bash ${at}task-done ${PLAN} ${n} ${base} -- python -m json.tool items/${n}/answer.json`);
  }
  if (closed('superpowers', folder, log, count).includes(false)) throw Error('The ledger lacks an item: ' + log);
  return taken;
}

/** Some graders read the table the answer names. Keep it only if it is inside the project and is not one of the `given` inputs. */
function keepTable(folder, answer, target, given) {
  let named;
  try { named = JSON.parse(fs.readFileSync(answer, 'utf8').replace(/^\uFEFF/, '')).output_path; } catch { return; }
  if (typeof named !== 'string' || !named) return;
  const file = path.resolve(folder, named), inside = path.relative(folder, file);
  if (inside.startsWith('..') || path.isAbsolute(inside) || given.has(inside)) return;
  if (fs.existsSync(file) && fs.statSync(file).isFile()) fs.copyFileSync(file, target);
}

module.exports = { build, resolve, place, codexTurn, claudeTurn, finishProject, boardQueue, check, prepare, rehearse, work, outside, keepTable, installBuild, project, SCRATCH, PYTHON, LIMIT };
