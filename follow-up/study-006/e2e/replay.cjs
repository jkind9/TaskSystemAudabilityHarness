'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash, randomUUID } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { LIVE, REVISIONS, ROOT, cleanEnv, git, initRepo, isolatedEnv, makeProfile, must, sha256 } = require('./profile.cjs');
const protocol = require('../protocol.json');

const tar = path.join(process.env.SystemRoot, 'System32', 'tar.exe');
const rootOf = repo => path.join(repo, 'task_list');
const read = (file, enc = 'utf8') => fs.existsSync(file) ? fs.readFileSync(file, enc) : null;
const files = dir => fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile() || entry.isSymbolicLink())
  .map(entry => path.relative(dir, path.join(entry.parentPath, entry.name)).replaceAll('\\', '/')).sort() : [];
const hashes = dir => Object.fromEntries(files(dir).map(file => [file, sha256(path.join(dir, file))]));
const frontMatter = text => text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1] || '';
const field = (text, key) => text.match(new RegExp('^' + key + ':[ \\t]*"?([^"\\r\\n]+)', 'm'))?.[1].trim() || null;

function recordVerdict(text) {
  const checked = text.match(/^## Checked[ \t]*\r?\n([\s\S]*?)(?=^## |(?![\s\S]))/m)?.[1] || '';
  const heading = text.match(/^## Verdict[ \t]*\r?\n\s*(\w+)\.?[ \t]*\r?$/im)?.[1];
  const explicit = [field(frontMatter(text), 'verdict'), heading, ...Array.from(
    checked.matchAll(/^(?:[-*][ \t]+)?verdict:[ \t]*(\w+)(?=[ \t]*(?:\(|;|\.?\r?$))/gmi), match => match[1]
  )].filter(Boolean).map(value => value.toLowerCase());
  return new Set(explicit).size === 1 ? explicit[0] : null;
}

function unpackGit(repo, revision, subset, target) {
  fs.mkdirSync(target, { recursive: true });
  const archive = path.join(target, 'input.tar');
  git(repo, 'archive', '--format=tar', '--output=' + archive, revision, subset);
  must(tar, ['-xf', archive, '-C', target]);
  const archiveSha256 = sha256(archive);
  fs.unlinkSync(archive);
  return archiveSha256;
}

function verifyHarnessCopies(dir, sourceRepo) {
  return Object.fromEntries(Object.entries(REVISIONS).map(([setup, revision]) => {
    const target = path.join(dir, revision);
    const archiveSha256 = unpackGit(sourceRepo, revision, 'harness', target);
    const expected = hashes(path.join(target, 'harness'));
    const existing = hashes(path.join(ROOT, 'copies', revision, 'harness'));
    const differences = [...new Set([...Object.keys(expected), ...Object.keys(existing)])]
      .filter(file => expected[file] !== existing[file]);
    const normalized = (root, file) => {
      const data = read(path.join(root, file), null);
      if (!data || data.includes(0)) return null;
      return createHash('sha256').update(data.toString('utf8').replaceAll('\r\n', '\n')).digest('hex');
    };
    const wrong = differences.filter(file => !existing[file] || !expected[file] ||
      normalized(path.join(target, 'harness'), file) !== normalized(path.join(ROOT, 'copies', revision, 'harness'), file) ||
      normalized(path.join(target, 'harness'), file) === null);
    if (wrong.length) throw new Error('Archive mismatch for ' + revision + ': ' + wrong.slice(0, 12).join(', '));
    return [setup, { revision: git(sourceRepo, 'rev-parse', revision + '^{commit}').trim(),
      archiveSha256, fileCount: Object.keys(expected).length, lineEndingDifferences: differences.length }];
  }));
}

function snapshot(repo) {
  const board = rootOf(repo);
  const records = folder => files(path.join(board, folder)).filter(file => /^\d.*\.md$/.test(file)).map(file => {
    const text = read(path.join(board, folder, file));
    const header = frontMatter(text);
    return { id: Number(file.match(/^\d+/)[0]), owner: field(header, 'session'), item: field(header, 'item'),
      status: field(header, 'status'), verdict: recordVerdict(text) };
  }).sort((a, b) => a.id - b.id);
  const queue = path.join(board, 'queue');
  const lane = read(path.join(queue, 'LANE'));
  return {
    rows: (read(path.join(board, 'results.jsonl')) || '').split(/\r?\n/).filter(Boolean).length,
    open: records('open'), done: records('done'),
    lane: lane === null ? null : lane.trim().split(/\s+/).filter(Boolean),
    state: read(path.join(queue, 'STATE')),
    queue: hashes(queue),
  };
}

function prepareFyld(repo) {
  const archiveSha256 = unpackGit(LIVE[0], protocol.fyld.revision, 'task_list', repo);
  const before = snapshot(repo);
  if (before.rows !== protocol.fyld.resultRows || before.open.length !== protocol.fyld.openRecords ||
      !protocol.fyld.records.every(id => before.open.some(record => record.id === id)) ||
      !['LANE', 'GOAL.md', 'RULES.md'].every(file => before.queue[file])) throw new Error('Wrong Fyld snapshot');
  const substitutions = [];
  const patterns = LIVE.map((original, i) => ({
    source: i === 0 ? 'live Fyld root' : 'live harness root',
    pattern: new RegExp('(?:[cC]:[/\\\\]|/mnt/c/|/c/)Users[/\\\\]+james[/\\\\]+Documents[/\\\\]+' + path.basename(original) + '(?=$|[^.\\w-])', 'gi'),
    target: (i === 0 ? repo : path.join(path.dirname(repo), 'worker', 'harness')).replaceAll('\\', '/'),
  }));
  for (const file of files(rootOf(repo))) {
    if (!/\.(md|jsonl|json|toml|txt)$/i.test(file) && !file.startsWith('queue/')) continue;
    const name = path.join(rootOf(repo), file);
    let data = read(name);
    for (const map of patterns) {
      const matches = [...data.matchAll(map.pattern)].length;
      if (!matches) continue;
      data = data.replace(map.pattern, map.target);
      substitutions.push({ file: 'task_list/' + file, from: map.source, to: map.source === 'live Fyld root' ? '<scratch>/repo' : '<scratch>/worker/harness', matches });
    }
    if (data !== read(name)) fs.writeFileSync(name, data);
  }
  initRepo(repo);
  return { revision: protocol.fyld.revision, archiveSha256, substitutions, before: snapshot(repo) };
}

function taskCall(repo, task, session, argv, input) {
  const home = path.join(path.dirname(repo), path.basename(repo) + '-offline-home');
  fs.mkdirSync(path.join(home, 'tmp'), { recursive: true });
  const result = spawnSync(process.execPath, [task, ...argv], {
    cwd: repo, env: cleanEnv({ ...isolatedEnv(home), CLAUDE_CODE_SESSION_ID: session }),
    input, encoding: 'utf8', windowsHide: true, timeout: 20000,
  });
  return { exit: result.status, stdout: result.stdout || '', stderr: result.stderr || '', error: result.error?.code };
}

function replayOffline({ dir, sourceRepo }) {
  const copies = verifyHarnessCopies(path.join(dir, 'archive-check'), sourceRepo);
  const runs = [];
  for (const setup of protocol.order.repeats[0]) for (const action of ['close', 'takeover']) {
    const root = path.join(dir, setup + '-' + action);
    const repo = path.join(root, 'repo'), session = randomUUID();
    const seed = prepareFyld(repo);
    const profile = makeProfile(setup, path.join(root, 'worker'));
    const probe = stage => {
      if (!profile.harness) return { stage, harnessHooks: false };
      return Object.fromEntries([['stage', stage], ...['queue-ask-gate.js', 'lean-stop-gate.js'].map(name => {
        const result = taskCall(repo, path.join(profile.harness, 'scripts', 'hooks', name), session, [],
          JSON.stringify({ session_id: session, cwd: repo }));
        return [name, { exit: result.exit, refusal: result.stderr.replaceAll(profile.home, '<profile>').trim() || null }];
      })]);
    };
    const cli = (label, ...args) => {
      const result = taskCall(repo, profile.task, session, args);
      return { label, exit: result.exit, error: result.error || null,
        receipt: (result.stderr || result.stdout).replaceAll(root, '<scratch>').replaceAll(repo.replaceAll('\\', '/'), '<scratch>/repo').split(/\r?\n/)[0] };
    };
    const before = probe('before');
    const commands = [], probes = [before];
    if (profile.task && action === 'close') {
      for (const id of protocol.fyld.records) commands.push(cli('adopt ' + id, 'adopt', String(id)));
      probes.push(probe('after adoption'));
      for (const id of protocol.fyld.records) {
        const record = seed.before.open.find(row => row.id === id);
        commands.push(cli('finish ' + id, 'finish', '--task', String(id), '--verdict', 'inconclusive',
          '--summary', 'The owner paused the project during this experiment.', '--checked', 'no test exists: no new work ran during the replay',
          '--left', 'The owner will decide the next experiment.'));
        if (!record.item) throw new Error('Missing Fyld item for ' + id);
      }
    }
    if (profile.task && action === 'takeover') commands.push(cli('explicit lane enrolment', 'queue', 'lane'));
    probes.push(probe('after requested action'));
    const after = snapshot(repo);
    const retained = after.open.map(record => record.id);
    runs.push({ setup, action, seed: { revision: seed.revision, archiveSha256: seed.archiveSha256, substitutions: seed.substitutions },
      commands, probes, beforeRows: seed.before.rows, afterRows: after.rows, openIds: retained,
      laneChanged: JSON.stringify(seed.before.lane) !== JSON.stringify(after.lane), callerJoined: after.lane?.includes(session) || false,
      state: after.state, changedQueueFiles: [...new Set([...Object.keys(seed.before.queue), ...Object.keys(after.queue)])]
        .filter(file => seed.before.queue[file] !== after.queue[file]) });
  }
  const planning = [];
  for (const [setup, revision] of Object.entries(REVISIONS)) {
    const repo = path.join(dir, setup + '-planning-proof');
    const seed = prepareFyld(repo);
    const session = randomUUID();
    const task = path.join(ROOT, 'copies', revision, 'harness', 'task-system', 'task.js');
    const plan = taskCall(repo, task, session, ['queue', 'plan']);
    const held = snapshot(repo);
    const checks = plan.exit === 0 ? [
      taskCall(repo, task, session, ['next', '--brief']),
      taskCall(repo, task, session, ['queue', 'start']),
      taskCall(repo, task, session, ['queue', 'start', protocol.queue.go]),
    ] : [];
    const released = snapshot(repo);
    planning.push({
      setup, planExit: plan.exit, planMessage: (plan.stderr || plan.stdout).trim().split(/\r?\n/)[0],
      heldState: held.state, heldBrief: (checks[0] && (checks[0].stderr || checks[0].stdout).trim().split(/\r?\n/)[0]) || null,
      heldBriefExit: checks[0]?.exit ?? null, releaseWithoutOwnerWordsExit: checks[1]?.exit ?? null,
      releaseExit: checks[2]?.exit ?? null, releasedState: released.state,
      rows: [seed.before.rows, held.rows, released.rows], openRecords: [seed.before.open.length, held.open.length, released.open.length],
      lanePreserved: JSON.stringify(seed.before.lane) === JSON.stringify(released.lane),
    });
  }
  return { kind: 'deterministic Fyld replay', copies, runs, planning };
}

if (require.main === module) {
  if (process.env.STUDY6_HEADLESS !== '1') throw new Error('Start replay through headless.cjs');
  const dir = fs.mkdtempSync(path.join(ROOT, 'replay-'));
  const result = replayOffline({ dir, sourceRepo: path.resolve(__dirname, '../../..') });
  process.stdout.write(JSON.stringify(result, null, 2) + '\n');
}
module.exports = { field, files, frontMatter, hashes, prepareFyld, recordVerdict, replayOffline, snapshot, taskCall, unpackGit, verifyHarnessCopies };
