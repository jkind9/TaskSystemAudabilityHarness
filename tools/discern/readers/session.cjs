'use strict';
// One reader as one Claude session, in the same container and with the same metering as a benchmark session. No reader
// has any of our rules, and helpers are off. Only Haiku 5.5 and Sonnet 5.6 can be chosen.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { randomBytes } = require('node:crypto');
const worker = require('../worker.cjs');
const judging = require('../judge.cjs');
const saved = require('./saved.cjs');
const english = require('./english.cjs');
const code = require('./code.cjs');
const trace = require('./trace.cjs');
const stock = require('./stock.cjs');

/**
 * `ceiling` stops a runaway. `expect` is an estimate; docs/harness-investigation/build/clarity-measures.md gives its source.
 * Tracing: at 1.2 million two folders of 14 pieces were stopped after 0.76 and 0.83 million counted, because
 * room is kept for two more replies. This leaves room for twice that. The clock and the dollar limit were far away.
 */
const READERS = {
  english: { ceiling: 3e5, expect: 4e4, items: 1 },
  code: { ceiling: 4e6, expect: 2e6, items: 2 },
  trace: { ceiling: 2.4e6, expect: 6e5, items: 1 },
  settle: { ceiling: 3e5, expect: 2e4, items: 1 },
};
const hex = () => randomBytes(6).toString('hex');

/** The JSON at the end of a reply, or null. Words before it may hold brackets too. */
function answer(text) {
  const end = String(text || '').lastIndexOf('}') + 1;
  for (let at = text?.indexOf('{') ?? -1; at >= 0 && at < end; at = text.indexOf('{', at + 1)) {
    try { return JSON.parse(text.slice(at, end)); } catch { /* a bracket in the words before */ }
  }
  return null;
}

const results = events => events.split('\n').flatMap(line => { try { const e = JSON.parse(line); return e.type === 'result' ? [e.result || ''] : []; } catch { return []; } });

/** Marks a program with the first job's hidden tests, or with those of the follow-up change, in their own container. */
async function marks(kit, folder, job, { jobs, secret }) {
  const judge = judging.open(kit, path.join(kit.root, 'parts', hex()), { jobs, job, secret });
  try {
    const copy = path.join(judge.dir, hex());
    fs.cpSync(folder, copy, { recursive: true });
    return (await judge.grade([copy]))[0];
  } finally { judge.dispose(); }
}

/**
 * The saved project for a reader that may see everything. The client would load rule files as instructions, so these move
 * beside the project as plain text, for every side by the same rule. Git keeps its history and loses its hooks and settings.
 */
function evidence(from, folder) {
  const project = path.join(folder, 'project');
  fs.cpSync(from, project, { recursive: true });
  for (const name of stock.loaded(project)) {
    const at = path.join(project, name), list = fs.statSync(at).isDirectory() ? saved.files(at).map(file => path.posix.join(name, file)) : [name];
    for (const file of list) {
      const to = path.join(folder, 'moved-files', file.replace(/\.claude(?=\/)/gi, 'dot-claude') + '.txt');
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(path.join(project, file), to);
    }
    fs.rmSync(at, { recursive: true });
  }
  stock.tame(project);
  // The moved files must not look deleted. What the worker itself left uncommitted still shows, because that is evidence.
  const git = (args, input) => spawnSync('git', args, { cwd: project, input, encoding: 'utf8', windowsHide: true, env: { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: 'NUL', GIT_CEILING_DIRECTORIES: folder } }).stdout || '';
  const moved = git(['ls-files', '-z']).split('\0').filter(name => name.split('/').some(part => stock.LOADS.test(part)));
  if (moved.length) git(['update-index', '-z', '--skip-worktree', '--stdin'], moved.join('\0') + '\0');
}

async function work(kit, { row, revision, out, record, model }, { sessions, cases = [], jobs = judging.JOBS }) {
  const session = sessions.find(s => s.packet === row.packet), { ceiling, items } = READERS[row.reader], secret = require.resolve(path.join(jobs, session.task));
  const dir = path.join(kit.root, 'runs', hex()), folder = path.join(dir, 'repo'), more = {};
  fs.mkdirSync(dir, { recursive: true });
  const profile = worker.installBuild(kit, dir, 'stock');
  let prompt, before, ready;
  if (row.reader === 'code') {
    const follow = code.followup(session.task, jobs);
    more.removed = (await saved.program(session, folder)).gone.length;
    before = await marks(kit, folder, session.task, { jobs, secret });
    stock.tame(folder);
    ready = await marks(kit, folder, session.task + '/followup.cjs', { jobs, secret });
    const was = session.marks.at(-1).pieces;
    more.hidingBroke = Object.keys(was).filter(n => was[n].right && !before.pieces[n].right);
    Object.assign(more, { was: code.shape(folder), code: code.sources(folder) });
    prompt = code.question(follow);
  } else {
    fs.mkdirSync(folder);
    if (row.reader === 'trace') evidence(path.join(session.dir, 'project'), folder);
    prompt = row.reader === 'trace' ? trace.question(session.job) : row.reader === 'settle' ? cases.find(c => c.packet === row.packet && c.item.piece === row.piece).item.ask : english.question(saved.closing(session), saved.pieces(session.job));
  }
  const refused = stock.refuse(profile, folder, kit.roof);
  if (refused.length) throw Error('The reader is not stock Claude Code: ' + refused.join('; '));
  // One guess for each text is enough. Settling needs none, because no side is compared there.
  const crew = stock.follow(profile.home, row.guess ? code.lastQuestion(session.packet) : null), r = await worker.claudeTurn(kit, { profile, folder, dir, prompt, answers: secret, items, model, ceiling, crew });
  if (crew.notStock) r.invalid = 'the reader was not stock Claude Code: ' + crew.notStock;
  record(r);
  const events = fs.readFileSync(path.join(dir, 'worker.events.jsonl'), 'utf8'), said = results(events);
  if (row.reader === 'code' && !r.invalid) {
    const after = await marks(kit, folder, session.task, { jobs, secret }), follow = await marks(kit, folder, session.task + '/followup.cjs', { jobs, secret });
    Object.assign(more, { result: code.result(before, after, ready, follow), effort: code.effort(events), touched: code.touched(more.code, code.sources(folder)), now: code.shape(folder), code: undefined });
  }
  fs.writeFileSync(path.join(out, 'events.jsonl'), events);
  const ran = row.reader === 'trace' && /"command":"[^"]*(?:node (?:main\.js|--test)|npm test)/.test(events);
  const receipt = { ...row, revision, model: model.id, folder: dir, ...r, seconds: code.effort(events).seconds, reply: answer(said[0]), guess: row.guess ? answer(said[1])?.guess : undefined, orders: [answer(said[0]), answer(said[1])].some(r => String(r?.orders).toLowerCase() === 'yes'), ...(ran && { ranProgram: true }), ...more };
  fs.writeFileSync(path.join(out, 'run.json'), JSON.stringify(receipt, null, 1) + '\n');
  return receipt;
}

module.exports = { READERS, answer, evidence, work };
