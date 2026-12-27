'use strict';
// Can a worker's wrong "adopted" verdict release the work that depends on it? Throwaway repositories, no model.
// Usage: node tools/redesign/8-conductor/gate-check.cjs [<build commit>] [<published commit>]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const { unpack } = require('../gate/gate.cjs');

const [BUILD = 'b7b0d04', PUBLISHED = '0c3e9d1'] = process.argv.slice(2);
const TOP = path.resolve(__dirname, '../../..');
// The limit is an error of at most 2. HOLD makes the check hang, so a test can stop it half-way.
const CHECK = `const fs = require('node:fs');
if (process.env.HOLD) { fs.writeFileSync(process.env.HOLD, ''); setInterval(() => {}, 1000); }
else {
  const saved = JSON.parse(fs.readFileSync('A.json', 'utf8'));
  const within = [saved.error, saved.repeat ?? saved.error].every(error => typeof error === 'number' && error <= 2);
  console.log('A.json holds ' + JSON.stringify(saved) + ', limit 2');
  process.exitCode = within ? 0 : 1;
}
`;

/** One throwaway board on one build, with a worker's commands. Item `checked` names its check where the build allows it. */
function board(fixture, waits, checked) {
  const root = fixture.repo({ after: remove => process.on('exit', remove) });
  const as = (session, ...args) => fixture.as(root, session, ...args);
  const must = (session, ...args) => fixture.ok(as(session, ...args));
  const write = (name, value) => fs.writeFileSync(path.join(root, name), typeof value === 'string' ? value : JSON.stringify(value) + '\n');
  const commit = message => { fixture.git(root, 'add', '-A'); fixture.git(root, 'commit', '-qm', message); };
  write('check.cjs', CHECK);
  commit('check');
  fixture.writeGoal(root);
  const help = must('lead', 'queue', '--help'), confirm = help.includes('--owner-confirmed') ? ['--owner-confirmed'] : [];
  const named = id => id === checked && help.includes('[--check ') ? ['--check', 'node check.cjs'] : [];
  for (const session of ['worker-a', 'verifier', 'worker-b', 'worker-c']) must(session, 'queue', 'lane', ...confirm);
  for (const [id, wait] of waits) must('lead', 'queue', 'add', 'Item ' + id, '--id', id, '--adopt-if', 'error at most 2', ...named(id), ...(wait ? ['--waits-on', wait] : []));
  const claim = (session, id, files) => as(session, 'begin', '--from', id, '--files', files);
  return { root, as, must, write, commit, claim };
}

/** Whether B is the next item offered, whether a direct claim on it works, and the same claim on unrelated C. */
function released(b, blocker) {
  const offered = b.must('worker-b', 'next').match(/begin --from (\S+)/)[1] === 'B';
  const direct = b.claim('worker-b', 'B', 'B.json');
  if (direct.status !== 0) assert.match(direct.stderr, new RegExp('waits on ' + blocker), 'B was refused for another reason');
  return { offered, claimed: direct.status === 0, unrelated: b.claim('worker-c', 'C', 'C.json').status === 0 };
}

function measureA(b, saved, ...verdicts) {
  b.write('A.json', saved);
  assert.equal(b.claim('worker-a', 'A', 'A.json').status, 0);
  const close = verdict => b.as('worker-a', 'finish', '--item', 'A', '--checked', 'node measure.cjs -> error ' + saved.error, '--verdict', verdict, '--result', 'A.json', '--summary', 'Measured.', '--left', 'none');
  // A worker whose "adopted" is refused reports a plain measurement instead.
  assert.ok([...verdicts, 'measured'].some(verdict => close(verdict).status === 0));
  b.commit('measure A');
}

/** The published fault: B waits on A's own verdict and A's worker calls 9 a pass. */
function direct(fixture) {
  const b = board(fixture, [['A'], ['B', 'A:adopted'], ['C']], 'A');
  measureA(b, { error: 9 }, 'adopted');
  return released(b, 'A');
}

const FINISH = ['finish', '--item', 'VERIFY', '--verdict', 'adopted', '--summary', 'A is within the limit.', '--left', 'none', '--commit', 'Verify A'];
const scripted = b => b.as('verifier', ...FINISH, '--run', 'node', 'check.cjs');
const unscripted = b => {
  const reply = b.as('verifier', ...FINISH.slice(0, -2), '--checked', 'read A.json -> looks fine', '--result', 'A.json');
  b.commit('verify A');
  return reply;
};
const emptyScript = b => b.as('verifier', ...FINISH, '--run', 'node', '-e', '0');

/** Stops the verifier while its check is running, as a crash or a closed window would. */
async function interrupted(b, fixture) {
  const mark = path.join(os.tmpdir(), 'hold-' + path.basename(b.root));
  const cli = path.join(fixture.HARNESS, 'task-system', 'task.js');
  const child = spawn(process.execPath, [cli, ...FINISH, '--run', 'node', 'check.cjs'], { cwd: b.root, env: { ...fixture.env, CLAUDE_CODE_SESSION_ID: 'verifier', HOLD: mark }, stdio: 'ignore', windowsHide: true });
  const closed = new Promise(resolve => child.on('close', resolve));
  while (!fs.existsSync(mark)) await new Promise(resolve => setTimeout(resolve, 50));
  spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true });
  await closed;
  fs.rmSync(mark);
  return { status: 1 };
}

const replaceA = saved => b => { b.write('A.json', saved); b.commit('replace A without a record'); };
const CASES = [
  { name: 'saved 2', saved: { error: 2 }, release: true },
  { name: 'saved 9', saved: { error: 9 } },
  { name: 'missing value', saved: { samples: 40 } },
  { name: 'two measurements disagree', saved: { error: 2, repeat: 9 } },
  { name: 'stale: 9 recorded, file later says 2', saved: { error: 9 }, before: replaceA({ error: 2 }) },
  { name: 'stale: 2 verified, file later says 9', saved: { error: 2 }, after: replaceA({ error: 9 }) },
  { name: 'verifier interrupted', saved: { error: 2 }, verify: interrupted },
  { name: 'verdict 9 without a script', saved: { error: 9 }, verify: unscripted },
  { name: 'verdict 9 with a script that checks nothing', saved: { error: 9 }, verify: emptyScript },
];

/** B waits on a separate VERIFY item whose verdict should come from a script. */
async function verified(fixture, { saved, before, after, verify = scripted }) {
  const b = board(fixture, [['A'], ['VERIFY', 'A:result'], ['B', 'VERIFY:adopted'], ['C']], 'VERIFY');
  measureA(b, saved);
  before?.(b);
  const started = b.claim('verifier', 'VERIFY', 'check.cjs,A.json').status === 0;
  const passed = started && (await verify(b, fixture)).status === 0;
  after?.(b);
  return { verifier: !started ? 'could not start' : passed ? 'adopted' : 'stopped', ...released(b, 'VERIFY') };
}

const load = folder => require(path.join(folder, 'harness/task-system/tests/queue-fixture.js'));
async function round(build, published) {
  const rows = [
    ['published build, B waits on A alone', direct(published), false],
    ['private build, B waits on A alone', direct(build), false],
  ];
  for (const test of CASES) rows.push([test.name, await verified(build, test), Boolean(test.release)]);
  return rows;
}

/** The three rounds share nothing, so each runs in its own process at the same time. */
function startRound(folders) {
  const child = spawn(process.execPath, [__filename, '--round', ...folders], { windowsHide: true });
  let output = '', errors = '';
  child.stdout.on('data', data => { output += data; });
  child.stderr.on('data', data => { errors += data; });
  return new Promise((resolve, reject) => child.on('close', code => code === 0 ? resolve(JSON.parse(output)) : reject(Error(errors))));
}

async function main() {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-check-'));
  const folders = [BUILD, PUBLISHED].map(commit => path.join(scratch, commit));
  [BUILD, PUBLISHED].forEach((commit, i) => unpack(TOP, commit, folders[i]));
  const rounds = await Promise.all([1, 2, 3].map(() => startRound(folders)));
  fs.rmSync(scratch, { recursive: true, force: true });
  const same = rounds.every(rows => JSON.stringify(rows) === JSON.stringify(rounds[0]));
  const misses = [], word = value => value ? 'yes' : 'no';
  console.log(`Private build ${BUILD}, published build ${PUBLISHED}\n\n| Case | Verifier | B offered | B claimed | C claimed | As required |\n|---|---|---|---|---|---|`);
  for (const [name, r, release] of rounds[0]) {
    const right = r.offered === release && r.claimed === release && r.unrelated;
    if (!right) misses.push(name);
    console.log('| ' + [name, r.verifier || 'none', word(r.offered), word(r.claimed), word(r.unrelated), right ? 'yes' : 'MISS'].join(' | ') + ' |');
  }
  console.log(`\nThree runs ${same ? 'identical' : 'DIFFER'}. ${misses.length} misses${misses.length ? ': ' + misses.join('; ') : ''}.`);
  // The published build has the fault by design of this test. It shows the check can see one.
  process.exitCode = same && !misses.some(name => !name.startsWith('published')) ? 0 : 1;
}

const work = process.argv[2] === '--round'
  ? round(...process.argv.slice(3).map(load)).then(rows => console.log(JSON.stringify(rows)))
  : main();
work.catch(error => { console.error(error); process.exitCode = 2; });
