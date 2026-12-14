'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync, spawnSync } = require('node:child_process');

const dev = '88db08d860fbde9c946de42a47d8099229121fcf';
const product = 'cfb460260338ab017b4f682684373375433a63a2';
const git = (cwd, ...args) => execFileSync('git', args, { cwd, windowsHide: true, encoding: 'utf8' }).trim();

function compare(revision, remove) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'obs-'));
  const home = path.join(root, 'home'), copy = path.join(root, 'product');
  fs.mkdirSync(home);
  git(root, 'clone', '--no-local', '--no-checkout', '-q', process.cwd(), copy);
  git(copy, 'checkout', '--detach', '-q', revision);
  git(copy, 'remote', 'remove', 'origin');
  assert.equal(git(copy, 'rev-parse', 'HEAD'), revision);
  for (const change of remove || []) {
    const patch = execFileSync('git', ['diff', '--binary', change + '~1', change, '--', 'harness'], { cwd: copy, windowsHide: true });
    execFileSync('git', ['apply', '--index', '--reverse'], { cwd: copy, input: patch, windowsHide: true });
  }
  const snapshot = git(copy, 'write-tree');
  const harness = path.join(copy, 'harness');
  const env = { ...process.env, HOME: home, USERPROFILE: home, LOCALAPPDATA: home, APPDATA: home,
    TEMP: root, TMP: root, CODEX_HOME: path.join(home, '.codex'), CLAUDE_CONFIG_DIR: path.join(home, '.claude'),
    GIT_ALLOW_PROTOCOL: 'file', GIT_CEILING_DIRECTORIES: root, NO_COLOR: '1' };
  for (const key of Object.keys(env)) {
    if (/^(HARNESS_|ECC_TASK_FLOW|NODE_TEST_CONTEXT|CODEX_(THREAD|SESSION)|CLAUDE_CODE_SESSION)/.test(key)) delete env[key];
  }
  function invoke(cwd, program, args, extra = {}, data) {
    const result = spawnSync(process.execPath, [path.join(harness, program), ...args], {
      env: { ...env, ...extra }, cwd, input: data && JSON.stringify(data), encoding: 'utf8', windowsHide: true, timeout: 60000,
    });
    assert.ifError(result.error);
    return result;
  }
  const success = r => { assert.equal(r.status, 0, r.stderr); return r.stdout; };
  success(invoke(harness, 'tools/render.cjs', []));
  const outcome = { revision, instructions: fs.statSync(path.join(harness, 'generated/INSTRUCTIONS.md')).size };
  const cli = (cwd, session, args, extra) => invoke(cwd, 'task-system/task.js', args, { CLAUDE_CODE_SESSION_ID: session, ...extra });
  const project = name => {
    const cwd = path.join(root, name);
    git(root, 'init', '-q', name);
    git(cwd, 'config', 'core.autocrlf', 'false');
    fs.writeFileSync(path.join(cwd, 'a.py'), 'value = 0\n');
    git(cwd, 'add', 'a.py');
    git(cwd, '-c', 'user.name=Local', '-c', 'user.email=local@example.invalid', 'commit', '-qm', 'example');
    return cwd;
  };
  const why = 'Invoices must still export zero.';
  for (const provider of ['codex', 'claude']) {
    const cwd = project(provider), id = 'writer-' + provider;
    success(cli(cwd, id, ['begin', 'Count', '--files', 'a.py', '--english', why]));
    const note = () => {
      const input = { cwd, session_id: id, hook_event_name: 'PreToolUse', tool_name: provider === 'codex' ? 'exec_command' : 'Bash',
        tool_input: { command: 'git status', cmd: 'git status' } };
      const response = JSON.parse(success(invoke(cwd, 'tools/dispatch.cjs', [provider, 'PreToolUse'], {}, input)) || '{}');
      assert.notEqual(response.hookSpecificOutput?.permissionDecision, 'deny');
      return response.hookSpecificOutput?.additionalContext || '';
    };
    const first = note(), repeat = note();
    const done = success(cli(cwd, id, ['finish', '--checked', 'export -> failed', '--checked', 'display -> passed',
      '--summary', 'The display passed.', '--left', 'Hold delivery.']));
    const record = fs.readFileSync(path.join(cwd, 'task_list/done/00_count.md'), 'utf8');
    const plain = record.split('## In plain English')[1].split('## Goal')[0];
    assert.ok(plain.includes(why) && plain.includes('Hold delivery.'));
    assert.equal(repeat, '');
    outcome[provider] = { bytes: Buffer.byteLength(first), purpose: first.includes(why),
      caller: first.includes('caller'), repeat: Buffer.byteLength(repeat), failure: plain.includes('export failed'),
      workerSawFailure: done.includes('export failed') };
  }
  const cwd = project('queue');
  const run = (...args) => cli(cwd, 'worker', args);
  success(run('queue', 'goal', '--goal', why, '--target', 'Keep zero', '--done', 'Export zero'));
  success(run('queue', 'add', 'Export', '--id', 'e'));
  success(run('begin', '--from', 'e', '--files', 'verify.cjs'));
  fs.writeFileSync(path.join(cwd, 'verify.cjs'), 'console.log(JSON.stringify([{claim:"export",actual:1,expected:0}]))');
  const failed = run('finish', '--item', 'e', '--verdict', 'adopted', '--run', 'node', 'verify.cjs');
  outcome.blockedFalseSuccess = failed.status !== 0 && failed.stderr.includes('export: expected 0, got 1');
  outcome.publishedWrongResult = fs.existsSync(path.join(cwd, 'task_list/results.jsonl'));
  const modelProject = project('model');
  const start = ['begin', 'Read', '--files', 'a.py', '--model', 'demo-v1'];
  outcome.pinAccepted = cli(modelProject, 'operator', start, { HARNESS_MODEL: 'demo-v1' }).status === 0;
  const wrong = cli(modelProject, 'operator', ['finish', '--checked', 'node verify -> passed'], { HARNESS_MODEL: 'demo-v2' });
  outcome.wrongModelBlocked = wrong.status !== 0 && wrong.stderr.includes('requires demo-v1');
  assert.equal(git(copy, 'write-tree'), snapshot);
  assert.equal(git(copy, 'diff', '--name-only'), '');
  assert.equal(git(copy, 'ls-files', '--others', '--exclude-standard'), '');
  return outcome;
}

test('removing one implementation loses only its expected effect on the same cases', () => {
  const parts = { proof: ['f71809b'], language: [product, '3d94b3b'], guidance: ['6ef47c5'], routing: ['d186b0b'] };
  for (const [removed, revision] of Object.entries(parts)) {
    const outcome = compare(product, revision);
    console.log(JSON.stringify({ removed, outcome }));
    assert.equal(outcome.blockedFalseSuccess, removed !== 'proof');
    assert.equal(outcome.publishedWrongResult, removed === 'proof');
    assert.equal(outcome.pinAccepted, removed !== 'routing');
    assert.equal(outcome.wrongModelBlocked, removed !== 'routing');
    for (const provider of ['codex', 'claude']) {
      assert.equal(outcome[provider].purpose, removed !== 'guidance');
      assert.equal(outcome[provider].caller, removed !== 'guidance');
      assert.equal(outcome[provider].failure, removed !== 'language');
      assert.equal(outcome[provider].workerSawFailure, removed !== 'language');
    }
  }
});

test('the product changes the real CLI and both local dispatchers on matched examples', () => {
  const control = compare(dev), trial = compare(product);
  console.log(JSON.stringify({ control, trial }, null, 2));
  for (const key of ['blockedFalseSuccess', 'pinAccepted', 'wrongModelBlocked']) {
    assert.equal(control[key], false);
    assert.equal(trial[key], true);
  }
  assert.equal(control.publishedWrongResult, true);
  assert.equal(trial.publishedWrongResult, false);
  for (const provider of ['codex', 'claude']) {
    for (const key of ['purpose', 'caller', 'failure', 'workerSawFailure']) {
      assert.equal(control[provider][key], false, key);
      assert.equal(trial[provider][key], true, key);
    }
    assert.ok(trial[provider].bytes <= 512);
  }
});
