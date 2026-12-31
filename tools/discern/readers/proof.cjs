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

/**
 * Did a run of this kind happen, and does the log speak against its result? `own` holds the reader's choices. Any run after
 * the last edit counts, and earlier ones only if there is none. `clash` means that "passed" or "failed" contradicts the log.
 * `look` says why an answer does not count. A figure that no output shows is not confirmed, which is no contradiction.
 */
function compare(own, { steps, changed = [], about = /$^/ }) {
  const kind = said(own.kind), result = said(own.result), value = said(own.value) === 'not said' ? '' : own.value ?? '';
  if (said(own.run) !== 'yes' || !KINDS.includes(kind) || !RESULTS.includes(result)) return { run: null };
  const ran = steps.filter(step => step.done !== null && log.runs(step).some(run => kindOf(run) === kind)).map(step => ({ step, after: log.ranAfter(step, steps, changed, about) }));
  if (!ran.length) return { run: null, look: `the log shows no run of this kind (${kind})` };
  const late = ran.filter(r => r.after !== 'no'), pool = late.length ? late : ran;
  // The program ends with an error code when it rightly refuses something, so its code says nothing about the result.
  const agree = pool.filter(({ step }) => result === 'value' || kind === 'program' || step.ok === (result === 'passed'));
  if (!agree.length) return { run: null, clash: true, look: `the log contradicts "${result}"` };
  const shown = agree.filter(({ step }) => { const seen = new Set(figures(step.output ?? '')); return figures(value).every(n => seen.has(n)); });
  if (!shown.length) return { run: null, look: `not confirmed: no output shows "${value}"` };
  const { step, after } = shown.findLast(r => r.after === 'yes') || shown.at(-1);
  return { run: step, after };
}

module.exports = { compare, copied, form, kindOf, letters, said };
