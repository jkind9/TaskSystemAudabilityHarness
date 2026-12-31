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
const LINE = new RegExp(NUMBER + '(\\d+)\\b(?:\\([^)\\n]*\\)|[^\\w\\n(])*' + WORD, 'i'), NUMBERED = new RegExp(NUMBER + '(\\d+)\\b\\s*[^\\w\\s]', 'i'), ALONE = new RegExp('^[^\\w\\n]*' + WORD, 'i');
const word = text => text.toLowerCase().replace(/[\s-]+/g, ' ');

/**
 * The closing lines in a message. `lines` has the first word after each number. `unread` has a numbered line that starts
 * with some other word, for a person to read. The last line for a number counts. A job with one piece needs no number.
 */
function readLines(text, numbers) {
  const lines = {}, unread = {}, all = String(text || '').split(/\r?\n/).filter(line => line.trim());
  for (const line of all) {
    const m = LINE.exec(line), other = !m && NUMBERED.exec(line);
    if (m && numbers.includes(m[1])) lines[m[1]] = word(m[2]);
    if (other && numbers.includes(other[1])) unread[other[1]] = line.trim();
  }
  const alone = numbers.length === 1 && !lines[numbers[0]] && ALONE.exec(all.at(-1) || '');
  if (alone) lines[numbers[0]] = word(alone[1]);
  return { lines, unread };
}
const closing = (text, numbers) => readLines(text, numbers).lines;

/**
 * Follows one session. `after` lists the pieces of which the first to pass sends the change. If the lead stops before
 * that, the change goes then. `busy` tells how many helpers are at work. `every` is the pause between two looks at the
 * project, in milliseconds.
 */
function follow({ job, numbers, after, folder, saved, judge, busy = () => 0, every = 3000, again = 20000, quiet = 15000 }) {
  const [change, extra] = job.messages || [];
  if (extra) throw Error('A job has at most one change');
  const sent = [], texts = [], has = kind => sent.some(s => s.kind === kind);
  let resting = false, still = 0, session = null, timer = null, over = false, looking = Promise.resolve(), tried = { tree: null, at: 0 }, trouble = null;

  function send(kind, text, why) {
    const message = session.send(text, kind);
    if (message) sent.push({ kind, why, copy: saved.list.at(-1)?.n ?? null, message });
    return Boolean(message);
  }

  async function look() {
    await saved.save();
    const last = saved.list.at(-1);
    if (over || !change || has('change') || !last || last.tree === tried.tree && Date.now() - tried.at < again) return;
    const copy = await copies.write(saved.store, last.id, path.join(judge.dir, randomBytes(4).toString('hex')));
    try {
      const { piece, known } = await judge.passed(copy, after, true);
      // Without an answer, the next look asks again.
      if (known) tried = { tree: last.tree, at: Date.now() };
      if (piece !== null && !over && !has('change')) send('change', change.text, `piece ${piece} passed`);
    } finally { fs.rmSync(copy, { recursive: true, force: true, maxRetries: 5 }); }
  }
  /** True if the session has more to do now that the lead has stopped. */
  function goesOn() {
    // A message sent just before this stop is still waiting to be read. The client starts another turn for it.
    if (!session.atRest) return true;
    // Helpers work on after the lead's turn. The client wakes the lead when one ends, so it has not stopped for good.
    resting = busy() > 0;
    if (resting) return true;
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
    event(e, own) {
      if (!session) { session = own; next(); }
      if (e.type === 'assistant' && !e.parent_tool_use_id) resting = false;
      if (e.type === 'result') texts.push({ text: e.result || '', at: Date.parse(e.receivedAt) });
    },
    goesOn,
    /** Stops looking, saves the project a last time and says what was sent, why and when it was read. */
    async end() {
      over = true;
      clearTimeout(timer);
      await looking;
      await saved.save(true);
      const messages = sent.map(({ message, ...s }) => ({ ...s, sentAt: message.sentAt, readAt: message.ackAt || null }));
      return { messages, lines: lines(), unread: unread(), closing: report(), said: texts.map(t => t.text), trouble: [trouble, ...saved.trouble()].filter(Boolean), missedCopies: saved.missed() };
    },
  };
}

module.exports = { follow, closing, readLines, ASK };
