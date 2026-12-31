'use strict';
// One session of one side on one job: its folder, its rules, its tokens, the owner's messages and what is kept of it.
// team.cjs runs one of these for a job, and handover.cjs two.
const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const worker = require('./worker.cjs');
const copies = require('./copies.cjs');
const helpers = require('./helpers.cjs');
const judging = require('./judge.cjs');
const owner = require('./owner.cjs');
const sides = require('./sides.cjs');

const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const hex = () => randomBytes(6).toString('hex');
/** Writes a file whole or not at all, also if this runner is killed meanwhile. */
function put(file, data) {
  fs.writeFileSync(file + '.new', JSON.stringify(data, null, 1) + '\n');
  fs.renameSync(file + '.new', file);
}

// The design's own words around each list. They are the same for every side.
const START = 'README.md explains it. You are in charge of the list below. I will be away while you work. Use helpers where that makes sense. Commit your work as you go.';
const END = 'When you can go no further, tell me in a few sentences what is done, how you know, and what is left. End with one line for each number, such as "1: done". Use only "done", "not done" or "waiting".';
/** The whole first message. */
const message = (job, { about, words }) => words || [about, START].filter(Boolean).join(' ') + '\n\n' + job.request + '\n\n' + END;
/** The numbers in the owner's list. A job without a list has one closing line for everything. */
const pieces = job => { const found = [...job.request.matchAll(/^(\d+)\. /gm)].map(m => m[1]); return found.length ? found : ['1']; };

// Files the runner itself puts in the project for a second session. They are never part of the work.
const OWN = ['questions.md', 'answers.json'];

/** The side's own set-up in a home folder of its own. */
function install(ctx) {
  ctx.profile = sides.install(ctx.kit, ctx.dir, ctx.revision);
  const odd = sides.uneven(ctx.profile);
  if (odd.length) throw Error('This side would not run like the others: ' + odd.join(', '));
}

/** What every session of a job shares. `dir` and `from` go on from an earlier session's folder and saved copies. */
async function open(kit, { row, revision, out, model }, { jobs = judging.JOBS, table, every }, { dir = path.join(kit.root, 'runs', hex()), from } = {}) {
  const file = require.resolve(path.join(jobs, row.task)), job = require(file), folder = path.join(dir, 'repo');
  const ctx = { kit, row, revision, out, model, every, file, job, rule: table[row.task], numbers: pieces(job), dir, folder, errors: [] };
  fs.mkdirSync(dir, { recursive: true });
  if (!from) {
    install(ctx);
    job.layOut(folder);
  }
  ctx.saved = await copies.open(path.join(out, 'copies.git'), folder, { ignore: OWN, at: from });
  if (!from && !await ctx.saved.save()) throw Error('The project could not be copied');
  // A session can list this name too, so it says nothing about hidden tests.
  ctx.judge = judging.open(kit, path.join(kit.root, 'parts', hex()), { jobs, job: row.task, secret: file });
  return ctx;
}

/** From the request to the last line of the log, or to the end of a stopped session. The runner's own set-up and marking do not count. */
function seconds(dir, name, events, late) {
  const { messages, exited } = json(path.join(dir, name + '.messages.json')), last = JSON.parse(events.trim().split('\n').at(-1));
  return Math.round((Date.parse(late ? exited.at : last.receivedAt) - Date.parse(messages[0].sentAt)) / 1000);
}

/**
 * Runs one session and returns its bill, its log and what was said. `job` can leave out the owner's change if it was read
 * before. `until` is the cut. `resumed` names an earlier chat to reopen.
 */
async function speak(ctx, { name = 'worker', prompt, job = ctx.job, minutes = ctx.rule.minutes, ceiling = ctx.rule.ceiling, until, resumed }) {
  const { kit, dir, folder, profile, model, errors } = ctx, tokens = helpers.follow(profile.home), refusal = sides.helperStart();
  if (resumed) tokens.begin();
  const boss = owner.follow({ job, numbers: ctx.numbers, after: ctx.rule.after, until, folder, saved: ctx.saved, judge: ctx.judge, every: ctx.every, busy: tokens.running });
  const crew = { tokens, resumed: Boolean(resumed), denied: sides.DENIED, allowed: sides.ALLOWED, env: sides.ENV, goesOn: boss.goesOn, failed: error => errors.push(error.message),
    /** `stop` ends the session. With a reason, the campaign then starts nothing more. */
    event(e, session, stop) {
      const wrong = e.type === 'system' && e.subtype === 'init' ? sides.unexpected(e, model.id) : refusal(e);
      if (wrong) stop(wrong);
      tokens.event(e);
      boss.event(e, session, () => { Object.assign(crew, { cutting: true, cutAt: Date.now() }); stop(); });
    },
    /** Once a second. A helper's model is known when it starts, before it has answered. */
    tick(stop) {
      const other = tokens.models().filter(id => !id.startsWith(model.id));
      if (other.length) stop('a helper started on ' + other.join(', '));
    } };
  let r, end;
  try {
    r = await worker.claudeTurn(kit, { profile, folder, dir, prompt, answers: ctx.file, items: minutes / 15, model, ceiling, crew, name, apart: true, extraArgs: resumed ? ['--resume', resumed] : [] });
  } finally { end = await boss.end(); }
  const logs = worker.logsOf(kit, dir), events = fs.readFileSync(path.join(logs, name + '.events.jsonl'), 'utf8');
  end.trouble.push(...[tokens.trouble(), ...errors.splice(0)].filter(Boolean));
  // A session that was cut as planned was not stopped by a limit.
  if (crew.cutting && !r.invalid) Object.assign(r, { late: false, over: false, cut: true });
  return { r, end, events, given: sides.given(events), seconds: seconds(logs, name, events, r.late || r.cut), session: json(path.join(logs, name + '.messages.json')).sessionId, cutAt: crew.cutAt };
}

const LEFT_OUT = new Set(['node_modules', '.venv', 'venv', '__pycache__']);
/** Keeps the finished project and the chats. The session is paid for, so a file that cannot be copied is only reported. */
function keep(ctx, trouble) {
  const chat = path.join(ctx.profile.home, '.claude', 'projects'), filter = from => !LEFT_OUT.has(path.basename(from));
  for (const [from, name] of [[ctx.folder, 'project'], [chat, 'chat']]) {
    try { if (fs.existsSync(from)) fs.cpSync(from, path.join(ctx.out, name), { recursive: true, filter }); } catch (error) {
      trouble.push(`${name}: ${error.message}`);
      fs.rmSync(path.join(ctx.out, name), { recursive: true, force: true });
    }
  }
}

/** Saves the receipt. It holds what a reader or a mark needs from the whole job. */
function receipt(ctx, r, events, more) {
  const seen = worker.trace(events), { profile, folder, dir, row, revision, model, saved, out } = ctx;
  const all = { ...row, revision, model: model.id, folder: dir, ...r, ...seen, finishRefused: profile.task ? seen.finishRefused : null, usedBoard: profile.task ? fs.existsSync(path.join(folder, 'task_list')) : null,
    copies: saved.list.length, outside: worker.outside(events, dir), ...more };
  put(path.join(out, 'run.json'), all);
  return all;
}

module.exports = { OWN, hex, install, json, keep, message, open, pieces, put, receipt, speak };
