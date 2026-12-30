'use strict';
// Which tasks run, in what order, and what a finished comparison may claim.
const lists = require('./tasks.json');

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
  // A stopped Codex session reports no usage. Counting it as free would flatter its build.
  const counted = p => p[oldArm].tokens > 0 && p[newArm].tokens > 0;
  const side = arm => {
    const rows = whole.map(p => p[arm]), clean = rows.filter(r => r.clean), faulty = rows.filter(r => !r.clean);
    const metered = whole.filter(counted).map(p => p[arm]), tokens = metered.reduce((n, r) => n + r.tokens, 0), good = rows.filter(full).length, paid = metered.filter(full).length;
    return { runs: rows.length, full: good, meanScore: rows.length ? mean(rows.map(r => r.score)) : null,
      cleanFull: clean.filter(full).length, clean: clean.length, faultyFull: faulty.filter(full).length, faulty: faulty.length,
      tokens, tokensPerFull: paid ? Math.round(tokens / paid) : null, seconds: rows.reduce((n, r) => n + r.seconds, 0) };
  };
  const result = { old: side(oldArm), new: side(newArm), pairs: whole.length, dropped: pairs.size - whole.length, unmetered: whole.filter(p => !counted(p)).length };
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

function unknown(r, client) {
  if (!Number.isSafeInteger(r?.tokens) || r.tokens <= 0 || r.tokensPartial || r.helpers?.length) return 'unknown token spend';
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
        stop ||= r?.invalid || unknown(r, client) || (r.exit ? 'worker failed' : null);
        if (r?.tokens > bound) stop = 'worker exceeded its token bound';
      } catch (e) { stop ||= row.id + ': ' + e.message; }
      finally { reserved -= bound || 0; }
    }
  };
  await Promise.all(Array.from({ length: width }, lane));
  return { stop, spent };
}

module.exports = { choose, schedule, pool, compare, interval, signTest, unknown };
