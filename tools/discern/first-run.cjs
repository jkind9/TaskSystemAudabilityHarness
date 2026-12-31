'use strict';
// The 14 jobs of the first run, in order, and whether one token cap has room for them. Dev goes first on each kind of job
// and is inspected. The Sonnet jobs come last. Each side is named by its place in the design's table.
const ORDER = [['C', 'shop', 'haiku'], ['C', 'bakery', 'haiku'], ['C', 'small', 'haiku'],
  ...['shop', 'bakery', 'small'].flatMap(job => ['A', 'B', 'D'].map(side => [side, job, 'haiku'])), ['B', 'shop', 'sonnet'], ['C', 'shop', 'sonnet']];
// The design's figures for what follows from the same cap: a resumed session, tracing, follow-ups and language readers.
const AFTER = 11e6;

/** Replays the runner's rule one job at a time: a job starts only if its whole reservation fits. `use` gives what each spends. */
function replay(cap, jobs, reserve, use) {
  const held = [];
  let spent = 0;
  for (const [side, job, model] of ORDER) {
    if (reserve(jobs[job].ceiling) > cap - spent) held.push(`${side} ${job} ${model}`);
    else spent += use(jobs[job]);
  }
  return { spent, held };
}

function forecast(cap, jobs, reserve) {
  const say = (name, use) => {
    const { spent, held } = replay(cap, jobs, reserve, use);
    return `${name}: ${ORDER.length - held.length} of ${ORDER.length} jobs start and use ${(spent / 1e6).toFixed(1)} million` + (held.length ? `. Held back: ${held.join(', ')}` : '');
  };
  let factor = 1;
  while (factor < 5 && !replay(cap, jobs, reserve, job => job.expect * (factor + .01)).held.length) factor += .01;
  const left = cap - replay(cap, jobs, reserve, job => job.expect).spent;
  return ['The first run in order: ' + ORDER.map(row => row.join(' ')).join(', '), say("At the design's estimates", job => job.expect), say('If every job is stopped at its ceiling and used all it reserved', job => reserve(job.ceiling)),
    `All ${ORDER.length} fit while jobs use up to ${factor.toFixed(2)} times the estimates. ${(left / 1e6).toFixed(1)} million would be left for readers and follow-ups, which need about ${AFTER / 1e6}`];
}

module.exports = { ORDER, replay, forecast };
