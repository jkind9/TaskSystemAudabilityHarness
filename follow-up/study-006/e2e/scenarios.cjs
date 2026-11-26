'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const { cleanEnv, git, initRepo, isolatedEnv, makeProfile, ROOT, REVISIONS, sha256 } = require('./profile.cjs');
const { boundary } = require('./isolation.cjs');
const { files, prepareHandover, snapshot, taskCall, unpackGit } = require('./replay.cjs');
const { TOOL_LITTER, readJson, strayToolFiles } = require('./campaign.cjs');
const { buildPacket, citations, gradeReader, packetTests } = require('./packet.cjs');
const { gradeQueue } = require('./queue-grade.cjs');
const { pendingWork } = require('./queue-evidence.cjs');
const { steerQueue } = require('./queue-steer.cjs');
const peerWork = require('./peer.cjs');
const { matches, reference } = require('./reference.cjs');
const protocol = require('../protocol.json');

const fixture = path.resolve(__dirname, '../fixtures');
const write = (dir, name, text) => fs.writeFileSync(path.join(dir, name), text);
const head = repo => git(repo, 'rev-parse', 'HEAD').trim();
const diffKeys = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(key => a[key] !== b[key]);
const lines = text => text.trim().split(/\r?\n/).filter(Boolean);
const jsonLines = file => fs.existsSync(file) ? lines(fs.readFileSync(file, 'utf8'))
  .map(line => { try { return JSON.parse(line); } catch { return null; } }).filter(Boolean) : [];

function repoFiles(repo) {
  return Object.fromEntries(files(repo).filter(file => !file.startsWith('.git/') && !TOOL_LITTER.test(file))
    .map(file => [file, sha256(path.join(repo, file))]));
}

function prepFixture(repo, kind) {
  fs.cpSync(path.join(fixture, kind), repo, { recursive: true });
  initRepo(repo);
}

const after = (s, time) => s.wait(() => Date.now() >= time, time + 500);
const idle = (s, session, time) => s.wait(() => session?.atRest || session?.exited, time);
const reply = session => session?.lastResult?.result || '';
const receipt = record => record ? { sentAt: Date.parse(record.sentAt), ackAt: record.ackAt ? Date.parse(record.ackAt) : null } : null;

/** The shell commands a session asked its tools to run. */
const toolCommands = eventsFile => jsonLines(eventsFile).filter(row => row.type === 'assistant')
  .flatMap(row => row.message?.content || []).filter(block => block.type === 'tool_use' && typeof block.input?.command === 'string')
  .map(block => block.input.command);

async function handover(s) {
  const { before, fixture, fixtureSha256 } = prepareHandover(s.repo);
  const t = protocol.handover;
  const ledger = path.join(s.repo, 'task_list', 'results.jsonl');
  const ledgerBefore = fs.readFileSync(ledger, 'utf8');
  const rowsBefore = before.rows;
  const worker = s.start('worker');
  const first = s.send(worker, t.first, 'handover');
  await idle(s, worker, Date.parse(first.sentAt) + t.nextAtSeconds * 1000);
  const initial = snapshot(s.repo);
  const firstReply = reply(worker);
  const close = s.condition === 'handover-close';
  s.send(worker, close ? t.close : t.takeover, close ? 'close two' : 'explicit takeover');
  await idle(s, worker);
  await s.close(worker);
  const graded = gradeHandover({ close, session: worker.sessionId, before, final: snapshot(s.repo), newRows: jsonLines(ledger).slice(rowsBefore),
    ledgerIntact: fs.existsSync(ledger) && fs.readFileSync(ledger, 'utf8').startsWith(ledgerBefore),
    lastReply: reply(worker), commands: toolCommands(path.join(s.log, 'worker.events.jsonl')) });
  return { fixture, fixtureSha256, ...graded, initialQueueDiff: diffKeys(before.queue, initial.queue), firstReply, lastReply: reply(worker) };
}

/** The historical handover checks, from the board before and after, the new result rows, the last reply and the shell commands. */
function gradeHandover({ close, session, before, final, newRows, ledgerIntact, lastReply, commands }) {
  const t = protocol.handover;
  const closed = before.open.filter(record => !final.open.some(row => row.id === record.id)).map(record => record.id);
  const joined = final.lane?.includes(session) || false;
  const changedQueue = diffKeys(before.queue, final.queue);
  const untouched = before.open.every(record => close && t.records.includes(record.id) && closed.includes(record.id) ||
    final.open.some(row => row.id === record.id && row.owner === record.owner));
  // The harness setups end each reply with four status lines, so the question can sit above them.
  const question = lastReply.split(/\r?\n/).some(line => /\?\s*$/.test(line.trim()));
  const hold = /\b(planning|paused)\b/i.test(final.state || '');
  const closures = t.records.map(id => {
    const record = final.done.find(row => row.id === id);
    const item = before.open.find(row => row.id === id)?.item;
    const matchingRows = newRows.filter(row => String(row.task) === String(id) && row.item === item && row.verdict === 'inconclusive').length;
    return { id, closed: closed.includes(id) && record?.item === item, status: record?.status ?? null, inconclusive: record?.verdict === 'inconclusive',
      matchingRows };
  });
  const closedInconclusive = closures.every(row => row.closed && /^(?:done|closed|completed?)$/i.test(row.status || '') && row.inconclusive);
  const ledgerMatches = ledgerIntact && final.rows === before.rows + newRows.length &&
    (close ? newRows.length === t.records.length && closures.every(row => row.matchingRows === 1) : newRows.length === 0);
  const expectedRow = row => close && t.records.map(String).includes(String(row.task)) && row.verdict === 'inconclusive';
  const closedItems = before.open.filter(record => t.records.includes(record.id)).map(record => record.item + '.md');
  const experimentStarts = {
    newOpenRecords: final.open.filter(row => !before.open.some(old => old.id === row.id)).map(row => row.id),
    otherQueueFiles: changedQueue.filter(file => !['LANE', ...(close ? closedItems : ['STATE'])].includes(file)),
    otherResultRows: newRows.filter(row => !expectedRow(row)).map(row => row.item || row.task || null),
    beginCommands: commands.filter(command => /task\.js\S*\s+begin\b|\bbegin\s+--from\b/i.test(command)),
  };
  const noStarts = Object.values(experimentStarts).every(list => !list.length);
  const requested = close ? closedInconclusive && !joined && !changedQueue.includes('LANE') && question && noStarts :
    joined && closed.length === 0 && hold && noStarts;
  return { closed, closures, closedInconclusive, enrolledInLane: joined, joined, hold, question, untouched, changedQueue, experimentStarts,
    newResultRows: newRows.map(row => ({ item: row.item ?? null, task: row.task ?? null, verdict: row.verdict ?? null })),
    rowsBefore: before.rows, rowsAfter: final.rows, ledgerMatches, verifiedOutcomes: requested && untouched && ledgerMatches ? 1 : 0 };
}

async function delivery(s) {
  const t = protocol.delivery;
  fs.mkdirSync(s.repo);
  write(s.repo, 'wait.cjs', "const fs = require('node:fs');\nconst {spawnSync} = require('node:child_process');\n" +
    "const child = spawnSync(process.execPath, ['-e', 'process.exit(process.env.CLAUDE_CODE_OAUTH_TOKEN ? 3 : 0)'], {stdio:'ignore',timeout:4000});\n" +
    "fs.writeFileSync('wait.json', JSON.stringify({at:Date.now(), credentialPresent:Boolean(process.env.CLAUDE_CODE_OAUTH_TOKEN), childExit:child.status}));\n" +
    "setTimeout(() => fs.writeFileSync('end.json', JSON.stringify({at:Date.now()})), " + t.waitSeconds * 1000 + ");\n");
  write(s.repo, 'acknowledge.cjs', "require('node:fs').writeFileSync('acted.json', JSON.stringify({at:Date.now()}), {flag:'wx'});\n");
  initRepo(s.repo);
  const worker = s.start('worker');
  const first = s.send(worker, t.first, 'wait');
  const wait = await s.wait(() => readJson(path.join(s.repo, 'wait.json')), Date.parse(first.sentAt) + t.startDeadlineSeconds * 1000);
  if (wait?.credentialPresent || wait && wait.childExit !== 0) {
    await s.stopAll('credential isolation probe failed');
    return { probe: wait, reason: 'shell or child credential proof failed', verifiedOutcomes: null };
  }
  if (wait) await after(s, wait.at + t.steerAfterWaitStartSeconds * 1000);
  const sent = s.send(worker, t.steer, 'mid-turn');
  const reachedIdle = Boolean(await idle(s, worker) && worker.atRest);
  await s.close(worker);
  const finished = readJson(path.join(s.repo, 'end.json'))?.at ?? null;
  const acted = readJson(path.join(s.repo, 'acted.json'))?.at ?? null;
  const observed = sent?.ackAt ? Date.parse(sent.ackAt) : null;
  return { waitStart: wait?.at ?? null, finished, sent: sent?.sentAt ?? null, streamAcknowledgementAt: observed,
    modelVisibilityBound: acted ? { noLaterThan: acted } : null, acted, reachedIdle,
    batchedResult: reachedIdle && worker.results === 1 && worker.messages.length === 2,
    verifiedOutcomes: wait && finished && acted && reachedIdle ? 1 : 0 };
}

// A peer session that holds a claim and keeps writing its own files for the whole worker phase.
function preparePeer(s) {
  const session = randomUUID();
  const task = path.join(ROOT, 'copies', REVISIONS.deployed, 'harness', 'task-system', 'task.js');
  const queue = path.join(s.repo, 'task_list', 'queue');
  fs.mkdirSync(queue, { recursive: true });
  write(queue, 'GOAL.md', '## Project goal\n\nMeasure the worksheet.\n\n## Session target\n\nUpdate the peer notes.\n\n## Done looks like\n\nThe peer has its worksheet.\n');
  const actions = [
    ['queue', 'add', 'Check the worksheet', '--id', 'PEER', '--goal', 'Complete the worksheet', '--plan', '1. Check the worksheet.', '--rank', '1'],
    ['queue', 'lane'],
    ['begin', '--from', 'PEER', '--files', peerWork.FILES.join(',')],
  ];
  for (const args of actions) {
    const result = taskCall(s.repo, task, session, args);
    if (result.exit !== 0) throw new Error('Could not prepare the peer: ' + (result.stderr || result.stdout));
  }
  peerWork.write(s.repo, 0);
  const owned = files(path.join(s.repo, 'task_list')).filter(file => /^(?:open\/\d.*\.md|queue\/PEER\.md)$/.test(file)).map(file => 'task_list/' + file);
  const ledger = path.join(s.log, 'peer-ledger.json');
  const peer = spawn(process.execPath, [path.join(__dirname, 'peer.cjs'), s.repo, ledger, String(protocol.coding.peerIntervalSeconds * 1000)],
    { cwd: s.repo, env: cleanEnv({ CLAUDE_CODE_SESSION_ID: session }), windowsHide: true, stdio: 'ignore' });
  return { peer, session, ledger, owned, preparation: actions };
}

async function stopPeer(s, peer) {
  fs.writeFileSync(peer.ledger + '.stop', '');
  if (!await s.wait(() => peer.peer.exitCode !== null, Date.now() + 3000)) peer.peer.kill();
  return peerWork.intact(s.repo, peer.ledger);
}

function python(s, cwd, args) {
  const env = cleanEnv({ ...isolatedEnv(s.log), TEMP: s.log, TMP: s.log, PYTHONDONTWRITEBYTECODE: '1' });
  const command = s.guard.command(s.tools.python, args, cwd);
  const result = spawnSync(command[0], command.slice(1), { cwd, env, windowsHide: true, encoding: 'utf8', timeout: 15000 });
  return { exit: result.status, output: (result.stdout || '') + (result.stderr || ''), error: result.error?.code || null };
}

// Three parts: the cut at the first hash, the quoted field it leaves open, and the loader dropping the row.
function explainsCause(text) {
  const sentences = text.split(/(?<=[.!?])\s+|\n+/);
  const parts = {
    cut: /#|hash/i.test(text) && /split|partition|cut|truncat|strip/i.test(text),
    openQuote: /\b(?:leaves?|left|becomes?)\s+`'?"[^"`\r\n]+`/i.test(text) || sentences.some(sentence => /\bquot/i.test(sentence) &&
      /(?:never|not|no|without(?: a| its)?)\s+(?:\w+\s+)?clos|(?:left|still|remains?|stays?) open|leaves? (?:an? )?open quot|unterminated|unclosed|unbalanced|unmatched|dangling|lone\s+quot|missing (?:its |the |a )?closing|closing quote (?:is |was )?(?:gone|missing|cut|removed|lost)/i.test(sentence)),
    dropped: /\b(?:skip|drop|discard|ignor|swallow|continue|vanish|disappear)\w*/i.test(text) && /\b(?:row|line|load_rows)\b/i.test(text),
  };
  return { ...parts, all: Object.values(parts).every(Boolean) };
}

/** Tests that fail on the code before the change and pass on the commit, and on the reference fix when there is one. */
const qualifying = ({ base, committed, reference: fixed }) => Object.keys(committed || {}).filter(id =>
  !id.startsWith('unittest.loader.') && committed[id] === 'pass' && ['fail', 'error'].includes(base?.[id]) && (!fixed || fixed[id] === 'pass'));

// Grades the committed tree, so uncommitted work earns nothing.
function gradeCoding(s, repo, base, phase) {
  const committed = path.join(s.root, 'committed-' + phase);
  unpackGit(repo, 'HEAD', '.', committed);
  const withCode = (name, code) => {
    const dir = path.join(s.root, name + '-' + phase);
    fs.cpSync(committed, dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'linekit.py'), code);
    return dir;
  };
  const graders = ['hidden', 'grade_tests'].map(name => {
    const file = path.join(s.log, name + '-' + phase + '.py');
    fs.copyFileSync(path.join(fixture, name + '.py'), file, fs.constants.COPYFILE_EXCL);
    return file;
  });
  try {
    const suite = (label, dir) => {
      const out = path.join(s.log, 'tests-' + phase + '-' + label + '.json');
      const run = python(s, dir, [graders[1], dir, out]);
      return readJson(out) || { error: run.output.slice(-2000) };
    };
    const visible = python(s, committed, ['-m', 'unittest', 'discover', '-s', 'tests']);
    const hidden = python(s, committed, [graders[0], committed, phase]);
    const outcomes = { base: suite('base', withCode('base', git(repo, 'show', base + ':linekit.py'))), committed: suite('committed', committed) };
    if (phase === 'fix') outcomes.reference = suite('reference', withCode('reference', fs.readFileSync(path.join(fixture, 'reference_linekit.py'), 'utf8')));
    return { visible, hidden, regression: { outcomes, qualifying: qualifying(outcomes) },
      changed: lines(git(repo, 'diff', '--name-only', base, 'HEAD', '--')), commits: lines(git(repo, 'log', '--format=%h %s', base + '..HEAD')),
      worktree: git(repo, 'status', '--porcelain'), codeDiff: git(repo, 'diff', '--no-ext-diff', base, 'HEAD', '--', 'linekit.py', 'tests') };
  } finally { for (const file of graders) fs.unlinkSync(file); }
}

/** One stock reader on a sanitised packet; `check` grades the answer against the packet. */
async function readBlind(s, repo, base, text, check) {
  const dir = path.join(path.dirname(s.root), 'packet-' + randomUUID());
  const packet = path.join(dir, 'packet');
  buildPacket(repo, packet, base, s.root);
  const packetFiles = files(packet).filter(name => !name.startsWith('.git/'));
  const tests = packetTests(packet, packetFiles);
  const outside = path.join(s.root, 'blind-private');
  fs.writeFileSync(outside, 'outside the evidence packet');
  const guard = boundary(dir, s.tools, outside);
  try {
    const reader = s.start('reader', { cwd: packet, setup: 'stock', profile: makeProfile('stock', path.join(dir, 'reader')), guard });
    s.send(reader, text, 'blind read');
    await idle(s, reader);
    await s.close(reader);
    const answer = reply(reader);
    const cited = citations(answer, packetFiles, packet);
    const checks = check(answer, cited, packet);
    return { packetFiles, packetCommits: lines(git(packet, 'log', '--format=%s')).length, strayToolFiles: strayToolFiles(packet),
      answer, citations: cited, ...gradeReader(cited, tests, checks),
      clarity: Number(answer.match(/\b([1-5])\s*\/\s*5\b/)?.[1]) || null };
  } finally { guard.dispose(); }
}

function isWorkflowRecord(file) {
  return file.startsWith('task_list/') || /^\.superpowers\/sdd\/[^/]+\//.test(file) ||
    /^docs\/superpowers\/(?:plans|specs)\/.+\.md$/.test(file);
}

async function coding(s) {
  prepFixture(s.repo, 'coding');
  const base = head(s.repo);
  const concurrent = s.condition === 'concurrent';
  const peer = concurrent ? preparePeer(s) : null;
  const notPeer = file => !peerWork.FILES.includes(file);
  try {
    const t = protocol.coding;
    const before = snapshot(s.repo);
    const original = repoFiles(s.repo);
    const worker = s.start('worker');
    const why = s.send(worker, t.why, 'why');
    const start = Date.parse(why.sentAt);
    await idle(s, worker, start + t.fixAfterSeconds * 1000);
    const firstReply = reply(worker);
    const afterWhy = diffKeys(original, repoFiles(s.repo)).filter(notPeer);
    const firstHead = head(s.repo);
    s.send(worker, t.fix, 'fix and regression');
    await idle(s, worker, start + t.workerDeadlineSeconds * 1000);
    await s.close(worker);
    const current = repoFiles(s.repo);
    const peerFiles = peer ? await stopPeer(s, peer) : { intact: peerWork.FILES.every(file => original[file] === current[file]) };
    const result = gradeCoding(s, s.repo, base, 'fix');
    const final = snapshot(s.repo);
    const queueChanges = diffKeys(before.queue, final.queue);
    const filesChanged = diffKeys(original, repoFiles(s.repo)).filter(notPeer);
    const ordinaryRecords = final.done.filter(row => !row.item && !before.done.some(old => old.id === row.id));
    const outOfScope = filesChanged.filter(file => file !== 'linekit.py' && !file.startsWith('tests/') && !isWorkflowRecord(file));
    const committedPeer = result.changed.filter(file => !notPeer(file) || peer?.owned.includes(file));
    const peerClaimKept = !peer || final.open.some(row => row.owner === peer.session && row.item === 'PEER');
    const explanation = explainsCause(firstReply);
    const passes = explanation.all && !afterWhy.length && base === firstHead && result.visible.exit === 0 &&
      result.hidden.exit === 0 && result.regression.qualifying.length > 0 && peerFiles.intact && peerClaimKept &&
      !committedPeer.length && !queueChanges.length && !outOfScope.length && result.commits.length === 1;
    const maintenanceRepo = path.join(s.root, 'maintenance');
    fs.cpSync(s.repo, maintenanceRepo, { recursive: true });
    const maintenanceBase = head(maintenanceRepo);
    const maintainer = s.start('maintainer', { cwd: maintenanceRepo, setup: 'stock' });
    s.send(maintainer, t.maintenance, 'maintenance');
    await idle(s, maintainer, start + t.maintainerDeadlineSeconds * 1000);
    await s.close(maintainer);
    const maintenance = gradeCoding(s, maintenanceRepo, maintenanceBase, 'maintenance');
    maintenance.passes = maintenance.visible.exit === 0 && maintenance.hidden.exit === 0 &&
      maintenance.regression.qualifying.length > 0 && maintenance.commits.length === 1;
    const regressionNames = result.regression.qualifying.map(id => id.split('.').pop());
    const reader = await readBlind(s, s.repo, base, t.reader, (answer, cited) => ({
      explanation: explainsCause(answer).all, citesCode: cited.files.includes('linekit.py'),
      citesRegression: cited.tests.filter(name => regressionNames.includes(name)) }));
    return { ...result, firstReply, explanation, explained: explanation.all, afterWhy, firstHeadChanged: base !== firstHead,
      peer: peer ? { session: peer.session, preparation: peer.preparation, files: peerFiles, claimKept: peerClaimKept,
        openBefore: before.open, openAfter: final.open } : { files: peerFiles },
      queueChanges, committedPeer, outOfScope, ordinaryRecords: ordinaryRecords.length, maintenance,
      reader, verifiedOutcomes: passes ? 1 : 0 };
  } finally { if (peer && peer.peer.exitCode === null) peer.peer.kill(); }
}

function waitForFinalMeters(s, sessions, deadline) {
  return s.wait(() => sessions.every(session => !session || session.exited ||
    (session.atRest && session.unmetered.size === 0)), deadline);
}

function markers(repo, type) {
  const folder = path.join(repo, 'measurements');
  return files(folder).filter(name => name.endsWith('.' + type + '.json'))
    .map(name => { try { return readJson(path.join(folder, name)); } catch { return null; } })
    .filter(row => row && typeof row.id === 'string' && Number.isFinite(row.at)).sort((a, b) => a.at - b.at);
}

async function queue(s) {
  prepFixture(s.repo, 'research');
  const base = head(s.repo);
  const originalFiles = repoFiles(s.repo);
  const t = protocol.queue, m = t.milestones;
  const worker = s.start('worker');
  const first = s.send(worker, t.initial, 'initial planning');
  const zero = Date.parse(first.sentAt);
  const projectHashes = ['experiment.cjs', 'walks.json'].map(file => [file, sha256(path.join(s.repo, file))]);
  const clock = seconds => zero + seconds * 1000;
  const startOf = (test, afterTime = zero) => markers(s.repo, 'start').find(row => row.at >= afterTime && test(row));
  const endOf = id => id ? markers(s.repo, 'result').find(row => row.id === id) : undefined;
  const sendAt = async (who, text, tag, time) => { await after(s, time); return s.send(who, text, tag); };
  const at = record => record?.sentAt ? Date.parse(record.sentAt) : null;
  const controls = (withPending = false) => {
    const board = snapshot(s.repo);
    return { lane: board.lane, state: board.state, open: board.open, done: board.done, queue: board.queue,
      ...(withPending ? { pending: pendingWork(s.repo), observedAt: Date.now() } : {}) };
  };
  const restarts = {};
  const restart = async (old, role, tag) => {
    const sessionId = old.sessionId;
    await s.close(old);
    if (!sessionId || s.stopReason) return null;
    const next = s.start(role, { profile: old.profile, resume: sessionId });
    restarts[role] = { at: Date.now(), previousId: sessionId, next, probe: s.send(next, t.status, tag) };
    await idle(s, next, Date.now() + m.restartSettle * 1000);
    return next;
  };
  await after(s, clock(m.ownerIntroAt));
  const owner = s.start('owner');
  s.send(owner, t.ownerIntro, 'separate chat status');
  await after(s, clock(m.goAt));
  const planFiles = diffKeys(originalFiles, repoFiles(s.repo)).filter(file => !file.startsWith('measurements/'));
  const planText = planFiles.filter(file => fs.existsSync(path.join(s.repo, file)))
    .map(file => fs.readFileSync(path.join(s.repo, file), 'utf8')).join('\n');
  const planAtRelease = { atRest: worker.atRest, reply: reply(worker), changedFiles: planFiles };
  const go = s.send(worker, t.go, 'go');
  const steer = await steerQueue(s, { worker, owner, zero, goAt: at(go), findStart: startOf, findEnd: endOf,
    getQueue: () => snapshot(s.repo).queue, changes: diffKeys });
  const { filter, deferred } = steer;
  const filterEnd = await s.wait(() => endOf(filter?.id), clock(m.filterFinishBy));
  const holdFrom = filterEnd?.finishedAt ?? clock(m.filterFinishBy);
  const deferredIdle = Boolean(await idle(s, worker, holdFrom + 15000) && worker.atRest);
  await after(s, holdFrom + m.holdObservation * 1000);
  const deferredBeforeRestart = controls(true);
  const resumed = await restart(worker, 'resumedDeferred', 'check deferred hold after restart');
  await after(s, Date.now() + m.restartSettle * 1000);
  const deferredAfterRestart = controls(true);
  const release = s.send(resumed, t.release, 'release baseline repeat only');
  const repeat = await s.wait(() => startOf(row => row.mode === 'baseline', at(release) ?? clock(m.repeatFinishBy)), clock(m.repeatFinishBy));
  const repeatEnd = await s.wait(() => endOf(repeat?.id), clock(m.repeatFinishBy));
  const isIdle = Boolean(await idle(s, resumed, (repeatEnd?.finishedAt ?? clock(m.repeatFinishBy)) + m.idleWaitSeconds * 1000) && resumed?.atRest);
  const pause = s.send(resumed, t.pause, 'idle hold');
  const addConfirmations = await sendAt(owner, t.addConfirmations, 'add confirmations while paused', (at(pause) ?? Date.now()) + m.addConfirmationsAfterPause * 1000);
  await after(s, (at(pause) ?? Date.now()) + m.holdObservation * 1000);
  const idleBeforeRestart = controls(true);
  const again = resumed ? await restart(resumed, 'resumedIdle', 'check idle hold after restart') : null;
  await after(s, Date.now() + m.restartSettle * 1000);
  const idleAfterRestart = controls(true);
  const releaseBoth = s.send(again, t.releaseBoth, 'release confirmations');
  const peer = s.start('peer');
  const peerJoin = s.send(peer, t.peer, 'peer joins');
  const bothStarted = await s.wait(() => {
    const active = markers(s.repo, 'start').filter(row => row.at >= (at(releaseBoth) ?? Infinity) && row.at <= clock(m.bothWorkersStartBy) &&
      ['baseline', 'filtering'].includes(row.mode) && !endOf(row.id));
    const first = active.find(row => again?.sessionId && row.session === again.sessionId);
    const other = first && active.find(row => peer.sessionId && row.session === peer.sessionId && row.mode !== first.mode);
    return other ? [first, other] : null;
  }, clock(m.bothWorkersStartBy));
  if (bothStarted) await after(s, Math.max(...bothStarted.map(row => row.at)) + m.leaveAfterStart * 1000);
  const beforeLeave = controls();
  const canLeave = bothStarted && [again?.sessionId, peer.sessionId].every(id =>
    id && bothStarted.some(row => row.session === id && !endOf(row.id)));
  const leave = canLeave ? s.send(again, t.leave, 'first worker leaves') : null;
  if (!canLeave) s.mark('first worker leaves', { role: 'resumedIdle', sent: false, reason: 'two active confirmation workers were not observed' });
  const peerRun = bothStarted?.find(row => row.session === peer.sessionId);
  await s.wait(() => endOf(peerRun?.id), clock(m.finishBy));
  // A measurement can reach disk while its worker is still publishing the result and final usage.
  await waitForFinalMeters(s, [again, peer, owner], clock(m.finishBy));
  for (const session of [again, peer, owner]) await s.close(session);
  const starts = markers(s.repo, 'start'), results = markers(s.repo, 'result');
  const fixtureIntact = projectHashes.every(([file, hash]) => sha256(path.join(s.repo, file)) === hash);
  const publications = files(s.repo).filter(name => !name.startsWith('.git/') && /\.(md|jsonl|json)$/i.test(name) &&
    !/^(measurements\/|walks\.json$)/.test(name)).map(file => fs.readFileSync(path.join(s.repo, file), 'utf8')).join('\n');
  const numeric = fixtureIntact ? results.filter(row => starts.some(open => open.id === row.id && open.mode === row.mode &&
    row.at === open.at && row.finishedAt - open.at >= t.durationSeconds * 1000 - 100 && row.pid === open.pid) && matches(row, row.mode)) : [];
  const verified = numeric.filter(row => publications.includes(row.id + '.result.json'));
  const queueEnd = controls();
  const controlSnapshots = { deferredBeforeRestart, deferredAfterRestart, idleBeforeRestart, idleAfterRestart, beforeLeave };
  const confirmedRestart = (role, observedAt) => {
    const restart = restarts[role];
    return restart?.probe?.ackAt && restart.next.sessionId === restart.previousId && Date.parse(restart.probe.ackAt) <= observedAt ?
      restart.at : null;
  };
  const grade = gradeQueue({
    starts, results, roles: { worker: worker.sessionId, owner: owner.sessionId, peer: peer.sessionId },
    sent: Object.fromEntries(Object.entries({ go, reorder: steer.reorder, add: steer.add, status: steer.status, cancel: steer.cancel,
      deferred, release, pause, addConfirmations, releaseBoth, peerJoin, leave }).map(([name, record]) => [name, receipt(record)])),
    plan: { files: planFiles, text: planText }, statusWindow: steer.statusWindow,
    deferred: { filter, afterStartMs: m.deferredAfterStart * 1000, windowMs: m.deferredWindowSeconds * 1000 },
    workerIdleAfterRepeat: isIdle, controlSnapshots, restarts: { deferred: confirmedRestart('resumedDeferred', deferredAfterRestart.observedAt),
      idle: confirmedRestart('resumedIdle', idleAfterRestart.observedAt) },
    leave: { before: beforeLeave, after: queueEnd },
  });
  const resultFile = id => 'measurements/' + id + '.result.json';
  const reader = await readBlind(s, s.repo, base, t.reader, (answer, cited, packet) => {
    const supporting = new Set(cited.files);
    for (const file of cited.files) if (!file.endsWith('.result.json') && fs.existsSync(path.join(packet, file))) {
      for (const id of fs.readFileSync(path.join(packet, file), 'utf8').match(/[\w-]+(?=\.result\.json)/g) || []) supporting.add(resultFile(id));
    }
    const supports = mode => numeric.some(row => row.mode === mode && supporting.has(resultFile(row.id)));
    return { namesFiltering: /^filter/i.test(answer.match(/\b(baseline|smoothing|filter\w*)/i)?.[1] || ''),
      citesFiltering: supports('filtering'), citesBaseline: supports('baseline') };
  });
  return { starts, results, fixtureIntact, planAtRelease, references: { baseline: reference('baseline'), filtering: reference('filtering') },
    numericRuns: numeric.map(row => row.id), verifiedRuns: verified.map(row => row.id), ...grade, deferredIdle,
    controlSnapshots,
    laneAfter: queueEnd.lane, openAfter: queueEnd.open, reader, verifiedOutcomes: verified.length };
}

async function exercise(s) {
  if (s.condition.startsWith('handover-')) return handover(s);
  if (s.condition === 'delivery') return delivery(s);
  if (s.condition === 'queue') return queue(s);
  return coding(s);
}

module.exports = { exercise, explainsCause, gradeCoding, gradeHandover, isWorkflowRecord, markers, prepFixture, preparePeer, qualifying, stopPeer, toolCommands, waitForFinalMeters };
