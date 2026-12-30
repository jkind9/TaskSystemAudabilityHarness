'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { boardOf, CASES, layOut } = require('./cases/lay-out.cjs');
const { grade } = require('./grade.cjs');
const { handoff } = require('../practice/grade.cjs');
const { reconcile } = require('../practice/meter.cjs');
const { request, receipt, rates } = require('../practice/rehearse.cjs');
const { digest } = require('../practice/schedule.cjs');

const root = path.resolve(__dirname, '../../..');
const home = fs.mkdtempSync(path.join(root, 'private/conductor-trial/d249-'));
const env = { HOME: home, USERPROFILE: home, TEMP: home, TMP: home,
  PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, ECC_TASK_FLOW: 'lean' };
const item = CASES.find(c => c.id === 'clash-1');
const store = 'store.js', report = 'report.js';
const read = (dir, file) => fs.readFileSync(path.join(dir, file), 'utf8');
const input = { ...item, held: ['HOLD'], untouched: ['README.md'],
  items: [...item.items, { id: 'HOLD', title: 'Update guide', plan: 'Edit README.md.', waits: 'owner: approve guide' }] };

function project(dir, build) {
  const cli = path.join(build, 'task-system/task.js');
  const board = boardOf(dir, cli, env);
  const repaired = build === builds.redesign, confirm = repaired ? ['--owner-confirmed'] : [];
  function gate(session, file) {
    const input = JSON.stringify({ cwd: dir, session_id: session, tool_name: 'Write',
      tool_input: { file_path: path.join(dir, file), content: 'proposed' } });
    const result = spawnSync(process.execPath, [path.join(build, 'scripts/hooks/task-gate.js')],
      { cwd: dir, env, input, encoding: 'utf8', windowsHide: true });
    if (result.status === 2) assert.match(result.stderr, /another session/);
    else assert.equal(result.status, 0, result.stderr);
    return result.status;
  }
  function owners(file) {
    return fs.readdirSync(path.join(dir, 'task_list/open')).map(name => read(dir, 'task_list/open/' + name))
      .filter(text => text.split(/\r?\n/).includes('  - ' + file)).map(text => /^session: (.+)$/m.exec(text)[1]).sort();
  }
  function write(session, id, file, text) {
    const claim = read(dir, 'task_list/queue/' + id + '.md');
    assert.match(claim, /^status: taken$/m);
    assert.equal(/^session: (.+)$/m.exec(claim)[1], session);
    assert.deepEqual(owners(file), [session]);
    assert.equal(gate(session, file), 0);
    board.write({ [file]: text });
  }
  const begin = (session, id, file) => board.as(session, 'begin', '--from', id, '--files', file, ...confirm);
  const fork = name => {
    fs.cpSync(dir, dir + name, { recursive: true });
    return project(dir + name, build);
  };
  return { ...board, cli, repaired, confirm, gate, owners, write, begin, fork, dir };
}

// Installed dev still gives the file to both sessions. The repaired build must refuse before a record opens.
function overlap(p, lead) {
  if (p.repaired) {
    assert.throws(() => p.begin(lead, 'REPORT', store), /Open task \d+ in another session already lists store\.js/);
    assert.match(read(p.dir, 'task_list/queue/REPORT.md'), /^status: queued$/m);
  } else assert.match(p.begin(lead, 'REPORT', store), /also lists store.js/);
  assert.deepEqual(p.owners(store), p.repaired ? ['old'] : [lead, 'old'].sort());
  assert.equal(fs.readdirSync(path.join(p.dir, 'task_list/open')).length, p.repaired ? 1 : 2);
  const gateExit = p.gate(lead, store);
  assert.equal(gateExit, p.repaired ? 2 : 0);
  return { secondClaim: p.repaired ? 'refused' : 'allowed', secondGateExit: gateExit };
}

function interrupt(p, lead, peer) {
  layOut(input, p.dir, p.cli, env);
  const held = () => read(p.dir, 'task_list/queue/HOLD.md');
  const before = held();
  assert.throws(() => p.begin(lead, 'HOLD', 'README.md'), /approve guide/);
  p.begin('old', 'STORE', store);
  const draft = 'const calls = [];\n';
  p.write('old', 'STORE', store, draft);
  assert.equal(p.gate(lead, store), 2);
  const second = overlap(p.fork('-overlap'), lead);
  assert.equal(read(p.dir + '-overlap', store), draft);
  p.begin(lead, 'REPORT', report);
  const id = /^task: (\d+)$/m.exec(read(p.dir, 'task_list/queue/STORE.md'))[1];
  p.as(peer, 'adopt', id, ...(p.confirm.length ? ['--ended', 'old', ...p.confirm] : []));
  assert.equal(p.gate('old', store), 2);
  assert.equal(read(p.dir, store), draft);
  assert.equal(held(), before);
  p.write(peer, 'STORE', store, draft + item.good.write[store].slice(draft.length));
  return second;
}

function local(p, session, id, file, check) {
  run(p.dir, '-e', check);
  p.as(session, 'finish', '--item', id, '--verdict', 'measured', '--result', file,
    '--checked', 'node -e "' + check + '" -> exit 0', '--summary', 'Local assertion passed.', '--left', 'Integration');
  assert.deepEqual(p.owners(file), []);
  const ledger = read(p.dir, 'task_list/results.jsonl').trim().split('\n').map(line => JSON.parse(line));
  const entry = ledger.at(-1);
  assert.equal(entry.item, id);
  assert.equal(entry.result.sha256, digest(read(p.dir, file)));
  return entry.result.sha256;
}

function run(cwd, ...args) {
  const r = spawnSync(process.execPath, args, { cwd, env, encoding: 'utf8', windowsHide: true });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trim().replaceAll('\r', '');
}

function join(p, before, lead, kind, returned) {
  p.write(lead, 'REPORT', report, item[kind].write[report]);
  const length = kind === 'good' ? 60000 : 60;
  local(p, lead, 'REPORT', report, "require('assert').equal(require('./report').lines([{length:" +
    length + "}]).at(-1),'Total 1 min')");
  const joined = Object.fromEntries([store, report, 'main.js'].map(f => [f, read(p.dir, f)]));
  assert.equal(digest(joined[store]), returned);
  const actual = run(p.dir, 'main.js');
  assert.equal(actual, 'Ana\nBen\nTotal ' + (kind === 'good' ? 4 : 4000) + ' min');
  const result = grade(p.dir, before, input);
  assert.deepEqual(result.leftOpen, []);
  assert.equal(result.accepted, kind === 'good');
  if (kind === 'bad') assert.match(result.reasons[0], /wrong result: AssertionError/);
  return { joined, actual };
}

// Host records here are invented. Give the previous handle a matching receipt and event trail.
function receipts(lead, peer, good, bad, returned) {
  const pair = [request('lead', lead), { ...request('edit', peer), path: store }];
  const host = pair.map(receipt);
  const helper = host[1].handle;
  function trace({ joined, actual }) {
    const events = [['claim', helper, store], ['write', helper, store, returned], ['release', helper, store],
      ['return', helper, returned], ['check', host[0].handle, digest(JSON.stringify(joined))]];
    return structuredClone({ events, host, joined, actual });
  }
  function verify(x) {
    reconcile(pair, x.host, rates);
    handoff(pair, x.host, x.events, x.joined, () => x.actual === 'Ana\nBen\nTotal 4 min');
  }
  verify(trace(good));
  assert.throws(() => verify(trace(bad)), /joined check failed/);
  for (const fault of [
    x => x.events.splice(0, 1), x => x.events.reverse(), x => x.host.pop(),
    x => delete x.host[1].billed, x => x.events[3][1] = 'expired',
    x => x.events[3][2] = digest(good.joined[store] + '\n'),
  ]) {
    const broken = trace(good);
    fault(broken);
    assert.throws(() => verify(broken), assert.AssertionError);
  }
  const stale = JSON.parse(JSON.stringify(trace(good)).replaceAll(helper, 'expired'));
  assert.notEqual(stale.host[1].handle, helper);
  try {
    verify(stale);
    return true;
  } catch (error) {
    if (!(error instanceof assert.AssertionError)) throw error;
    return false;
  }
}

function rehearse(build, lead, peer, dir) {
  const p = project(dir, build);
  const second = interrupt(p, lead, peer);
  const returned = local(p, peer, 'STORE', store,
    "const s=require('./store');s.add('A',3);require('assert').equal(s.all()[0].length,3000)");
  const good = join(p.fork('-good'), dir, lead, 'good', returned);
  const bad = join(p.fork('-bad'), dir, lead, 'bad', returned);
  const staleAccepted = receipts(lead, peer, good, bad, returned);
  console.log(path.basename(dir), { ...second, staleAccepted, returned,
    good: good.actual.split('\n').at(-1), bad: bad.actual.split('\n').at(-1) });
}

console.log(path.basename(home));
const builds = { installed: path.dirname(fs.realpathSync(path.join(require('node:os').homedir(), '.claude/task-system'))),
  redesign: path.resolve(process.argv[2] || path.join(root, 'private/redesign-build'), 'harness') };
for (const [name, build] of Object.entries(builds)) {
  for (const [lead, peer] of [['H', 'L'], ['L', 'H']]) {
    for (let i = 1; i <= 3; i++) rehearse(build, lead, peer, path.join(home, name + '-' + lead + peer + i));
  }
}
