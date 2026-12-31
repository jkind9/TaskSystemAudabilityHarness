'use strict';
// The first run, one command for each step: 14 jobs and one reopened session, all under one token cap. Dev goes first on
// each kind of job, alone, and is inspected. The Sonnet jobs come last. The same cap and budget name serve the readers.
// Usage: node tools/discern/first-run.cjs [<step>] [--candidate <commit>] [--cap 100] [--dry]
// Without a step it shows them all and starts nothing.
const { parseArgs } = require('node:util');

const { DEV, CANDIDATE } = require('./sides.cjs');
const BUDGET = 'first';
/**
 * `sides` are the letters of the design: A stock, B the page, C dev, D the candidate. When the cap runs short, the last one
 * waits. So the order of A, B and D moves on with each kind of job, and each of them is last once.
 */
const STEPS = [
  { job: 'shop', sides: 'C' }, { job: 'bakery', sides: 'C' }, { job: 'small', sides: 'C' },
  { job: 'shop', sides: 'ABD' }, { job: 'bakery', sides: 'BDA' }, { job: 'bakery', sides: 'A', reopen: true }, { job: 'small', sides: 'DAB' },
  { job: 'shop', sides: 'C', model: 'sonnet' }, { job: 'shop', sides: 'B', model: 'sonnet' },
].map((step, i) => ({ model: 'haiku', ...step, n: i + 1 }));
const NAMES = { A: 'stock without rules', B: 'the page', C: 'dev', D: 'the candidate' };
// The design's estimate for the reopened session, and for the readers and follow-ups that share the cap.
const REOPENED = 2e6, AFTER = 9e6;
const nameOf = ({ job, model }) => `first-${job}` + (model === 'sonnet' ? '-sonnet' : '');
const label = step => step.sides.split('').map(side => `${side} ${step.job}${step.model === 'sonnet' ? ' sonnet' : ''}${step.reopen ? ' reopened' : ''}`);

/** Replays the runner's rule one job at a time: a job starts only if its whole reservation fits. `use` gives what each spends. */
function replay(cap, jobs, reserve, use) {
  const held = [];
  let spent = 0;
  for (const step of STEPS) for (const name of label(step)) {
    // Of a reopened job, the first session is paid for already.
    const job = step.reopen ? { ceiling: jobs[step.job].ceiling - jobs[step.job].expect + REOPENED, expect: REOPENED } : jobs[step.job];
    if (reserve(job.ceiling) > cap - spent) held.push(name);
    else spent += use(job);
  }
  return { spent, held };
}
const count = STEPS.flatMap(label).length;

function forecast(cap, jobs, reserve) {
  const say = (name, use) => {
    const { spent, held } = replay(cap, jobs, reserve, use);
    return `${name}: ${count - held.length} of ${count} start and use ${(spent / 1e6).toFixed(1)} million` + (held.length ? `. Held back: ${held.join(', ')}` : '');
  };
  let factor = 1;
  while (factor < 5 && !replay(cap, jobs, reserve, job => job.expect * (factor + .01)).held.length) factor += .01;
  const left = cap - replay(cap, jobs, reserve, job => job.expect).spent;
  return [say("At the design's estimates", job => job.expect), say('If every job used all it reserved', job => reserve(job.ceiling)),
    `All ${count} fit while jobs use up to ${factor.toFixed(2)} times the estimates. ${(left / 1e6).toFixed(1)} million would be left for readers and follow-ups, which need about ${AFTER / 1e6}`];
}

/** One step as the runner's own command. Its campaign holds every side of the job, in the order in which they start. */
function options(step, { cap, candidate }) {
  const last = STEPS.find(s => nameOf(s) === nameOf(step) && !s.reopen && s.sides !== 'C').sides, arms = [DEV, ...last.split('').map(side => ({ A: 'stock', B: 'page', D: candidate })[side])];
  return { jobs: step.job, arms: arms.join(','), model: step.model, cap, name: nameOf(step), budget: BUDGET, passes: '1', width: '3', client: 'claude' };
}

async function start(n, o, { team = require('./team.cjs'), more = {} } = {}) {
  const step = STEPS[n - 1];
  if (!step) throw Error(`There are ${STEPS.length} steps`);
  if (step.reopen) return team.resume(nameOf(step), { dry: o.dry, ...more });
  // The first step of a job runs dev alone. The runner does that by itself until dev has finished.
  return team.run({ ...options(step, o), dry: o.dry, ...(step.sides === 'C' && { first: DEV }) }, more);
}

if (require.main === module) {
  const text = { type: 'string' }, { values: o, positionals: [n] } = parseArgs({ allowPositionals: true, options: { candidate: { ...text, default: CANDIDATE }, cap: { ...text, default: '100' }, dry: { type: 'boolean' } } });
  const team = require('./team.cjs'), worker = require('./worker.cjs');
  Promise.resolve().then(async () => {
    if (n && !o.dry) return start(Number(n), o, { team });
    for (const step of n ? [STEPS[n - 1]] : STEPS) {
      console.log(`\nStep ${step.n}: ${step.sides.split('').map(side => NAMES[side]).join(', ')} on the ${step.job} job${step.model === 'sonnet' ? ', Sonnet' : ''}${step.reopen ? ', its cut chat reopened' : ''}. Run: node tools/discern/first-run.cjs ${step.n}${o.candidate === CANDIDATE ? '' : ' --candidate ' + o.candidate} --cap ${o.cap}`);
      if (n) await start(step.n, { ...o, dry: true }, { team }).catch(error => console.log('It cannot start yet: ' + error.message));
    }
    console.log('\n' + forecast(Number(o.cap) * 1e6, team.JOBS, worker.reserve).join('.\n') + '.');
    return null;
  }).then(result => { if (result?.stop) throw Error('Stopped early: ' + result.stop); }).catch(e => { console.error(e.message); process.exitCode = 1; });
}
module.exports = { STEPS, count, forecast, options, replay, start };
