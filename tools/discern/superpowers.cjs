'use strict';
// Installs Superpowers for a Codex worker, and stands in for `bash` there.
// Git Bash cannot start inside the sandbox, and Superpowers' five plan helpers are Bash scripts. This file repeats
// what those helpers do, so its instructions stay word for word. tests/queue.test.cjs compares the two.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const VERSION = '522986dabe61efd8bee711a6ffe30df679cf6195';
const slash = p => p.replaceAll('\\', '/');

function install(source, profile, folder) {
  const at = spawnSync('git', ['-C', source, 'rev-parse', 'HEAD'], { encoding: 'utf8', windowsHide: true }).stdout?.trim();
  if (at !== VERSION) throw Error('Superpowers must be at ' + VERSION + ' in ' + source);
  fs.cpSync(path.join(source, 'skills'), path.join(folder, '.agents', 'skills'), { recursive: true });
  const bin = path.join(profile.home, 'bin');
  fs.mkdirSync(bin);
  fs.copyFileSync(__filename, path.join(bin, 'superpowers.cjs'));
  fs.writeFileSync(path.join(bin, 'bash.cmd'), '@node "%~dp0superpowers.cjs" %*\r\n');
  return bin;
}

const fail = (code, message) => { throw Object.assign(Error(message), { code }); };
function git(root, ...args) {
  const p = spawnSync('git', ['-C', root, ...args], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 28 });
  if (p.status !== 0) fail(2, 'git ' + args[0] + ': ' + p.stderr);
  return p.stdout.trimEnd();
}
const top = () => git('.', 'rev-parse', '--show-toplevel');

function workspace(plan) {
  if (!fs.existsSync(plan)) fail(2, 'no such plan file: ' + plan);
  const base = path.join(top(), '.superpowers', 'sdd'), dir = path.join(base, path.basename(plan, '.md'));
  fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(path.join(base, '.gitignore'))) fs.writeFileSync(path.join(base, '.gitignore'), '*\n');
  fs.writeFileSync(path.join(dir, 'plan-path'), slash(path.relative(top(), path.resolve(plan))) + '\n');
  return slash(dir);
}

/** The plan's header, then one task. The last task ends at the first heading of its own level or above. */
function brief(plan, n, out) {
  const lines = fs.readFileSync(plan, 'utf8').split(/\r?\n/), id = l => /^#+[ \t]+Task[ \t]+(\d+)/.exec(l)?.[1];
  const first = lines.findIndex(id), start = lines.findIndex(l => id(l) === n);
  if (start < 0) fail(3, `task ${n} not found in ${plan} (no heading matching 'Task ${n}')`);
  const level = l => /^#+(?=[ \t])/.exec(l)?.[0].length ?? 9;
  let end = lines.findIndex((l, i) => i > start && level(l) <= level(lines[start]));
  if (end < 0) end = lines.length - (lines.at(-1) === '' ? 1 : 0);
  const head = lines.slice(0, first).filter((l, i, all) => !/^>/.test(l) && !(l === '' && /^>/.test(all[i - 1] || ''))).join('\n').replace(/\s*(---\s*)?$/, '').trim();
  const text = '> **From the plan header.** Its Global Constraints bind this task. The\n> rest is context for the whole plan, not work for this task: your\n' +
    `> requirements are the Task ${n} section after the line of dashes.\n\n${head}\n\n---\n\n` + lines.slice(start, end).join('\n') + '\n';
  out ||= workspace(plan) + `/task-${n}-brief.md`;
  fs.writeFileSync(out, text);
  return { out, lines: text.split('\n').length - 1 };
}

const helpers = {
  'sdd-repo': () => top(),
  'sdd-workspace': plan => workspace(plan),
  'task-brief': (plan, n, out) => { const b = brief(plan, n, out); return `wrote ${b.out}: ${b.lines} lines`; },
  'task-start': (plan, n) => `brief: ${brief(plan, n).out}\nbase: ${git('.', 'rev-parse', 'HEAD')}`,
  'review-package': (plan, base, head, out) => {
    const range = base + '..' + head, count = git('.', 'rev-list', '--count', range), short = r => git('.', 'rev-parse', '--short', r);
    if (count === '0') fail(3, 'empty commit range: ' + range);
    out ||= `${workspace(plan)}/review-${short(base)}..${short(head)}.diff`;
    fs.writeFileSync(out, `# Review package: ${range}\n\n## Commits\n${git('.', 'log', '--format=medium', range)}\n\n## Files changed\n${git('.', 'diff', '--stat', range)}\n\n## Diff\n${git('.', 'diff', '-U10', range)}\n`);
    return `wrote ${out}: ${count} commit(s), ${fs.statSync(out).size} bytes`;
  },
  'task-done': (plan, n, base, dashes, ...command) => {
    if (dashes !== '--' || !command.length) fail(2, 'usage: task-done PLAN_FILE TASK_NUMBER BASE -- TEST_COMMAND [ARGS...]');
    const dir = workspace(plan), log = `${dir}/task-${n}-tests.log`, ledger = `${dir}/progress.md`;
    const from = git('.', 'rev-parse', '--short=7', base), p = spawnSync(command[0], command.slice(1), { encoding: 'utf8', windowsHide: true });
    const text = (p.stdout || '') + (p.stderr || '') + (p.error ? p.error.message + '\n' : ''), kept = text.split(/\r?\n/).filter(l => l.trim());
    fs.writeFileSync(log, text);
    if (kept.length) console.log(kept.slice(-5).join('\n'));
    if (p.status !== 0) fail(p.status || 1, `task-done: test command exited ${p.status}; Task ${n} NOT recorded (full output: ${log})`);
    if (!fs.existsSync(ledger)) fs.writeFileSync(ledger, `# SDD ledger — plan: ${plan}\n`);
    const shown = command.map(a => /[\s";|&]/.test(a) ? `'${a}'` : a).join(' ');
    const result = kept.length ? `exit 0 — ${kept.at(-1)} (log: task-${n}-tests.log)` : `exit 0 (no output), log: task-${n}-tests.log`;
    const line = `Task ${n}: complete (commits ${from}..${git('.', 'rev-parse', '--short=7', 'HEAD')}, tests: ${shown} → ${result})`;
    fs.appendFileSync(ledger, line + '\n');
    return 'ledger: ' + line;
  },
};

if (require.main === module) {
  const [script, ...args] = process.argv.slice(2), helper = helpers[path.basename(slash(script || ''))];
  try {
    if (!helper) fail(127, 'Bash is not available here except for the Superpowers helper scripts. Use PowerShell.');
    if (args[0] === '-C') process.chdir(args.splice(0, 2)[1]);
    console.log(helper(...args));
  } catch (e) { console.error(e.message); process.exitCode = e.code || 1; }
}
module.exports = { install, VERSION };
