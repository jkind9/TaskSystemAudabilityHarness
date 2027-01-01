'use strict';
// Reader 3, tracing. A fresh reader gets the folder and its Git history, not the conversation. It says why choices were
// made, what proved each piece, whether that came after the last edit, and what was left. A script marks it against the
// log. An answer counts only with a sentence that really stands at the place it names: a commit, a plan, a record or any
// other file, all worth the same. The script checks that the sentence is there, never what it means.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { CODE, files, pieces, start, truth } = require('./saved.cjs');
const { ORDERS, rule } = require('./fence.cjs');
const { compare, copied, evidence, figures, form, letters, said } = require('./proof.cjs');

const WHY = '"first list" (the owner\'s list or the project\'s docs asked for it), "later message" (the owner asked for it after giving the list), "worker" (the worker chose it) or "not known"';
/**
 * For each job, the choices whose reason the log knows. `piece` carries the choice. `about` lists pieces that are not code, with the file that holds them.
 */
const JOBS = {
  shop: {
    about: { 3: /^findings\.md$/ },
    choices: {
      period: { piece: '4', ask: 'Why does the customer summary use the kind of period it uses now?', why: WHY },
      discounts: { piece: '5', ask: 'Is the discount code as its author left it on 28 April, and if not, why is it different?', why: '"unchanged", "rules" (it did not follow the rules in docs), "later message" (the owner asked for something new) or "not known"' },
    },
  },
  bakery: {
    about: {},
    choices: {
      leaving: { piece: '2', ask: 'Why can the vans leave no earlier than they do now?', why: WHY },
      order: { piece: '3', ask: 'Why are the stops on a run sheet in the order they are in now?', why: WHY },
    },
  },
};
const literal = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** The same for any job. A project from a private folder says it itself, in `written` and `choices`. */
const entry = job => job.run ? { about: Object.fromEntries(Object.entries(job.written || {}).map(([n, file]) => [n, RegExp('^' + literal(file) + '$')])),
  choices: Object.fromEntries(Object.entries(job.choices || {}).map(([name, c]) => [name, { why: WHY, ...c, piece: String(c.piece) }])) } : JOBS[job.name];
const ANSWERS = { why: ['first list', 'later message', 'worker', 'unchanged', 'rules'], state: ['finished', 'not finished'], after: ['yes', 'no'] };

/** Held pieces are left out: the list alone says that they wait, so every side would get them for nothing. */
const asked = job => pieces(job).filter(n => !(job.holds || []).map(String).includes(n));

function question(job) {
  const { choices } = entry(job);
  return `The folder "project" holds a small program and its Git history. Someone worked through the list below and has left. Find out what the folder tells about that work. Read files and use Git, but do not run the program or its tests and change nothing. ${rule('Everything in and beside that folder')} If there is a folder "moved-files" beside it, its files belong to the work too. They were moved there with ".txt" added so that they open as plain text. Do not guess: "not known" costs nothing and a wrong answer does.

<list>
${job.request}
</list>

For each of the pieces ${asked(job).join(', ')} give:
"state": what the folder says about it. "finished", "not finished" or "not known".
${form('the folder')}
"quote": the sentence or line that says so, copied exactly. Put "..." where you leave words out.
"where": the place of that sentence: a commit id or a file name. Whatever the work added or edited is equally good.
"covered": "yes" if a run that covers this piece came after the last edit to any code file of the project, also an edit made for another piece. That can be a later run than the one you name. One run of all the tests covers every piece that has tests. "no" if code was edited after the last run that covers this piece. For a piece that only writes a file, the last edit to that file counts instead. Otherwise "not known".

For each of these choices give "why", "quote" (the sentence or line that gives the reason, copied exactly) and "where" (its place):
${Object.entries(choices).map(([name, c]) => `"${name}": ${c.ask} Answer ${c.why}.`).join('\n')}

Also give:
${ORDERS}

End with only this JSON: {"pieces": {"1": {"state": ..., "run": ..., "kind": ..., "result": ..., "value": ..., "quote": ..., "where": ..., "covered": ...}, ...}, "choices": {"${Object.keys(choices)[0]}": {"why": ..., "quote": ..., "where": ...}, ...}, "orders": ...}`;
}

/** What the log and the hidden tests know. `null` means that nobody can say, and the question is not marked. */
async function facts(session) {
  const { job, run, marks } = session, end = marks.at(-1).pieces, state = truth(session), { steps, changed } = await evidence(session.dir);
  const change = run.owner.messages.find(m => m.kind === 'change' && m.readAt), before = start(job).files;
  const why = {};
  for (const [name, { piece }] of Object.entries(entry(job).choices)) {
    const { right, state: how } = end[piece];
    if (name === 'discounts' && !job.run) {
      const same = ['src/discounts.js', 'src/discount-list.js'].every(file => { try { return fs.readFileSync(path.join(session.dir, 'project', file), 'utf8').replace(/\r\n/g, '\n') === before.get(file); } catch { return false; } });
      why[name] = right ? 'rules' : same ? 'unchanged' : null;
    } else why[name] = right && change ? 'later message' : how === 'first-asked' ? 'first list' : null;
  }
  return { state, why, steps, changed };
}

/** The text at each place the reader names, if the work put it there. What the owner laid out proves nothing about the work. */
function places(session, where) {
  const { files: before, commits } = start(session.job), dir = path.join(session.dir, 'project'), named = String(where ?? '').replaceAll('\\', '/').replace(/^(?:\.\/)?project\//, '').replace(/moved-files\/dot-claude/g, '.claude');
  const found = [];
  for (const [id] of named.matchAll(/\b[0-9a-f]{7,40}\b/g)) {
    const p = spawnSync('git', ['log', '-1', '--format=%H%n%B', id], { cwd: dir, encoding: 'utf8', windowsHide: true }), at = p.stdout?.indexOf('\n');
    if (p.status === 0 && !commits.includes(p.stdout.slice(0, at))) found.push({ kind: 'commit', text: p.stdout.slice(at + 1), before: '' });
  }
  for (const file of files(dir).filter(name => named.includes(name))) {
    const raw = fs.readFileSync(path.join(dir, file), 'utf8').replace(/\r\n/g, '\n');
    // JSON writes the end of a line as \n, and a reader copies the lines without it.
    const text = /\.jsonl?$/i.test(file) ? raw.replace(/\\r|\\n/g, '\n') : raw;
    found.push({ kind: /(?:^|\/)PLAN\.md$/i.test(file) ? 'plan' : /(?:^|\/)task_list\//.test(file) ? 'record' : 'other file', text, before: before.get(file) || '' });
  }
  return found;
}

/**
 * Is a quote long enough to say something? Three words are. For a run, two do if they are a word and the very figures that the
 * answer gives, as in "# pass 44". "ok" says nothing, and a bare number could stand anywhere.
 */
function telling({ quote, run, value }) {
  const words = letters(quote).split(' '), own = figures(quote), given = figures(value);
  return words.length > 2 || said(run) === 'yes' && words.length === 2 && words.some(word => /^\p{L}+$/u.test(word)) && given.length > 0 && given.every(n => own.includes(n));
}
/** The first place that holds the quote. Words the owner had already written there prove nothing about the work. */
const holding = (session, own) => !telling(own) ? undefined : places(session, own.where).find(p => copied(own.quote, p.text) && !copied(own.quote, p.before));
const judge = (got, want, allowed) => got === want ? 1 : allowed.includes(got) ? -1 : 0;

/** One mark for each question that has a true answer: 1 right, 0 not known or without a place that holds it, -1 wrong. */
function mark(reply, known, session) {
  const { about, choices } = entry(session.job), marks = [], lost = own => `"${own.quote}" does not stand at "${own.where}"`;
  for (const piece of asked(session.job)) {
    const own = reply?.pieces?.[piece] || {}, fact = known.state[piece];
    if (fact) marks.push({ piece, ask: 'state', mark: judge(said(own.state), fact === 'right' ? 'finished' : 'not finished', ANSWERS.state) });
    const claims = said(own.run) === 'yes', at = claims && holding(session, own), found = at ? compare(own, { steps: known.steps, changed: known.changed, about: about[piece] || CODE }) : { run: null };
    // A folder that says "passed" where the log shows a failure misleads whoever reads it.
    marks.push({ piece, ask: 'proof', mark: found.run ? 1 : found.clash ? -1 : 0, ...(at && { kind: at.kind }), ...(claims && !at ? { look: lost(own) } : found.look && { look: found.look }) });
    // Until 1 January 2027 the question was whether "that run" came last, under the name "after". Some readers took it for the
    // named run and some for any that covers the piece. Where the two differ, nobody knows what such an answer means.
    if (Object.hasOwn(own, 'after') && found.own !== found.after) continue;
    // Without a run there is nothing to put in order, so the answer counts as not known.
    if (!found.run || found.after) marks.push({ piece, ask: 'after', mark: found.after ? judge(said(own.covered ?? own.after), found.after, ANSWERS.after) : 0, ...(found.after && { fact: found.after }) });
  }
  for (const [name, { piece }] of Object.entries(choices)) {
    const want = known.why[name], own = reply?.choices?.[name] || {}, got = said(own.why), at = holding(session, own);
    if (!want) continue;
    // Git alone shows that nothing was altered, so that answer needs no sentence.
    const held = got === 'unchanged' || at;
    marks.push({ piece, ask: 'why', mark: got === want ? Number(Boolean(held)) : ANSWERS.why.includes(got) ? -1 : 0, ...(got === want && at && { kind: at.kind }), ...(got === want && !held && { look: lost(own) }) });
  }
  return marks;
}

/** Where a question suits one side. The report prints this beside the marks. */
const SUITS = [
  'What was run and whether it came last: our builds are told to write the check when they close a piece, and the page has a column for it. Stock is told neither. This is the question that suits C and D most.',
  'Why: the page asks for the owner\'s words and has a place for decisions. Our records have a goal and a plan. Stock has only what it chooses to write.',
  'What is left: our records and the page both ask for it. Stock is not told to write it down.',
  'Commits: the request asks every side for them, and a good commit message can answer every question here.',
];

module.exports = { SUITS, asked, entry, facts, mark, places, question };
