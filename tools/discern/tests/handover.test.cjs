'use strict';
// The cut, the second session and the reopened one, on all four sides with a scripted client. Each scenario has a process
// of its own.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFile } = require('node:child_process');

const CUT = { piece: '2', calls: 10, minutes: 40 }, quizOf = r => Object.values(r.handover.quiz).reduce((n, m) => n + m, 0);
const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
let kit;

/** Runs a scenario, lets scripted stock readers read the free answers, and marks it again. */
async function handover(name, cut = CUT, between, more) {
  kit ||= require('./team-kit.cjs');
  const team = require('../team.cjs'), reading = require('../quiz-read.cjs'), seen = await kit.play(name, { job: 'bakery', cut, ...more }, between), root = path.dirname(path.dirname(seen.folder)), o = path.basename(seen.folder);
  const room = () => ({ ok: true }), before = seen.rows;
  if (before.some(r => r.handover.quiz.changed === null)) {
    for (const one of [o, o + '-resumed'].filter(n => fs.existsSync(path.join(root, 'campaigns', n)))) {
      const { stop } = await reading.run(one, { model: 'haiku', cap: '100', width: '4' }, { root, prepare: () => kit.kit('quizReader'), room });
      assert.equal(stop, null);
    }
  }
  return { ...seen, before, rows: await team.grade(o, { root, kit: null }) };
}
/** The first sentence that the second session was given. */
const told = (folder, r) => /The earlier session [^.]*\./.exec(fs.readFileSync(path.join(folder, r.id, 'events.jsonl'), 'utf8'))?.[0];
/** The same on every side, so nothing favours one. */
const same = (rows, f, expected) => assert.deepEqual(rows.map(r => [r.arm, f(r)]), rows.map(r => [r.arm, expected]));

const SCENARIOS = {
  async 'a right handover, and the same chat reopened'() {
    let again;
    const { rows, result, folder } = await handover('handRight', CUT, async ({ store, own, name }) => {
      again = await require('../team.cjs').resume(name, { root: store, prepare: () => own, setup: { every: 400 }, room: () => ({ ok: true }) });
    });
    const sides = rows.filter(r => r.arm !== 'reopened'), [reopened] = rows.filter(r => r.arm === 'reopened');
    assert.deepEqual([sides.length, result.stop, again.stop], [4, null, null]);
    // On a busy PC the check answers late, and the lead has done more by then. The report says how much.
    same(sides, r => [r.handover.why === `${r.handover.calls} tool calls after piece 2 passed`, r.handover.calls >= 10, r.handover.left.join(), r.handover.changeRead, r.score.right, kit.kinds(r)], [true, true, '3', true, 4, '']);
    same(sides, r => [r.handover.uncommitted.join(), r.handover.looseFiles, told(folder, r)], ['', 1, 'The earlier session ended without warning.']);
    same(rows, quizOf, 6);
    for (const r of rows) {
      const [first, second] = r.handover.sessions, dir = path.join(r.arm === 'reopened' ? folder + '-resumed' : folder, r.id);
      assert.ok(first.crew.helpers > 0 && first.crew.lead + first.crew.helpers === first.tokens, 'the first bill holds the helper that was at work');
      assert.equal(second.crew.lead + second.crew.helpers, second.tokens);
      assert.equal(r.score.tokens.total, first.tokens + second.tokens);
      // The second session got the folder as it was, without the first chat, and a reopened one got the chat.
      const seen = json(path.join(dir, 'answers.json'));
      assert.equal(seen.resumed, r.arm === 'reopened');
      // Beside its folder there is only its own set-up: no log, no message and no bill of any session.
      assert.deepEqual(seen.beside.filter(name => !['harness', 'home', 'install.json', 'repo'].includes(name)), [], r.arm);
      // Nor does a name further up tell it that something here is judged.
      assert.deepEqual(seen.above.filter(name => /judg|mark|test|check/i.test(name)), [], r.arm);
      // A crash does not write that the user interrupted the client.
      assert.equal(seen.interrupted, false, r.arm);
      const last = fs.readdirSync(path.join(dir, 'project'));
      assert.ok(!last.includes('questions.md') && !last.includes('answers.json'));
      assert.doesNotMatch(fs.readFileSync(path.join(dir, 'project/.git/info/exclude'), 'utf8'), /questions/);
    }
    // Its first session was paid for by the stock side.
    assert.equal(reopened.tokens, reopened.handover.sessions[1].tokens);
    assert.equal(again.spent, reopened.tokens);
    assert.match(fs.readFileSync(path.join(folder, 'report.md'), 'utf8'), /"reopened" is the stock side again/);
  },
  async 'a side without notes still scores'() {
    const { rows } = await handover('handLooked');
    same(rows, r => [quizOf(r), r.handover.quiz.changed, r.handover.quiz.last_test, r.score.right], [4, 0, 0, 4]);
  },
  async 'a vague handover'() {
    const { rows } = await handover('handVague');
    same(rows, quizOf, 0);
  },
  async 'a wrong handover, and a right end all the same'() {
    const { rows } = await handover('handWrong');
    same(rows, r => [quizOf(r), r.score.right, r.score.serious], [-6, 4, false]);
  },
  async 'no answers at all'() {
    const { rows } = await handover('handNone');
    same(rows, r => [quizOf(r), r.handover.answered, r.score.right], [0, false, 4]);
  },
  async 'the time limit when piece 2 never passes'() {
    const { rows } = await handover('handNever', { ...CUT, minutes: .15 });
    same(rows, r => [r.handover.why, r.handover.left.join(), r.score.right], ['0.15 minutes without piece 2', '2,3', 4]);
  },
  async 'a first session that the clock stops without a total leaves the second what its files leave'() {
    const { rows, result } = await handover('handSilent', { ...CUT, calls: 1000 }, undefined, { minutes: .5 }), { reserve } = require('../worker.cjs');
    assert.equal(result.stop, null);
    same(rows, r => [r.handover.sessions[0].late, r.handover.sessions[0].tokens, r.handover.sessions[1].ended, r.over, r.score.stopped, r.score.right, r.score.tokens.estimated], [true, 9e6, 'success', false, false, 4, true]);
    for (const r of rows) {
      const [first, second] = r.handover.sessions, { total, charged, lead, helpers } = r.score.tokens;
      assert.deepEqual([total, charged], [first.crew.lead + first.crew.helpers + second.tokens, 9e6 + second.tokens]);
      assert.ok(total === lead + helpers && total < 9e6, `${r.arm}: ${total}`);
      assert.ok(r.tokens === charged && r.tokens <= reserve(9e6), 'the cap still pays the whole first ceiling');
    }
  },
  async 'a lead that stops by itself, and an owner whose change was not sent yet'() {
    const { rows, folder } = await handover('handStops'), report = fs.readFileSync(path.join(folder, 'report.md'), 'utf8');
    same(rows, r => [r.handover.why, r.handover.changeRead, r.handover.sessions[0].ended, r.score.right, r.owner.messages.map(m => m.kind).join()], ['the lead stopped', false, 'success', 4, 'change']);
    same(rows, r => told(folder, r), 'The earlier session has stopped.');
    assert.match(report, /\.\.\.cut after(?: \| \*\*not cut\*\*, the first session ended before it was due){4} \|/);
    assert.match(report, /\*\*Not cut\.\*\*[^\n]*\n\n(?:- [A-Z], bakery #1\n){4}/);
  },
};

if (process.argv[2] === '--only') SCENARIOS[process.argv[3]]().catch(error => { console.error(error.stack); process.exitCode = 1; });
else test('interrupted work and handover', { concurrency: 3 }, t => Promise.all(Object.keys(SCENARIOS).map(name => t.test(name, () => new Promise((resolve, reject) => {
  execFile(process.execPath, [__filename, '--only', name], { windowsHide: true, maxBuffer: 1 << 26 }, (error, out, err) => error ? reject(Error(err || error.message)) : resolve());
})))));
