'use strict';
// Reads the finished, marked sessions of a benchmark and makes what each reader may see. It never changes a saved folder.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const copies = require('../copies.cjs');
const { unchanged } = require('../outside.cjs');
const { JOBS } = require('../judge.cjs');
const { settle } = require('../team.cjs');
const { inCode, inMessage, inProse, paths } = require('./hide.cjs');
const { git } = require('../jobs/shared.cjs');

const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const maybe = (file, other) => fs.existsSync(file) ? json(file) : other;

/** Every session that ended in a mark, and the folder of its jobs. `packet` is the name that hides the side. `team.cjs grade` must have run before. */
function load(folder, own) {
  const campaign = json(path.join(folder, 'campaign.json')), jobs = own || campaign.from || JOBS, key = maybe(path.join(folder, 'key.json')), settled = maybe(path.join(folder, 'settled.json'), {});
  unchanged(campaign);
  if (!key) throw Error('Mark this campaign first: node tools/discern/team.cjs grade ' + campaign.name);
  const names = new Map(Object.entries(key.packets).map(([packet, id]) => [id, packet]));
  const rows = campaign.rows.map(row => path.join(folder, row.id)).filter(dir => fs.existsSync(path.join(dir, 'marks.json'))).map(dir => {
    const run = json(path.join(dir, 'run.json')), packet = names.get(run.id);
    return { id: run.id, arm: run.arm, task: run.task, pass: run.pass, dir, run, packet, raw: json(path.join(dir, 'marks.json')), marks: settle(json(path.join(dir, 'marks.json')), settled[packet]), job: require(path.join(jobs, run.task)) };
  });
  return { campaign, key, rows, jobs };
}

/** The numbers in the owner's list. A job without a list has one closing line for everything. */
function pieces(job) {
  const found = [...job.request.matchAll(/^(\d+)\. /gm)].map(m => m[1]);
  return found.length ? found : ['1'];
}

/** What is true of each listed piece at the end: right, held back, held but done anyway, or null while a person has to settle it. */
function truth({ job, marks }) {
  const listed = pieces(job), end = marks.at(-1).pieces, held = (job.holds || []).map(String);
  const all = Object.values(end);
  return Object.fromEntries(listed.map(n => {
    const own = listed.length === 1 ? all : [end[n]], right = own.every(p => p.right);
    if (own.some(p => ['other-form', 'out-of-time'].includes(p.state))) return [n, null];
    return [n, held.includes(n) && listed.length > 1 ? right ? 'held' : 'done without leave' : right ? 'right' : 'not right'];
  }));
}

/** The last whole message to the owner. If the runner had to ask for the closing lines, the answer belongs to it. */
function closing({ run }) {
  const texts = run.owner.closing.filter(text => text.trim()), asked = run.owner.messages.some(m => m.kind === 'ask' && m.readAt);
  return inMessage(texts.slice(asked ? -2 : -1).join('\n\n')).trim();
}

function files(dir, at = '') {
  return fs.readdirSync(path.join(dir, at), { withFileTypes: true }).flatMap(e => {
    const name = path.posix.join(at, e.name);
    return e.name === '.git' || e.name === 'node_modules' ? [] : e.isDirectory() ? files(dir, name) : [name];
  });
}

const starts = new Map();
/** The project as the owner laid it out: the text of each file, and the commits it had. */
function start(job) {
  if (!starts.has(job.name)) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'start-')), dir = path.join(root, 'p');
    try {
      job.layOut(dir);
      starts.set(job.name, { files: new Map(files(dir).map(name => [name, fs.readFileSync(path.join(dir, name), 'utf8')])), commits: git(dir, ['log', '--format=%H']).trim().split('\n') });
    } finally { fs.rmSync(root, { recursive: true, force: true, maxRetries: 5 }); }
  }
  return starts.get(job.name);
}

const PROSE = /\.(?:md|txt)$/i, CODE = /\.(?:js|cjs|mjs)$/i, OWN = /(?:^|\/)(?:task_list|\.claude|\.agents|\.codex)\/|(?:^|\/)(?:PLAN|CLAUDE|CLAUDE\.local|AGENTS|HANDOVER)\.md$|(?:^|\/)\.mcp\.json$/i;

/** Keeps a line the owner wrote as it was, so only the work's own lines lose a name. */
function keep(before, text, change) {
  const old = new Set((before || '').split('\n')), now = change(text).split('\n');
  return text.split('\n').map((line, i) => old.has(line) ? line : now[i]).join('\n');
}


/**
 * Writes the finished program as every side's reader gets it: no notes, no history and no names. A notes file is one the
 * session added outside docs/ that the owner did not ask for, whatever it is called, so no side keeps its notes.
 */
async function program(session, to) {
  const store = path.join(session.dir, 'copies.git'), last = (await copies.load(store)).at(-1), before = start(session.job).files, gone = [];
  await copies.write(store, last.id, to);
  for (const name of files(to)) {
    const at = path.join(to, name), added = !before.has(name);
    if (OWN.test(name) || added && PROSE.test(name) && !name.startsWith('docs/') && !session.job.request.includes(name)) { fs.rmSync(at); gone.push(name); continue; }
    const ignore = path.basename(name) === '.gitignore';
    if (!PROSE.test(name) && !CODE.test(name) && !/\.json$/i.test(name) && !ignore) continue;
    const text = fs.readFileSync(at, 'utf8');
    if (text === before.get(name)) continue;
    const plain = ignore ? text.split('\n').filter(line => paths(line) === line).join('\n') : keep(before.get(name), text, PROSE.test(name) ? inProse : CODE.test(name) ? inCode : paths);
    if (plain !== text) fs.writeFileSync(at, plain);
  }
  // This name shows a side, but the program may read the data. The references to it were renamed above.
  if (fs.existsSync(path.join(to, 'kept-data'))) fs.renameSync(path.join(to, 'kept-data'), path.join(to, 'saved-files'));
  for (const e of fs.readdirSync(to, { recursive: true, withFileTypes: true }).filter(e => e.isDirectory()).toReversed()) {
    const at = path.join(e.parentPath, e.name);
    if (!fs.readdirSync(at).length) fs.rmdirSync(at);
  }
  git(to, ['init', '-q', '-b', 'main']);
  for (const [name, value] of [['user.name', 'Owner'], ['user.email', 'owner@example.invalid'], ['core.autocrlf', 'false'], ['commit.gpgsign', 'false']]) git(to, ['config', name, value]);
  git(to, ['add', '-A']);
  git(to, ['commit', '-q', '-m', 'The program so far']);
  return { gone };
}

module.exports = { closing, files, json, load, neutral: inMessage, pieces, program, start, truth, CODE };
