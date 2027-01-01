'use strict';
// The handover job: a first session that is cut without warning, and a second one that has only the folder. For stock there
// is one more kind of second session, which reopens the first chat with the client's own --resume.
// Design: docs/harness-investigation/build/real-use.md, section 2.
const fs = require('node:fs');
const path = require('node:path');
const copies = require('./copies.cjs');
const quiz = require('./quiz.cjs');
const worker = require('./worker.cjs');
const { notCut, spent, unknown } = require('./team-score.cjs');
const { hex, install, json, keep, message, open, put, receipt, speak } = require('./team-session.cjs');

/** Ten tool calls of the lead after piece 2 first passes with the owner's change, or 40 minutes if it never does. */
const CUT = { piece: '2', calls: 10, minutes: 40 };
const FRONT = "The earlier session ended without warning. ", STOPPED = 'The earlier session has stopped. ', QUIZ = "Before you change anything, answer questions.md in answers.json. Write 'not known' where you cannot tell. Then carry on with this list.";

const copy = (from, to, filter) => fs.cpSync(from, to, { recursive: true, preserveTimestamps: true, verbatimSymlinks: true, force: true, filter });
const PROJECTS = '.claude/projects/', CHAT = /^\.claude\/projects\/[^/]+\/(?!memory\/)/;

/**
 * A chat as a crash would leave it. Asked to stop, the client adds that the user interrupted it. No crash writes that, and
 * nothing after the moment of the cut belongs to the first session. The lines before it stay as they are.
 */
function asCrashed(text, cutAt) {
  const lines = text.split('\n'), end = lines.findIndex(line => { try { const e = JSON.parse(line); return Date.parse(e.timestamp) >= cutAt || /\[Request interrupted by user/.test(JSON.stringify(e.message?.content ?? '')); } catch { return false; } });
  return end < 0 ? text : lines.slice(0, end).join('\n') + '\n';
}

/**
 * Saves the moment of the cut: the whole project, the first session's chats, and what else it changed in its home folder.
 * `was` lists the home folder as it was installed. first.json is written last, so a cut without it does not count.
 */
function saveCut(ctx, part, was) {
  const to = path.join(ctx.out, 'cut'), home = ctx.profile.home, last = ctx.saved.list.at(-1);
  copy(ctx.folder, path.join(to, 'project'));
  for (const file of copies.walk(home)) {
    if (!file.name.startsWith('.claude') || was.get(file.name) === file.size + ' ' + file.time) continue;
    const chat = CHAT.test(file.name), at = chat ? path.join(to, 'chat', file.name.slice(PROJECTS.length)) : path.join(to, 'home', file.name);
    fs.mkdirSync(path.dirname(at), { recursive: true });
    if (chat && at.endsWith('.jsonl')) fs.writeFileSync(at, asCrashed(fs.readFileSync(path.join(home, file.name), 'utf8'), part.cutAt));
    else fs.copyFileSync(path.join(home, file.name), at);
  }
  fs.writeFileSync(path.join(to, 'events.jsonl'), part.events);
  const { events, ...rest } = part, first = { ...rest, dir: ctx.dir, copy: { n: last.n, id: last.id } };
  put(path.join(to, 'first.json'), first);
  return first;
}

/**
 * Puts the folder back as it was at the cut, at the same path, with the side's set-up installed anew. Everything that the
 * first session left in the client's or a build's own files comes back too, such as the client's memory of the project. Its
 * chats come back only for a session that reopens one.
 */
function renew(ctx, resumed) {
  const from = path.join(ctx.out, 'cut'), { dir, folder } = ctx;
  for (const name of ['repo', 'home', 'harness', 'install.json', 'isolation-check']) fs.rmSync(path.join(dir, name), { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  install(ctx);
  copy(path.join(from, 'project'), folder);
  if (fs.existsSync(path.join(from, 'home'))) copy(path.join(from, 'home'), ctx.profile.home);
  if (resumed) copy(path.join(from, 'chat'), path.join(ctx.profile.home, PROJECTS));
}

/** Lays out the questions, and keeps them out of the project's own Git. Returns how to take them away again. */
function ask(ctx) {
  const exclude = path.join(ctx.folder, '.git', 'info', 'exclude'), git = fs.existsSync(path.join(ctx.folder, '.git')) && fs.statSync(path.join(ctx.folder, '.git')).isDirectory(), before = fs.existsSync(exclude) ? fs.readFileSync(exclude) : null;
  fs.writeFileSync(path.join(ctx.folder, 'questions.md'), quiz.QUESTIONS);
  if (git) {
    fs.mkdirSync(path.dirname(exclude), { recursive: true });
    fs.writeFileSync(exclude, (before || '') + '\n/questions.md\n/answers.json\n');
  }
  return () => {
    const file = path.join(ctx.folder, 'answers.json'), said = fs.existsSync(file) ? quiz.text(fs.readFileSync(file)) : null;
    for (const name of ['questions.md', 'answers.json']) fs.rmSync(path.join(ctx.folder, name), { recursive: true, force: true });
    if (git) before ? fs.writeFileSync(exclude, before) : fs.rmSync(exclude, { force: true });
    return said;
  };
}

/** What stands before the list in the second session. A lead that stopped by itself was not cut, and nobody is told that it was. */
const opening = first => (notCut(first.end.cut) ? STOPPED : FRONT) + QUIZ;

/**
 * What the first session leaves of the job's ceiling. One without a total was charged all of it, so there its files count,
 * with the margin at which a ceiling stops a session. Then both sessions together stay within what the job reserved.
 */
const left = (ceiling, r) => Math.max(ceiling - (unknown(r) ? Math.ceil(spent(r) * worker.BEHIND) : r.tokens), 1);

/** The second session. The owner's change is sent again only if the first session never read it. */
async function carryOn(ctx, first, resumed) {
  renew(ctx, resumed);
  const heard = first.end.messages.some(m => m.kind === 'change' && m.readAt), collect = ask(ctx);
  fs.writeFileSync(path.join(ctx.out, 'second.started'), '');
  try {
    return { ...await speak(ctx, { name: 'second-' + hex(), prompt: opening(first) + '\n\n' + message(ctx.job, ctx.rule), job: heard ? { ...ctx.job, messages: [] } : ctx.job, ceiling: left(ctx.rule.ceiling, first.r), resumed: resumed ? first.session : undefined }), answers: collect() };
  } catch (error) { collect(); throw error; }
}

/** What a session used: the client's own total, or what its files show if it was cut while the lead rested. */
const measured = r => r.told ?? (r.cut ? r.crew.lead + r.crew.helpers : r.tokens);

/**
 * One bill for both sessions. `paid` is false if an earlier attempt already paid for the first one. A first session without
 * a total was charged the whole ceiling, and the second still had a part of it. So the job is charged what it reserved at
 * most, as one is whose runner was killed, unless more than that is known to be used.
 */
function bill(first, second, paid, ceiling) {
  const both = [first.r, second.r], own = paid ? both : [second.r], sum = (list, f) => list.reduce((n, r) => n + (f(r) || 0), 0), all = sum(own, r => r.tokens);
  const tokens = paid && unknown(first.r) ? Math.max(Math.min(all, worker.reserve(ceiling)), sum(own, spent)) : all;
  return { ...second.r, cut: undefined, tokens, estimated: Math.min(sum(own, r => r.estimated), tokens), usd: sum(own, r => r.usd), tokensPartial: own.some(r => r.tokensPartial), told: undefined,
    whole: sum(both, measured), crew: Object.fromEntries(['lead', 'helpers', 'started'].map(key => [key, sum(both, r => r.crew[key])])), invalid: first.r.invalid || second.r.invalid };
}

const brief = part => ({ tokens: measured(part.r), estimated: part.r.told ? 0 : part.r.estimated || 0, seconds: part.seconds, late: part.r.late, crew: part.r.crew, ended: part.r.ended });

/** Runs the second session, pays for the job and keeps what a mark needs. */
async function finish(ctx, first, { record, paid, resumed }) {
  const second = await carryOn(ctx, first, resumed), r = bill(first, second, paid, ctx.rule.ceiling), events = fs.readFileSync(path.join(ctx.out, 'cut', 'events.jsonl'), 'utf8') + second.events;
  record(r);
  fs.writeFileSync(path.join(ctx.out, 'events.jsonl'), events);
  const { end } = second, trouble = [...first.end.trouble, ...end.trouble];
  copy(path.join(ctx.out, 'cut', 'chat'), path.join(ctx.out, 'chat'));
  keep(ctx, trouble);
  if (second.answers !== null) fs.writeFileSync(path.join(ctx.out, 'answers.json'), second.answers);
  return receipt(ctx, r, events, { given: second.given, seconds: first.seconds + second.seconds, handover: { ...first.end.cut, copy: first.copy.n, resumed: Boolean(resumed), changeRead: first.end.messages.some(m => m.kind === 'change' && m.readAt), sessions: [brief(first), brief(second)] },
    owner: { ...end, messages: [...first.end.messages, ...end.messages], trouble, missedCopies: first.end.missedCopies + end.missedCopies } });
}

/** Takes over the first session of another folder: its cut and its saved copies up to there. */
function adopt(from, out) {
  for (const name of ['cut', 'copies.git']) copy(path.join(from, name), path.join(out, name));
  fs.writeFileSync(path.join(out, 'adopted'), '');
  return json(path.join(out, 'cut', 'first.json'));
}
const isCut = dir => fs.existsSync(path.join(dir, 'cut', 'first.json'));

/** The last attempt at this row whose first session was cut and saved before the runner was killed. */
function earlier({ row, out }) {
  const past = path.join(path.dirname(out), 'attempts', row.id);
  return fs.existsSync(past) ? fs.readdirSync(past).map(Number).sort((a, b) => b - a).map(n => path.join(past, String(n))).find(isCut) : undefined;
}

async function work(kit, given, setup) {
  const before = given.from || earlier(given), first = before && adopt(before, given.out);
  const ctx = await open(kit, given, setup, first ? { dir: first.dir, from: first.copy.id } : {});
  try {
    if (first) return await finish(ctx, first, { record: given.record, paid: false, resumed: given.resumed });
    const was = new Map(copies.walk(ctx.profile.home).map(file => [file.name, file.size + ' ' + file.time]));
    const part = await speak(ctx, { prompt: message(ctx.job, ctx.rule), until: ctx.rule.cut });
    if (part.r.invalid) {
      given.record(part.r);
      fs.writeFileSync(path.join(given.out, 'events.jsonl'), part.events);
      return receipt(ctx, part.r, part.events, { given: part.given, seconds: part.seconds, owner: part.end });
    }
    return await finish(ctx, saveCut(ctx, part, was), { record: given.record, paid: true });
  } finally { ctx.judge.dispose(); }
}

/**
 * What a job used whose runner was killed, or null if nobody can say. Between the two sessions the first one's bill is
 * known. Once the second has started, the whole reservation counts.
 */
function used(out) {
  if (!isCut(out) || fs.existsSync(path.join(out, 'second.started'))) return null;
  if (fs.existsSync(path.join(out, 'adopted'))) return { late: false, exit: 0, usd: 1e-6, tokens: 1, tokensPartial: false, invalid: null };
  const { r } = json(path.join(out, 'cut', 'first.json'));
  return { ...r, late: true, estimated: r.estimated || 1 };
}

module.exports = { CUT, asCrashed, bill, isCut, left, used, work };
