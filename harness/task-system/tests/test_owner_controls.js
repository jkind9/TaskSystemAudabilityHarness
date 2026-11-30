'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { setTimeout: delay } = require('node:timers/promises');
const { CLI, as, env, git, measured, ok, repo, writeGoal } = require('./queue-fixture.js');

const check = ['--checked', 'node measure.cjs -> recorded one run'];
const rank = (root, who, id, n, ...flags) => as(root, who, 'queue', 'rank', id, n, ...flags);
const claim = (root, who, id) => as(root, who, 'begin', '--from', id, '--files', id + '.json');
const read = (root, name) => fs.readFileSync(path.join(root, name), 'utf8');
function jobs(t, entries) {
  const root = repo(t);
  writeGoal(root);
  for (const [id, ...options] of entries) ok(as(root, 'W', 'queue', 'add', id, '--id', id, ...options));
  return root;
}
function refused(result, reason) {
  assert.notEqual(result.status, 0, result.stdout);
  assert.match(result.stderr, reason);
}

test('owner order guards the named job, both sides of a sibling rank, direct claims and implicit finishes', t => {
  const root = jobs(t, [['smoothing'], ['filtering'], ['alpha']]);
  ok(rank(root, 'OWNER', 'filtering', '0', '--steer', 'Filter before smoothing'));
  refused(rank(root, 'W', 'smoothing', '-1'), /owner's rank for filtering/);
  refused(rank(root, 'W', 'alpha', '0'), /owner's rank for filtering/);
  refused(rank(root, 'W', 'filtering', '9'), /owner's rank for filtering/);
  refused(rank(root, 'W', 'smoothing', '-1', '--steer', 'Revert the order'), /owner session/);
  refused(as(root, 'W', 'queue', 'add', 'first', '--id', 'first', '--rank', '-2'), /owner's rank/);
  ok(rank(root, 'W', 'smoothing', '0')); // On a tie filtering still sorts first.
  refused(as(root, 'W', 'next', 'smoothing'), /filtering before smoothing/);
  refused(claim(root, 'RESTARTED', 'smoothing'), /filtering before smoothing/);
  ok(as(root, 'B', 'begin', 'earlier ordinary task', '--files', 'other.txt'));
  refused(as(root, 'B', 'finish', '--item', 'smoothing', ...check, ...measured(root)), /filtering before smoothing/);
  assert.match(ok(as(root, 'RESTARTED', 'next')), /^Next: filtering /m);
  ok(claim(root, 'W1', 'filtering'));
  ok(claim(root, 'W2', 'smoothing'));
});

test('a later instruction from the same owner can change a legacy rank after restart', t => {
  const root = jobs(t, [['first'], ['second']]);
  ok(rank(root, 'OWNER', 'second', '0', '--steer', 'Run second next'));
  const file = path.join(root, 'task_list/queue/second.md');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/^rank_owner:.*\n/m, ''));
  ok(rank(root, 'OTHER', 'second', '0'));
  refused(rank(root, 'OTHER', 'first', '-1'), /owner's rank for second/);
  refused(rank(root, 'OTHER', 'first', '-1', '--steer', 'Take first'), /owner session/);
  ok(as(root, 'REPLACEMENT', 'queue', 'lane', '--replace', 'OWNER'));
  refused(rank(root, 'OWNER', 'first', '-1', '--steer', 'Earlier chat instruction'), /owner session/);
  ok(rank(root, 'REPLACEMENT', 'first', '-1', '--steer', 'First goes ahead now'));
  refused(claim(root, 'OTHER', 'second'), /first before second/);
  ok(claim(root, 'OTHER', 'first'));
});

test('route and dependency eligibility let other workers run independent work', t => {
  const root = jobs(t, [['preferred', '--lane', 'RED'], ['blue', '--lane', 'BLUE'], ['gate', '--waits-on', 'owner: release'], ['open']]);
  ok(rank(root, 'OWNER', 'preferred', '-2', '--steer', 'Red starts here'));
  ok(rank(root, 'BLUE', 'blue', '-3')); // Red and Blue cannot take each other's job.
  ok(rank(root, 'OWNER', 'gate', '-1', '--steer', 'After I release it'));
  ok(claim(root, 'BLUE', 'blue'));
  ok(claim(root, 'GREEN', 'open'));
  ok(claim(root, 'RED', 'preferred'));
});

test('cancelled research cannot publish a measurement or Git proof, and closes with its reason', t => {
  const root = jobs(t, [['run'], ['dependent', '--waits-on', 'run:result'], ['other']]);
  ok(claim(root, 'A', 'run'));
  ok(claim(root, 'B', 'other'));
  ok(as(root, 'OWNER', 'queue', 'skip', 'run', 'wrong dataset'));
  const evidence = measured(root, 'run.json');
  const head = git(root, 'rev-parse', 'HEAD').stdout;
  refused(as(root, 'A', 'finish', ...check, ...evidence, '--commit', 'Publish run'), /owner cancelled run/i);
  refused(as(root, 'A', 'finish', ...check, '--verdict', 'inconclusive', '--summary', 'Stopped.', '--result', 'run.json'), /cancelled run/i);
  assert.equal(fs.existsSync(path.join(root, 'task_list/results.jsonl')), false);
  assert.equal(git(root, 'rev-parse', 'HEAD').stdout, head);
  ok(as(root, 'A', 'finish', ...check, '--verdict', 'inconclusive', '--summary', 'Stopped.', '--commit', 'Record cancellation'));
  const row = JSON.parse(read(root, 'task_list/results.jsonl'));
  assert.match(row.cancelled, /wrong dataset/);
  assert.equal(row.result, null);
  assert.notEqual(git(root, 'cat-file', '-e', 'HEAD:run.json').status, 0);
  refused(claim(root, 'C', 'dependent'), /cannot start/);
  ok(as(root, 'B', 'finish', ...check, ...measured(root, 'other.json')));
});

test('a row published before interruption survives a later skip and finish retry', t => {
  const root = jobs(t, [['run'], ['dependent', '--waits-on', 'run:result']]);
  ok(claim(root, 'W', 'run'));
  const finish = ['finish', ...check, ...measured(root, 'run.json'), '--commit', 'Measured run'];
  ok(as(root, 'W', ...finish));
  const board = path.join(root, 'task_list'), item = path.join(board, 'queue/run.md');
  const [record] = fs.readdirSync(path.join(board, 'done')), original = read(root, 'task_list/results.jsonl');
  fs.copyFileSync(path.join(board, 'done', record), path.join(board, 'open', record));
  const open = path.join(board, 'open', record);
  fs.writeFileSync(open, fs.readFileSync(open, 'utf8').replace(/^status: done$/m, 'status: in_progress'));
  fs.writeFileSync(item, fs.readFileSync(item, 'utf8').replace(/^status: done$/m, 'status: taken'));
  refused(as(root, 'OWNER', 'queue', 'skip', 'run', 'late'), /already published its result/);
  ok(as(root, 'W', ...finish));
  assert.equal(read(root, 'task_list/results.jsonl'), original);
  assert.match(ok(as(root, 'W', 'next')), /^Next: dependent /m);
  // Older harnesses could publish measured evidence even with a cancellation recorded on the item.
  fs.writeFileSync(item, fs.readFileSync(item, 'utf8').replace(/^status:/m, 'cancelled: owner stopped the run\nstatus:'));
  refused(claim(root, 'W', 'dependent'), /cannot start/);
});

for (const reason of ['missing identity', 'rejected pre-commit hook']) {
  test('finish preserves the checked handoff and exact paths after ' + reason, t => {
    const root = jobs(t, [['repair'], ['dependent', '--waits-on', 'repair:result']]);
    fs.writeFileSync(path.join(root, 'verify.cjs'), "require('node:fs').appendFileSync('runs.log', 'checked\\n');");
    ok(as(root, 'W', 'begin', '--from', 'repair', '--files', 'a.py,verify.cjs'));
    const [record] = fs.readdirSync(path.join(root, 'task_list/open'));
    const openPath = 'task_list/open/' + record;
    ok(git(root, 'add', '--', openPath));
    ok(git(root, 'commit', '-qm', 'Record claim'));
    if (reason === 'missing identity') {
      ok(git(root, 'config', 'user.useConfigOnly', 'true'));
      ok(git(root, 'config', '--unset', 'user.email'));
    } else {
      const hooks = path.join(root, '.test-hooks');
      fs.mkdirSync(hooks);
      fs.writeFileSync(path.join(hooks, 'pre-commit'), '#!/bin/sh\necho rejected >&2\nexit 1\n', { mode: 0o755 });
      ok(git(root, 'config', 'core.hooksPath', hooks));
    }
    fs.writeFileSync(path.join(root, 'unrelated.txt'), 'staged elsewhere');
    ok(git(root, 'add', '--', 'unrelated.txt'));
    const bad = as(root, 'W', 'finish', '--item', 'repair', '--verdict', 'adopted', '--commit', 'Repair', '--run', 'node', 'verify.cjs');
    refused(bad, /Git did not complete the handoff[\s\S]*retry|Git did not complete the handoff[\s\S]*repeat finish/i);
    assert.doesNotMatch(bad.stdout, /Task 00 done/);
    assert.doesNotMatch(bad.stderr, /unrelated\.txt/);
    assert.doesNotMatch(read(root, 'task_list/.journal.log'), / finish 00 /);
    assert.match(read(root, openPath), /status: in_progress/);
    const original = read(root, 'task_list/results.jsonl');
    refused(claim(root, 'B', 'dependent'), /waiting for its requested Git commit/);
    if (reason === 'missing identity') ok(git(root, 'config', 'user.email', 't@example.invalid'));
    else ok(git(root, 'config', '--unset', 'core.hooksPath'));
    const retry = ['finish', '--task', '00', '--commit', 'Repair'];
    const ledger = path.join(root, 'task_list/results.jsonl');
    fs.writeFileSync(ledger, '');
    refused(as(root, 'W', ...retry), /saved results row is missing/);
    fs.writeFileSync(ledger, original);
    const oldSource = read(root, 'a.py');
    fs.writeFileSync(path.join(root, 'a.py'), 'changed since the test\n');
    refused(as(root, 'W', ...retry), /changed after verification/);
    fs.writeFileSync(path.join(root, 'a.py'), oldSource);
    // A process killed just before git commit has removed the tracked open file.
    fs.unlinkSync(path.join(root, openPath));
    assert.match(ok(as(root, 'W', ...retry)), /Committed [a-f0-9]+:/);
    assert.equal(git(root, 'log', '-1', '--format=%B').stdout.trimEnd(), 'Repair');
    assert.equal(read(root, 'runs.log'), 'checked\n');
    assert.equal(read(root, 'task_list/results.jsonl'), original);
    assert.match(git(root, 'diff-tree', '--no-commit-id', '--name-status', '-r', 'HEAD').stdout, /D\ttask_list\/open\//);
    assert.equal(git(root, 'diff', '--cached', '--name-only').stdout.trim(), 'unrelated.txt');
    assert.equal(git(root, 'cat-file', '-e', 'HEAD:unrelated.txt').status === 0, false);
    ok(claim(root, 'B', 'dependent'));
  });
}

test('a manual split of the original work and receipt cannot become a successful handoff on retry', t => {
  const root = jobs(t, [['run'], ['later', '--waits-on', 'run:result']]);
  ok(claim(root, 'W', 'run'));
  ok(git(root, 'config', 'user.useConfigOnly', 'true'));
  ok(git(root, 'config', '--unset', 'user.email'));
  refused(as(root, 'W', 'finish', ...check, ...measured(root, 'run.json'), '--commit', 'Measured run'), /Git did not complete/);
  ok(git(root, 'config', 'user.email', 't@example.invalid'));
  ok(git(root, 'commit', '--only', '-qm', 'Manual proof only', '--', 'run.json'));
  ok(git(root, 'commit', '--only', '-qm', 'Manual row only', '--', 'task_list/results.jsonl'));
  const oldHead = git(root, 'rev-parse', 'HEAD').stdout;
  refused(as(root, 'W', 'finish', '--task', '00', '--commit', 'Measured run'), /committed separately/);
  assert.equal(git(root, 'rev-parse', 'HEAD').stdout, oldHead);
  refused(claim(root, 'B', 'later'), /waiting for its requested Git commit/);
});

test('a new measured handoff and its dependent survive an existing ledger over one MiB', t => {
  const root = jobs(t, [['run'], ['dependent', '--waits-on', 'run:result']]);
  const ledger = path.join(root, 'task_list/results.jsonl');
  const prior = Array.from({ length: 80 }, (_, n) => JSON.stringify({ item: 'old-' + n, task: String(100 + n),
    verdict: 'measured', result: { path: 'old-' + n + '.json', data: 'x'.repeat(15000) } })).join('\n') + '\n';
  assert.ok(Buffer.byteLength(prior) > 1024 * 1024);
  fs.writeFileSync(ledger, prior);
  ok(git(root, 'add', '--', 'task_list/results.jsonl'));
  ok(git(root, 'commit', '-qm', 'Prior measurements'));
  ok(claim(root, 'W', 'run'));
  assert.match(ok(as(root, 'W', 'finish', ...check, ...measured(root, 'run.json'), '--commit', 'Measured run')), /^Committed /m);
  ok(claim(root, 'B', 'dependent'));
});

test('a tracked adoption needs its own committed verdict, task and result hashes', t => {
  const root = jobs(t, [['parent'], ['child', '--waits-on', 'parent:adopted']]);
  ok(claim(root, 'W', 'parent'));
  measured(root, 'run.json');
  ok(as(root, 'W', 'finish', ...check, '--verdict', 'adopted', '--result', 'run.json'));
  ok(git(root, 'add', 'run.json'));
  ok(git(root, 'commit', '-qm', 'Only the result'));
  refused(claim(root, 'B', 'child'), /results row is not committed/);
  const ledger = path.join(root, 'task_list/results.jsonl'), original = fs.readFileSync(ledger, 'utf8'), row = JSON.parse(original);
  const others = [{ ...row, verdict: 'measured' }, { ...row, task: '99' }, { ...row, captured: true },
    { ...row, result: { ...row.result, sha256: '0'.repeat(64) } }, { ...row, result: { ...row.result, blob: '0'.repeat(40) } }];
  fs.writeFileSync(ledger, others.map(r => JSON.stringify(r)).join('\n') + '\n');
  ok(git(root, 'add', 'task_list/results.jsonl'));
  ok(git(root, 'commit', '-qm', 'Other citations at the same path'));
  fs.writeFileSync(ledger, original);
  refused(claim(root, 'B', 'child'), /results row is not committed/);
  ok(git(root, 'commit', '-qam', 'Cite the correct adoption'));
  ok(claim(root, 'B', 'child'));
});

function asyncCli(root, who, args, preload, timing = {}) {
  return new Promise(resolve => {
    const options = { cwd: root, env: { ...env, CODEX_SESSION_ID: who, ...timing }, windowsHide: true, timeout: 30000 };
    execFile(process.execPath, [...(preload ? ['--require', preload] : []), CLI, ...args], options,
      (error, stdout, stderr) => resolve({ status: error ? error.code : 0, stdout, stderr }));
  });
}
async function waitFor(root, name) {
  const until = Date.now() + 15000;
  while (!fs.existsSync(path.join(root, name))) {
    if (Date.now() >= until) throw new Error('timed out waiting for ' + name);
    await delay(15);
  }
}

test('a cancellation during a real coding check wins before its passing proof is saved', async t => {
  const root = jobs(t, [['repair']]);
  fs.writeFileSync(path.join(root, 'test.cjs'), [
    "const fs = require('node:fs');", "fs.writeFileSync('running', 'yes');", 'const until = Date.now() + 15000;',
    "while (!fs.existsSync('resume')) { if (Date.now() > until) process.exit(2); Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10); }",
  ].join('\n'));
  ok(as(root, 'W', 'begin', '--from', 'repair', '--files', 'a.py,test.cjs'));
  const finish = asyncCli(root, 'W', ['finish', '--item', 'repair', '--verdict', 'adopted', '--commit', 'Repair', '--run', 'node', 'test.cjs']);
  try {
    await waitFor(root, 'running');
    ok(as(root, 'OWNER', 'queue', 'skip', 'repair', 'stop checking'));
  } finally { fs.writeFileSync(path.join(root, 'resume'), 'yes'); }
  refused(await finish, /uncancelled claim/);
  assert.equal(fs.existsSync(path.join(root, 'task_list/checks/00.json')), false);
  assert.equal(fs.existsSync(path.join(root, 'task_list/results.jsonl')), false);
});

// Force the owner skip to arrive between writing the completed record and publishing its row.
function pauseAtRecord() {
  const fs = require('node:fs'), path = require('node:path');
  const write = fs.writeFileSync, mkdir = fs.mkdirSync;
  const ownerWrites = process.env.OWNER_WRITES_RANK === '1';
  if (process.env.CODEX_SESSION_ID === (ownerWrites ? 'OWNER' : 'W')) fs.writeFileSync = function (file, ...rest) {
    if (ownerWrites ? path.basename(file) === 'filtering.md' : path.basename(path.dirname(file)) === 'done') {
      write('publishing', 'yes');
      const until = Date.now() + 15000;
      while (!fs.existsSync('resume')) {
        if (Date.now() > until) throw new Error('publication timed out');
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10);
      }
    }
    return write.call(this, file, ...rest);
  };
  if (process.env.CODEX_SESSION_ID === (ownerWrites ? 'W' : 'OWNER')) fs.mkdirSync = function (dir, ...rest) {
    if (path.basename(path.dirname(dir)) === '.ids' && path.basename(dir).startsWith('lock')) write('skipping', 'yes');
    return mkdir.call(this, dir, ...rest);
  };
}

test('a claim overlapping the owner rank reads the new order under the claim lock', async t => {
  const root = jobs(t, [['smoothing'], ['filtering']]);
  const preload = path.join(root, 'pause-rank.cjs'), timing = { OWNER_WRITES_RANK: '1' };
  fs.writeFileSync(preload, '(' + pauseAtRecord.toString() + ')();');
  const change = asyncCli(root, 'OWNER', ['queue', 'rank', 'filtering', '0', '--steer', 'First'], preload, timing);
  let worker;
  try {
    await waitFor(root, 'publishing');
    worker = asyncCli(root, 'W', ['begin', '--from', 'smoothing', '--files', 'smooth.txt'], preload, timing);
    await waitFor(root, 'skipping');
  } finally { fs.writeFileSync(path.join(root, 'resume'), 'yes'); }
  ok(await change);
  refused(await worker, /filtering before smoothing/);
  ok(claim(root, 'W', 'filtering'));
});

test('a skip arriving during publication observes the finished research row', async t => {
  const root = jobs(t, [['run']]);
  ok(claim(root, 'W', 'run'));
  const preload = path.join(root, 'pause.cjs');
  fs.writeFileSync(preload, '(' + pauseAtRecord.toString() + ')();');
  const finish = asyncCli(root, 'W', ['finish', ...check, ...measured(root, 'run.json')], preload);
  let skip;
  try {
    await waitFor(root, 'publishing');
    skip = asyncCli(root, 'OWNER', ['queue', 'skip', 'run', 'too late'], preload);
    await waitFor(root, 'skipping');
  } finally { fs.writeFileSync(path.join(root, 'resume'), 'yes'); }
  ok(await finish);
  refused(await skip, /is done/);
  assert.equal(JSON.parse(read(root, 'task_list/results.jsonl')).verdict, 'measured');
  assert.doesNotMatch(read(root, 'task_list/queue/run.md'), /^cancelled:/m);
});

for (const kind of ['coding', 'research']) {
  test('a change to the recorded ' + kind + ' input before Git leaves the handoff uncommitted', async t => {
    const root = jobs(t, [['run']]);
    const file = kind === 'coding' ? 'a.py' : 'run.json';
    fs.writeFileSync(path.join(root, 'verify.cjs'), "console.log('passed');");
    ok(as(root, 'W', 'begin', '--from', 'run', '--files', file + ',verify.cjs'));
    const args = kind === 'coding' ? ['--verdict', 'adopted', '--run', 'node', 'verify.cjs'] : [...check, ...measured(root, file)];
    const preload = path.join(root, 'pause-at-record.cjs');
    fs.writeFileSync(preload, '(' + pauseAtRecord.toString() + ')();');
    const head = git(root, 'rev-parse', 'HEAD').stdout;
    const finish = asyncCli(root, 'W', ['finish', '--item', 'run', '--commit', 'Publish', ...args], preload);
    try {
      await waitFor(root, 'publishing');
      fs.writeFileSync(path.join(root, file), 'changed after the result was recorded\n');
    } finally { fs.writeFileSync(path.join(root, 'resume'), 'yes'); }
    refused(await finish, /changed before commit/);
    assert.equal(git(root, 'rev-parse', 'HEAD').stdout, head);
    assert.equal(fs.readdirSync(path.join(root, 'task_list/open')).length, 1);
  });
}
