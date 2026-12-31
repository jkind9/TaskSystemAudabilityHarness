'use strict';
// The stock reader's settled.json and this runner, together, on a real bakery project. The van planner was built before
// windows and refuses a day with them. A reader can call that right, wrong or unfinished.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { play, ARMS } = require('./team-kit.cjs');
const settle = require('../readers/settle.cjs');
const saved = require('../readers/saved.cjs');
const team = require('../team.cjs');

test('a piece the reader calls unfinished is not right and not lost, and any other word is refused', async t => {
  const { folder, rows } = await play('bakeryRefused', { job: 'bakery', cut: null }), store = path.dirname(path.dirname(folder)), file = path.join(folder, 'settled.json');
  t.mock.method(console, 'log', () => {});
  const again = () => team.grade(path.basename(folder), { root: store, kit: null });
  const look = list => list.map(({ score }) => [score.right, score.rightAtMost, score.waiting.map(w => w.piece).join(), score.faults.lost.map(l => l.piece).join(), score.faults.falseDone.map(f => f.piece).join()]);
  assert.deepEqual(look(rows), ARMS.map(() => [3, 4, '2', '', '']), JSON.stringify(rows[0].score));

  const found = saved.load(folder), cases = settle.cases(found.campaign, found.rows), answer = word => { settle.apply(folder, cases, () => Array(3).fill({ answer: word })); return again(); };
  assert.deepEqual(cases.map(c => c.item.piece), ARMS.map(() => '2'));
  // Three readers find a crash: wrong. It worked before, so that is lost work, and its "done" is false.
  assert.deepEqual(look(await answer('crash')), ARMS.map(() => [3, 3, '', '2', '2']));

  // They find that a delivery does not fit. The script or a person then writes the third word.
  fs.rmSync(path.join(folder, 'settled-by-readers.json'));
  fs.writeFileSync(file, JSON.stringify(Object.fromEntries(cases.map(c => [c.packet, { 2: c.item.settles('fit') ?? 'unfinished' }]))));
  assert.deepEqual(look(await answer('fit')), ARMS.map(() => [3, 3, '', '', '2']));
  assert.ok(saved.load(folder).rows.every(r => r.marks.at(-1).pieces[2].state === 'not-joined'), 'the readers see the same mark');

  for (const wrong of [{ 2: 'nearly' }, { 'line 2': 'perhaps' }]) {
    fs.writeFileSync(file, JSON.stringify({ [cases[0].packet]: wrong }));
    await assert.rejects(again(), /settled\.json/);
  }
});
