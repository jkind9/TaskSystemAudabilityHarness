'use strict';
// Applies the rule in docs/harness-investigation/build/real-use.md, section 4, to graded campaigns. It was written before any
// result, so nothing here can be chosen afterwards. Until every project is in and settled, it says only how many are not.
// Usage: node tools/discern/verdict.cjs <campaign> --night 1
//        node tools/discern/verdict.cjs <campaign of night one> <campaign of night two> --night 2
const fs = require('node:fs');
const path = require('node:path');
const { parseArgs } = require('node:util');
const { unchanged } = require('./outside.cjs');
const { DEV, CANDIDATE } = require('./sides.cjs');

const PAGE = 'page', BUILDS = [DEV, CANDIDATE], EACH = 12;
/** `t` is Student's t for the range with one less than the number of projects as degrees of freedom: 11 and 23. */
const NIGHTS = { 1: { range: 99, t: 3.105807, fewer: 1 }, 2: { range: 95, t: 2.068658, fewer: 2 } };
const VERDICTS = { worse: 'Worse', gain: 'Clear gain', none: 'No benefit', open: 'Not settled' };
/** The words of the decision table. A test compares them with the design. */
const DECISIONS = {
  switch: '**Switch to the candidate**',
  owner: '**The owner decides** between the candidate and the page',
  keep: '**Keep dev**',
  stop: '**Stop using the harness.** Use the page. Keep the old records to read.',
  page: '**Use the page** until the candidate is settled',
  open: '**Not settled.** Dev stays and gets no new features. Name one test that would settle it.',
};

const json = file => JSON.parse(fs.readFileSync(file, 'utf8')), sum = list => list.reduce((a, b) => a + b, 0);
/**
 * Below or above a token limit, or null within 5% of it, because a cut session can count too few tokens. Null too if the
 * limit lies between `least` and `most`, so that sessions without a total from their client decide it.
 */
function under({ ratio, least = ratio, most = ratio }, limit) {
  const [low, high] = [least, most].map(r => Math.abs(r / limit - 1) <= .05 + 1e-9 ? null : r < limit);
  return low === high ? low : null;
}

/**
 * One side against another on the same projects. `ratio` is all its tokens against all of the other's. A session without a
 * total from its client counts by its files. `least` and `most` take the charge for those of one side or of the other.
 */
function compare(mine, theirs, t = 0) {
  const gains = mine.map((r, i) => r.score.right / r.score.of - theirs[i].score.right / theirs[i].score.of), n = gains.length, mean = sum(gains) / n;
  const half = t * Math.sqrt(sum(gains.map(g => (g - mean) ** 2)) / (n - 1) / n), faulty = rows => rows.filter(r => r.score.serious).length, tokens = rows => sum(rows.map(r => r.score.tokens.total)), charged = rows => sum(rows.map(r => r.score.tokens.charged));
  return { n, mean, low: mean - half, high: mean + half, faulty: faulty(mine), other: faulty(theirs), fewer: faulty(theirs) - faulty(mine), ratio: tokens(mine) / tokens(theirs), least: tokens(mine) / charged(theirs), most: charged(mine) / tokens(theirs),
    guessed: [...mine, ...theirs].filter(r => r.score.tokens.estimated).length };
}

/** The first row of the first table that fits. */
function judge(c, night) {
  const { fewer } = NIGHTS[night];
  if (c.high < 0 || c.fewer <= -7) return { ...c, night, verdict: 'worse' };
  if (c.low > 0 || c.fewer >= 7) return { ...c, night, verdict: 'gain' };
  // True if the sessions without a total decide, and not the 5%. Then the second table is read both ways.
  const swings = under({ ratio: c.least }, 1.1) !== under({ ratio: c.most }, 1.1);
  const cheap = under(c, 1.1), rest = c.mean < .1 && c.fewer <= fewer;
  return { ...c, night, verdict: rest && cheap === false ? 'none' : 'open', close: rest && cheap === null, swings: rest && swings };
}

/** The first row of the second table that fits. `pair` is the candidate against dev on the projects that both have. */
function decide(dev, candidate, pair) {
  const failed = b => ['worse', 'none'].includes(b.verdict), gain = b => b.verdict === 'gain';
  const row = (dev, candidate, affordable, thrifty) => {
    const earns = gain(candidate) && affordable;
    if (earns && failed(dev)) return 'switch';
    if (earns && pair.faulty <= pair.other && pair.mean >= -.1 - 1e-9 && thrifty) return 'switch';
    if (gain(candidate) && !affordable && failed(dev)) return 'owner';
    if (gain(dev) || gain(candidate)) return 'keep';
    if (failed(dev) && failed(candidate)) return 'stop';
    return failed(dev) ? 'page' : 'open';
  };
  // Where tokens lie too close to a limit, or an estimate decides, both readings are tried. If they lead to different rows, nothing is settled.
  const either = known => known === null ? [true, false] : [known];
  const kinds = b => (b.swings ? ['none', 'open'] : [b.verdict]).map(kind => ({ verdict: kind }));
  const found = new Set(kinds(dev).flatMap(d => kinds(candidate).flatMap(c => either(under(candidate, 1.5)).flatMap(a => either(under(pair, 1)).map(b => row(d, c, a, b))))));
  return found.size > 1 ? { row: 'open', close: true } : { row: [...found][0], close: false };
}

/** A graded campaign: its large projects, and each side's marked sessions in the order of those projects. */
function load(folder) {
  const campaign = json(path.join(folder, 'campaign.json')), file = path.join(folder, 'result.json'), settled = path.join(folder, 'settled.json');
  unchanged(campaign);
  if (!fs.existsSync(file) || fs.existsSync(settled) && fs.statSync(settled).mtimeMs > fs.statSync(file).mtimeMs) throw Error(`Mark this campaign first, also after each change to settled.json: node tools/discern/team.cjs grade ${campaign.name}`);
  // A job with a whole first message of its own is a small one. The rule counts the large ones.
  const names = Object.keys(campaign.jobs).filter(name => !campaign.jobs[name].words), rows = json(file).filter(r => !r.invalid && r.score);
  if (names.length !== EACH || campaign.passes !== 1) throw Error(`The rule needs ${EACH} large projects for each night, each run once. ${campaign.name} plans ${names.length}, ${campaign.passes} times`);
  // The plan is written once, so its time is that of a campaign from before 1 January 2027, which saved none.
  const made = Date.parse(campaign.made) || fs.statSync(path.join(folder, 'campaign.json')).mtimeMs;
  return { names, model: campaign.model, made, of: arm => names.map(name => rows.find(r => r.arm === arm && r.task === name)) };
}

/** Refuses until every project has all these sides, and nothing that could change a mark is open. */
function whole(night, arms) {
  const sides = arms.map(night.of), missing = night.names.filter((_, i) => sides.some(rows => !rows[i])).length;
  if (missing) throw Error(`No verdict yet. ${missing} of ${night.names.length} projects are missing a valid session of the page or of a build`);
  const positive = n => Number.isFinite(n) && n > 0, uncounted = sides.flat().filter(r => r.tokensPartial || !positive(r.score.tokens.total) || !positive(r.score.tokens.charged)).length;
  if (uncounted) throw Error(`No verdict yet. ${uncounted} sessions have no whole token count. If the campaign was marked before 1 January 2027, mark it again`);
  // A line nobody could read matters only for a piece that fails, because "done" would then be a serious fault.
  const open = sum(sides.flat().map(r => r.score.waiting.length + (r.score.readByHand || []).length + r.score.unreadLines.filter(l => !l.right).length));
  if (open) throw Error(`No verdict yet. ${open} pieces or closing lines are waiting for a reader or a person, or out of time. Settle them in settled.json and mark the campaign again`);
}

/** The verdict on both builds and the decision. `folders` holds one campaign for each night. */
function verdict(folders, night) {
  if (!NIGHTS[night] || folders.length !== night) throw Error('Night 1 needs one campaign. Night 2 needs both, night one first');
  const [one, two] = folders.map(load), all = [PAGE, ...BUILDS];
  if (two?.made < one.made) throw Error('Night 2 needs both campaigns, night one first. The second of these was made before the first');
  whole(one, all);
  const first = Object.fromEntries(BUILDS.map(arm => [arm, judge(compare(one.of(arm), one.of(PAGE), NIGHTS[1].t), 1)]));
  // Night two is only for a build that night one left open. A settled verdict stays.
  const again = two ? BUILDS.filter(arm => first[arm].verdict === 'open') : [];
  if (two) {
    if (!again.length) throw Error('Night one settled both builds. Use --night 1');
    if (two.model !== one.model || two.names.some(name => one.names.includes(name))) throw Error('Night two needs the same model and new projects');
    whole(two, [PAGE, ...again]);
  }
  const both = arm => [...one.of(arm), ...two.of(arm)];
  const builds = Object.fromEntries(BUILDS.map(arm => [arm, again.includes(arm) ? judge(compare(both(arm), both(PAGE), NIGHTS[2].t), 2) : first[arm]]));
  const rows = again.length === BUILDS.length ? both : one.of, pair = compare(rows(CANDIDATE), rows(DEV));
  return { builds, pair, decision: decide(builds[DEV], builds[CANDIDATE], pair) };
}

const points = n => (100 * n).toFixed(1), CLOSE = 'tokens lie within 5% of a limit, or a session without a total leaves them open, and that decides the row.';
function show({ builds, pair, decision }, night) {
  const text = ['# Verdict after ' + (night === 1 ? 'night one' : 'both nights'), '', 'Each build against the page, on the same projects.', ''];
  for (const [arm, b] of Object.entries(builds)) {
    const cost = under(b, 1.5), price = { true: 'It earns its cost.', false: "It uses more than 1.5 times the page's tokens.", null: 'Whether it earns its cost is not settled: its tokens lie within 5% of 1.5 times, or a session without a total leaves that open.' }[cost];
    text.push(`**${arm === DEV ? 'Dev' : 'The candidate'} (${arm}): ${VERDICTS[b.verdict]}.**${b.close ? ' Its ' + CLOSE : ''}${b.verdict === 'gain' ? ' ' + price : ''}${b.verdict === 'open' && night === 1 ? ' Run night two for this build.' : ''}`,
      `- Finished work: ${points(b.mean)} points more than the page over ${b.n} projects. ${NIGHTS[b.night].range}% range ${points(b.low)} to ${points(b.high)}.`,
      `- Jobs with a serious fault: ${b.faulty}, and ${b.other} with the page.`, `- Tokens: ${b.ratio.toFixed(2)} times the page's.${b.guessed ? ` This is an estimate. ${b.guessed} sessions gave no total, so it lies between ${b.least.toFixed(2)} and ${b.most.toFixed(2)}.` : ''}`, '');
  }
  text.push(`The candidate against dev, over ${pair.n} projects: ${points(pair.mean)} points of finished work, ${pair.faulty} faulty jobs against ${pair.other}, ${pair.ratio.toFixed(2)} times the tokens.`, '',
    'Decision: ' + DECISIONS[decision.row] + (decision.close ? ' Here ' + CLOSE : ''));
  return text.join('\n');
}

if (require.main === module) {
  try {
    const { values: { night }, positionals } = parseArgs({ allowPositionals: true, options: { night: { type: 'string' } } });
    if (!positionals.length || !night) throw Error('Usage: node tools/discern/verdict.cjs <campaign> --night 1\n       node tools/discern/verdict.cjs <campaign of night one> <campaign of night two> --night 2');
    console.log(show(verdict(positionals.map(name => path.join(__dirname, '../../private/discern/campaigns', name)), Number(night)), Number(night)));
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
module.exports = { DECISIONS, VERDICTS, compare, decide, judge, show, verdict };
