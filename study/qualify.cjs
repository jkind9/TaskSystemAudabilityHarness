'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');

const hash = data => createHash('sha256').update(data).digest('hex');

function summary(text) {
  const count = name => Number(text.match(new RegExp('^.*?\\b' + name + ' (\\d+)\\s*$', 'm'))?.[1]);
  const names = text.split(/\r?\n/).filter(s => /^[✔﹣✖]/.test(s))
    .map(s => s.replace(/ \([\d.]+ms\)/, '')).sort();
  assert.equal(names.length, count('tests'));
  assert.equal(count('fail'), 0);
  assert.equal(count('cancelled'), 0);
  assert.equal(count('todo'), 0);
  assert.equal(count('pass') + count('skipped'), names.length);
  return { passed: count('pass'), skipped: count('skipped'), cases: hash(names.join('\n')) };
}

function qualify(revision, label) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fix120-'));
  const repo = path.join(root, 'repo'), home = path.join(root, 'home');
  const harness = path.join(repo, 'harness'), history = path.join(root, 'history');
  fs.mkdirSync(home);
  const env = { ...process.env, TEMP: root, TMP: root, USERPROFILE: home, HOME: home,
    APPDATA: home, LOCALAPPDATA: home, CLAUDE_CONFIG_DIR: path.join(home, '.claude'),
    CODEX_HOME: path.join(home, '.codex'), GIT_CEILING_DIRECTORIES: root,
    GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: 'NUL', GIT_ALLOW_PROTOCOL: 'file',
    GIT_AUTHOR_NAME: 'Offline', GIT_COMMITTER_NAME: 'Offline',
    GIT_AUTHOR_EMAIL: 'offline@example.invalid', GIT_COMMITTER_EMAIL: 'offline@example.invalid',
    NO_COLOR: '1' };
  for (const key of Object.keys(env)) {
    if (/^(ECC_TASK_FLOW|HARNESS_|CLAUDE_(SESSION|PROJECT)|CODEX_(THREAD|SESSION|TOOL))/.test(key)) delete env[key];
  }
  const log = path.join(root, 'run.txt');
  console.log(label, log);
  function run(cwd, cmd, ...args) {
    const result = spawnSync(cmd, args, { cwd, env, encoding: 'utf8', timeout: 600000,
      windowsHide: true, maxBuffer: 32 * 1024 * 1024 });
    fs.appendFileSync(log, [cmd, ...args].join(' ') + '\n' + result.stdout + result.stderr + '\nexit ' + result.status + '\n');
    assert.equal(result.status, 0, result.error?.message || (result.stdout + result.stderr).slice(-2000));
    return result.stdout.trim();
  }
  const git = (dir, ...args) => run(dir, 'git', ...args);
  const suite = (dir, files) => summary(run(dir, process.execPath, '--test',
    '--test-concurrency=4', '--test-reporter=spec', ...files));
  git(root, 'clone', '--quiet', '--no-local', '--no-checkout', process.cwd(), repo);
  git(repo, 'checkout', '--quiet', '--detach', revision);
  git(repo, 'remote', 'remove', 'origin');
  const tree = git(repo, 'rev-parse', 'HEAD:harness');
  assert.equal(git(repo, 'rev-parse', 'HEAD'), revision);
  assert.equal(git(repo, 'status', '--porcelain'), '');
  run(harness, process.execPath, 'tools/render.cjs');
  const settings = {};
  for (const name of ['INSTRUCTIONS.md', 'CLAUDE.md', 'codex-hooks.json', 'claude-hooks.json']) {
    const raw = fs.readFileSync(path.join(harness, 'generated', name), 'utf8');
    settings[name] = hash(raw.replaceAll('\\\\', '/').replaceAll('\\', '/').replaceAll(harness.replaceAll('\\', '/'), '<root>'));
  }
  const smoke = suite(harness, ['task-system/tests/test_fast_scenarios.js', 'task-system/tests/test_board_context.js']);
  const files = git(harness, 'ls-files', 'task-system/tests/*.js', 'scripts/hooks/tests/*.js').split(/\r?\n/);
  const main = suite(harness, files);
  const validation = JSON.parse(run(harness, process.execPath, 'tools/validate.cjs').split(/\r?\n/).at(-1));
  assert.equal(validation.status, 'pass');
  assert.equal(git(repo, 'status', '--porcelain'), '');
  git(root, 'clone', '--quiet', path.join(repo, 'harness-history.bundle'), history);
  git(history, 'fetch', '--quiet', '--no-tags', repo, revision);
  const commit = git(history, 'commit-tree', tree, '-p', 'HEAD', '-m', 'Exact harness under test');
  git(history, 'checkout', '--quiet', '--detach', commit);
  assert.equal(git(history, 'rev-parse', 'HEAD^{tree}'), tree);
  const tagged = suite(history, ['task-system/tests/test_install_version.js']);
  assert.equal(tagged.passed, 2);
  assert.equal(main.skipped, 2);
  assert.equal(smoke.skipped + tagged.skipped, 0);
  const result = { revision, tree, settings, files: files.length, smoke, main, validation: validation.checks, tagged };
  fs.writeFileSync(path.join(root, 'result.json'), JSON.stringify(result, null, 2));
  return result;
}
if (require.main === module) console.log(JSON.stringify(qualify(process.argv[2], process.argv[3])));
module.exports = { summary };
