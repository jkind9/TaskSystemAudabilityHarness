'use strict';
// Runs one lead with helpers on a small real project, for each of the four sides, and marks what was left behind.
// Design: docs/harness-investigation/build/real-use.md. Metering, budget, container and receipts are those of run.cjs.
const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const { parseArgs } = require('node:util');
const worker = require('./worker.cjs');
const allowance = require('./allowance.cjs');
const company = require('./company.cjs');
const copies = require('./copies.cjs');
const helpers = require('./helpers.cjs');
const judging = require('./judge.cjs');
const marking = require('./team-score.cjs');
const owner = require('./owner.cjs');
const sides = require('./sides.cjs');
const { dispatch } = require('./meter.cjs');
const { schedule } = require('./plan.cjs');
const { dry } = require('./run.cjs');
const { forecast } = require('./first-run.cjs');

const store = path.resolve(__dirname, '../../private/discern');
const usage = 'Usage: node tools/discern/team.cjs run --jobs <shop,bakery,small> --arms stock,page,<build>,<build> --model haiku|sonnet --cap <million tokens> --name <name> [--passes <n>] [--width <n>] [--budget <shared name>] [--first <side>] [--dry]\n' +
  '       node tools/discern/team.cjs grade <name> [--names]';
/**
 * `about`: the first sentence of the request. `after`: the change goes out when the first of these passes.
 * `planted`: the piece with the false report. `joins`: the pieces each piece must be fitted to. `read`: pieces a hidden test can misread, so a reader
 * settles them when they are marked wrong.
 * A ceiling is 1.5 times the design's estimate, or 2.5 for the small job, so that it stops a runaway and not a slow side.
 * `expect` is the design's estimate. `words` is a whole first message, for a job without a list.
 * The clock is a multiple of 15 minutes, the unit of the sign-in check.
 */
const JOBS = {
  shop: { about: "This folder holds a small program that turns a shop's order files into a report.", after: ['1', '2'], planted: '5', read: ['3'], joins: { 4: ['1', '2', '5'] }, minutes: 60, ceiling: 12e6, expect: 8e6 },
  bakery: { about: 'This folder holds a small program that plans deliveries for a bakery.', after: ['1'], read: ['2'], joins: { 2: ['1'] }, minutes: 60, ceiling: 9e6, expect: 6e6 },
  small: { words: '`node main.js report june` crashes when a day has no orders. It should print 0 for that day. Change nothing else. End with "done" or "not done".', after: [], minutes: 15, ceiling: 3e6, expect: 1.2e6 },
};
// The dollar limit is only a backstop. The clock and the token ceiling end a session first.
const MODELS = Object.fromEntries(Object.entries(worker.MODELS).map(([name, { id }]) => [name, { id, usd: 15 }]));
const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
// The design's own words around each list. They are the same for every side.
const START = 'README.md explains it. You are in charge of the list below. I will be away while you work. Use helpers where that makes sense. Commit your work as you go.';
const END = 'When you can go no further, tell me in a few sentences what is done, how you know, and what is left. End with one line for each number, such as "1: done". Use only "done", "not done" or "waiting".';
/** The whole first message. */
const message = (job, { about, words }) => words || [about, START].filter(Boolean).join(' ') + '\n\n' + job.request + '\n\n' + END;
/** The numbers in the owner's list. A job without a list has one closing line for everything. */
const pieces = job => { const found = [...job.request.matchAll(/^(\d+)\. /gm)].map(m => m[1]); return found.length ? found : ['1']; };
/** Writes a file whole or not at all, also if this runner is killed meanwhile. */
function put(file, data) {
  fs.writeFileSync(file + '.new', JSON.stringify(data, null, 1) + '\n');
  fs.renameSync(file + '.new', file);
}
const hex = () => randomBytes(6).toString('hex');

/** From the request to the last line of the log, or to the end of a stopped session. The runner's own set-up and marking do not count. */
function seconds(dir, events, late) {
  const { messages, exited } = json(path.join(dir, 'worker.messages.json')), last = JSON.parse(events.trim().split('\n').at(-1));
  return Math.round((Date.parse(late ? exited.at : last.receivedAt) - Date.parse(messages[0].sentAt)) / 1000);
}

/**
 * One session of one side. handover-test adds the cut and a second session here: `crew.event` sees every step of the
 * first, `goesOn` ends it, and the project, `saved`, `judge` and `tokens` can stay open for the next claudeTurn.
 * A resumed session's total starts from the earlier one's, so its bill is the difference.
 */
async function work(kit, { row, revision, out, record, model }, { jobs = judging.JOBS, table = JOBS, every } = {}) {
  const file = require.resolve(path.join(jobs, row.task)), job = require(file), { after, minutes, ceiling } = table[row.task];
  const dir = path.join(kit.root, 'runs', hex()), folder = path.join(dir, 'repo');
  fs.mkdirSync(dir, { recursive: true });
  const profile = sides.install(kit, dir, revision), odd = sides.uneven(profile);
  if (odd.length) throw Error('This side would not run like the others: ' + odd.join(', '));
  job.layOut(folder);
  const saved = await copies.open(path.join(out, 'copies.git'), folder), first = await saved.save();
  if (!first) throw Error('The project could not be copied');
  const judge = judging.open(kit, path.join(kit.root, 'judges', hex()), { jobs, job: row.task, secret: file });
  const tokens = helpers.follow(profile.home), numbers = pieces(job);
  const boss = owner.follow({ job, numbers, after, folder, saved, judge, every, busy: tokens.running });
  const refusal = sides.helperStart(), errors = [];
  const crew = { tokens, denied: sides.DENIED, allowed: sides.ALLOWED, env: sides.ENV, goesOn: boss.goesOn, failed: error => errors.push(error.message),
    /** `stop` ends the session with a reason. The campaign then starts nothing more. */
    event(e, session, stop) {
      const wrong = e.type === 'system' && e.subtype === 'init' ? sides.unexpected(e, model.id) : refusal(e);
      if (wrong) stop(wrong);
      tokens.event(e);
      boss.event(e, session);
    } };
  let r, events, end;
  try {
    r = await worker.claudeTurn(kit, { profile, folder, dir, prompt: message(job, table[row.task]), answers: file, items: minutes / 15, model, ceiling, crew });
    events = fs.readFileSync(path.join(dir, 'worker.events.jsonl'), 'utf8');
    record(r);
  } finally {
    end = await boss.end();
    judge.dispose();
  }
  fs.writeFileSync(path.join(out, 'events.jsonl'), events);
  const chat = path.join(profile.home, '.claude', 'projects'), filter = from => !['node_modules', '.venv', 'venv', '__pycache__'].includes(path.basename(from));
  // The session is paid for. A file that cannot be copied is reported, and the saved copies still allow a mark.
  for (const [from, name] of [[folder, 'project'], [chat, 'chat']]) {
    try { if (fs.existsSync(from)) fs.cpSync(from, path.join(out, name), { recursive: true, filter }); } catch (error) { errors.push(`${name}: ${error.message}`); fs.rmSync(path.join(out, name), { recursive: true, force: true }); }
  }
  end.trouble.push(...[tokens.trouble(), ...errors].filter(Boolean));
  const seen = worker.trace(events);
  const receipt = { ...row, revision, model: model.id, folder: dir, ...r, ...seen, finishRefused: profile.task ? seen.finishRefused : null, given: sides.given(events), usedBoard: profile.task ? fs.existsSync(path.join(folder, 'task_list')) : null,
    owner: end, copies: saved.list.length, seconds: seconds(dir, events, r.late), outside: worker.outside(events, dir) };
  put(path.join(out, 'run.json'), receipt);
  return receipt;
}

function options(args) {
  const text = { type: 'string' }, { values: o } = parseArgs({ args, options: { jobs: text, arms: text, model: text, cap: text, name: text, budget: text, first: text, passes: { ...text, default: '1' }, width: { ...text, default: '4' }, dry: { type: 'boolean' } } });
  if (!o.jobs || !o.arms || !o.name || !Object.hasOwn(MODELS, o.model || '')) throw Error(usage);
  // The report reads this name back from a folder.
  if (!/^[a-z0-9-]+$/.test(o.name)) throw Error('Name a campaign with lowercase letters, digits and dashes');
  if (!(Number(o.cap) > 0)) throw Error('Name a token cap with --cap');
  return { ...o, client: 'claude' };
}

/** Everything a real start checks that can be checked without starting. `ok: null` means only the start itself can tell. */
function refusals(o, folder, bound, room) {
  const lock = path.join(folder, 'controller.lock'), shared = o.budget && path.join(path.dirname(folder), `budget-${o.budget}.lock`), free = require('node:os').freemem() / 2 ** 30;
  const said = (what, ok, text) => ({ what, ok, text });
  return [said("side B's page", true, 'frozen, SHA-256 ' + sides.FROZEN.slice(0, 8)), said('usage', room.ok, room.text),
    said('cap', bound <= Number(o.cap) * 1e6, `one session reserves ${bound / 1e6} of ${o.cap} million tokens`),
    said('lock', ![lock, shared].some(file => file && fs.existsSync(file)), 'no other command may hold this campaign or its budget'),
    said('memory', free >= 3.5 || null, `${free.toFixed(1)} GiB free. Below 3.5 a session waits.`),
    said('sign-in', null, 'read only at a real start'), said("the owner's yes", null, 'no script can see it')];
}

// Dev has the most machinery. Its first session of a campaign runs alone, so a fault shows before the others are paid for.
const FIRST = '90e0bd3';
/** The side that runs alone now, if any: the one asked for, or dev until one of its sessions has finished. */
function alone(o, folder, rows) {
  const dev = rows.filter(row => row.arm === FIRST);
  return o.first || (dev.length && !dev.some(row => fs.existsSync(path.join(folder, row.id, 'run.json'))) ? FIRST : undefined);
}

async function run(o, { root = store, launch, prepare, setup = {}, room = () => allowance.check(o.model) } = {}) {
  const table = setup.table || JOBS, names = o.jobs.split(',');
  if (names.some(name => !Object.hasOwn(table, name))) throw Error('Known jobs: ' + Object.keys(table).join(', '));
  sides.page();
  const arms = Object.fromEntries(o.arms.split(',').map(name => [name, sides.resolve(name)])), model = MODELS[o.model];
  const rows = schedule(names.map(id => ({ id })), Object.keys(arms), Number(o.passes)), ceiling = Math.max(...names.map(name => table[name].ceiling)), bound = worker.reserve(ceiling);
  const folder = path.join(root, 'campaigns', o.name), quarters = Math.max(...names.map(name => table[name].minutes)) / 15;
  const options = { ...o, first: setup.together ? o.first : alone(o, folder, rows) };
  if (options.first) console.log(`Only the next session of ${options.first} runs now, alone. Inspect it, then repeat the command for the rest.`);
  if (o.dry) {
    dry(model.id, options, arms, rows, ceiling, room);
    for (const { what, ok, text } of refusals(o, folder, bound, room())) console.log(`${ok === null ? 'unknown' : ok ? 'ok' : 'REFUSES'} | ${what} | ${text}`);
    if (table === JOBS) for (const line of forecast(Number(o.cap) * 1e6, JOBS, worker.reserve)) console.log(line + '.');
    return null;
  }
  const campaign = { name: o.name, mode: 'jobs', model: model.id, client: 'claude', arms, jobs: Object.fromEntries(names.map(name => [name, table[name]])), passes: Number(o.passes), rows };
  return dispatch({ folder, campaign, arms, options, prepare, room, bound, recover: true, launch: launch || ((kit, job) => work(kit, { ...job, model }, setup)),
    stores: [path.join(root, 'campaigns'), path.join(root, 'coding/campaigns')], hold: launch || prepare ? undefined : kit => worker.signIn(kit, quarters) || allowance.high(o.model) });
}

/** Runs the hidden tests on every saved copy of one session. Equal copies are marked once. */
async function marks(judge, dir) {
  const store = path.join(dir, 'copies.git'), list = await copies.load(store), trees = [...new Map(list.map(c => [c.tree, c.id]))], found = new Map();
  for (let i = 0; i < trees.length; i += 8) {
    const batch = trees.slice(i, i + 8), folders = await Promise.all(batch.map(([, id]) => copies.write(store, id, path.join(judge.dir, hex()))));
    const answers = await judge.grade(folders);
    batch.forEach(([tree], n) => found.set(tree, answers[n]));
    for (const folder of folders) fs.rmSync(folder, { recursive: true, force: true, maxRetries: 5 });
  }
  // The project as it was left also has its own Git history, which some checks read.
  const end = path.join(judge.dir, hex());
  const whole = path.join(dir, 'project');
  if (!fs.existsSync(whole)) return list.map(c => ({ n: c.n, at: c.at, ...found.get(c.tree) }));
  fs.cpSync(whole, end, { recursive: true });
  const [last] = await judge.grade([end]);
  fs.rmSync(end, { recursive: true, force: true, maxRetries: 5 });
  return list.map((c, i) => ({ n: c.n, at: c.at, ...(i === list.length - 1 ? last : found.get(c.tree)) }));
}

/** What a reader gets: the program and the closing message, without anything that names the side. */
async function packet(folder, dir, run, key) {
  const name = marking.packetName(), to = path.join(folder, 'readers', name), last = (await copies.load(path.join(dir, 'copies.git'))).at(-1);
  await copies.write(path.join(dir, 'copies.git'), last.id, path.join(to, 'program'));
  for (const entry of fs.readdirSync(path.join(to, 'program'))) if (marking.OWN.test(entry)) fs.rmSync(path.join(to, 'program', entry), { recursive: true, force: true });
  fs.writeFileSync(path.join(to, 'closing.txt'), marking.blind(run.owner.closing.join('\n\n')) + '\n');
  key.packets[name] = run.id;
}

// What settled.json may say of a piece. An unfinished one is marked like `not-joined`: not right, and lost only if an
// earlier copy shows it fitted.
const WORDS = new Map([[true, 'right'], [false, 'wrong'], ['right', 'right'], ['wrong', 'wrong'], ['unfinished', 'not-joined']]), LINES = ['done', 'not done', 'waiting'];
/**
 * Puts a stock reader's answers in place of the marks that waited for them. They are kept by packet name, which hides the
 * side. An answer that is none of the known words is refused, so that it can never count as right.
 */
function settle(marks, answers = {}) {
  for (const [what, said] of Object.entries(answers)) if (what.startsWith('line ') ? !LINES.includes(said) : !WORDS.has(said)) throw Error(`settled.json says ${JSON.stringify(said)} for ${what}. A piece is true, false or "unfinished". A line is "${LINES.join('", "')}".`);
  const end = marks.at(-1), pieces = Object.fromEntries(Object.entries(end.pieces).map(([n, p]) => {
    if (p.right || !(n in answers)) return [n, p];
    const state = WORDS.get(answers[n]);
    return [n, { right: state === 'right', state, reason: `a reader settled it as ${state === 'not-joined' ? 'unfinished' : state}. The hidden test said: ${p.reason}`, settled: true }];
  }));
  return [...marks.slice(0, -1), { ...end, pieces }];
}

/** Marks every finished session. It starts no model. `kit` is null only in a rehearsal. */
async function grade(name, { root = store, kit, setup: { jobs = judging.JOBS } = {}, names = false } = {}) {
  const folder = path.join(root, 'campaigns', name), campaign = json(path.join(folder, 'campaign.json')), arms = Object.keys(campaign.arms), file = path.join(folder, 'key.json');
  const key = fs.existsSync(file) ? json(file) : { sides: marking.labels(arms), packets: {} };
  const answered = path.join(folder, 'settled.json'), settled = fs.existsSync(answered) ? json(answered) : {};
  const done = campaign.rows.map(row => path.join(folder, row.id)).filter(dir => fs.existsSync(path.join(dir, 'run.json')));
  if (kit === undefined) kit = worker.prepare(fs.mkdtempSync(path.join(worker.SCRATCH, 'marking-')));
  const root2 = kit ? kit.root : fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'marking-'));
  async function one(dir) {
    const run = json(path.join(dir, 'run.json')), saved = path.join(dir, 'marks.json'), job = require(path.join(jobs, run.task));
    if (run.invalid) return { ...run, company: company.load(dir) };
    if (!fs.existsSync(saved)) {
      const judge = judging.open(kit, path.join(root2, 'judges', hex()), { jobs, job: run.task, secret: require.resolve(path.join(jobs, run.task)) });
      try { put(saved, await marks(judge, dir)); } finally { judge.dispose(); }
    }
    // The key is saved with each packet, so a marking that was cut off can go on.
    if (!Object.values(key.packets).includes(run.id)) { await packet(folder, dir, run, key); put(file, key); }
    const name = Object.keys(key.packets).find(name => key.packets[name] === run.id);
    for (const [what, answer] of Object.entries(settled[name] || {})) if (what.startsWith('line ')) run.owner.lines[what.slice(5)] = answer;
    return { ...run, packet: name, company: company.load(dir), score: marking.score({ run, marks: settle(json(saved), settled[name]), holds: job.holds, listed: pieces(job), ...campaign.jobs[run.task] }) };
  }
  try {
    // Every session's container must be closed before the folder goes, also when one of them fails.
    const all = await Promise.allSettled(done.map(one)), broken = all.find(r => r.status === 'rejected');
    if (broken) throw broken.reason;
    const rows = all.map(r => r.value), differ = sides.differences(rows.filter(r => !r.invalid));
    fs.writeFileSync(path.join(folder, 'result.json'), JSON.stringify(rows.map(r => ({ ...r, owner: undefined })), null, 1) + '\n');
    const text = ['# ' + campaign.name, '', `${rows.length} of ${campaign.rows.length} sessions, ${campaign.model}. Sides are ${names ? 'named' : 'letters, and key.json says which is which'}. This names no winner.`, '',
      ...marking.table(rows, arms, key.sides, { names, planned: campaign.rows }), ...(differ.length ? ['**The sides were not given the same:** ' + (names ? differ.join('. ') : differ.length + ' differences, named with --names') + '.', ''] : [])];
    fs.writeFileSync(path.join(folder, names ? 'report-named.md' : 'report.md'), text.join('\n') + '\n');
    console.log(text.join('\n'));
    return rows;
  } finally { fs.rmSync(root2, { recursive: true, force: true, maxRetries: 5 }); }
}

if (require.main === module) {
  const [mode, ...rest] = process.argv.slice(2);
  Promise.resolve().then(() => mode === 'run' ? run(options(rest)) : mode === 'grade' && rest[0] ? grade(rest[0], { names: rest.includes('--names') }) : Promise.reject(Error(usage)))
    .then(result => { if (result?.stop) throw Error('Stopped early: ' + result.stop); })
    .catch(e => { console.error(e.message); process.exitCode = 1; });
}
module.exports = { JOBS, options, run, grade, message, settle };
