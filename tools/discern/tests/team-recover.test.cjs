'use strict';
// A runner that is killed, at three different moments. Its sessions must end with it, and the same command must go on
// with their tokens charged. team-check.cjs repeats this with real containers.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const JOB = 'stand-in-job.cjs', NAME = 'cut';
/** Folders come and go while the runner works, so a look that fails is taken again. */
function files(dir, name) {
  for (;;) try { return fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true }).filter(f => path.basename(f) === name).map(f => path.join(dir, f)) : []; } catch (error) { if (error.code !== 'ENOENT') throw error; }
}
const lines = file => fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean) : [];

if (process.argv[2] === '--runner') {
  const { kit } = require('./team-kit.cjs'), team = require('../team.cjs'), [store, runs, play] = process.argv.slice(3), own = kit(play), hand = play !== 'good';
  // The sessions' folders outlive this process, so the test can look at them.
  own.root = runs;
  const o = team.options(['--jobs', hand ? 'bakery' : JOB, '--arms', hand ? '90e0bd3' : 'stock,page', '--model', 'haiku', '--cap', '100', '--name', NAME, '--budget', 'cut']);
  const setup = { together: true, every: 200, ...(!hand && { jobs: __dirname, table: { [JOB]: { after: ['1', '2'], planted: '4', minutes: 1, ceiling: 3e6 } } }) };
  team.run(o, { root: store, prepare: () => own, setup, room: () => ({ ok: true }) }).then(r => console.log('RESULT ' + JSON.stringify(r)), error => { console.log('ERROR ' + error.message); process.exitCode = 1; });
} else {
  const { alive } = require('../leftovers.cjs'), worker = require('../worker.cjs');
  const wait = async (what, ready) => { for (const end = Date.now() + 40000; !ready(); await new Promise(r => setTimeout(r, 5))) if (Date.now() > end) throw Error('waited too long for ' + what); };
  const MOMENTS = {
    // One runner in the middle of a handover job, before and after its second session has started.
    'between the two sessions of a handover': at => files(at.folder, 'first.json').length > 0,
    'in the second session of a handover': at => files(at.runs, 'worker.events.jsonl').length > 0 && fs.globSync(path.join(at.runs, 'logs/*/second-*.events.jsonl').replaceAll('\\', '/')).some(f => fs.readFileSync(f, 'utf8').includes('"assistant"')),
    'while a session is being set up': at => lines(path.join(at.folder, 'starts.jsonl')).length > 1,
    'while the sessions work': at => files(at.runs, 'worker.events.jsonl').some(f => fs.readFileSync(f, 'utf8').includes('"assistant"')),
    'just after a session was charged': at => files(at.folder, 'charge.json').length > 0,
  };
  /** The first session ran once and was paid for once. Only the second one ran again. */
  function handover(at, charges, result, between) {
    const run = JSON.parse(fs.readFileSync(path.join(at.folder, '90e0bd3.bakery.1', 'run.json'), 'utf8')), [first, second] = run.handover.sessions, [cut] = files(path.join(at.folder, 'attempts'), 'charge.json').map(f => JSON.parse(fs.readFileSync(f, 'utf8')));
    assert.equal(charges.length, 2);
    assert.equal(files(at.runs, 'worker.events.jsonl').length, 1);
    assert.equal(run.tokens, second.tokens);
    assert.equal(run.whole, first.tokens + second.tokens);
    assert.ok(between ? cut.tokens >= first.tokens && cut.tokens < first.tokens + 3e5 : cut.tokens === worker.reserve(9e6), `${cut.tokens} for a first session of ${first.tokens}`);
    assert.equal(result.spent, cut.tokens + run.tokens);
  }
  test('a runner that is killed goes on where it was', { concurrency: 3 }, t => Promise.all(Object.entries(MOMENTS).map(([moment, ready]) => t.test(moment, async () => {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), 'team-recover-')), at = { store: path.join(base, 'store'), runs: path.join(base, 'runs'), folder: path.join(base, 'store', 'campaigns', NAME) };
    const hand = /handover/.test(moment);
    fs.mkdirSync(at.runs);
    const start = () => { const child = spawn(process.execPath, [__filename, '--runner', at.store, at.runs, hand ? 'handRight' : 'good'], { windowsHide: true }); let said = ''; child.stdout.on('data', d => { said += d; }); return { child, said: () => said, done: new Promise(r => child.on('close', r)) }; };
    try {
      const first = start();
      await wait(moment, () => ready(at));
      first.child.kill('SIGKILL');
      await first.done;
      const pids = files(at.runs, 'pid').map(f => Number(fs.readFileSync(f, 'utf8')));
      await wait('the sessions to end', () => !pids.some(alive));
      const paid = files(at.folder, 'charge.json').length, begun = lines(path.join(at.folder, 'starts.jsonl')).length - 1;
      const second = start();
      await second.done;
      assert.match(second.said(), /RESULT/, second.said());
      const result = JSON.parse(/RESULT (.*)/.exec(second.said())[1]), charges = files(at.folder, 'charge.json').map(f => JSON.parse(fs.readFileSync(f, 'utf8')));
      assert.equal(result.stop, null);
      if (hand) return handover(at, charges, result, /between/.test(moment));
      assert.equal(result.spent, charges.reduce((n, c) => n + c.tokens, 0));
      // Each session without a saved charge was running. It is charged its whole reservation, and is on record.
      assert.equal(charges.filter(c => c.tokens === worker.reserve(3e6)).length, begun - paid);
      assert.equal(lines(path.join(at.folder, 'starts.jsonl')).length - 1, charges.length);
      for (const arm of ['stock', 'page']) assert.equal(JSON.parse(fs.readFileSync(path.join(at.folder, `${arm}.${JOB}.1`, 'run.json'), 'utf8')).interrupted, undefined);
      assert.deepEqual([files(at.folder, 'controller.lock'), files(at.store, 'budget-cut.lock')], [[], []]);
    } finally { try { fs.rmSync(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch (error) { console.error(error.message); } }
  }))));
}
