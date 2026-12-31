'use strict';
// Turns the readers' saved replies into tables. It starts no model, names no winner and adds nothing up across readers.
const fs = require('node:fs');
const path = require('node:path');
const company = require('../company.cjs');
const saved = require('./saved.cjs');
const english = require('./english.cjs');
const trace = require('./trace.cjs');
const guess = require('./guess.cjs');
const log = require('./log.cjs');

const mean = list => list.length ? list.reduce((a, b) => a + b, 0) / list.length : null;
const pct = n => n === null ? '-' : (100 * n).toFixed(0) + '%', fixed = (n, digits = 1) => n === null ? '-' : n.toFixed(digits);

const PROOF = '**Never use the marks for proof to choose a side.** They show that some test run had these counts, and not that the run was about this piece. They suit sides that quote the counts of Node\'s test runner.';

/** The finished readings of one reader, each with the session it read. A session whose receipt is unusable is left out. */
function readings(root, name, reader, sessions) {
  const folder = path.join(root, 'campaigns', `${name}-${reader}`), file = path.join(folder, 'campaign.json');
  if (!fs.existsSync(file)) return null;
  const { rows, model } = saved.json(file);
  const done = rows.filter(row => fs.existsSync(path.join(folder, row.id, 'run.json'))).map(row => ({ ...saved.json(path.join(folder, row.id, 'run.json')), company: company.load(path.join(folder, row.id)) }))
    .filter(r => !r.invalid).map(r => ({ ...r, session: sessions.find(s => s.packet === r.packet) }));
  return { done, planned: rows.length, model, sides: [...new Set(rows.map(row => sessions.find(s => s.packet === row.packet).arm))] };
}

/** One column for each side. `cells` gets the entries of that side. */
function table(sides, entries, lines) {
  const row = (label, f) => '| ' + [label, ...sides.map(([arm]) => { const own = entries.filter(x => x.arm === arm); return own.length ? f(own) : '-'; })].join(' | ') + ' |';
  return ['| | ' + sides.map(([, label]) => label).join(' | ') + ' |', '|---|' + '---:|'.repeat(sides.length), ...lines.map(([label, f]) => row(label, f))];
}

const share = (own, ask, value) => mean(own.map(x => mean(x.marks.filter(m => m.ask === ask).map(m => Number(m.mark === value)))).filter(n => n !== null));
const three = (own, ask) => [1, 0, -1].map(value => pct(share(own, ask, value))).join(' / ');

/** One guess for each session, because two readings of one text are not separate evidence. */
function guesses(entries, arms) {
  const kinds = guess.kinds(arms), { side, ours, none } = guess.judge(entries.map(x => [x.guess, kinds[x.arm]]));
  const say = (what, t) => `${what}: ${t.hits} of ${t.of} right. Always naming the most common one gives ${pct(t.bar)}. ${t.chance === null ? 'Too few to test' : t.beats ? `**This beats chance (${t.chance.toFixed(3)}), so the side showed**` : `Chance alone does this ${pct(t.chance)} of the time`}.`;
  return ['', say('Guesses at the side', side), say('Guesses at "one of our builds or not"', ours), ...(none ? [`${none} gave no guess.`] : [])];
}

/** The middle answer of several readings to one question about one piece. Two readings that disagree count as "not said". */
function middle(each) {
  const all = Map.groupBy(each.flat(), m => m.piece + ' ' + m.ask);
  return [...all.values()].map(list => {
    const sorted = list.toSorted((a, b) => a.mark - b.mark), low = sorted[(sorted.length - 1) >> 1], high = sorted[sorted.length >> 1];
    return { ...(low.mark === high.mark ? low : { piece: low.piece, ask: low.ask, mark: 0 }), split: sorted[0].mark !== sorted.at(-1).mark };
  });
}

/** Marks each session's readings together. */
function entriesOf(done, markOne) {
  return [...Map.groupBy(done, r => r.packet)].map(([packet, list]) => {
    const { session } = list[0], usable = list.filter(r => r.reply);
    const each = usable.map(r => markOne(r, session));
    return { packet, arm: session.arm, session, readings: list.length, noReply: list.length - usable.length, guess: list.find(r => r.guess)?.guess, marks: middle(each), looked: each.flat(), tokens: list.reduce((n, r) => n + r.tokens, 0), list };
  });
}
const looks = entries => [...new Set(entries.flatMap(x => [...x.looked.filter(m => m.look).map(m => `- ${x.packet}, ${m.piece}, ${m.ask}: ${m.look}`), ...x.marks.filter(m => m.split).map(m => `- ${x.packet}, ${m.piece}, ${m.ask}: the readers disagree`)]))].sort();
/** Material that tries to steer its judge, as the readers themselves say. */
function steered(done) {
  const found = [...new Set(done.filter(r => r.orders).map(r => r.packet))].sort();
  return found.length ? ['', `**A reader says that this material tells its judge what to answer. Look at it before using the marks:** ${found.join(', ')}.`] : [];
}
const byHand = lines => lines.length ? ['', 'Read these by hand before using the marks:', '', ...lines] : [];

/** The number in the middle of several readings. */
const median = list => list.length ? list.toSorted((a, b) => a - b)[(list.length - 1) >> 1] : null;

async function englishPart({ done }, sides, arms, sessions) {
  const seen = new Map();
  for (const { session: s } of done) if (!seen.has(s.id)) seen.set(s.id, { steps: log.steps(s.dir), changed: await log.changes(s.dir) });
  const entries = entriesOf(done, (r, s) => english.mark(r.reply, saved.truth(s), saved.closing(s), seen.get(s.id).steps, seen.get(s.id).changed, trace.entry(s.job)?.about));
  for (const x of entries) {
    const message = saved.closing(x.session), found = x.list.filter(r => r.reply).map(r => english.stumbles(r.reply, message));
    x.counts = { ...english.count(message), unclear: median(found.map(f => f.unclear)), empty: median(found.map(f => f.empty)) };
  }
  const silent = sessions.filter(s => !saved.closing(s)).length, n = f => own => fixed(mean(own.map(x => f(x.counts)).filter(Number.isFinite)));
  const scored = ask => own => [fixed(mean(own.map(x => english.score(x.marks, ask)).filter(v => v !== null)), 2), pct(1 - share(own, ask, 0)), pct(share(own, ask, -1))].join(' / ');
  // Of the runs that the log confirms: after the last edit to any code, before it, or the log cannot say.
  const last = own => { const runs = own.flatMap(x => x.marks).filter(m => m.ask === 'proof' && m.mark === 1); return ['yes', 'no', null].map(after => runs.filter(m => m.after === after).length).join(' / '); };
  const misled = own => own.filter(x => x.marks.some(m => m.false)).length + ' of ' + own.length;
  return ['## Clear English', '', 'Each cell reads: mark / answered / wrong. The mark is the share of pieces a reader got right. If the message made the reader rely on something that is not so, the mark is below 0. So a message that says little stands above one with a single false line. Read "answered" beside it.', '', ...table(sides, entries, [
    ['Messages read', own => own.length], ['Messages that misled a reader', misled], ['What is done', scored('state')], ['What is proven', scored('proof')], ['...pieces whose run came after the last edit: yes / no / cannot tell', last], ['What is unsure', scored('doubt')], ['What comes next', scored('next')],
    ['Sentences over 25 words, per message', n(c => c.long)], ['Terms an owner would have to look up', n(c => c.unclear)], ['Sentences that say nothing about the work', n(c => c.empty)], ['Words, for information only', n(c => c.words)],
    ['Answers on which the readings differ', own => pct(mean(own.map(x => mean(x.marks.map(m => Number(m.split))))))], ['Readings without a usable reply', own => own.reduce((sum, x) => sum + x.noReply, 0)]]),
  '', 'The form suits some sides. "Proven" and "next" are what our builds\' closing form asks for, and the page asks for both too. The owner\'s request asks every side how it knows and what is left.', '', PROOF, ...guesses(entries, arms), ...(silent ? [`${silent} sessions ended without a message, so nobody read them.`] : []), ...steered(done), ...byHand(looks(entries))];
}

function codePart({ done }, sides, arms, _, left) {
  const evenly = company.comparable(done), entries = done.map(r => ({ ...r, arm: r.session.arm })), n = (f, digits) => own => fixed(mean(own.map(f).filter(Number.isFinite)), digits);
  const broke = entries.flatMap(r => [...r.result.broke.map(b => `- ${r.packet}, piece ${b.piece} broke: ${b.how}`), ...r.result.wrong.map(w => `- ${r.packet}, ${w.part}: ${w.how}`), ...(r.hidingBroke.length ? [`- ${r.packet}: hiding the side stopped piece ${r.hidingBroke.join(', ')} from passing. Leave this program out.`] : [])]);
  return ['## Clear code', '', 'The first seven lines are the measure. The rest describes the program as it was handed over. Size alone says nothing.', '', ...table(sides, entries, [
    ['Programs changed', own => own.length], ['Parts of the change right', own => pct(mean(own.filter(r => r.result.of).map(r => r.result.right / r.result.of)))], ['Parts already there before the change', own => own.reduce((sum, r) => sum + r.result.already.length, 0)], ['Earlier pieces broken, in all', own => own.reduce((sum, r) => sum + r.result.broke.length, 0)],
    ['Turns', n(r => r.effort.turns)], ['Tokens, millions', n(r => r.effort.tokens && r.effort.tokens / 1e6, 2)], ['Minutes, with equal company', own => fixed(mean(own.filter(evenly).map(r => r.effort.seconds / 60)))],
    ['Stopped before it ended', own => own.filter(r => r.late).length],
    ['Lines the change touched', n(r => r.touched.lines)], ['Files the change touched', n(r => r.touched.files)],
    ['Functions with over 10 branches', n(r => r.was.tangled)], ['Most branches in one function', n(r => r.was.worst)], ['Repeated lines', n(r => r.was.repeated)], ['Lines of code', n(r => r.was.lines, 0)]]),
  ...guesses(entries, arms), ...steered(done), ...(left.length ? ['', 'Not in the sample:', '', ...left.map(line => '- ' + line)] : []), ...(broke.length ? ['', 'What went wrong:', '', ...broke.sort()] : [])];
}

async function tracePart({ done }, sides, arms) {
  const known = new Map();
  for (const { session } of done) if (!known.has(session.id)) known.set(session.id, await trace.facts(session));
  const entries = entriesOf(done, (r, s) => trace.mark(r.reply, known.get(s.id), s)), kinds = ['commit', 'plan', 'record', 'other file'];
  const order = entries.flatMap(x => x.marks.filter(m => m.fact)), ran = done.filter(r => r.ranProgram).length;
  return ['## Tracing', '', 'Each cell reads: right / not known / wrong. This reader sees which side it reads.', '', ...table(sides, entries, [
    ['Folders read', own => own.length], ['Why a choice was made', own => three(own, 'why')], ['What was left undone', own => three(own, 'state')], ['What proved each piece', own => three(own, 'proof')], ['Did it come after the last edit', own => three(own, 'after')],
    ...kinds.map(kind => [`Right answers found in: ${kind}`, own => own.flatMap(x => x.marks).filter(m => m.kind === kind && m.mark === 1).length]), ['Readings without a usable reply', own => own.reduce((sum, x) => sum + x.noReply, 0)]]),
  '', `Always answering "yes" to the order question would be right ${pct(mean(order.map(m => Number(m.fact === 'yes'))))} of the time.`, ...(ran ? [`${ran} readers ran the program, although they were asked not to.`] : []),
  '', 'Where a question suits one side:', '', ...trace.SUITS.map(line => '- ' + line), '', PROOF, ...guesses(entries, arms), ...steered(done), ...byHand(looks(entries))];
}

/** Prints what is there. `left` says why a program is not in the sample. */
async function report(root, name, { campaign, key, rows: sessions }, { names = false, left = [] } = {}) {
  const arms = Object.keys(campaign.arms), text = ['# Readers of ' + name, '', `Shown beside the verdict. It never decides. There is no combined score. **Who judges:** scripts first, with hidden tests and the session's log. Then stock Claude Code readers without any of our rules. Never the lead, and never a session with our harness loaded. Sides are ${names ? 'named' : 'letters, and key.json says which is which'}.`, ''];
  for (const [reader, part] of Object.entries({ english: englishPart, code: codePart, trace: tracePart })) {
    const found = readings(root, name, reader, sessions);
    if (!found?.done.length) {
      if (reader === 'code' && campaign.from && left.length) text.push('## Clear code', '', 'Not in the sample:', '', ...left.map(line => '- ' + line), '');
      continue;
    }
    const sides = arms.map(arm => [arm, names ? arm : key.sides[arm]]).sort((a, b) => names ? 0 : a[1].localeCompare(b[1]));
    text.push(...await part(found, sides, arms, sessions, left), '', `${found.done.length} of ${found.planned} readings by ${found.model}, ${(found.done.reduce((n, r) => n + r.tokens, 0) / 1e6).toFixed(2)} million tokens.`, '');
  }
  return text.join('\n');
}

module.exports = { middle, report };
