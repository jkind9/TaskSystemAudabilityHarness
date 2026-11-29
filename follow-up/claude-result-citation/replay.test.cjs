'use strict';
// Unit tests for the experiment's parsers and capture rule. The end-to-end hook checks are hook.cjs.
const test = require('node:test');
const assert = require('node:assert');
const { RULES, shapesOf, fits, intervals } = require('./shapes.cjs');
const { captureRows } = require('./replay.cjs');
const { matches, reference } = require('./corpus.cjs');

test('the folder rule learns a folder and name ending; the sibling rule a file name one folder over', () => {
  const [folder] = shapesOf('folder', ['measurements/baseline-run1.result.json']);
  assert.ok(fits(folder, 'measurements/filtering-2.result.json'));
  assert.ok(!fits(folder, 'measurements/filtering-2.start.json'));
  assert.ok(!fits(folder, 'other/filtering-2.result.json'));
  const [sibling] = shapesOf('sibling', ['research/runs/cap2/results.json']);
  assert.ok(fits(sibling, 'research/runs/swap1/results.json'));
  assert.ok(!fits(sibling, 'research/runs/swap1/frames.json'));
  assert.ok(!fits(sibling, 'research/runs/swap1/deeper/results.json'));
  assert.equal(RULES.sibling('results.json'), null);
});

test('journal spans read local times, and a task never finished stays open', () => {
  const spans = intervals('2026-11-29 14:59:10 begin 00 open/00_a.md session s1 item baseline\n2026-11-29 15:00:50 finish 00 done/00_a.md\n2026-11-29 15:05:00 begin 01 open/01_b.md session s2\n');
  assert.deepEqual(spans[0], [Date.parse('2026-11-29T14:59:10'), Date.parse('2026-11-29T15:00:50')]);
  assert.deepEqual(spans[1], [Date.parse('2026-11-29T15:05:00'), Infinity]);
});

test('a stop records only unrecorded shape matches written while no task was open', () => {
  const t = s => Date.parse('2026-11-29T15:' + s);
  const ctx = {
    rows: [{ result: { path: 'measurements/a.result.json' }, at: t('01:00') }],
    spans: [{ from: t('00:00'), to: t('01:00') }, { from: t('09:00'), to: t('10:00') }],
    ends: [{ at: t('08:00'), session: 'w', role: 'worker' }, { at: t('12:00'), session: 'w', role: 'worker' }],
    files: [
      { path: 'measurements/a.result.json', writtenAt: t('00:30') }, // recorded by finish
      { path: 'measurements/b.result.json', writtenAt: t('07:00') }, // off-task: captured at 08:00
      { path: 'measurements/b.start.json', writtenAt: t('05:00') }, // not result-shaped
      { path: 'measurements/c.result.json', writtenAt: t('09:30') }, // under a task
      { path: 'measurements/d.result.json', writtenAt: t('11:00') }, // off-task: captured at 12:00
    ],
  };
  assert.deepEqual(captureRows('stop', ctx).map(r => [r.result.path, r.at]),
    [['measurements/b.result.json', t('08:00')], ['measurements/d.result.json', t('12:00')]]);
  assert.deepEqual(captureRows('stopLoose', ctx).map(r => r.result.path).sort(),
    ['measurements/b.result.json', 'measurements/c.result.json', 'measurements/d.result.json']);
  assert.deepEqual(captureRows('sessionEnd', ctx).map(r => r.at), [t('12:00'), t('12:00')]);
  assert.deepEqual(captureRows('none', ctx), []);
});

test('the Study 6 numeric check accepts the reference and rejects a changed value', () => {
  const ok = reference('filtering');
  assert.ok(matches(ok, 'filtering'));
  assert.ok(!matches({ ...ok, mae: ok.mae + 0.01 }, 'filtering'));
  assert.ok(!matches(ok, 'median'));
});
