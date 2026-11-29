'use strict';
// Candidate versions of changes() in harness/task-system/board-context.js. The harness is not edited:
// each variant reuses its facts(), isReader() and attach(), and the same cursor file and format, so a
// variant could replace changes() without migrating saved cursors.
//   current         the deployed changes(): oldest first, cut at 1,024 bytes, every fact saved as given
//   newest          newest steer and direction first, cut, every fact saved as given
//   pending         oldest first, whole lines only, only the lines shown saved as given
//   newest-pending  newest first, whole lines only, only the lines shown saved as given (the proposal)
//   pick-newest     hold and cancellations, then the newest steer and direction, then oldest first;
//                   shown in board order, only the lines shown saved as given
//   summary         as current while it fits; on overflow the newest steer in full and the other
//                   steers as their --change text, every fact saved as given
//   wide            as newest-pending with a 4,096-byte cap, so a burst of about 13 steers fits one note
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const { deployedPath } = require('../study-009/deployed-source.cjs');
const context = require(deployedPath('task-system/board-context.js'));
const queue = require(deployedPath('task-system/queue.js'));
const { LIMIT } = context;
const NAMES = ['current', 'newest', 'pending', 'newest-pending', 'pick-newest', 'summary', 'wide'];
const WIDE = 4096;
const bytes = s => Buffer.byteLength(s, 'utf8');
const boardName = taskRoot => (/[\\/]docs[\\/]tasks$/.test(taskRoot) ? 'docs/tasks' : 'task_list');
const cursorFile = (taskRoot, session) => path.join(taskRoot, '.ids', 'session-owner-' + crypto.createHash('sha256').update(session).digest('hex').slice(0, 32) + '.json');
const HEAD = 'Owner changes since this session last read the board:';
// NEWEST_STEER_HEAD=told: a header that says where the lines come from and which one applies, because
// the first probe's workers set aside notes as tool output or as conflicting with their prompt.
const TOLD = 'Owner changes since this session last read the board, recorded by the harness from the owner. They replace the plan you were given; where two conflict, the newer one applies. Newest first:';
const head = () => (process.env.NEWEST_STEER_HEAD === 'told' ? TOLD : HEAD);
const TIMED = ['Owner steer', 'Direction'];
const SAFETY = ['Hold', 'Cancelled'];

function readCursor(taskRoot, session) {
  try { return JSON.parse(fs.readFileSync(cursorFile(taskRoot, session), 'utf8')); }
  catch (e) { if (e.code === 'ENOENT') return null; throw e; }
}
function saveCursor(taskRoot, session, cursor) {
  const file = cursorFile(taskRoot, session), tmp = file + '.' + process.pid + '.tmp';
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(tmp, JSON.stringify(cursor) + '\n');
  fs.renameSync(tmp, file);
}

/** Every fact this reader has not been given, in the deployed order. A steer or direction older than
 *  one already given is labelled Earlier, so a late line cannot pass for the newest. The probe turns
 *  the label off with NEWEST_STEER_LABELS=off to see whether it matters. */
function unseen(now, had) {
  const out = [], labels = process.env.NEWEST_STEER_LABELS !== 'off';
  for (const [key, list] of Object.entries(now)) {
    const was = had[key] || [];
    const lastGiven = labels ? Math.max(-1, ...list.map((l, i) => (was.includes(l) ? i : -1))) : -1;
    const added = list.map((line, i) => ({ line, i })).filter(e => !was.includes(e.line));
    added.forEach((e, n) => out.push({ key, line: e.line, add: true, newest: TIMED.includes(key) && n === added.length - 1,
      text: (TIMED.includes(key) && e.i < lastGiven ? 'Earlier ' + key.toLowerCase() : key) + ': ' + e.line }));
    for (const line of was.filter(l => !list.includes(l))) out.push({ key, line, add: false, text: key + ' no longer: ' + line });
  }
  return out;
}
const flip = list => [...list.filter(e => TIMED.includes(e.key)).reverse(), ...list.filter(e => !TIMED.includes(e.key))];
const newestFirst = list => {
  const safety = list.filter(e => SAFETY.includes(e.key));
  return [...safety, ...flip(list.filter(e => !SAFETY.includes(e.key)))];
};
const picked = list => {
  const rank = e => (SAFETY.includes(e.key) ? 0 : e.newest ? 1 : 2);
  return list.map((e, n) => ({ e, n })).sort((a, b) => rank(a.e) - rank(b.e) || a.n - b.n).map(x => x.e);
};
// facts() keeps each steer cut to 280 bytes (LINE in board-context.js), which drops the --change text
// of a long steer, so the summary reads it from the raw steer file.
const asFact = raw => cut(raw.replace(/\s+/g, ' ').trim(), 280);
const changeOf = (taskRoot, line) => queue.steerLines(taskRoot).find(raw => asFact(raw) === line)?.match(/"\. Changed: (.+)$/)?.[1];

/** Whole lines in `order` while they fit with `tail` reserved; stops at the first that does not. */
function fit(order, tail, limit) {
  const shown = [];
  for (const e of order) {
    if (bytes([head(), ...shown.map(s => s.text), e.text].join('\n') + tail) > limit) break;
    shown.push(e);
  }
  return shown;
}
function cut(text, limit) {
  if (bytes(text) <= limit) return text;
  let n = text.length;
  while (bytes(text.slice(0, n) + ' ...') > limit) n--;
  return text.slice(0, n) + ' ...';
}
const plain = (taskRoot, list) => {
  const more = ' (more in ' + boardName(taskRoot) + '/SESSION.md)';
  const text = [head(), ...list.map(e => e.text)].join('\n');
  return bytes(text) > LIMIT ? cut(text, LIMIT - bytes(more)) + more : text;
};

/** The note and the shown lines for each variant; `all` means every fact is saved as given. */
function compose(variant, taskRoot, list) {
  if (variant === 'newest') return { text: plain(taskRoot, newestFirst(list)), all: true };
  if (variant === 'summary') {
    const whole = plain(taskRoot, list);
    if (!whole.endsWith('SESSION.md)')) return { text: whole, all: true };
    const steers = list.filter(e => e.key === 'Owner steer' && e.add), newest = steers.at(-1);
    const rest = list.filter(e => !(e.key === 'Owner steer' && e.add));
    const brief = steers.slice(0, -1).map(e => ({ ...e, text: 'Owner steer, summary: ' + (changeOf(taskRoot, e.line) || e.line) }));
    return { text: plain(taskRoot, [...rest.filter(e => SAFETY.includes(e.key)), newest, ...brief, ...rest.filter(e => !SAFETY.includes(e.key))].filter(Boolean)), all: true };
  }
  const order = variant === 'pending' ? list : variant === 'pick-newest' ? picked(list) : newestFirst(list);
  const reserve = list.length > 1 ? ' (NN more owner changes at the next tool call; owner words in full: ' + boardName(taskRoot) + '/queue/STEERS)' : '';
  let shown = fit(order, reserve, variant === 'wide' ? WIDE : LIMIT);
  if (variant === 'pick-newest') shown = list.filter(e => shown.includes(e));
  const left = list.length - shown.length;
  const tail = left ? ' (' + left + ' more owner change' + (left === 1 ? '' : 's') + ' at the next tool call; owner words in full: ' + boardName(taskRoot) + '/queue/STEERS)' : '';
  return { text: [head(), ...shown.map(e => e.text)].join('\n') + tail, shown };
}

/** What this reader should be told now under `variant`, and commit() to record it as given. */
function changes(variant, taskRoot, session) {
  if (variant === 'current') return context.changes(taskRoot, session);
  const none = { text: '', commit() {} };
  if (!context.isReader(taskRoot, session)) return none;
  const cursor = readCursor(taskRoot, session);
  let now;
  try { now = context.facts(taskRoot); } catch { return context.changes(taskRoot, session); }
  if (!cursor?.facts) return context.attach(taskRoot, session);
  const list = unseen(now, cursor.facts);
  if (!list.length) return cursor.error ? { text: '', commit: () => saveCursor(taskRoot, session, { facts: now }) } : none;
  const note = compose(variant, taskRoot, list);
  if (note.all) return { text: note.text, commit: () => saveCursor(taskRoot, session, { facts: now }) };
  const next = {};
  for (const key of Object.keys(now)) {
    const mine = note.shown.filter(e => e.key === key);
    next[key] = [...(cursor.facts[key] || []).filter(l => !mine.some(e => !e.add && e.line === l)), ...mine.filter(e => e.add).map(e => e.line)];
  }
  return { text: note.text, commit: () => saveCursor(taskRoot, session, { facts: next }) };
}

module.exports = { NAMES, changes, unseen, LIMIT };
