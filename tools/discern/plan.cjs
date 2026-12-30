'use strict';
// Which tasks run, in what order, and what a finished comparison may claim.
const lists = require('./tasks.json');
const { comparable, FULL } = require('./company.cjs');

function choose(mode, index) {
  const byId = new Map(index.map(t => [t.id, t]));
  const tasks = mode === 'quick' ? lists.quick.map(id => byId.get(id)) : index.filter(t => t.pool === 'practice');
  if (!tasks.length || tasks.includes(undefined)) throw Error('index.json lacks tasks for ' + mode + '. Run prepare.py.');
  return tasks;
}

/** Every arm gets each task side by side, and they take turns going first, so load and time of day hit both alike. */
function schedule(tasks, arms, passes) {
  const rows = [];
  for (let pass = 1; pass <= passes; pass++) {
    tasks.forEach((task, i) => {
      const first = (i + pass - 1) % arms.length, order = [...arms.slice(first), ...arms.slice(0, first)];
      for (const arm of order) rows.push({ id: [arm, task.id.replaceAll('/', '-'), pass].join('.'), task: task.id, arm, pass });
    });
  }
  return rows;
}

const mean = values => values.reduce((a, b) => a + b, 0) / values.length;

/** A repeatable random stream, so the same results always give the same interval. */
function random(seed) {
  return () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/** 95% interval for the mean difference, resampling whole tasks so repeats of one task stay together. */
function interval(groups, draws = 10000) {
  const next = random(1), means = [];
  for (let i = 0; i < draws; i++) {
    means.push(mean(groups.map(() => groups[Math.floor(next() * groups.length)]).flat()));
  }
  means.sort((a, b) => a - b);
  return [means[Math.floor(draws * .025)], means[Math.ceil(draws * .975) - 1]];
}

/** Exact two-sided sign test: how often chance alone would split the changed tasks at least this unevenly. */
function signTest(groups) {
  const net = groups.map(g => Math.sign(g.reduce((a, b) => a + b, 0))).filter(Boolean), n = net.length;
  const least = Math.min(net.filter(s => s > 0).length, net.filter(s => s < 0).length);
  let ways = 1, sum = 0;
  for (let k = 0; k <= least; k++) { sum += ways; ways = ways * (n - k) / (k + 1); }
  return Math.min(1, 2 * sum / 2 ** n);
}

/**
 * Compares two builds pair by pair. A pair is one task and pass that both builds ran. A run without a usable
 * answer scores 0. A run the service or this controller stopped is not a result: its pair is left out and counted.
 */
function compare(runs, [oldArm, newArm], mode) {
  const pairs = new Map();
  for (const run of runs) {
    const key = run.task + '#' + run.pass;
    pairs.set(key, { ...pairs.get(key), [run.arm]: run });
  }
  const whole = [...pairs.values()].filter(p => [p[oldArm], p[newArm]].every(r => r && !r.invalid));
  const full = run => Number(run.score >= 3);
  // A stopped Codex session reports no usage. Counting it as free would flatter its build. An estimate errs high.
  const some = p => p[oldArm].tokens > 0 && p[newArm].tokens > 0, guessed = p => some(p) && Boolean(p[oldArm].estimated || p[newArm].estimated);
  const evenly = comparable(runs), clocked = whole.filter(p => evenly(p[oldArm]) && evenly(p[newArm]));
  const counted = p => some(p) && !guessed(p), all = arm => whole.filter(some).reduce((n, p) => n + p[arm].tokens, 0);
  const side = arm => {
    const rows = whole.map(p => p[arm]), clean = rows.filter(r => r.clean), faulty = rows.filter(r => !r.clean);
    const metered = whole.filter(counted).map(p => p[arm]), tokens = metered.reduce((n, r) => n + r.tokens, 0), good = rows.filter(full).length, paid = metered.filter(full).length;
    return { runs: rows.length, full: good, meanScore: rows.length ? mean(rows.map(r => r.score)) : null,
      cleanFull: clean.filter(full).length, clean: clean.length, faultyFull: faulty.filter(full).length, faulty: faulty.length,
      tokens, tokensPerFull: paid ? Math.round(tokens / paid) : null, minutes: clocked.length ? mean(clocked.map(p => p[arm].seconds)) / 60 : null };
  };
  const result = { old: side(oldArm), new: side(newArm), pairs: whole.length, dropped: pairs.size - whole.length, unmetered: whole.filter(p => !some(p)).length, estimated: whole.filter(guessed).length };
  if (!whole.length) return { ...result, verdict: 'no complete pairs' };
  const groups = (pick, keep = () => true) => {
    const tasks = new Map();
    for (const p of whole) if (keep(p[oldArm])) tasks.set(p[oldArm].task, [...(tasks.get(p[oldArm].task) || []), pick(p[newArm]) - pick(p[oldArm])]);
    return [...tasks.values()];
  };
  const gain = groups(full), clean = groups(r => r.score, r => r.clean);
  result.gain = mean(gain.flat());
  result.gainInterval = interval(gain);
  result.chance = signTest(gain);
  result.scoreGain = mean(groups(r => r.score).flat());
  result.scoreChance = signTest(groups(r => r.score));
  result.cleanChange = clean.length ? mean(clean.flat()) : null;
  result.differ = whole.filter(p => p[oldArm].score !== p[newArm].score).length / whole.length;
  result.tokenRatio = result.new.tokens / result.old.tokens;
  result.tokenRatioAll = all(newArm) / all(oldArm);
  result.verdict = verdict(result, mode);
  return result;
}

function verdict(r, mode) {
  // Nine tasks cannot show that a build is better. Quick may only stop a build that looks broken.
  if (mode === 'quick') return r.gain <= -lists.rule.quickStop ? 'stop: the new build looks worse' : 'no sign of breakage: run long to decide';
  // With few changed tasks the interval is too narrow, so the exact test must agree.
  const real = r.chance <= lists.rule.chance;
  if (real && r.gainInterval[1] < 0) return 'reject: worse';
  const cost = r.new.tokensPerFull && r.old.tokensPerFull ? r.new.tokensPerFull / r.old.tokensPerFull : Infinity;
  if (real && r.gain >= lists.rule.gain && r.gainInterval[0] > 0 && r.cleanChange >= -lists.rule.cleanDrop && cost <= lists.rule.tokens) return 'better';
  return 'inconclusive';
}

/** The runs of tasks that every set-up finished validly. A task that one side lacks says nothing about the others. */
function complete(rows, arms) {
  const has = (r, arm) => rows.some(x => x.arm === arm && x.task === r.task && x.pass === r.pass && !x.invalid);
  return rows.filter(r => arms.every(arm => has(r, arm)));
}

/** Why some sessions have not started. `status` is what the last command left behind. */
function waiting(missing, status) {
  if (!missing.length) return [];
  const why = status?.stop ? `Not started, because the campaign stopped (${status.stop}): ` : status?.first ? 'Still waiting. Repeat the command without `--first` to start them: '
    : 'Not started. They are waiting, the cap had no room or the campaign stopped: ';
  return ['', why + missing.map(r => r.id).join(', ') + '.'];
}

/** One line per measure, one column per set-up. It counts every session that started and names no winner. A dash means the log does not say. */
function sides(rows, arms, planned, status) {
  const own = arm => rows.filter(r => r.arm === arm), valid = arm => own(arm).filter(r => !r.invalid), sum = (list, f) => list.reduce((n, r) => n + f(r), 0);
  const known = (list, key, f) => list.length && list.every(r => r[key] !== undefined && r[key] !== null) ? f(list) : '-';
  const line = (label, f) => '| ' + [label, ...arms.map(f)].join(' | ') + ' |', per = (list, f, digits) => list.length ? (sum(list, f) / list.length).toFixed(digits) : '-';
  const tokens = list => sum(list, r => r.tokens || 0), full = list => list.filter(r => r.full).length;
  const evenly = comparable(rows), uneven = rows.filter(r => !evenly(r));
  const paired = complete(rows, arms), clocked = complete(rows.filter(evenly), arms), both = arm => paired.filter(r => r.arm === arm), missing = planned.filter(p => !rows.some(r => r.id === p.id));
  // Only tasks that every side finished validly. An estimate errs high, so the ratio is shown without and with those pairs.
  const ratio = keep => arm => {
    const pairs = both(arm).map(r => [both(arms[0]).find(b => b.task === r.task && b.pass === r.pass), r]).filter(([b, r]) => b?.tokens > 0 && r.tokens > 0 && keep(b, r));
    return pairs.length ? (sum(pairs, ([, r]) => r.tokens) / sum(pairs, ([b]) => b.tokens)).toFixed(2) + ' (' + pairs.length + ')' : '-';
  };
  const listed = pairs => rows.flatMap(r => pairs.flatMap(([what, key]) => (r[key] || []).map(text => `- ${r.id}, ${what}: \`${text.replace(/[`\s]+/g, ' ')}\``)));
  const flags = listed([['possible web lookup', 'web'], ["graders' answers named", 'answers']]), packages = listed([['package', 'packages']]);
  return ['## Every session', '', '| | ' + arms.join(' | ') + ' |', '|---|' + '---:|'.repeat(arms.length),
    line('Sessions started, of planned', a => own(a).length + ' of ' + planned.filter(r => r.arm === a).length),
    line('Refused by the service or void', a => own(a).length - valid(a).length),
    line('Mean score, percent', a => per(valid(a), r => 100 * r.part, 0)),
    line('Full marks', a => full(valid(a)) + ' of ' + valid(a).length),
    line('Paired tasks, valid on every side', a => both(a).length),
    line('...their mean score, percent', a => per(both(a), r => 100 * r.part, 0)),
    line('...their full marks', a => full(both(a)) + ' of ' + both(a).length),
    line('...their mean minutes, with equal company', a => per(clocked.filter(r => r.arm === a), r => r.seconds / 60, 1)),
    line('Raw tokens, millions', a => (tokens(own(a)) / 1e6).toFixed(2)),
    line('...sessions with an incomplete count', a => own(a).filter(r => r.tokensPartial || !(r.tokens > 0)).length),
    line('...sessions partly estimated', a => own(a).filter(r => r.estimated).length),
    line(`Tokens against ${arms[0]}, without estimates (pairs)`, ratio((b, r) => !b.estimated && !r.estimated)),
    line(`Tokens against ${arms[0]}, all (pairs)`, ratio(() => true)),
    line('Tokens per full mark, millions', a => full(valid(a)) ? (tokens(own(a)) / 1e6 / full(valid(a))).toFixed(2) : '-'),
    line('Mean minutes, with equal company (sessions)', a => { const list = valid(a).filter(evenly); return list.length ? per(list, r => r.seconds / 60, 1) + ' (' + list.length + ')' : '-'; }),
    line('Mean turns', a => known(valid(a), 'turns', list => per(list, r => r.turns, 1))),
    line('Timed out', a => own(a).filter(r => r.late && !r.over).length),
    line('Reached the token ceiling', a => own(a).filter(r => r.over).length),
    line('Stopped by the dollar limit', a => known(own(a).filter(r => !r.late), 'ended', list => list.filter(r => r.ended === 'error_max_budget_usd').length)),
    line('Refused tool calls', a => known(own(a), 'refused', list => sum(list, r => r.refused))),
    line('Times `finish` refused to close', a => known(own(a), 'finishRefused', list => sum(list, r => r.finishRefused))),
    line('Sessions that fetched a package', a => known(own(a), 'packages', list => list.filter(r => r.packages.length).length)),
    line('Sessions with a possible web lookup', a => known(own(a), 'web', list => list.filter(r => r.web.length).length)),
    line("Sessions naming the graders' answers", a => known(own(a), 'answers', list => list.filter(r => r.answers.length).length)),
    ...(uneven.length ? ['', `Not timed, because fewer others ran beside them for over ${Math.round(100 - 100 * FULL)}% of their time: ` + uneven.map(r => r.id).join(', ') + '.'] : []),
    ...(rows.some(r => !r.company) ? ['', 'Some logs do not say how many sessions ran beside them. Their minutes are counted, but may not compare.'] : []), ...waiting(missing, status),
    ...(flags.length ? ['', 'Read each of these before using its score:', '', ...flags] : []), ...(packages.length ? ['', 'Packages fetched. These are not lookups:', '', ...packages] : []), ''];
}

function unknown(r, client) {
  if (!Number.isSafeInteger(r?.tokens) || r.tokens <= 0 || r.tokensPartial || r.helpers?.length) return 'unknown token spend';
  // The controller stopped this session and charged the high end of what the client did not report.
  if (r.late && r.estimated) return null;
  if (client && (r.tokensPartial !== false || !Number.isInteger(r.exit))) return 'incomplete receipt';
  if (client === 'claude' && !(Number.isFinite(r.usd) && r.usd > 0)) return 'unknown USD spend';
  return null;
}

/** A bounded worker reserves its maximum before launch. Historical analysis stops at completed spend. */
async function pool(waiting, width, work, cap = Infinity, spent = 0, { bound, delay, client } = {}) {
  let stop = null, reserved = 0;
  if (!Number.isSafeInteger(spent) || spent < 0) return { stop: 'unknown prior spend', spent: null };
  if (bound !== undefined && !(Number.isSafeInteger(bound) && bound > 0)) return { stop: 'no verified token bound', spent };
  const lane = async () => {
    while (waiting.length && !stop) {
      if (spent >= cap) { stop = 'token cap reached'; break; }
      // A busy lane can try again when it releases its reservation.
      if (bound > cap - spent - reserved) {
        if (!reserved) stop = 'insufficient token allowance';
        break;
      }
      let pause;
      try { pause = delay?.(); } catch (error) { stop = error.message; break; }
      if (pause) { await pause; continue; }
      const row = waiting.shift();
      reserved += bound || 0;
      try {
        const r = await work(row);
        if (Number.isSafeInteger(r?.tokens) && r.tokens > 0) spent += r.tokens;
        stop ||= r?.invalid || unknown(r, client) || (r.exit && !r.late ? 'worker failed' : null);
        // A session past its reservation was stopped at its ceiling. Its charge already leaves less room for the rest.
        if (r?.tokens > bound && !r.over) stop = 'worker exceeded its token bound';
      } catch (e) { stop ||= row.id + ': ' + e.message; }
      finally { reserved -= bound || 0; }
    }
  };
  await Promise.all(Array.from({ length: width }, lane));
  return { stop, spent };
}

module.exports = { complete, sides, choose, schedule, pool, compare, interval, signTest, unknown };
