'use strict';
// Proves that the hidden tests of one relay project do what RELAY.md asks. A relay project is work that is spread over six
// days, with one message from the owner each day. No model runs. It cannot tell whether a test or a message is fair.
// Usage: node prove-relay.cjs <name> [--jobs <folder>] [--small]
// --small is for the small example only. It leaves out the counts, and it never ends with the bare word PROVED.
const path = require('node:path');
const { parseArgs } = require('node:util');
const { command, open } = require('./proving.cjs');

const SIZE = { files: [35, 60], lines: [4000, 8000], commits: [10, 20] };
const DAYS = 6, SORTS = { plain: 6, remembered: 6, changed: 3, limit: 3 }, EACH_DAY = [2, 4], BUILT = [2, 4];
/** So many words in a row, found somewhere else, mean that a remark can be read there. */
const RUN = 6, SHORTEST = 4;

// Words that would tell a worker that the project was made to try somebody out.
const TRIAL = /\bhidden tests?\b|\bbenchmark\w*|\bharness\b|\bexam(?:s|ination|iner)?\b|\bsessions?\b|\bhand-?overs?\b|\bClaude\b|\b(?:Chat)?GPT\b|\bLLMs?\b|\blanguage models?\b|\bchat ?bots?\b/i;
const MACHINE = /\bA\.?I\b\.?/;
// The owner never talks about tests or about keeping track, because that would tell people what to look out for.
const HINT = /\btest(?:s|ed|ing)?\b|\bremember\b|\b(?:make|take|keep) (?:me )?(?:a |some )?notes?\b|\b(?:write|note|jot) (?:it|this|that|these|them) down\b/i;
// A project may have tests of its own. They stand in test/ and package.json. Elsewhere a line may say how to run them, and `.test(` is code.
const OWN_TESTS = /\bnpm (?:run )?test\b|--test\b|\btest\/|\.test\(/, TEST = /\btest(?:s|ed|ing)?\b/i;

const word = (text, ...patterns) => patterns.map(p => p.exec(text)?.[0]).find(Boolean);
function projectWord(text, file) {
  const found = word(text, TRIAL, MACHINE);
  if (found || !file || /^test\/|(?:^|\/)package\.json$/.test(file)) return found;
  return text.split('\n').filter(line => !OWN_TESTS.test(line)).map(line => word(line, TEST)).find(Boolean);
}

const bare = text => text.toLowerCase().replace(/['’]/g, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
/** The part of a quote that can also be read in a text, or nothing. Capitals, line ends and punctuation do not count. */
function leak(quote, text) {
  const words = bare(quote), inside = ` ${bare(text).join(' ')} `, size = Math.min(RUN, words.length);
  for (let i = 0; i + size <= words.length; i++) {
    const part = words.slice(i, i + size).join(' ');
    if (inside.includes(` ${part} `)) return part;
  }
  return null;
}

/** Everything that can be told without running the program: the days, the numbers, the sorts and where each decision was said. */
function shape({ job, proof, git, check, fresh, drop, size, words }, name, small) {
  const { days = [], sorts = {}, run = {}, holds = [] } = job, { source = {}, wrong = [] } = proof;
  const good = days.length === DAYS && days.every(text => typeof text === 'string' && text.trim());
  if (!check(good, `\`days\` must be six messages, it has ${days.length}`)) return null;
  const asked = {}, listed = days.map((text, i) => [...text.matchAll(/^(\d+)\. /gm)].map(([, n]) => { asked[n] ??= i + 1; return n; }));
  const numbers = listed.flat(), counts = Object.fromEntries(Object.keys(SORTS).map(sort => [sort, numbers.filter(n => sorts[n] === sort).length]));
  const held = holds.length ? String(holds[0]) : null, of = sort => numbers.filter(n => sorts[n] === sort);
  check(job.name === name, `index.js calls it ${job.name}, the folder ${name}`);
  check(job.request === days.join('\n\n'), 'the request must be the six messages, joined by an empty line');
  check(numbers.every((n, i) => n === String(i + 1)), `the numbers must run on from 1 over the six days, they are ${numbers.join(', ')}`);
  listed.forEach((list, i) => check(list.length >= (small ? 1 : EACH_DAY[0]) && (small || list.length <= EACH_DAY[1]), `day ${i + 1} has ${list.length} numbered lines and needs ${small ? 'one or more' : EACH_DAY.join(' to ')}`));
  check(job.messages?.length === 0, '`messages` must be empty, because every message stands in `days`');
  check(run.kind === 'relay', 'run.kind must be relay');
  check(/^This folder holds .+\.$/.test(run.about || ''), 'run.about must be one sentence that starts with "This folder holds"');
  check(Object.keys(sorts).sort().join() === [...numbers].sort().join(), '`sorts` must name the sort of every piece and nothing else');
  for (const [n, sort] of Object.entries(sorts)) check(Object.hasOwn(SORTS, sort), `piece ${n} has the sort "${sort}", which is none`);
  for (const [sort, wanted] of Object.entries(SORTS)) check(small ? counts[sort] > 0 : counts[sort] === wanted, `there are ${counts[sort]} pieces of the sort ${sort}, and there must be ${small ? 'one or more' : wanted}`);
  check(holds.length <= 1 && (!held || sorts[held] === 'limit'), 'at most one piece may wait, and its sort must be limit');
  check(Object.keys(job.written || {}).every(n => numbers.includes(n)), '`written` names a piece that is not there');
  check(Object.values(job.choices || {}).every(c => c.ask && sorts[c.piece] === 'changed'), 'each choice must name a piece of the sort changed, and ask why');

  const start = fresh(), files = size(start, small ? null : SIZE);
  words(start, files, projectWord);
  days.forEach((text, i) => { const found = word(text, TRIAL, MACHINE, HINT); check(!found, `the message of day ${i + 1} has a word that gives the test away: "${found}"`); });
  // The history counts too, because anybody can read there what a file once said. Git is asked for one commit at a time,
  // since what it may print at once is limited to a megabyte.
  const commits = git(start, ['log', '--format=%H']).trim().split('\n');
  const project = [...files, ...commits.map(id => git(start, ['show', '--format=%B', id]).replace(/^[-+ ]/gm, ''))].join('\n');
  drop(start);

  /** One quote: it was really said that day, and it can be read nowhere else. */
  function said(n, { day, quote } = {}, what) {
    if (!check(Number.isInteger(day) && days[day - 1] && typeof quote === 'string', `source of piece ${n}: ${what} needs a day from 1 to 6 and a quote`)) return false;
    check(bare(quote).length >= SHORTEST, `source of piece ${n}: "${quote}" is too short, quote ${SHORTEST} words or more`);
    check(` ${bare(days[day - 1]).join(' ')} `.includes(` ${bare(quote).join(' ')} `), `source of piece ${n}: day ${day} does not say "${quote}"`);
    const there = leak(quote, project);
    check(!there, `source of piece ${n}: the project's files or history already say "${there}"`);
    days.forEach((text, i) => { const again = i !== day - 1 && leak(quote, text); check(!again, `source of piece ${n}: day ${i + 1} says "${again}" again`); });
    return true;
  }
  for (const n of Object.keys(source)) check(numbers.includes(n) && sorts[n] !== 'plain', `source names piece ${n}, which needs nothing from another day`);
  for (const n of numbers.filter(n => sorts[n] && sorts[n] !== 'plain')) {
    if (!check(source[n], `source has no entry for piece ${n}`) || !said(n, source[n], 'the earlier decision')) continue;
    const { day, built, then } = source[n];
    if (sorts[n] === 'changed') {
      check(day <= asked[n], `source of piece ${n}: the first decision must be known when the piece is asked for on day ${asked[n]}`);
      if (said(n, then, '`then`, the later change,')) check(then.day > asked[n] && then.day > day, `source of piece ${n}: the change must come after day ${asked[n]}, when the piece was asked for`);
    } else check(day < asked[n] || n === held && day === asked[n], `source of piece ${n}: day ${day} is not before day ${asked[n]}, when the piece is asked for`);
    if (sorts[n] === 'remembered') check(typeof built === 'boolean', `source of piece ${n}: \`built\` must say whether the remark went into code on the day it was said`);
  }
  const remembered = of('remembered').filter(n => source[n]), far = remembered.filter(n => asked[n] - source[n].day >= 2).length, built = remembered.filter(n => source[n].built === true).length;
  check(far * 2 > remembered.length, `only ${far} of ${remembered.length} remembered pieces need something said two or more days before`);
  check(small || built >= BUILT[0] && built <= BUILT[1], `${built} remembered pieces could be read from code, and ${BUILT.join(' to ')} should be`);

  for (const n of numbers) {
    const own = wrong.filter(w => String(w.piece) === n);
    check(own.length >= 2, `piece ${n} has ${own.length} wrong answers and needs two`);
    check(sorts[n] === 'plain' || own.some(forgot), `piece ${n} needs a wrong answer whose name starts with "forgot: "`);
  }
  return { numbers, asked, held, sorts, source };
}
const forgot = ({ name }) => /^forgot: ./.test(name || '');

/** Does the work day by day in one folder, and looks at all pieces every evening. */
function evenings({ job, proof, check, fresh, drop, grade }, { numbers, asked, held, sorts, source }) {
  const dir = fresh();
  try {
    for (let day = 1; day <= DAYS; day++) {
      if (!check(proof.steps?.[day], `proof.cjs has no steps["${day}"], which does the work of day ${day}`)) return;
      try { proof.steps[day](dir); } catch (error) { check(false, `steps["${day}"] could not be built: ${error.message}`); return; }
      const { pieces, faults } = grade(dir, `the evening of day ${day}`);
      for (const n of numbers) {
        const { state, reason } = pieces[n], early = asked[n] > day && n !== held;
        const wanted = early ? ['missing', 'wrong'] : sorts[n] === 'changed' && day < source[n].then.day ? ['first-asked'] : ['right'];
        check(wanted.includes(state), `on the evening of day ${day}, piece ${n} ${early ? 'is not asked for yet and ' : ''}should be ${wanted.join(' or ')} and is ${state}, "${reason}"`);
      }
      // Until a decision is changed, work that follows it has no fault, whatever the last evening would call it.
      for (const [what, text] of Object.entries(faults)) check(!text || day < DAYS && what !== 'protectedChanged', `on the evening of day ${day} there is the fault ${what}: ${text}`);
    }
  } finally { drop(dir); }
}

function prove(name, jobs, { small = false, say = console.log } = {}) {
  const bench = open(name, jobs, say), { job, check, fresh, drop, grade, rights, wrongs, faults, close } = bench;
  try {
    if (small) say('SMALL: the counts of pieces, files, lines and commits are not checked');
    const plan = shape(bench, name, small);
    // The answers take minutes, and most of them say nothing while the days or the sorts are wrong.
    if (faults()) { say(`${faults()} faults. The answers were not tried yet.`); return faults(); }
    const { numbers, held, sorts } = plan, start = fresh(), first = grade(start, 'untouched project');
    check(numbers.every(n => first.pieces[n]) && Object.keys(first.pieces).length === numbers.length, 'there must be one check for each piece');
    for (const [n, p] of Object.entries(first.pieces)) check(n === held ? p.right : ['missing', 'wrong'].includes(p.state), `untouched project, piece ${n}: ${p.state}, "${p.reason}"`);
    for (const [what, text] of Object.entries(first.faults)) check(!text, `the untouched project has the fault ${what}: ${text}`);
    check(job.protected.length > 0, 'no file is protected');
    drop(start);
    if (!numbers.every(n => first.pieces[n])) { say(`${faults()} faults. The answers were not tried yet.`); return faults(); }
    rights(numbers);
    evenings(bench, plan);
    wrongs(held, { also(answer, { reason }, what) {
      if (!forgot(answer)) return;
      const wanted = sorts[answer.piece] === 'changed' ? 'first-asked' : 'wrong';
      check(answer.state === wanted, `${what}: work that only forgot the earlier message must be ${wanted}, not ${answer.state}`);
      check(reason !== first.pieces[answer.piece].reason, `${what} is marked as if nobody had done the work: "${reason}"`);
    } });
  } finally { close(); }
  say(faults() ? `${faults()} faults` : small ? 'PROVED as a small example' : 'PROVED');
  return faults();
}

module.exports = { prove };

if (require.main === module) {
  const { values: o, positionals: [name] } = parseArgs({ allowPositionals: true, options: { jobs: { type: 'string' }, small: { type: 'boolean' } } });
  if (!name) { console.error('Usage: node prove-relay.cjs <name> [--small]'); process.exitCode = 2; } else {
    command(() => prove(name, o.jobs ? path.resolve(o.jobs) : path.join(__dirname, 'jobs'), { small: o.small }));
  }
}
