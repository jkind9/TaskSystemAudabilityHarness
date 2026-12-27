'use strict';
// Runs the add-back instruction exactly as docs/harness-investigation/build/keep-list.md prints it, in a throwaway
// home, then asks the real Claude and Codex programs what they can see. No model and no sign-in.
// Usage: node tools/redesign/9-add-back/check.cjs <build commit>
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { binary } = require('../../discern/codex.cjs');

const repo = path.resolve(__dirname, '../../..');
const page = fs.readFileSync(path.join(repo, 'docs/harness-investigation/build/keep-list.md'), 'utf8');
const instruction = page.match(/```powershell\r?\n([\s\S]*?)```/)[1];
// Outside the user's own folder, because Claude also loads skills from every parent folder.
const scratch = fs.mkdtempSync('C:/tmp/h6/add-back-');
const home = path.join(scratch, 'home'), build = path.join(scratch, 'build'), project = path.join(scratch, 'project');
for (const folder of [home, project]) fs.mkdirSync(folder);

const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(CLAUDE|ANTHROPIC|OPENAI|CODEX|HARNESS|ECC)/i.test(k)));
Object.assign(env, { HOME: home, USERPROFILE: home, CODEX_HOME: path.join(home, '.codex') });

function run(command, args, cwd) {
  const p = spawnSync(command, args, { cwd, env, encoding: 'utf8', windowsHide: true, timeout: 120000, maxBuffer: 2 ** 26 });
  return { ...p, all: p.stdout + p.stderr };
}
function must(command, args, cwd) {
  const p = run(command, args, cwd);
  assert.equal(p.status, 0, command + ' ' + args.join(' ') + '\n' + p.all.slice(-1500));
  return p.stdout;
}

function seen() {
  // Signed out, Claude still prints what it loaded and then stops, so its exit code is not a failure here.
  const claude = run('C:/tmp/h6/bin/claude.exe', ['-p', 'x', '--output-format', 'stream-json', '--verbose'], project).stdout;
  const start = JSON.parse(claude.split('\n').find(line => line.includes('"subtype":"init"')));
  // Codex also reads the real Windows profile, whatever USERPROFILE says. Count only skills under its throwaway home.
  const codex = must(binary(), ['debug', 'prompt-input', 'x'], project);
  const roots = [...codex.matchAll(/`(r\d+)` = `([^`]+)`/g)].filter(m => path.resolve(m[2]) === path.join(home, '.codex', 'skills')).map(m => m[1]);
  const skill = name => roots.some(root => codex.includes('file: ' + root + '/' + name + '/SKILL.md'));
  return {
    'Claude skill': start.skills.includes('api-design'),
    'Claude agent': start.agents.includes('planner'),
    'Claude command': start.slash_commands.includes('grill'),
    'Claude style file': fs.existsSync(path.join(home, '.claude/output-styles/plain-language.md')),
    'Codex skill': skill('api-design'),
    'Codex agent': codex.includes('\\nplanner: {'),
    'Codex command': skill('source-command-grill'),
  };
}
function expect(stage, wanted) {
  const found = seen();
  console.log(stage + ': ' + Object.values(found).filter(Boolean).length + ' of 7 seen');
  for (const [what, there] of Object.entries(found)) assert.equal(there, wanted, stage + ', ' + what + ' seen: ' + there);
}

must('git', ['clone', '--quiet', path.join(repo, 'private/redesign-build'), build], scratch);
must('git', ['checkout', '--quiet', '--detach', process.argv[2]], build);
const tool = name => must(process.execPath, [path.join(build, 'harness/tools', name), home], build);
tool('install.cjs');
expect('Installed', false);
must('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', "$ErrorActionPreference='Stop'\n" + instruction], build);
expect('Added back', true);
tool('install.cjs');
expect('Installed again', true);
tool('uninstall.cjs');
expect('Harness removed', true);
fs.rmSync(scratch, { recursive: true, force: true });
console.log('The printed instruction works for both assistants.');
