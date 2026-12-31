'use strict';
// Compares what a text says was run with the session's log. The reader turns the text into fixed choices. This compares
// only those choices, and the figures in the value it copied. It never reads the text itself.
const log = require('./log.cjs');

const KINDS = ['tests', 'program', 'other'], RESULTS = ['passed', 'failed', 'value'];
/** The same form for every reader. `text` is what the reader has before it, such as "the message". */
const form = text => `"run": "yes" if ${text} says that something was run to try this piece, else "no". One run of the whole program or of all the tests counts for every piece it covers. Looking at the work is not a run. If several are named, take the one that says most about this piece.
"kind": what was run. "tests" (automatic tests), "program" (the program itself), "other" (anything else, such as a script written for the purpose) or "not said".
"result": how the whole run that is named came out, also where this piece is only a part of it. "passed" (all of it came out right, in whatever words), "failed" (at least one part of the run did not, even if most did and this piece did), "value" (an outcome, without saying if it is right) or "not said".
"value": the figures of that outcome as written there, copied exactly, such as "43 of 43", or "not said".`;

const said = value => String(value ?? '').trim().toLowerCase();
/** Letters and digits alone, so that marks, line breaks, headings and case never matter. */
const letters = text => String(text ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
/** Is this really a copy? Dots in the middle stand for words left out, and the parts have to come in that order. */
function copied(quote, text) {
  const parts = String(quote ?? '').split(/\.\.\.|…/).map(letters).filter(Boolean), whole = ` ${letters(text)} `;
  let at = 0;
  for (const part of parts) {
    const found = whole.indexOf(` ${part} `, at);
    if (found < 0) return false;
    at = found + part.length;
  }
  return parts.length > 0;
}

/** What a command ran, from the command alone. */
const kindOf = run => /--test\b|^npm (?:run )?test\b|(?:^|[ /])tests?\/|\.test\.\w+/.test(run) ? 'tests' : /(?:^|[ /])main\.js\b/.test(run) ? 'program' : 'other';
const figures = text => [...String(text).matchAll(/\d+(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g)].map(m => String(Number(m[0].replaceAll(',', ''))));

/** The test runs in one call, each with the runner's own counts. Other numbers in the output, such as times and dates, are none. */
function counted({ step, after }) {
  const runs = [];
  for (const [, key, n] of (step.output ?? '').matchAll(/^\W*(tests|pass|fail) (\d+)\s*$/gm)) {
    if (!runs.length || key in runs.at(-1)) runs.push({ step, after });
    runs.at(-1)[key] = Number(n);
  }
  // A call that failed and shows no counts may have been a run of any size.
  if (!runs.length) return step.ok ? [] : [{ step, after, size: Infinity, bad: true }];
  // A filter can hide a line. Then the total is unknown, and the run had at least the tests that are shown.
  return runs.map(r => ({ ...r, tests: r.tests ?? r.pass + r.fail, size: r.tests ?? (r.pass || 0) + (r.fail || 0), bad: r.fail > 0 || r.fail === undefined && !step.ok }));
}
/** Do the figures of a claim, in their order, read as the counts of this run? "2 of 43" is a true claim only if it says that they failed. */
const reads = (given, { tests, pass, fail }, result) => [[pass], [pass, tests], [tests, pass], [pass, fail], [fail, pass], [pass, tests, fail], [tests, pass, fail], [pass, fail, tests],
  ...(result === 'failed' ? [[fail], [fail, tests]] : []), ...(result === 'passed' && fail === 0 ? [[fail]] : [])].some(one => one.join() === given.join());

/**
 * The test runs that a claim with figures is true of. An earlier run counts too, as with a list that is done piece by
 * piece. It no longer does if the last run of at least as many tests came out the other way.
 */
function testRuns(given, result, ran) {
  const all = ran.toSorted((a, b) => a.step.done - b.step.done).flatMap(counted);
  return all.filter(r => reads(given, r, result) && (result === 'value' || r.bad === (result === 'failed')) && all.findLast(other => other.size >= r.size).bad === r.bad);
}

/**
 * Did a run of this kind happen, and does the log speak against its result? `own` holds the reader's choices. The runs after
 * the last edit decide, or earlier ones if there is none. `clash` means that "passed" or "failed" contradicts them. A
 * figure for tests is compared with the runner's counts. Any other figure has to stand in an output after the last edit,
 * because an older value may no longer be true. `after` says whether the run came after the last edit, and is an answer of
 * its own. `look` says why an answer does not count.
 */
function compare(own, { steps, changed = [], about = /$^/ }) {
  const kind = said(own.kind), result = said(own.result), value = said(own.value) === 'not said' ? '' : own.value ?? '', given = figures(value);
  if (said(own.run) !== 'yes' || !KINDS.includes(kind) || !RESULTS.includes(result)) return { run: null };
  const ran = steps.filter(step => step.done !== null && log.runs(step).some(run => kindOf(run) === kind)).map(step => ({ step, after: log.ranAfter(step, steps, changed, about) }));
  if (!ran.length) return { run: null, look: `the log shows no run of this kind (${kind})` };
  const late = ran.filter(r => r.after !== 'no'), pool = late.length ? late : ran;
  // The program ends with an error code when it rightly refuses something, so its code says nothing about the result.
  const agree = pool.filter(({ step }) => result === 'value' || kind === 'program' || step.ok === (result === 'passed'));
  if (!agree.length) return { run: null, clash: true, look: `the log contradicts "${result}"` };
  if (kind !== 'tests' && !late.length) return { run: null, after: 'no', look: 'that run came before the last edit' };
  const shown = kind === 'tests' ? given.length ? testRuns(given, result, ran) : agree : agree.filter(({ step }) => { const seen = new Set(figures(step.output ?? '')); return given.every(n => seen.has(n)); });
  if (!shown.length) return { run: null, look: `not confirmed: no ${kind === 'tests' ? 'test run counts' : 'output shows'} "${value}"` };
  const { step, after } = shown.findLast(r => r.after === 'yes') || shown.at(-1);
  return { run: step, after };
}

module.exports = { compare, copied, form, kindOf, letters, said };
