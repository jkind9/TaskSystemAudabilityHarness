'use strict';
// Replays the ownership gate for a `begin` sent in the same message as edits. Claude Code runs a
// message's shell and edit calls in order, so `begin` runs before the edits' PreToolUse checks.
// Each replay uses the pinned deployed source and a disposable home and repository.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const deployed = require('../study-009/deployed-source.cjs').deployedPath();

// The mitigation under test: begin refuses, before writing a record, when another session's open
// task lists one of its files, so a batched edit meets the gate exactly as an unbatched one does.
const START = /^  const start = \(\) => \{\r?\n/m;
const REFUSE = '    const peer = openTasks(taskRoot).find(t => !owns(session, ownerOf(t.text)) && filesOf(t.text).some(g => files.some(f => globMatch(g, f) || globMatch(f, g))));\n'
  + '    if (peer) die("Open task " + peer.id + " in another session lists one of these files. Ask the user who edits it first. Nothing was changed.");\n';

function refusingCopy(dir) {
  const copy = path.join(dir, 'harness');
  for (const sub of ['task-system', 'scripts', 'checks', 'core']) fs.cpSync(path.join(deployed, sub), path.join(copy, sub), { recursive: true });
  const lean = path.join(copy, 'task-system/lean.js'), source = fs.readFileSync(lean, 'utf8');
  if ((source.match(new RegExp(START.source, 'gm')) || []).length !== 1) throw new Error('lean.js begin differs from the deployed tree');
  fs.writeFileSync(lean, source.replace(START, line => line + REFUSE));
  return copy;
}

function sandbox(variant) {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'batch-replay-'));
  const harness = variant === 'refusing' ? refusingCopy(scratch) : deployed;
  const taskJs = path.join(harness, 'task-system/task.js');
  const gate = path.join(harness, 'scripts/hooks/task-gate.js');
  const s = place(scratch, taskJs, gate);
  return s;
}

function place(dir, taskJs, gate) {
  const repo = path.join(dir, 'repo'), home = path.join(dir, 'home');
  fs.mkdirSync(repo); fs.mkdirSync(home);
  for (const f of ['a.py', 'b.py', 'c.py']) fs.writeFileSync(path.join(repo, f), 'x = 1\n');
  const git = (...args) => spawnSync('git', ['-c', 'user.name=replay', '-c', 'user.email=replay@example.invalid', ...args], { cwd: repo, windowsHide: true });
  git('init', '-q'); git('add', '.'); git('commit', '-q', '-m', 'base');
  // A surrounding Codex session would take precedence over both synthetic Claude sessions.
  const inherited = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^CODEX_(?:THREAD|SESSION)_ID$/i.test(key)));
  const env = session => ({ ...inherited, HOME: home, USERPROFILE: home, ECC_TASK_FLOW: 'lean', ECC_HOOK_PROFILE: 'minimal', CLAUDE_CODE_SESSION_ID: session });
  const begin = (session, files) => {
    const r = spawnSync(process.execPath, [taskJs, 'begin', 'Work by ' + session, '--files', files, '--goal', 'g', '--plan', '1. p'], { cwd: repo, env: env(session), encoding: 'utf8', windowsHide: true });
    return { exit: r.status, out: (r.stdout + r.stderr).trim() };
  };
  // Write the file as the edit would, after the gate allows it.
  const write = (session, file) => {
    const payload = JSON.stringify({ session_id: session, hook_event_name: 'PreToolUse', tool_name: 'Write', cwd: repo, tool_input: { file_path: path.join(repo, file), content: 'x = 2\n' } });
    const r = spawnSync(process.execPath, [gate], { input: payload, cwd: repo, env: env(session), encoding: 'utf8', windowsHide: true });
    if (r.status === 0) fs.writeFileSync(path.join(repo, file), 'x = 2\n');
    return { exit: r.status, out: r.stderr.trim().split('\n')[1] || '' };
  };
  return { dir, begin, write };
}

// Each case lists the calls in the order one message would send them.
const cases = {
  'unbatched, peer owns a.py: the edit is tried before begin': s => {
    s.begin('peer', 'a.py');
    return [['write a.py', s.write('me', 'a.py')]];
  },
  'batched, peer owns a.py: begin then the edit in one message': s => {
    s.begin('peer', 'a.py');
    return [['begin a.py,b.py', s.begin('me', 'a.py,b.py')], ['write a.py', s.write('me', 'a.py')]];
  },
  'batched, no peer: begin then two edits in one message': s =>
    [['begin a.py,b.py', s.begin('me', 'a.py,b.py')], ['write a.py', s.write('me', 'a.py')], ['write b.py', s.write('me', 'b.py')]],
  'batched in the wrong order, no peer: two edits then begin': s =>
    [['write a.py', s.write('me', 'a.py')], ['write b.py', s.write('me', 'b.py')], ['begin a.py,b.py', s.begin('me', 'a.py,b.py')]],
  'refusing begin, batched, peer owns a.py: begin then the edit in one message': s => {
    s.begin('peer', 'a.py');
    return [['begin a.py,b.py', s.begin('me', 'a.py,b.py')], ['write a.py', s.write('me', 'a.py')]];
  },
  'refusing begin, batched, no peer: begin then two edits in one message': s =>
    [['begin a.py,b.py', s.begin('me', 'a.py,b.py')], ['write a.py', s.write('me', 'a.py')], ['write b.py', s.write('me', 'b.py')]],
};

function run() {
  const out = {};
  for (const [name, steps] of Object.entries(cases)) {
    const s = sandbox(name.startsWith('refusing') ? 'refusing' : 'deployed');
    out[name] = steps(s).map(([call, r]) => ({ call, exit: r.exit, message: r.out.replace(/\s+/g, ' ').slice(0, 220) }));
    fs.rmSync(s.dir, { recursive: true, force: true });
  }
  return out;
}

module.exports = { run };

if (require.main === module) {
  const result = run();
  fs.writeFileSync(path.join(__dirname, 'batch-replay.json'), JSON.stringify(result, null, 1) + '\n');
  console.log(JSON.stringify(result, null, 1));
}
