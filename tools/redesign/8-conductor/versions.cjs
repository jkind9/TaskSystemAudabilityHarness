'use strict';
// Builds the four versions the trial compares. Each adds one section to the working rules of the version before it.
// Usage: node tools/redesign/8-conductor/versions.cjs make <base commit>    writes private/conductor-trial/versions.json
//        node tools/redesign/8-conductor/versions.cjs check                 no model: both clients load and use each version
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { binary } = require('../../discern/codex.cjs');

const TOP = path.resolve(__dirname, '../../..'), OUT = path.join(TOP, 'private/conductor-trial'), REPO = path.join(OUT, 'build'), LIST = path.join(OUT, 'versions.json');
const RULES = 'harness/core/AGENTS.md', ADDED = ['2-lead.md', '3-helpers.md', '4-acceptance.md'];
const text = name => fs.readFileSync(path.join(__dirname, 'versions', name), 'utf8').replace(/\r\n/g, '\n').trim();

function run(command, args, options) {
  const p = spawnSync(command, args, { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 28, ...options });
  if (p.status !== 0) throw Error([command, ...args].join(' ').slice(0, 200) + '\n' + (p.stderr || p.stdout).slice(-1500));
  return p.stdout;
}
// Fixed names and dates, so the same base always gives the same four commits.
const env = { ...process.env, ...Object.fromEntries(['AUTHOR', 'COMMITTER'].flatMap(who => [[`GIT_${who}_NAME`, 'Claude'], [`GIT_${who}_EMAIL`, 'claude@localhost.invalid'], [`GIT_${who}_DATE`, '2026-12-27T12:00:00Z']])) };
const git = (...args) => run('git', ['-c', 'core.autocrlf=false', ...args], { cwd: REPO, env }).trim();

function make(base) {
  fs.mkdirSync(OUT, { recursive: true });
  if (!fs.existsSync(REPO)) run('git', ['clone', '-q', '--no-checkout', path.join(TOP, 'private/redesign-build'), REPO]);
  git('fetch', '-q', 'origin', 'redesign');
  git('checkout', '-q', '--force', '-B', 'version-1', base);
  const versions = [{ name: 'version 1', added: 'nothing', commit: git('rev-parse', 'HEAD') }], file = path.join(REPO, RULES);
  ADDED.forEach((name, i) => {
    git('checkout', '-q', '-B', 'version-' + (i + 2));
    const rules = fs.readFileSync(file, 'utf8'), at = rules.indexOf('\n## Code\n');
    assert.ok(at > 0, 'the working rules have no Code section');
    fs.writeFileSync(file, rules.slice(0, at) + '\n' + text(name) + '\n' + rules.slice(at));
    git('commit', '-qam', 'Trial version ' + (i + 2) + ': add ' + name.slice(2, -3));
    versions.push({ name: 'version ' + (i + 2), added: name, commit: git('rev-parse', 'HEAD') });
  });
  for (const [i, version] of versions.entries()) {
    version.tokens = Math.round(git('show', version.commit + ':' + RULES).length / 4);
    if (!i) continue;
    // The only difference from the version before must be the added section.
    assert.equal(git('diff', '--name-only', versions[i - 1].commit, version.commit), RULES);
    const lines = git('diff', '--unified=0', versions[i - 1].commit, version.commit).split('\n').filter(line => /^[+-]/.test(line) && !/^(\+\+\+|---) /.test(line));
    assert.deepEqual(lines.filter(line => line.length > 1), text(version.added).split('\n').filter(Boolean).map(line => '+' + line));
  }
  // The benchmark finds a build by its commit in this repository.
  run('git', ['fetch', '-q', REPO, 'version-4'], { cwd: TOP });
  fs.writeFileSync(LIST, JSON.stringify(versions, null, 1) + '\n');
  console.log('| Version | Adds | Commit | Working rules, about tokens |\n|---|---|---|---:|');
  for (const v of versions) console.log(`| ${v.name.slice(8)} | ${v.added} | ${v.commit} | ${v.tokens} |`);
}

/** Installs one version in a throwaway home, checks what each client loads and takes one item through its queue. */
function check(version) {
  // Outside the user's own folder, because Claude also loads instructions from every parent folder.
  const scratch = fs.mkdtempSync('C:/tmp/h6/version-'), home = path.join(scratch, 'home'), build = path.join(scratch, 'build');
  try {
    run('git', ['clone', '-q', REPO, build]);
    run('git', ['checkout', '-q', '--detach', version.commit], { cwd: build });
    fs.mkdirSync(home);
    const clean = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(GIT_|CLAUDE|ANTHROPIC|OPENAI|CODEX|HARNESS|ECC)/i.test(k))), HOME: home, USERPROFILE: home };
    run(process.execPath, [path.join(build, 'harness/tools/install.cjs'), home], { cwd: build, env: clean });
    const heading = version.added === 'nothing' ? '## Task records' : text(version.added).split('\n')[0].slice(3);
    const loaded = { claude: fs.readFileSync(path.join(home, '.claude/CLAUDE.md'), 'utf8'),
      codex: run(binary(), ['debug', 'prompt-input', 'x'], { cwd: scratch, env: { ...clean, CODEX_HOME: path.join(home, '.codex') } }) };
    return ['claude', 'codex'].map(client => {
      assert.ok(loaded[client].includes(heading), `${client} does not load "${heading}" in ${version.name}`);
      takeItem(path.join(scratch, client), path.join(home, client === 'claude' ? '.claude' : '.codex', 'task-system/task.js'), clean, client);
      return `${version.name}, ${client}: loads the text, claims and finishes an item`;
    });
  } finally { fs.rmSync(scratch, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
}

function takeItem(folder, cli, clean, client) {
  fs.mkdirSync(folder);
  const inside = { cwd: folder, env: clean }, setup = (...args) => run('git', ['-c', 'user.name=T', '-c', 'user.email=t@example.invalid', ...args], inside);
  const as = (session, ...args) => run(process.execPath, [cli, ...args], { cwd: folder, env: { ...clean, [client === 'claude' ? 'CLAUDE_CODE_SESSION_ID' : 'CODEX_SESSION_ID']: session } });
  setup('init', '-q');
  setup('commit', '-q', '--allow-empty', '-m', 'start');
  as('owner', 'queue', 'goal', '--goal', 'One number.', '--target', 'Save it.', '--done', 'out.json holds it.');
  as('owner', 'queue', 'add', 'Save the number', '--id', 'ONE');
  as('worker', 'begin', '--from', 'ONE', '--files', 'out.json', '--owner-confirmed');
  fs.writeFileSync(path.join(folder, 'out.json'), '{"n": 2}\n');
  as('worker', 'finish', '--item', 'ONE', '--verdict', 'measured', '--result', 'out.json', '--checked', 'node -e "require(\'./out.json\')" -> loads', '--summary', 'The number is 2.', '--left', 'none');
  assert.match(fs.readFileSync(path.join(folder, 'task_list/results.jsonl'), 'utf8'), /"item":"ONE".*"verdict":"measured"/);
}

const [mode, base] = process.argv.slice(2);
if (mode === 'make' && base) make(base);
else if (mode === 'check') for (const version of JSON.parse(fs.readFileSync(LIST, 'utf8'))) console.log(check(version).join('\n'));
else { console.error('Usage: versions.cjs make <base commit> | check'); process.exitCode = 1; }
