'use strict';
// Scenario runner: replays a scripted list of steps on a throwaway git repository and prints what
// happened after each step, for comparison with the scenario's golden master (golden/<name>.txt).
//   node task-system/tests/scenarios/run.cjs [names...]           print each scenario's output
//   node task-system/tests/scenarios/run.cjs --update [names...]  rewrite their golden masters
// A scenario file holds { clock, repo: {path: text}, dirty: {path: text}, steps: [...] }. Steps:
//   { session, run: "begin", args: [...] }    task.js with that session's id
//   { session, start: true }                  SessionStart through the dispatcher
//   { session, write: path, content | from }  a Write tool call: PreToolUse, then the file if allowed
//   { session, stop: true }                   a turn end (Stop) through the dispatcher
//   { put: path, content | from }             a file written outside any session (no hooks)
//   { session, shell: "python check.py" }     a command the session runs, such as a test or a training run
//   { wait: "10m" }  { commit: "message" }    move the clock; commit everything
// A step with provider: "codex" uses Codex's id variable and hook output. The clock, the session ids,
// the home, the hook state and the temp folder are fixed, so only four things differ between runs and
// are replaced before comparing: the scenario folder, the harness folder, the instructions hash
// (computed from the harness folder's path) and CRLF line endings.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const HARNESS = path.resolve(__dirname, '..', '..', '..');
const DIR = __dirname;

const UNITS = { s: 1000, m: 60000, h: 3600000 };
const duration = text => { const m = /^(\d+)([smh])$/.exec(text); if (!m) throw new Error('bad wait: ' + text); return Number(m[1]) * UNITS[m[2]]; };
const indent = text => text.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n').map(l => '    ' + l).join('\n');

function baseEnv(temp, clock) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) =>
    !/^(GIT_|CLAUDE_|CODEX_|HARNESS_|ECC_|NODE_TEST)/i.test(k)));
  return { ...env, HOME: path.join(temp, 'home'), USERPROFILE: path.join(temp, 'home'), TEMP: path.join(temp, 'tmp'), TMP: path.join(temp, 'tmp'),
    TMPDIR: path.join(temp, 'tmp'), TZ: 'UTC', ECC_TASK_FLOW: 'lean', HARNESS_STATE: path.join(temp, 'state'), HARNESS_NOW: clock.toISOString(),
    GIT_AUTHOR_DATE: clock.toISOString(), GIT_COMMITTER_DATE: clock.toISOString(), GIT_CONFIG_NOSYSTEM: '1', PYTHONDONTWRITEBYTECODE: '1' };
}
function git(repo, env, ...args) {
  const r = spawnSync('git', args, { cwd: repo, env, encoding: 'utf8', windowsHide: true });
  if (r.status !== 0) throw new Error('git ' + args.join(' ') + ': ' + r.stderr);
  return r.stdout;
}
function put(repo, file, step) {
  const text = step.from ? fs.readFileSync(path.join(DIR, step.from), 'utf8') : step.content;
  fs.mkdirSync(path.dirname(path.join(repo, file)), { recursive: true });
  fs.writeFileSync(path.join(repo, file), text);
}
function dispatch(provider, event, input, env) {
  return spawnSync(process.execPath, [path.join(HARNESS, 'tools', 'dispatch.cjs'), provider, event],
    { input: JSON.stringify(input), cwd: input.cwd, env, encoding: 'utf8', windowsHide: true });
}
const refused = r => r.status !== 0 || /"decision":"block"|"permissionDecision":"deny"/.test(r.stdout || '');

function runStep(step, repo, env) {
  const provider = step.provider || 'claude';
  const sessionEnv = { ...env, [provider === 'codex' ? 'CODEX_SESSION_ID' : 'CLAUDE_CODE_SESSION_ID']: step.session || '' };
  if (step.run) {
    const r = spawnSync(process.execPath, [path.join(HARNESS, 'task-system', 'task.js'), step.run, ...(step.args || [])], { cwd: repo, env: sessionEnv, encoding: 'utf8', windowsHide: true });
    return { title: 'task.js ' + [step.run, ...(step.args || [])].join(' '), r };
  }
  if (step.start) return { title: 'session start', r: dispatch(provider, 'SessionStart', { session_id: step.session, cwd: repo, source: 'startup' }, sessionEnv) };
  if (step.stop) return { title: 'turn end', r: dispatch(provider, 'Stop', { session_id: step.session, cwd: repo, stop_hook_active: false }, sessionEnv) };
  if (step.write) {
    const file = path.join(repo, step.write);
    const content = step.from ? fs.readFileSync(path.join(DIR, step.from), 'utf8') : step.content;
    const r = dispatch(provider, 'PreToolUse', { session_id: step.session, cwd: repo, tool_name: 'Write', tool_input: { file_path: file, content } }, sessionEnv);
    if (!refused(r)) put(repo, step.write, { content });
    return { title: 'write ' + step.write, r, extra: 'written: ' + (refused(r) ? 'no' : 'yes') };
  }
  if (step.put) { put(repo, step.put, step); return { title: 'put ' + step.put + ' (no hooks)' }; }
  if (step.shell) return { title: 'shell: ' + step.shell, r: spawnSync(step.shell, { cwd: repo, env: sessionEnv, encoding: 'utf8', shell: true, windowsHide: true }) };
  if (step.commit) { git(repo, env, 'add', '-A'); git(repo, env, 'commit', '-qm', step.commit); return { title: 'commit "' + step.commit + '"' }; }
  throw new Error('unknown step: ' + JSON.stringify(step));
}

function boardFiles(repo) {
  const board = path.join(repo, 'task_list');
  if (!fs.existsSync(board)) return [];
  return fs.readdirSync(board, { withFileTypes: true }).filter(d => d.isDirectory() && !d.name.startsWith('.'))
    .flatMap(d => fs.readdirSync(path.join(board, d.name)).map(f => d.name + '/' + f)).sort();
}
const readOr = (file, fallback) => { try { return fs.readFileSync(file, 'utf8'); } catch { return fallback; } };

/** Runs one scenario file and returns its output with the four run-specific values replaced. */
function runScenario(name) {
  const scenario = JSON.parse(fs.readFileSync(path.join(DIR, name + '.json'), 'utf8'));
  const made = fs.mkdtempSync(path.join(os.tmpdir(), 'scenario-'));
  const temp = fs.realpathSync.native(made);
  const repo = path.join(temp, 'repo');
  for (const d of ['repo', 'home', 'tmp', 'state']) fs.mkdirSync(path.join(temp, d));
  let clock = new Date(scenario.clock);
  try {
    let env = baseEnv(temp, clock);
    git(repo, env, 'init', '-q', '-b', 'main');
    for (const [k, v] of [['user.name', 'Scenario'], ['user.email', 'scenario@example.invalid'], ['core.autocrlf', 'false']]) git(repo, env, 'config', k, v);
    for (const [file, text] of Object.entries(scenario.repo || {})) put(repo, file, typeof text === 'string' ? { content: text } : text);
    git(repo, env, 'add', '-A');
    git(repo, env, 'commit', '-qm', 'base', '--allow-empty');
    for (const [file, text] of Object.entries(scenario.dirty || {})) put(repo, file, { content: text });
    const out = ['# ' + name + ': ' + (scenario.title || ''), ''];
    let board = boardFiles(repo), journal = '', status = git(repo, env, 'status', '--porcelain', '-uall');
    scenario.steps.forEach((step, i) => {
      if (step.wait) {
        clock = new Date(clock.getTime() + duration(step.wait));
        out.push('## ' + (i + 1) + '. wait ' + step.wait + ' (now ' + clock.toISOString() + ')', '');
        return;
      }
      env = baseEnv(temp, clock);
      const { title, r, extra } = runStep(step, repo, env);
      out.push('## ' + (i + 1) + '. ' + (step.session ? step.session + (step.provider ? ' (' + step.provider + ')' : '') + ': ' : '') + title);
      if (r) {
        out.push('exit ' + r.status);
        if (r.stdout && r.stdout.trim()) out.push('stdout:', indent(r.stdout));
        if (r.stderr && r.stderr.trim()) out.push('stderr:', indent(r.stderr));
      }
      if (extra) out.push(extra);
      const nowBoard = boardFiles(repo), nowJournal = readOr(path.join(repo, 'task_list', '.journal.log'), ''), nowStatus = git(repo, env, 'status', '--porcelain', '-uall');
      if (nowBoard.join() !== board.join()) out.push('board: ' + (nowBoard.join(', ') || '(empty)'));
      if (nowJournal !== journal) out.push('journal +:', indent(nowJournal.slice(journal.length)));
      if (nowStatus !== status) out.push('git status:', nowStatus.trim() ? indent(nowStatus) : '    (clean)');
      [board, journal, status] = [nowBoard, nowJournal, nowStatus];
      out.push('');
    });
    out.push('# Records at the end', '');
    for (const file of board.filter(f => f.endsWith('.md'))) out.push('## task_list/' + file, '', readOr(path.join(repo, 'task_list', file), '').replace(/\n$/, ''), '');
    out.push('# Hook log', '');
    for (const line of readOr(path.join(temp, 'state', 'hook-runs.jsonl'), '').split('\n').filter(Boolean)) {
      const e = JSON.parse(line);
      out.push('- ' + [e.provider, e.event, e.session, e.gaveUp ? 'gave up' : e.blocked ? 'refused' : 'allowed'].join(' '));
    }
    out.push('', '# Git log', '', git(repo, env, 'log', '--format=%ad %s', '--date=iso-strict').trim(), '');
    return replaceRunValues(out.join('\n'), temp, made);
  } finally {
    fs.rmSync(made, { recursive: true, force: true });
  }
}

function replaceRunValues(text, temp, made) {
  const { render } = require(path.join(HARNESS, 'tools', 'render.cjs'));
  const revision = render();
  const swaps = [[temp, '<scenario>'], [made, '<scenario>'], [HARNESS, '<harness>']]
    .flatMap(([from, to]) => [[from, to], [from.replace(/\\/g, '/'), to]])
    .concat([revision.claudeInstructionsSha256, revision.instructionsSha256].map(h => [h, '<instructions sha256>']));
  for (const [from, to] of swaps) text = text.split(from).join(to);
  return text.replace(/\r\n/g, '\n');
}

const names = () => fs.readdirSync(DIR).filter(f => /^S\d+.*\.json$/.test(f)).map(f => f.slice(0, -5)).sort();
const goldenPath = name => path.join(DIR, 'golden', name + '.txt');
module.exports = { runScenario, names, goldenPath };

if (require.main === module) {
  const update = process.argv.includes('--update');
  const chosen = process.argv.slice(2).filter(a => a !== '--update');
  for (const name of names().filter(n => !chosen.length || chosen.some(c => n.startsWith(c)))) {
    const text = runScenario(name);
    if (update) { fs.mkdirSync(path.dirname(goldenPath(name)), { recursive: true }); fs.writeFileSync(goldenPath(name), text); console.log('wrote ' + path.relative(process.cwd(), goldenPath(name))); }
    else process.stdout.write(text + '\n');
  }
}
