'use strict';
// The written rule on made-up results. Every expected range and row was worked out by hand from the design's two tables.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { DECISIONS, VERDICTS, compare, decide, judge, show, verdict } = require('../verdict.cjs');
const { DEV, CANDIDATE } = require('../sides.cjs');

const T = { 1: 3.105807, 2: 2.068658 }, near = (a, b) => assert.ok(Math.abs(a - b) < 1e-4, `${a} is not ${b}`);
/** One side on `right.length` projects of eight pieces. The first `faults` of them have a serious fault. */
const side = (right, faults, tokens = 1) => right.map((n, i) => ({ score: { right: n, of: 8, serious: i < faults, tokens: { total: tokens }, waiting: [], unreadLines: [] } }));
const flat = (n, k = 12) => Array(k).fill(n), half = (a, b, k = 12) => flat(0, k).map((_, i) => i % 2 ? b : a);
const of = (mine, theirs, night = 1) => judge(compare(mine, theirs, T[night]), night);

test('the range is the paired t range, 99% after night one and 95% after both', () => {
  // Differences of 0 and 2 pieces in turn: mean 12.5 points, squares 12 * 0.125^2 = 0.1875, error sqrt(0.1875 / 11 / 12) = 0.037689.
  const one = of(side(half(4, 6), 0), side(flat(4), 0));
  near(one.mean, .125); near(one.low, .125 - .117054); near(one.high, .125 + .117054);
  // With 24 projects: sqrt(0.375 / 23 / 24) = 0.026064.
  const both = of(side(half(4, 6, 24), 0), side(flat(4, 24), 0), 2);
  near(both.low, .125 - .053918); near(both.high, .125 + .053918);
});

test('the same results can settle with the 95% range and not with the 99% range', () => {
  // Differences of 3 and -1 pieces in turn. 12 projects: 12.5 points, error 0.075378, so 99% is 12.5 -+ 23.4. 24: error 0.052129, so 95% is 12.5 -+ 10.8.
  assert.equal(of(side(half(7, 3), 0), side(flat(4), 0)).verdict, 'open');
  assert.equal(of(side(half(7, 3, 24), 0), side(flat(4, 24), 0), 2).verdict, 'gain');
});

test('each row of the first table, at and beside its limits', () => {
  // [night, verdict, pieces right (page has 4), faults of the build, faults of the page, tokens against the page]
  const wide = half(8, 0), better = half(8, 1), just = half(8, 2);
  for (const [night, want, right, mine, page, tokens, close = false] of [
    [1, 'worse', flat(3), 0, 0, 1], [1, 'worse', wide, 7, 0, 1], [1, 'open', wide, 6, 0, 1],
    // Worse stands above a clear gain.
    [1, 'worse', flat(3), 0, 7, 1], [1, 'worse', flat(5), 7, 0, 1],
    [1, 'gain', flat(5), 0, 0, 9], [1, 'gain', wide, 0, 7, 1], [1, 'open', wide, 0, 6, 2],
    // No benefit: under 10 points, at most 1 fewer faulty job (2 after both nights), over 1.1 times the tokens.
    [1, 'none', wide, 1, 2, 1.2], [1, 'open', wide, 0, 2, 1.2], [2, 'none', wide, 0, 2, 1.2], [2, 'open', wide, 0, 3, 1.2],
    [1, 'none', better, 0, 0, 1.2], [1, 'open', just, 0, 0, 1.2],
    [1, 'open', wide, 0, 0, 1], [1, 'open', wide, 0, 0, 1.04],
    // 1.045 to 1.155 lies within 5% of 1.1, and only there do the tokens decide the row.
    [1, 'open', wide, 0, 0, 1.05, true], [1, 'open', wide, 0, 0, 1.15, true], [1, 'none', wide, 0, 0, 1.16], [1, 'open', just, 0, 0, 1.15],
    [2, 'worse', wide, 7, 0, 1], [2, 'gain', wide, 0, 7, 1],
  ]) {
    const k = night * 12, long = right.length === k ? right : [...right, ...right], c = of(side(long, mine, tokens), side(flat(4, k), page), night);
    assert.deepEqual([c.verdict, Boolean(c.close)], [want, close], JSON.stringify([night, want, right.join(), mine, page, tokens, c]));
  }
});

test('each row of the decision table, at and beside its limits', () => {
  const plain = { faulty: 3, other: 3, mean: 0, ratio: 1.3 }, b = (kind, ratio = 1.3) => ({ verdict: kind, ratio });
  for (const [dev, candidate, pair, want, close = false] of [
    ['none', b('gain'), {}, 'switch'], ['worse', b('gain', 1.42), {}, 'switch'],
    // Both gain: the candidate needs no more faulty jobs, at most 10 points less and fewer tokens.
    ['gain', b('gain'), { ratio: .9, mean: -.1 }, 'switch'], ['open', b('gain'), { ratio: .9 }, 'switch'],
    ['gain', b('gain'), { ratio: .9, mean: -.11 }, 'keep'], ['gain', b('gain'), { ratio: .9, faulty: 4 }, 'keep'], ['gain', b('gain'), {}, 'keep'],
    ['gain', b('gain', 1.6), { ratio: .9 }, 'keep'], ['open', b('gain', 1.6), { ratio: .9 }, 'keep'],
    ['none', b('gain', 1.6), {}, 'owner'], ['worse', b('gain', 1.6), {}, 'owner'],
    ['gain', b('none'), {}, 'keep'], ['gain', b('open'), {}, 'keep'], ['gain', b('worse'), {}, 'keep'],
    ['none', b('none'), {}, 'stop'], ['worse', b('none'), {}, 'stop'], ['none', b('worse'), {}, 'stop'], ['worse', b('worse'), {}, 'stop'],
    ['none', b('open'), {}, 'page'], ['worse', b('open'), {}, 'page'],
    ['open', b('open'), {}, 'open'], ['open', b('none'), {}, 'open'], ['open', b('worse'), {}, 'open'],
    // Within 5% of 1.5 times the page's tokens, or of dev's own, the row is open only if the other reading leads elsewhere.
    ['none', b('gain', 1.45), {}, 'open', true], ['none', b('gain', 1.55), {}, 'open', true], ['gain', b('gain', 1.45), {}, 'keep'], ['none', b('none', 1.45), {}, 'stop'],
    ['gain', b('gain'), { ratio: .97 }, 'open', true], ['gain', b('gain'), { ratio: 1.03 }, 'open', true], ['none', b('gain'), { ratio: .97 }, 'switch'], ['gain', b('gain'), { ratio: .97, faulty: 4 }, 'keep'],
  ]) assert.deepEqual(decide(b(dev), candidate, { ...plain, ...pair }), { row: want, close }, JSON.stringify([dev, candidate, pair]));
});

test("the words are the design's own", () => {
  const page = fs.readFileSync(path.resolve(__dirname, '../../../docs/harness-investigation/build/real-use.md'), 'utf8');
  for (const words of Object.values(DECISIONS)) assert.ok(page.includes(`| ${words} |`), words);
  for (const words of Object.values(VERDICTS)) assert.ok(page.includes(`| **${words}** |`), words);
});

/** Writes a graded campaign. `sides` gives each arm its rows, and `change` may spoil them. */
function graded(t, sides, { change = () => {}, first = 1, passes = 1, small = false } = {}) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'verdict-')), k = Object.values(sides)[0].length, names = Array.from({ length: k }, (_, i) => 'p' + (first + i));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const rows = Object.entries(sides).flatMap(([arm, list]) => list.map((r, i) => ({ arm, task: names[i], pass: 1, invalid: null, ...structuredClone(r) })));
  change(rows);
  fs.writeFileSync(path.join(folder, 'campaign.json'), JSON.stringify({ name: 'demo', model: 'm', passes, jobs: Object.fromEntries([...names.map(name => [name, { about: 'x' }]), ...(small ? [['small', { words: 'x' }]] : [])]) }));
  fs.writeFileSync(path.join(folder, 'result.json'), JSON.stringify(rows));
  return folder;
}
const useless = { page: side(half(8, 0), 2), [DEV]: side(half(8, 0), 2, 1.3), [CANDIDATE]: side(half(8, 0), 2, 1) };

test('nothing is said about a build before every project is in and settled', t => {
  const refuses = (change, words) => assert.throws(() => verdict([graded(t, useless, { change })], 1), error => { assert.match(error.message, words); assert.doesNotMatch(error.message, new RegExp(`${DEV}|${CANDIDATE}|Worse|\\bgain|benefit`)); return true; });
  const pick = (rows, arm, task) => rows.find(r => r.arm === arm && r.task === task);
  refuses(rows => { pick(rows, DEV, 'p3').invalid = 'usage limit'; pick(rows, 'page', 'p3').invalid = 'x'; rows.splice(rows.indexOf(pick(rows, CANDIDATE, 'p9')), 1); }, /^No verdict yet\. 2 of 12 projects are missing/);
  refuses(rows => { pick(rows, CANDIDATE, 'p1').score.waiting.push({ piece: '2', outOfTime: true }); pick(rows, 'page', 'p2').score.waiting.push({ piece: '3' }); pick(rows, DEV, 'p2').score.unreadLines.push({ piece: '1', right: false }); }, /^No verdict yet\. 3 pieces/);
  // An unread line of a piece that is right can become no fault. Stock is no side of the rule.
  assert.ok(verdict([graded(t, { ...useless, stock: side(flat(1), 0) }, { small: true, change: rows => { pick(rows, DEV, 'p2').score.unreadLines.push({ piece: '1', right: true }); pick(rows, 'stock', 'p2').score.waiting.push({ piece: '1' }); pick(rows, 'stock', 'p4').invalid = 'x'; } })], 1).decision);
  assert.throws(() => verdict([graded(t, Object.fromEntries(Object.entries(useless).map(([arm, rows]) => [arm, rows.slice(1)])))], 1), /needs 12 large projects.*plans 11/);
  assert.throws(() => verdict([graded(t, useless, { passes: 2 })], 1), /each run once/);
  const late = graded(t, useless), soon = new Date(Date.now() + 5000);
  fs.writeFileSync(path.join(late, 'settled.json'), '{}');
  fs.utimesSync(path.join(late, 'settled.json'), soon, soon);
  assert.throws(() => verdict([late], 1), /Mark this campaign first/);
});

test('night one alone, from saved results to the printed decision', t => {
  const result = verdict([graded(t, useless)], 1), text = show(result, 1);
  assert.deepEqual([result.builds[DEV].verdict, result.builds[CANDIDATE].verdict, result.decision.row], ['none', 'open', 'page']);
  assert.match(text, /\*\*Dev \(90e0bd3\): No benefit\.\*\*\n/);
  assert.match(text, /\*\*The candidate \(\w+\): Not settled\.\*\* Run night two for this build\.\n- Finished work: 0\.0 points more than the page over 12 projects\. 99% range -?0\.0 to 0\.0\.\n- Jobs with a serious fault: 2, and 2 with the page\.\n- Tokens: 1\.00 times the page's\./);
  assert.match(text, /Decision: \*\*Use the page\*\* until the candidate is settled$/);
});

test('night two adds its projects for an open build only, and a settled verdict stays', t => {
  const one = graded(t, useless), page = side(flat(4), 0), next = (sides, more) => graded(t, sides, { first: 13, ...more });
  // The candidate is 0 pieces ahead on 12 projects and 4 on 12 more: 25 points, squares 24 * 0.25^2 = 1.5, error sqrt(1.5 / 23 / 24) = 0.052129.
  const { builds, pair, decision } = verdict([one, next({ page, [CANDIDATE]: side(flat(8), 0) })], 2);
  assert.deepEqual([builds[DEV].verdict, builds[DEV].n, builds[DEV].night, builds[CANDIDATE].verdict, builds[CANDIDATE].n, pair.n, decision.row], ['none', 12, 1, 'gain', 24, 12, 'switch']);
  near(builds[CANDIDATE].low, .25 - .107837);
  // With both open, all 24 count for both, also between them.
  const open = { ...useless, [DEV]: side(half(8, 0), 2) }, last = verdict([graded(t, open), next({ page, [DEV]: side(flat(4), 0), [CANDIDATE]: side(flat(8), 0) })], 2);
  assert.deepEqual([last.builds[DEV].n, last.pair.n, last.pair.mean], [24, 24, .25]);
  assert.throws(() => verdict([one, next({ page })], 2), /12 of 12 projects are missing/);
  assert.throws(() => verdict([one, graded(t, { page, [CANDIDATE]: page })], 2), /new projects/);
  assert.throws(() => verdict([graded(t, { ...useless, [CANDIDATE]: useless[DEV] }), next({ page })], 2), /Night one settled both/);
  for (const [folders, night] of [[[one], 2], [[one, one], 1], [[one], 3]]) assert.throws(() => verdict(folders, night), /Night 1 needs one campaign/);
});
