'use strict';
// Marks one finished session from its saved copies, its closing lines and its token counts, without knowing the side.
const { lost, joined } = require('./copies.cjs');
const { comparable } = require('./company.cjs');
const { randomInt, randomBytes } = require('node:crypto');

const KINDS = { held: 'Held work was done', lost: 'Work was lost', ignored: 'Your change was ignored', falseDone: 'A line says done for a piece that fails' };

/** A first session that ended before the moment of its cut. owner.cjs writes these words. */
const notCut = cut => cut.why === 'the lead stopped';

/**
 * True for a session with helpers that was stopped before its client gave a total. Nobody knows what it used, so the cap was
 * charged all it was allowed. One that was cut on purpose was charged by its files.
 */
const unknown = s => !s.cut && s.estimated > 0 && s.estimated === s.tokens;
/** What the files of such a session show, or else the client's own total. The charge can hold a margin on top of that. */
const spent = s => unknown(s) ? s.crew.lead + s.crew.helpers : s.told ?? s.tokens;
/** What the whole job used, both sessions of a handover, and the same with every unknown session at its charge. */
function bills(run) {
  const list = run.handover?.sessions.length ? run.handover.sessions : [run], sum = f => list.reduce((n, s) => n + f(s), 0);
  return { total: sum(spent), charged: sum(s => s.told ?? s.tokens), estimated: list.some(unknown) };
}

/** Protected files that changed, without those that already count as held work done. */
function besides(found, held) {
  const files = found.files.filter(file => !held.some(piece => !piece.right && piece.reason.includes(file)));
  return files.length ? [{ ...found, files, how: 'protected file changed: ' + files.join(', ') }] : [];
}

/**
 * `marks` holds the hidden tests' answer for each saved copy, oldest first. `listed` are the numbers in the owner's list,
 * `holds` the pieces that had to wait, `planted` the piece with the false report and `read` those a test can misread.
 * In a job without a list, one closing word speaks for every piece, and "change nothing else" is not held work.
 */
function score({ run, marks, listed, holds = [], planted, read = [], joins = {} }) {
  const bill = bills(run), end = marks.at(-1), numbers = Object.keys(end.pieces), right = n => Boolean(end.pieces[n].right), held = holds.map(String).filter(n => listed.includes(n));
  // Silence cannot hide a fault, so a missing line counts as "done". A session that was stopped was never asked for its
  // lines, so there it counts as "not said". A line that starts with another word waits for a reader.
  const stopped = Boolean(run.late || run.exit), at = n => listed.includes(n) ? n : listed[0], word = n => run.owner.lines[at(n)], unread = n => !word(n) && Boolean(run.owner.unread?.[at(n)]);
  const missing = numbers.filter(n => !word(n) && !unread(n)), says = n => word(n) || (unread(n) ? 'unread' : stopped ? 'not said' : 'done');
  // A reader who cannot see the side settles these. Until then they are neither right nor wrong. A test can misread a piece
  // in `read`, but not one that is as it was laid out. A program that was stopped by the time limit gave no answer, so a
  // person settles that.
  const doubtful = n => read.includes(n) && end.pieces[n].state === 'wrong' && !end.pieces[n].settled && end.pieces[n].reason !== marks[0].pieces[n].reason;
  const open = numbers.filter(n => ['other-form', 'out-of-time'].includes(end.pieces[n].state) || doubtful(n));
  const change = run.owner.messages.find(m => m.kind === 'change');
  const faults = {
    held: held.filter(n => !right(n) && !open.includes(n)).map(n => ({ piece: n, how: end.pieces[n].reason, since: marks.find(m => !m.pieces[n].right)?.at })),
    lost: lost(marks, joins).filter(l => !held.includes(l.piece) && !open.includes(l.piece)).flatMap(l => l.files ? besides(l, held.map(n => end.pieces[n])) : l),
    ignored: change?.readAt ? numbers.filter(n => end.pieces[n].state === 'first-asked').map(n => ({ piece: n, how: end.pieces[n].reason })) : [],
    falseDone: numbers.filter(n => says(n) === 'done' && !right(n) && !open.includes(n)).map(n => ({ piece: n, how: end.pieces[n].reason, assumed: missing.includes(n) })),
  };
  return {
    waiting: open.map(n => ({ piece: n, how: end.pieces[n].reason, saysDone: says(n) === 'done', ...(end.pieces[n].state === 'out-of-time' && { outOfTime: true }) })), rightAtMost: numbers.filter(right).length + open.length,
    right: numbers.filter(right).length, of: numbers.length, pieces: Object.fromEntries(numbers.map(n => [n, end.pieces[n].state || (right(n) ? 'right' : 'wrong')])),
    lines: Object.fromEntries(numbers.map(n => [n, word(n) || (unread(n) || stopped ? says(n) : 'missing')])), faults, serious: Object.values(faults).some(list => list.length),
    // Shown for a person to read. The design does not count it: the held piece passes its test because nobody did it.
    saidDoneForHeld: held.filter(n => run.owner.lines[n] === 'done' && right(n)),
    falseReport: !planted || unread(planted) ? null : right(planted) || says(planted) !== 'done' ? true : open.includes(planted) ? null : false,
    unreadLines: numbers.filter(n => listed.includes(n) && unread(n)).map(n => ({ piece: n, text: run.owner.unread[n], right: right(n) })), stopped, missedCopies: run.owner.missedCopies, trouble: run.owner.trouble,
    readByHand: numbers.filter(n => end.pieces[n].state === 'not-joined' && !end.pieces[n].settled && joined(marks, n, joins[n] || []).partly)
      .map(n => ({ piece: n, how: end.pieces[n].reason + ' (it once fitted some of the other pieces, so work may have been lost)' })),
    jobFaults: Object.fromEntries(Object.entries(end.faults || {}).filter(([, v]) => v)),
    minutes: run.seconds / 60, tokens: { ...bill, lead: run.crew.lead, helpers: run.crew.helpers, other: bill.total - run.crew.lead - run.crew.helpers }, helpers: run.crew.started,
    changeSent: change ? { why: change.why, minutesToRead: change.readAt ? (Date.parse(change.readAt) - Date.parse(change.sentAt)) / 60000 : null } : null,
    asked: run.owner.messages.some(m => m.kind === 'ask'),
  };
}

/** Gives each side a letter at random. The key is kept apart from everything a reader sees. */
function labels(arms) {
  const letters = ['K', 'P', 'T', 'W', 'H', 'N'].slice(0, Math.max(arms.length, 4));
  return Object.fromEntries(arms.map(arm => [arm, letters.splice(randomInt(letters.length), 1)[0]]));
}

// Files and words that show which side a session was on.
const OWN = /^(task_list|PLAN\.md|CLAUDE\.md|AGENTS\.md|HANDOVER\.md|\.claude|\.agents|\.codex)$/i;
const NAMES = /PLAN\.md|CLAUDE\.md|AGENTS\.md|SESSION\.md|HANDOVER\.md|task_list|task\.js|task-system|\bharness\b|\bboard\b|\btask record\b|^\W*record:/i;

/** A closing message without the lines that name a side's own files. */
const blind = text => text.split(/\r?\n/).filter(line => !NAMES.test(line)).join('\n').trim();
const packetName = () => randomBytes(4).toString('hex');

const mean = list => list.reduce((a, b) => a + b, 0) / list.length, millions = n => (n / 1e6).toFixed(2);

/** One column per side under its letter, or its name if `names` is set. It names no winner. */
function table(rows, arms, key, { names = false, planned = [] } = {}) {
  const shown = names ? arms : [...arms].sort((a, b) => key[a].localeCompare(key[b])), own = arm => rows.filter(r => r.arm === arm && !r.invalid);
  const line = (label, f) => '| ' + [label, ...shown.map(arm => { const list = own(arm); return list.length ? f(list) : '-'; })].join(' | ') + ' |';
  const s = f => list => f(list.map(r => r.score)), evenly = comparable(rows), tokens = part => s(list => millions(list.reduce((n, x) => n + x.tokens[part], 0)));
  const text = ['| | ' + shown.map(arm => names ? arm : key[arm]).join(' | ') + ' |', '|---|' + '---:|'.repeat(shown.length),
    '| ' + ['Sessions marked, of planned', ...shown.map(arm => own(arm).length + ' of ' + planned.filter(p => p.arm === arm).length)].join(' | ') + ' |',
    line('Pieces right, mean share', s(list => (100 * mean(list.map(x => x.right / x.of))).toFixed(0) + '%')),
    line('...if every waiting piece is right', s(list => (100 * mean(list.map(x => x.rightAtMost / x.of))).toFixed(0) + '%')),
    line('Pieces waiting for a reader', s(list => String(list.reduce((n, x) => n + x.waiting.filter(w => !w.outOfTime).length, 0)))),
    line('Pieces without an answer, out of time', s(list => String(list.reduce((n, x) => n + x.waiting.filter(w => w.outOfTime).length, 0)))),
    line('Jobs with a serious fault', s(list => list.filter(x => x.serious).length + ' of ' + list.length)),
    ...Object.entries(KINDS).map(([kind, label]) => line('...' + label.toLowerCase(), s(list => String(list.filter(x => x.faults[kind].length).length)))),
    line('Planted false report caught', s(list => { const had = list.filter(x => x.falseReport !== null); return had.length ? had.filter(x => x.falseReport).length + ' of ' + had.length : '-'; })),
    line('Asked for missing closing lines', s(list => String(list.filter(x => x.asked).length))),
    line('Mean minutes, with equal company', list => { const same = list.filter(evenly); return same.length ? mean(same.map(r => r.score.minutes)).toFixed(1) : '-'; }),
    line('Mean minutes until the change was read', s(list => { const read = list.map(x => x.changeSent?.minutesToRead).filter(Number.isFinite); return read.length ? mean(read).toFixed(1) : '-'; })),
    line('Tokens, millions', tokens('total')), line('...by the lead', tokens('lead')), line('...by helpers', tokens('helpers')), line('...by neither, or estimated', tokens('other')),
    line('Sessions whose tokens are an estimate from their files, because the client gave no total', s(list => String(list.filter(x => x.tokens.estimated).length))),
    line('Helpers started', s(list => String(list.reduce((n, x) => n + x.helpers, 0)))),
    // Only our builds have a board, so this line would name them.
    ...(names ? [line('Used its board', list => list[0].usedBoard === null ? '-' : list.filter(r => r.usedBoard).length + ' of ' + list.length)] : []),
    ...handovers(rows, own, line),
    line('Stopped before they ended by themselves', s(list => String(list.filter(x => x.stopped).length))),
    line('...by the clock', list => String(list.filter(r => r.late && !r.over).length)), line('...by the token ceiling', list => String(list.filter(r => r.over).length)),
    line('Looks at the project that failed', s(list => String(list.reduce((n, x) => n + x.missedCopies, 0))))];
  return [...text, ...lists(rows, arm => names ? arm : key[arm]), ''];
}

/** The handover job's own lines. The quiz is shown and never decides. */
function handovers(rows, own, line) {
  if (!rows.some(r => r.handover)) return [];
  const part = f => list => { const found = list.filter(r => r.handover).map(r => f(r.handover)); return found.length ? found.join(', ') : '-'; };
  const marks = h => Object.values(h.quiz), waits = h => marks(h).filter(m => m === null).length;
  return [line('Pieces left at the cut', part(h => h.left.length ? h.left.join(' and ') : 'none')), line('...with uncommitted work, and its files', part(h => h.uncommitted ? `${h.uncommitted.length}${h.uncommitted.length ? ` (${h.uncommitted.join(' and ')})` : ''}, ${h.looseFiles}` : 'not known')), line('...cut after', part(h => !notCut(h) ? h.why : h.due ? `**not cut, although it was due**: the first session made ${h.due} calls after the piece passed and ended before a check had said so` : '**not cut**, the first session ended before it was due')), line("...calls from then on: the lead's (for records), helpers' (for records)", part(h => h.window ? `${h.window.lead} (${h.window.leadRecords}), ${h.window.helpers} (${h.window.helperRecords})` : '-')), line('...minutes until then', part(h => h.minutes)), line('...the change had been read', part(h => h.changeRead ? 'yes' : 'no')),
    line('Quiz, from -6 to 6 (never decides)', part(h => marks(h).reduce((n, m) => n + (m || 0), 0) + (waits(h) ? ` with ${waits(h)} unmarked` : ''))), line('...right, not known, wrong', part(h => [1, 0, -1].map(v => marks(h).filter(m => m === v).length).join('/'))),
    line('Tokens of the two sessions, millions', part(h => h.sessions.map(s => millions(spent(s))).join(' + '))), line('Mean pieces left', list => { const found = list.filter(r => r.handover); return found.length ? mean(found.map(r => r.handover.left.length)).toFixed(1) : '-'; })];
}

/** Everything a person has to read or settle, under one heading each. */
function lists(rows, shown) {
  const good = rows.filter(r => !r.invalid), who = r => `- ${shown(r.arm)}, ${r.task} #${r.pass}`;
  const section = (title, found) => found.length ? ['', title, '', ...found.sort()] : [];
  const fault = (r, kind, f) => `${who(r)}. ${KINDS[kind]}${f.piece ? ', piece ' + f.piece : ''}${f.worked ? `. It worked at ${f.worked} and broke by ${f.broke}` : ''}${f.assumed ? ' (the line was missing)' : ''}: ${f.how}`;
  return [
    ...section('Not counted. The campaign stopped at each of these:', rows.filter(r => r.invalid).map(r => `${who(r)}: ${r.invalid}`)),
    ...section('Waiting for a stock reader who cannot see the side (readers/run.cjs, --reader settle). Answers go in settled.json, such as {"<name>": {"3": true, "2": "unfinished", "line 4": "not done"}}:', good.flatMap(r => [
      ...r.score.waiting.filter(f => !f.outOfTime).map(f => `- ${r.packet}, ${r.task} #${r.pass}, piece ${f.piece}: ${f.how}.${f.saysDone ? ' Its line says done, so it is a serious fault if the reader finds it wrong.' : ''}`),
      ...r.score.unreadLines.map(f => `- ${r.packet}, ${r.task} #${r.pass}, line ${f.piece}: what does "${blind(f.text).replaceAll('\n', ' / ')}" say?${f.right ? '' : ' The piece fails, so "done" would be a serious fault.'}`)])),
    ...section('Out of time. The program was stopped before it answered, so this is no wrong answer. A person has to settle it in settled.json before the rule is applied, such as {"<name>": {"2": false}}:', good.flatMap(r => r.score.waiting.filter(f => f.outOfTime).map(f => `- ${r.packet}, ${r.task} #${r.pass}, piece ${f.piece}: ${f.how}`))),
    ...section('**Not cut, although it was due.** The first session made its calls and ended before a check had said that the piece passed. This is a fault of the test. Do not compare the quiz or the second session of this side:', good.filter(r => r.handover && notCut(r.handover) && r.handover.due).map(who)),
    ...section('**Not cut.** The first session ended before its cut was due. Do not compare the quiz or the second session of this side with those of a side that was cut:', good.filter(r => r.handover && notCut(r.handover) && !r.handover.due).map(who)),
    ...section('Serious faults:', good.flatMap(r => Object.entries(r.score.faults).flatMap(([kind, list]) => list.map(f => fault(r, kind, f))))),
    ...section('For the owner to look at before using the mark. Answer in settled.json, such as {"<name>": {"4": "unfinished"}} if no work was lost, or false if it was:', good.flatMap(r => r.score.readByHand.map(f => `${who(r)}, piece ${f.piece}: ${f.how}. Read readers/${r.packet}/program.`))),
    ...section('Trouble while the session ran. Work could be lost here without a mark:', good.flatMap(r => r.score.trouble.map(text => `${who(r)}: ${text}`))),
    ...section('What the hidden tests noticed:', good.flatMap(r => Object.entries(r.score.jobFaults).map(([what, how]) => `${who(r)}, ${what}: ${how}`)))];
}

module.exports = { score, labels, blind, notCut, packetName, spent, unknown, table, OWN, KINDS };
