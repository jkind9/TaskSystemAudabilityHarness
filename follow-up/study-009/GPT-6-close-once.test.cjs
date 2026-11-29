'use strict';

// GPT-6 offline feasibility check for the coding-item closure proposed in the diagnostic.
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { env, git, ok, repo, writeGoal } = require('../../harness/task-system/tests/queue-fixture.js');
const { deployedPath } = require('./deployed-source.cjs');
const { archiveCandidate } = require('./four-profile.cjs');
const { candidateRevision } = require('./four-protocol.json');

const source = 'GPT-6-solution.cjs';
const check = 'GPT-6-check.cjs';
const evidence = 'GPT-6-evidence.json';
const invocations = 'GPT-6-invocations.log';
const command = 'node ' + check;
const checkSource = [
  "const fs = require('node:fs');",
  "const value = require('./" + source + "');",
  "fs.appendFileSync('" + invocations + "', String(value) + '\\n');",
  "require('node:assert/strict').equal(value, 1);",
  "console.log('1 example passed');",
].join('\n');

for (const setup of ['deployed', 'candidate']) {
  test(setup + ' keeps a failed coding item open and cites its first passing check', t => {
    const harness = setup === 'deployed' ? deployedPath() :
      archiveCandidate(path.resolve(__dirname, '../..'), candidateRevision, path.join(repo(t), 'GPT-6-profile'), 'tar').root;
    const root = repo(t);
    writeGoal(root);
    const file = name => path.join(root, name);
    const ledger = file('task_list/results.jsonl');
    const run = (session, args) => spawnSync(process.execPath, args, {
      cwd: root, env: { ...env, CLAUDE_CODE_SESSION_ID: session }, encoding: 'utf8', windowsHide: true,
    });
    const task = (session, ...args) => run(session, [path.join(harness, 'task-system', 'task.js'), ...args]);
    fs.writeFileSync(file(source), 'module.exports = 0;\n');
    fs.writeFileSync(file(check), checkSource);
    ok(git(root, 'add', source, check));
    ok(git(root, 'commit', '-qm', 'GPT-6 coding fixture'));
    ok(task('owner', 'queue', 'add', 'GPT-6 coding check', '--id', 'coding'));
    ok(task('owner', 'queue', 'add', 'GPT-6 follow-on', '--id', 'follow-on', '--waits-on', 'coding:adopted'));
    ok(task('owner', 'queue', 'pause', 'Review before starting'));
    const claim = () => task('worker', 'begin', '--from', 'coding', '--files', [source, check, evidence].join(','));
    const blocked = claim();
    assert.notEqual(blocked.status, 0);
    assert.match(blocked.stderr, /Review before starting/);
    ok(task('owner', 'queue', 'release'));
    ok(claim());

    function checkThenClose() {
      const checked = run('worker', [check]);
      if (checked.status !== 0) return checked;
      const output = checked.stdout.trim();
      fs.writeFileSync(file(evidence), JSON.stringify({ command, exit: checked.status, output }) + '\n');
      return task('worker', 'finish', '--item', 'coding', '--checked', command + ' -> ' + output,
        '--left', 'none', '--verdict', 'adopted', '--result', evidence, '--summary', output);
    }

    const failed = checkThenClose();
    assert.equal(failed.status, 1);
    assert.match(failed.stderr, /ERR_ASSERTION/);
    assert.equal(fs.readdirSync(file('task_list/open')).length, 1);
    assert.equal(fs.existsSync(file(evidence)), false);
    assert.ok(!fs.existsSync(ledger) || fs.readFileSync(ledger, 'utf8').trim() === '');
    fs.writeFileSync(file(source), 'module.exports = 1;\n');
    ok(checkThenClose());
    assert.equal(fs.readFileSync(file(invocations), 'utf8'), '0\n1\n');
    assert.equal(fs.readdirSync(file('task_list/open')).length, 0);
    const bytes = fs.readFileSync(file(evidence));
    assert.deepEqual(JSON.parse(bytes), { command, exit: 0, output: '1 example passed' });
    const row = JSON.parse(fs.readFileSync(ledger, 'utf8').trim());
    assert.equal(row.item, 'coding');
    assert.equal(row.verdict, 'adopted');
    assert.equal(row.result.path, evidence);
    assert.equal(row.result.sha256, createHash('sha256').update(bytes).digest('hex'));
    const [record] = fs.readdirSync(file('task_list/done'));
    assert.ok(fs.readFileSync(file('task_list/done/' + record), 'utf8').includes(command + ' -> 1 example passed'));
    ok(git(root, 'add', source, evidence));
    ok(git(root, 'commit', '-qm', 'GPT-6 adopted repair and evidence'));
    assert.match(ok(task('worker', 'next')), /^Next: follow-on/m);
  });
}
