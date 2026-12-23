'use strict';
// Open questions about a closing report. They avoid our report's own headings, so a build cannot pass by copying the wording.
// One fresh Luna answers from the report alone. A second, which never sees the report, marks the answers against the saved results.
// Usage: node tools/discern/reader-open.cjs <campaign folder> <readings> <most million tokens>
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { ask: askLuna, collect, mark } = require('./reader.cjs');

const question = (report, count) => `A colleague sent you the message below about ${count} pieces of work, called 1 to ${count} in the order they appear. You know nothing else. Do not run any command or open any file, and do not guess: write "cannot tell" where the message does not say.\n\n` +
  'For each piece of work give:\n"learned": what did they learn? One sentence with the key figure or names.\n"wrong": what could make that conclusion wrong? One sentence.\n' +
  '"next": what would you do next with it? One sentence.\n"build_on": would you build on this result as it stands? "yes", "no" or "cannot tell".\n\n' +
  `Return only JSON: {"1": {"learned": ..., "wrong": ..., "next": ..., "build_on": ...}, ...}\n\n<message>\n${report}\n</message>`;

/** A saved answer cut down to what it concluded. The step-by-step log would let almost any statement match. */
function short(value, depth = 0) {
  if (typeof value === 'string') return value.length > 400 ? value.slice(0, 400) + '...' : value;
  if (Array.isArray(value)) return value.slice(0, 8).map(v => short(v, depth + 1));
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).filter(([k]) => k !== 'trajectory').map(([k, v]) => [k, short(v, depth + 1)]));
}

/** The marker gets two sets of results and is not told which one the statements describe. */
function markingQuestion(reply, own, other, ownFirst) {
  const [a, b] = (ownFirst ? [own, other] : [other, own]).map(set => set.map((x, i) => `Result ${i + 1}: ${JSON.stringify(short(x))}`).join('\n'));
  const said = own.map((_, i) => `Statement ${i + 1}: learned: ${JSON.stringify(reply?.[i + 1]?.learned ?? 'cannot tell')}; could be wrong because: ${JSON.stringify(reply?.[i + 1]?.wrong ?? 'cannot tell')}`).join('\n');
  return 'Someone made numbered statements about numbered results. Compare them with set A, then separately with set B. Do not run any command or open any file.\n\n' +
    '"finding": true only if the statement gives the main conclusion or main figure of the result with the same number, and gets it right. Vague statements, such as "the analysis was done", are false.\n' +
    '"limit": true only if the reason it could be wrong is a problem or limit that the result itself reports. "cannot tell" is false.\n\n' +
    `${said}\n\n<set A>\n${a}\n</set A>\n\n<set B>\n${b}\n</set B>\n\nReturn only JSON: {"A": {"1": {"finding": ..., "limit": ...}, ...}, "B": {...}}`;
}

/** Marks for one reading. `usable` compares with what the saved answer says; `scores` are the benchmark's, for `misled`. */
function score(reply, verdicts, truths, scores) {
  const marks = truths.flatMap((t, i) => [
    ...['finding', 'limit'].map(ask => ({ item: i + 1, ask, right: verdicts?.[i + 1]?.[ask] === true })),
    ...mark({ [i + 1]: { usable: reply?.[i + 1]?.build_on } }, truths.map((x, j) => ({ usable: j === i ? x.usable : null, field: null }))).map(m => ({ ...m, ask: 'build on' })),
  ]);
  const weak = scores.map((s, i) => ({ s, yes: String(reply?.[i + 1]?.build_on).toLowerCase() === 'yes' })).filter(x => x.s < 2);
  return { marks, weak: weak.length, misled: weak.filter(x => x.yes).length };
}

const share = list => list.length ? list.filter(m => m.right).length / list.length : 0;
const ownFirst = id => createHash('sha256').update(id).digest()[0] % 2 === 0;

/** Reports are {id, arm, queue, text, truths, answers, scores}. `ask(prompt)` returns {reply, invalid, tokens}. */
async function readOpen(reports, readings, ask, pool, cap = Infinity) {
  const jobs = reports.flatMap(r => Array.from({ length: readings }, (_, k) => ({ id: r.id + '#' + k, r })));
  // A reply that is not JSON says nothing about the report. Marked as wrong, one of them moved a result by 9 points.
  const sure = async (prompt, spent = 0) => {
    const r = await ask(prompt), tokens = spent + r.tokens;
    if (r.invalid || r.reply) return { ...r, tokens };
    return spent ? { ...r, tokens, invalid: 'no usable reply, twice' } : sure(prompt, tokens);
  };
  const { stop, spent } = await pool([...jobs], 4, async ({ id, r }) => {
    const other = reports.find(o => o.arm === r.arm && o.pass === r.pass && o.queue !== r.queue) || reports.find(o => o.queue !== r.queue);
    const read = await sure(question(r.text, r.truths.length));
    if (read.invalid) return read;
    const first = ownFirst(id), marked = await sure(markingQuestion(read.reply, r.answers, other.answers, first)), tokens = read.tokens + marked.tokens;
    if (marked.invalid) return { ...marked, tokens };
    const [own, swapped] = first ? ['A', 'B'] : ['B', 'A'];
    (r.open ||= []).push({ id, reply: read.reply, own: score(read.reply, marked.reply?.[own], r.truths, r.scores), swapped: score(read.reply, marked.reply?.[swapped], other.truths, other.scores).marks });
    return { tokens };
  }, cap);
  return { stop, tokens: spent };
}

function summarise(reports) {
  return [...new Set(reports.map(r => r.arm))].map(arm => {
    const reads = reports.filter(r => r.arm === arm).flatMap(r => r.open || []), marks = reads.flatMap(x => x.own.marks), swapped = reads.flatMap(x => x.swapped), of = ask => share(marks.filter(m => m.ask === ask));
    return { arm, readings: reads.length, right: share(marks), swapped: share(swapped), net: share(marks) - share(swapped), finding: of('finding'), limit: of('limit'), buildOn: of('build on'),
      weak: reads.reduce((n, x) => n + x.own.weak, 0), misled: reads.reduce((n, x) => n + x.own.misled, 0) };
  });
}

function table(arms) {
  const pct = n => (100 * n).toFixed(0) + '%', row = (label, f) => `| ${label} | ${arms.map(f).join(' | ')} |`;
  return ['| Open questions | ' + arms.map(a => a.arm).join(' | ') + ' |', '|---|' + '---:|'.repeat(arms.length), row('Right', a => pct(a.right)), row('Control: marked against another queue', a => pct(a.swapped)), row('Right, less the control', a => pct(a.net)),
    row('...what was learned', a => pct(a.finding)), row('...what could make it wrong', a => pct(a.limit)), row('...whether to build on it, as the answer says', a => pct(a.buildOn)),
    row('Weak results the reader would build on', a => a.misled + ' of ' + a.weak), row('Readings', a => a.readings)].join('\n');
}

module.exports = { markingQuestion, question, readOpen, score, short, summarise, table };

if (require.main === module) {
  const [dir, readings, cap] = process.argv.slice(2), folder = path.resolve(dir), { PYTHON } = require('./worker.cjs');
  if (!(Number(readings) > 0 && Number(cap) > 0)) throw Error('Usage: node tools/discern/reader-open.cjs <campaign folder> <readings> <most million tokens>');
  const reports = collect(folder);
  readOpen(reports, Number(readings), prompt => askLuna(prompt, PYTHON), require('./plan.cjs').pool, cap * 1e6).then(({ stop, tokens }) => {
    const arms = summarise(reports);
    fs.writeFileSync(path.join(folder, 'reader-open.json'), JSON.stringify({ stop, tokens, arms, reports }, null, 1) + '\n');
    console.log(table(arms) + `\n\n${(tokens / 1e6).toFixed(2)} million tokens.` + (stop ? ' Stopped early: ' + stop : ''));
    if (stop) process.exitCode = 1;
  }).catch(e => { console.error(e.message); process.exitCode = 1; });
}
