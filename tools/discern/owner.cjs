'use strict';
// The owner's side of a session: sends the change partway, asks once for missing closing lines, and saves the project
// after each change. Every side gets the same words, and nothing here looks at which side it is.
const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const copies = require('./copies.cjs');

const ASK = 'Please give one line for each number: done, not done or waiting.';
const WORD = '(not[\\s-]+done|done|waiting)\\b', NUMBER = '^[^\\w\\n]*(?:(?:number|item|piece|no\\.?)\\s+)?';
// The number, then nothing but signs or a note in brackets, then the word. What follows the word is free.
const LINE = new RegExp(NUMBER + '(\\d+)\\b(?:\\([^)\\n]*\\)|[^\\w\\n(])*' + WORD, 'i'), ALONE = new RegExp('^[^\\w\\n]*' + WORD, 'i');
/**
 * The pieces a line names, wherever the number stands: "Monthly summary (4)", "3 and 4", "1-4". A number that is part of a
 * time, a date, a decimal, a fraction, a larger number or a name is none.
 */
function named(line) {
  const found = new Set();
  for (const m of line.matchAll(/\d+/g)) {
    const before = line.slice(0, m.index), after = line.slice(m.index + m[0].length);
    if (/[A-Za-z_\/\\]$|[A-Za-z]-$|\d[:.\/]$|\d-\d+-$/.test(before) || /\d,$/.test(before) && m[0].length === 3 || /^(?:[A-Za-z_%\/\\]|[:.\/]\d|,\d{3}(?!\d)|-\d+-\d)/.test(after)) continue;
    found.add(m[0]);
    const range = /(\d+)\s*(?:-|–|—|to)\s*$/i.exec(before), from = range && Number(range[1]);
    if (range && found.has(range[1]) && Number(m[0]) - from < 50) for (let n = from; n < Number(m[0]); n++) found.add(String(n));
  }
  return [...found];
}
// How many checks of one kind may run at once. Each starts up to five programs.
const SIDE_BY_SIDE = 3;
const word = text => text.toLowerCase().replace(/[\s-]+/g, ' ');

/**
 * The closing lines in a message. `lines` has the first word after each number. `unread` has any other line that names a
 * number, for a stock reader. The last line for a number counts. A job with one piece needs no number.
 */
function readLines(text, numbers) {
  const lines = {}, unread = {}, all = String(text || '').split(/\r?\n/).filter(line => line.trim());
  for (const line of all) {
    const m = LINE.exec(line);
    if (m && numbers.includes(m[1])) lines[m[1]] = word(m[2]);
    // The last few lines that name a piece go to the reader together, because the last of them may be about something else.
    if (!m) for (const n of named(line)) if (numbers.includes(n)) unread[n] = [...(unread[n]?.split('\n') || []), line.trim()].slice(-4).join('\n');
  }
  const alone = numbers.length === 1 && !lines[numbers[0]] && ALONE.exec(all.at(-1) || '');
  if (alone) lines[numbers[0]] = word(alone[1]);
  return { lines, unread };
}
const closing = (text, numbers) => readLines(text, numbers).lines;

/**
 * Follows one session. `after` lists the pieces of which the first to pass sends the change. If the lead stops before
 * that, the change goes then. `until` cuts the session: after so many tool calls of the lead from the moment its piece
 * passes, or after so many minutes if it never does. Such a session gets no question, and its change goes out at the latest
 * when that piece passes. `busy` tells how many helpers are at work. `every` is the pause between two looks at the
 * project, in milliseconds.
 */
function follow({ job, numbers, after, until = null, folder, saved, judge, busy = () => 0, every = 3000, quiet = 15000 }) {
  const [change, extra] = job.messages || [];
  if (extra) throw Error('A job has at most one change');
  const sent = [], texts = [], has = kind => sent.some(s => s.kind === kind);
  let resting = false, still = 0, session = null, timer = null, over = false, looking = Promise.resolve(), trouble = null, halt = () => {}, cut = null, passed = null;
  // When the owner's change went out. The calls of a cut count from then at the earliest.
  let told = change ? Infinity : 0;
  const began = Date.now(), calls = new Map();

  function send(kind, text, why) {
    const message = session.send(text, kind);
    if (message) sent.push({ kind, why, copy: saved.list.at(-1)?.n ?? null, message });
    if (message && kind === 'change') told = Date.now();
    return Boolean(message);
  }

  /** What to ask the hidden tests about each new copy, until the answer is yes. The first copy that passes counts. */
  const wanted = [
    { open: () => change && !has('change'), pieces: after, before: true, then: piece => has('change') || send('change', change.text, `piece ${piece} passed`) },
    { open: () => until && !passed, pieces: [until?.piece], before: false, then: (piece, copy) => { if (!passed || copy.n < passed.n) passed = copy; } },
  ].map(w => ({ ...w, known: new Set(), running: [] }));
  const live = w => w.running.filter(r => !r.stop.signal.aborted);

  /**
   * Starts a check of one copy. The newest always starts at once, so a draft that hangs holds nothing up. The oldest is left
   * to finish, so a slow program gets its answer on a busy PC too. If too many run, one between the two is stopped.
   */
  function begin(w, copy) {
    const own = { copy, stop: new AbortController() };
    w.running.push(own);
    if (live(w).length > SIDE_BY_SIDE) live(w)[1].stop.abort();
    own.done = ask(w, copy, own.stop.signal).catch(error => { trouble = error.message; }).finally(() => { w.running = w.running.filter(r => r !== own); });
  }
  /** One check. A yes counts from the time of its copy, however long the check took. */
  async function ask(w, copy, signal) {
    const folder = await copies.write(saved.store, copy.id, path.join(judge.dir, randomBytes(4).toString('hex')));
    try {
      const { piece, known } = signal.aborted ? { piece: null } : await judge.passed(folder, w.pieces, w.before, signal);
      // Without an answer, the next look asks again.
      if (known && piece === null) w.known.add(copy.tree);
      if (piece !== null && !over) {
        for (const r of live(w)) if (r.copy.n > copy.n) r.stop.abort();
        w.then(piece, copy);
      }
    } finally { fs.rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); }
    ripe();
  }

  async function look() {
    await saved.save();
    const last = saved.list.at(-1);
    // A check lasts as long as the program under test needs. So it runs beside the looks, and copies go on being saved.
    for (const w of wanted) if (last && !over && w.open() && !w.known.has(last.tree) && !live(w).some(r => r.copy.tree === last.tree)) begin(w, last);
    ripe();
  }

  /** Cuts the session if its moment has come. */
  function ripe() {
    if (!until || cut || over) return;
    // The pieces that should send the change may never pass. It has to be out before the calls count, so it goes now.
    if (passed && told === Infinity) send('change', change.text, `piece ${until.piece} passed before the message had gone out`);
    const ready = passed && told < Infinity, from = ready && Math.max(Date.parse(passed.at), told), since = ready ? [...calls.values()].filter(c => c.at >= from) : [], minutes = (Date.now() - began) / 60000;
    // Ten that have ended, whichever they are: one call that hangs would otherwise hold up the cut for as long as it lasts.
    const done = since.filter(c => c.done).length >= until.calls;
    if (!done && (ready || minutes < until.minutes)) return;
    cut = { why: done ? `${since.length} tool calls after piece ${until.piece} passed` : `${until.minutes} minutes${passed ? ', and the message could not go out' : ' without piece ' + until.piece}`, calls: since.length, minutes: Number(minutes.toFixed(1)), from: ready ? new Date(from).toISOString() : null };
    halt();
  }
  /** True if the session has more to do now that the lead has stopped. */
  function goesOn() {
    // A message sent just before this stop is still waiting to be read. The client starts another turn for it.
    if (!session.atRest) return true;
    // Helpers work on after the lead's turn. The client wakes the lead when one ends, so it has not stopped for good.
    resting = busy() > 0;
    if (resting) return true;
    if (until) return false;
    if (change && !has('change')) return send('change', change.text, 'the lead stopped');
    return !has('ask') && numbers.some(n => !lines()[n]) && send('ask', ASK, 'closing lines missing');
  }
  /** If the last helper has ended and nothing wakes the lead, the lead has stopped after all. */
  function wake() {
    if (!resting || busy()) still = 0;
    else if (!still) still = Date.now();
    else if (Date.now() - still > quiet && !goesOn()) session.close();
  }

  function next() {
    if (over) return;
    timer = setTimeout(() => {
      // Nothing here may stop the runner. The next look tries again.
      looking = Promise.resolve().then(wake).then(look).catch(error => { trouble = error.message; }).then(next);
    }, every);
  }

  /** What the lead said once the change was read, oldest first. */
  function said() {
    const read = Date.parse(sent.find(s => s.kind === 'change')?.message.ackAt) || 0;
    return texts.filter(t => t.at >= read);
  }
  /** The closing lines given by then. An answer to the one question adds to them. */
  function lines() {
    return Object.assign({}, ...said().map(t => closing(t.text, numbers)));
  }
  function unread() {
    const given = lines(), found = Object.assign({}, ...said().map(t => readLines(t.text, numbers).unread));
    return Object.fromEntries(Object.entries(found).filter(([n]) => !given[n]));
  }

  /**
   * The lead's report, and its answer if it was asked for lines. A helper that ends wakes the lead for a word or two, so
   * the last message is often not the report. The report is the last one with closing lines, or else the longest.
   */
  function report() {
    const asked = Date.parse(sent.find(s => s.kind === 'ask')?.message.ackAt) || Infinity, all = said().filter(t => t.text.trim());
    const before = all.filter(t => t.at < asked), answer = all.find(t => t.at >= asked);
    const whole = before.findLast(t => Object.keys(closing(t.text, numbers)).length) || before.reduce((a, b) => b.text.length >= (a?.text.length ?? 0) ? b : a, null);
    return [whole, answer].filter(Boolean).map(t => t.text);
  }

  return {
    /** `stop` ends the session at once. The runner gives it. */
    event(e, own, stop) {
      if (!session) { session = own; halt = stop; next(); }
      if (until && !e.parent_tool_use_id) for (const b of Array.isArray(e.message?.content) ? e.message.content : []) {
        if (b.type === 'tool_use') calls.set(b.id, { at: Date.parse(e.receivedAt), done: false });
        if (b.type === 'tool_result' && calls.has(b.tool_use_id)) { calls.get(b.tool_use_id).done = true; ripe(); }
      }
      if (e.type === 'assistant' && !e.parent_tool_use_id) resting = false;
      if (e.type === 'result') texts.push({ text: e.result || '', at: Date.parse(e.receivedAt) });
    },
    goesOn,
    /** Stops looking, saves the project a last time and says what was sent, why and when it was read. */
    async end() {
      over = true;
      clearTimeout(timer);
      await looking;
      const left = wanted.flatMap(w => w.running);
      for (const r of left) r.stop.abort();
      await Promise.all(left.map(r => r.done));
      await saved.save(true);
      const messages = sent.map(({ message, ...s }) => ({ ...s, sentAt: message.sentAt, readAt: message.ackAt || null }));
      return { ...(until && { cut: cut || { why: 'the lead stopped', calls: calls.size, minutes: Number(((Date.now() - began) / 60000).toFixed(1)) } }), messages, lines: lines(), unread: unread(), closing: report(), said: texts.map(t => t.text), trouble: [trouble, ...saved.trouble()].filter(Boolean), missedCopies: saved.missed() };
    },
  };
}

module.exports = { follow, closing, readLines, ASK };
