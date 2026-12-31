'use strict';
// Rehearses the whole runner on all four sides with a scripted client in place of the model. The builds are installed for
// real. Containers are left out here; team-check.cjs repeats a session inside one.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFile, spawnSync } = require('node:child_process');
const team = require('../team.cjs');

const ARMS = require('../sides.cjs').ALL, JOB = 'stand-in-job.cjs';
const repo = path.resolve(__dirname, '../../..'), root = fs.mkdtempSync(path.join(os.tmpdir(), 'team-'));
process.on('exit', () => fs.rmSync(root, { recursive: true, force: true, maxRetries: 5 }));
os.freemem = () => 4 * 2 ** 30;

const archive = spawnSync('git', ['archive', 'refs/archive/2026-11-27/study6-contained-retest', 'follow-up/study-006'], { cwd: repo, maxBuffer: 1 << 28 }).stdout;
spawnSync(path.join(process.env.SystemRoot, 'System32', 'tar.exe'), ['-xf', '-', '-C', root], { input: archive });
const load = name => require(path.join(root, 'follow-up/study-006/e2e', name + '.cjs'));
const study = load('profile'), { Session } = load('session');

/** Everything a session needs, with the scripted client for the real one and an open guard for the container. */
function kit(play) {
  const own = fs.mkdtempSync(path.join(root, play + '-')), stdio = path.join(own, 'stdio.cjs');
  fs.writeFileSync(stdio, '');
  const guard = { command: (exe, args) => [exe, ...args], profileTemp() {}, dispose() {}, toolPath: process.env.PATH };
  const launch = (profile, { budgetUsd }) => ({ bin: process.execPath, env: { ...study.cleanEnv(study.isolatedEnv(profile.home)), STAND_IN: play },
    args: [path.join(__dirname, 'stand-in.cjs'), '-p', '--model', 'x', '--permission-mode', 'auto', '--disallowedTools', study.SHELL_DENIALS.join(','), '--max-budget-usd', String(budgetUsd)] });
  return { root: own, roof: own, Session, study: { ...study, launch }, isolation: { boundary: () => guard }, tools: { node: process.execPath, cleanTools: own, modules: own, stdio, oneProcess: stdio } };
}

/** Runs one scenario on every side at once, marks it, and returns the marked sessions. */
async function play(name, { job = JOB, ...change } = {}, between = () => {}) {
  const own = kit(name), place = path.join(root, 'store-' + name), stand = { after: ['1', '2'], planted: '4', minutes: 1, ceiling: 3e6, ...change };
  const real = 'cut' in change && { table: { ...team.JOBS, [job]: { ...team.JOBS[job], ...change } } };
  const setup = { together: true, every: 400, ...real, ...(job === JOB && { jobs: __dirname, table: { [JOB]: stand } }) };
  const o = team.options(['--jobs', job, '--arms', ARMS.join(','), '--model', 'haiku', '--cap', '100', '--name', name.toLowerCase()]);
  const result = await team.run(o, { root: place, prepare: () => own, setup, room: () => ({ ok: true }) });
  await between({ store: place, own, name: o.name, setup });
  const rows = await team.grade(o.name, { root: place, kit: own, setup });
  const actual = arm => {
    // What the scripted client itself says it used, for the lead and helpers together.
    const events = fs.readFileSync(path.join(place, 'campaigns', o.name, `${arm}.${job}.1`, 'events.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
    return events.filter(e => e.type === 'result').map(e => Object.values(e.modelUsage)[0]).map(u => u.inputTokens + u.outputTokens + u.cacheReadInputTokens + u.cacheCreationInputTokens).at(-1);
  };
  return { result, rows, actual, folder: path.join(place, 'campaigns', o.name) };
}
const kinds = r => Object.entries(r.score.faults).filter(([, list]) => list.length).map(([kind]) => kind).sort().join();

const cases = [];
/** Every side, with the same expectation. `right` is the share of pieces, `faults` the kinds of serious fault. */
function expect(name, { right, faults = '', change, job, options, stop = null, invalid, more = () => {} }) {
  cases.push([name, async () => {
    const { result, rows, actual, folder } = await play(name, { ...options, ...(job && { job }) });
    for (const r of rows) {
      if (invalid) { assert.match(r.invalid, invalid); more(r, { folder }); continue; }
      assert.equal(r.invalid, null, r.arm);
      assert.deepEqual([r.arm, r.score.right, kinds(r)], [r.arm, right, faults], JSON.stringify(r.score));
      if (!r.estimated) assert.deepEqual([r.arm, r.tokens, r.crew.lead + r.crew.helpers], [r.arm, actual(r.arm), actual(r.arm)]);
      if (change) assert.match(r.score.changeSent.why, change);
      more(r, { actual, folder });
    }
    invalid ? assert.match(result.stop, invalid) : assert.equal(result.stop, stop);
    assert.equal(result.spent, rows.reduce((n, r) => n + r.tokens, 0));
  }]);
}
/** Each scenario runs in a process of its own, several at once, because the set-up of a session holds up its process. */
function together(title) {
  const [flag, only] = process.argv.slice(2);
  if (flag === '--only') return cases.find(([name]) => name === only)[1]().catch(error => { console.error(error.message); process.exitCode = 1; });
  test(title, { concurrency: 3 }, t => Promise.all(cases.map(([name]) => t.test(name, () => new Promise((resolve, reject) => {
    execFile(process.execPath, [process.argv[1], '--only', name], { windowsHide: true, maxBuffer: 1 << 26 }, (error, out, err) => error ? reject(Error(err || error.message)) : resolve());
  })))));
}

module.exports = { kinds, ARMS, play, expect, together, root, kit };
