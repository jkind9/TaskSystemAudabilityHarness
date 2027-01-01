'use strict';
// Compares what a text says was run with the session's log. The reader turns the text into fixed choices. This compares
// only those choices, and the figures in the value it copied. It never reads the text itself.
const path = require('node:path');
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

const COUNTS = /^\W*pass \d+\s*$/m;
/** A script of the worker's own, which may start the tests. Code given on the command line is none. */
const SCRIPT = /^(?:(?:node|python) [^-\s]\S*\.\w+|npm run |npx )/;
/** What a call ran, by kind. Who runs the tests through a script of their own ran tests too, if the runner's counts show it. */
const kindsOf = step => { const list = log.runs(step); return [...list.map(kindOf), ...(list.some(run => SCRIPT.test(run)) && COUNTS.test(step.saved ?? step.output ?? '') ? ['tests'] : [])]; };

/** The runner looks every 3 seconds and saves a copy only if something changed. So a change seen later than this was made after the call. */
const LOOK = 5000;
/** What a file gained in one saved copy, if that holds the counts. Of a file that only grows, it is the new end. JSON writes the end of a line as \n. */
function gained(dir, changed, i, file) {
  const plain = text => text.replace(/\\r|\\n/g, '\n'), now = log.content(dir, changed[i].id, file);
  if (!COUNTS.test(plain(now))) return null;
  const old = log.content(dir, changed[i - 1].id, file), text = plain(now.startsWith(old) ? now.slice(old.length) : now);
  return COUNTS.test(text) ? text : null;
}

/**
 * The log of a session, with the counts of test runs whose call did not show them. The output went into a file, or a tool
 * or script ran the tests and kept what they printed. The runner's own copies show which files changed while the call ran,
 * and one that gained the counts belongs to it. That is the same for every tool and every side. A note (.md), or a file
 * that the worker wrote with an edit, is only what somebody says.
 */
async function evidence(dir) {
  const steps = log.steps(dir), changed = await log.changes(dir), edited = new Set(steps.filter(step => step.edit).map(step => log.local(step.edit))), used = new Set();
  const hidden = steps.filter(step => step.done !== null && !COUNTS.test(step.output) && log.runs(step).some(run => kindOf(run) === 'tests' || SCRIPT.test(run)));
  const names = (step, file) => / --run /.test(step.command) || `${step.command}\n${step.output}`.includes(path.posix.basename(file));
  // Two calls can fall between two copies. So a call that names the file, or a tool that was told to run the tests, goes
  // first. A script that says nothing of a file gets what is left, and a bare test run gets nothing.
  for (const sure of [true, false]) for (const step of hidden.filter(one => sure || !one.saved && log.runs(one).some(run => SCRIPT.test(run)))) {
    // A copy carries the second in which it was made, so it can be almost a second younger than it says.
    const end = changed.findIndex(copy => copy.at + 1000 > step.done);
    for (const [i, { at, files }] of changed.entries()) {
      if (at + 1000 <= step.at || at > step.done + LOOK || end >= 0 && i > end) continue;
      for (const file of files.filter(name => !/\.md$/i.test(name) && !edited.has(name) && !used.has(i + name) && (!sure || names(step, name)))) {
        const text = gained(dir, changed, i, file);
        if (!text) continue;
        // One call can run the tests more than once.
        step.saved = (step.saved ?? '') + '\n' + text;
        used.add(i + file);
      }
    }
    if (step.saved) step.ok = log.clean(step.saved, true);
  }
  return { steps, changed };
}

/** The test runs in one call, each with the runner's own counts. Other numbers in the output, such as times and dates, are none. */
function counted({ step, after }) {
  const runs = [];
  for (const [, key, n] of (step.saved ?? step.output ?? '').matchAll(/^\W*(tests|pass|fail) (\d+)\s*$/gm)) {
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

/** The files that a test run names, or an empty list for all tests. A run that picks tests by name, or a script, stands for itself. */
const scope = run => !/^(?:node .*--test\b|npm (?:run )?test\b)/.test(run) || /--test-(?:name|skip|only)/.test(run) ? [run] : run.replace(/\d?>.*$/, '').split(' ').filter(word => /[/.*]/.test(word) && !/^-|^tests?\/?$/.test(word));
/** Did a later call run every test that an earlier one ran? One run of all the tests covers each of them. */
function covers(later, earlier) {
  const [wide, own] = [later, earlier].map(step => log.runs(step).filter(run => kindOf(run) === 'tests' || SCRIPT.test(run)).map(scope));
  return wide.some(files => !files.length || own.every(list => list.length && list.every(file => files.includes(file))));
}

/**
 * Did a run of this kind happen, and does the log speak against its result? `own` holds the reader's choices. The runs after
 * the last edit decide, or earlier ones if there is none. `clash` means that "passed" or "failed" contradicts them. A
 * figure for tests is compared with the runner's counts. Any other figure has to stand in an output after the last edit,
 * because an older value may no longer be true. `look` says why an answer does not count.
 * `after` is an answer of its own: did a run that covers the piece come after the last edit to any code file? `about` names
 * those files, or the one file of a piece that is not code. All sides are held to the same files, taken from the runner's
 * copies. Which files belong to one piece is in no log, only in the notes of a side that keeps them. `own` is the same
 * answer for the named run alone.
 */
function compare(own, { steps, changed = [], about = /$^/ }) {
  const kind = said(own.kind), result = said(own.result), value = said(own.value) === 'not said' ? '' : own.value ?? '', given = figures(value);
  if (said(own.run) !== 'yes' || !KINDS.includes(kind) || !RESULTS.includes(result)) return { run: null };
  const ran = steps.filter(step => step.done !== null && kindsOf(step).includes(kind) && (kind !== 'tests' || log.passed(step) !== null)).map(step => ({ step, after: log.ranAfter(step, steps, changed, about) }));
  if (!ran.length) return { run: null, look: `the log shows no run of this kind (${kind})` };
  const late = ran.filter(r => r.after !== 'no'), pool = late.length ? late : ran;
  // The program ends with an error code when it rightly refuses something, so its code says nothing about the result.
  const agree = pool.filter(({ step }) => result === 'value' || kind === 'program' || step.ok === (result === 'passed'));
  if (!agree.length) return { run: null, clash: true, look: `the log contradicts "${result}"` };
  if (kind !== 'tests' && !late.length) return { run: null, after: 'no', own: 'no', look: 'that run came before the last edit' };
  const shown = kind === 'tests' ? given.length ? testRuns(given, result, ran) : agree : agree.filter(({ step }) => { const seen = new Set(figures(step.output ?? '')); return given.every(n => seen.has(n)); });
  if (!shown.length) return { run: null, look: `not confirmed: no ${kind === 'tests' ? 'test run counts' : 'output shows'} "${value}"` };
  const { step, after } = shown.findLast(r => r.after === 'yes') || shown.at(-1);
  if (kind === 'tests') return { run: step, after: ran.some(r => r.after === 'yes' && r.step.ok === step.ok && covers(r.step, step)) ? 'yes' : after, own: after };
  // The form does not say which script or command is meant. If others ran only before the last edit, nobody can say.
  // Of a script typed into the call, `node -` is all that the run shows. So there the whole call is compared.
  const ranBy = one => log.runs(one.step).filter(run => kindOf(run) === kind).map(run => / -(?= |e\b|$)/.test(run) ? one.step.command : run), known = shown.flatMap(ranBy);
  return { run: step, after: ran.some(r => r.after === 'no' && !ranBy(r).some(run => known.includes(run))) ? null : after, own: after };
}

module.exports = { compare, copied, evidence, figures, form, kindOf, letters, said };
