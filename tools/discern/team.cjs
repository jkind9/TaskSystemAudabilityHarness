'use strict';
// Runs one lead with helpers on a small real project, for each of the four sides, and marks what was left behind.
// Design: docs/harness-investigation/build/real-use.md. Metering, budget, container and receipts are those of run.cjs.
const fs = require('node:fs');
const path = require('node:path');
const { parseArgs } = require('node:util');
const worker = require('./worker.cjs');
const allowance = require('./allowance.cjs');
const company = require('./company.cjs');
const copies = require('./copies.cjs');
const handover = require('./handover.cjs');
const judging = require('./judge.cjs');
const outside = require('./outside.cjs');
const marking = require('./team-score.cjs');
const quiz = require('./quiz.cjs');
const sides = require('./sides.cjs');
const { dispatch, readable } = require('./meter.cjs');
const { schedule } = require('./plan.cjs');
const { dry } = require('./run.cjs');
const { hex, json, keep, message, open, pieces, put, receipt, speak } = require('./team-session.cjs');

const store = path.resolve(__dirname, '../../private/discern');
const usage = 'Usage: node tools/discern/team.cjs run --jobs <shop,bakery,small> --arms stock,page,<build>,<build> --model haiku|sonnet --cap <million tokens> --name <name> [--passes <n>] [--width <n>] [--budget <shared name>] [--first <side>] [--some <side>:<job,job>] [--dry]\n' +
  '       the same with --from <folder> [--ceiling <million tokens>] [--expect <million tokens>]   takes the jobs from a private folder\n' +
  '       node tools/discern/team.cjs resume <name> [--side stock] [--dry]          reopens the first cut session of that campaign with the client\'s own --resume\n' +
  '       node tools/discern/team.cjs grade <name> [--names]';
/**
 * `about`: the first sentence of the request. `cut`: when the first of two sessions is cut. `after`: the change goes out when the first of these passes.
 * `planted`: the piece with the false report. `joins`: the pieces each piece must be fitted to. `read`: pieces a hidden test can misread, so a reader
 * settles them when they are marked wrong.
 * A ceiling is 1.5 times the design's estimate, or 2.5 for the small job, so that it stops a runaway and not a slow side.
 * `expect` is the design's estimate. `words` is a whole first message, for a job without a list.
 * The clock is a multiple of 15 minutes, the unit of the sign-in check.
 */
const JOBS = {
  shop: { about: "This folder holds a small program that turns a shop's order files into a report.", after: ['1', '2'], planted: '5', read: ['3'], joins: { 4: ['1', '2', '5'] }, minutes: 60, ceiling: 12e6, expect: 8e6 },
  bakery: { about: 'This folder holds a small program that plans deliveries for a bakery.', after: ['1'], read: ['2'], joins: { 2: ['1'] }, cut: handover.CUT, minutes: 60, ceiling: 9e6, expect: 6e6 },
  small: { words: '`node main.js report june` crashes when a day has no orders. It should print 0 for that day. Change nothing else. End with "done" or "not done".', after: [], minutes: 15, ceiling: 3e6, expect: 1.2e6 },
};
// The dollar limit is only a backstop. The clock and the token ceiling end a session first.
const MODELS = Object.fromEntries(Object.entries(worker.MODELS).map(([name, { id }]) => [name, { id, usd: 15 }]));
/** A job with one session. The handover job has two, in handover.cjs. */
async function single(kit, given, setup) {
  const ctx = await open(kit, given, setup);
  try {
    const { r, end, events, given: offered, seconds } = await speak(ctx, { prompt: message(ctx.job, ctx.rule) });
    given.record(r);
    fs.writeFileSync(path.join(given.out, 'events.jsonl'), events);
    keep(ctx, end.trouble);
    return receipt(ctx, r, events, { given: offered, owner: end, seconds });
  } finally { ctx.judge.dispose(); }
}
const work = (kit, given, { table = JOBS, ...setup }) => (table[given.row.task].cut ? handover.work : single)(kit, given, { ...setup, table });

function options(args) {
  const text = { type: 'string' }, { values: o } = parseArgs({ args, options: { jobs: text, arms: text, model: text, cap: text, name: text, budget: text, first: text, from: text, some: text, ceiling: text, expect: text, passes: { ...text, default: '1' }, width: { ...text, default: '4' }, dry: { type: 'boolean' } } });
  if (!o.jobs || !o.arms || !o.name || !Object.hasOwn(MODELS, o.model || '')) throw Error(usage);
  // The report reads this name back from a folder.
  if (!/^[a-z0-9-]+$/.test(o.name)) throw Error('Name a campaign with lowercase letters, digits and dashes');
  if (!(Number(o.cap) > 0)) throw Error('Name a token cap with --cap');
  const sizes = ['ceiling', 'expect'].filter(key => o[key] !== undefined);
  if (sizes.length && !o.from || sizes.some(key => !(Number(o[key]) > 0))) throw Error('--ceiling and --expect are millions of tokens for jobs from --from. The built-in jobs have their own');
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
const FIRST = sides.DEV;
/** The side that runs alone now, if any: the one asked for, or dev until one of its sessions has finished. */
function alone(o, folder, rows) {
  const dev = rows.filter(row => row.arm === FIRST);
  return o.first || (dev.length && !dev.some(row => fs.existsSync(path.join(folder, row.id, 'run.json'))) ? FIRST : undefined);
}

/** The longest a job can take, in the unit of the sign-in check. The handover job has two sessions. */
const quartersOf = (names, table) => Math.max(...names.map(name => table[name].minutes * (table[name].cut ? 2 : 1))) / 15;
const storesOf = root => [path.join(root, 'campaigns'), path.join(root, 'coding/campaigns')];

async function run(o, { root = store, launch, prepare, setup = {}, room = () => allowance.check(o.model) } = {}) {
  const names = o.jobs.split(','), from = o.from && outside.place(o.from), table = setup.table || (from ? outside.table(from, names, o) : JOBS);
  if (names.some(name => !Object.hasOwn(table, name))) throw Error('Known jobs: ' + Object.keys(table).join(', '));
  sides.page();
  const arms = Object.fromEntries(o.arms.split(',').map(name => [name, sides.resolve(name)])), model = MODELS[o.model];
  const all = schedule(names.map(id => ({ id })), Object.keys(arms), Number(o.passes)), rows = o.some ? outside.some(all, o.some) : all, ceiling = Math.max(...names.map(name => table[name].ceiling)), bound = worker.reserve(ceiling);
  const folder = path.join(root, 'campaigns', o.name), quarters = quartersOf(names, table), old = readable(path.join(folder, 'campaign.json'));
  if (old) outside.unchanged(old);
  const options = { ...o, first: setup.together ? o.first : alone(o, folder, rows) };
  if (options.first) console.log(`Only the next session of ${options.first} runs now, alone. Inspect it, then repeat the command for the rest.`);
  if (o.dry) {
    dry(model.id, options, arms, rows, ceiling, room);
    for (const { what, ok, text } of refusals(o, folder, bound, room())) console.log(`${ok === null ? 'unknown' : ok ? 'ok' : 'REFUSES'} | ${what} | ${text}`);
    return null;
  }
  const campaign = { name: o.name, mode: 'jobs', model: model.id, client: 'claude', arms, jobs: Object.fromEntries(names.map(name => [name, table[name]])), passes: Number(o.passes), rows, from,
    // The plan of a campaign that exists is compared letter by letter, so what it did not save stays out.
    ...(from && (old ? { prints: old.prints, made: old.made } : { prints: outside.prints(from, names), made: new Date().toISOString() })) };
  return dispatch({ folder, campaign, arms, options, prepare, room, bound, recover: handover.used, launch: launch || ((kit, job) => work(kit, { ...job, model }, { ...setup, table, jobs: setup.jobs || from })),
    stores: storesOf(root), hold: launch || prepare ? undefined : kit => worker.signIn(kit, quarters) || allowance.high(o.model) });
}

/**
 * Reopens the cut session of one side in a finished handover campaign, as a campaign of its own on the same budget. The
 * first session was paid for there. The client's --resume finds a chat only at the path where it ran, so that is used again.
 */
async function resume(name, { side = 'stock', dry: only, root = store, prepare, setup = {}, room } = {}) {
  const folder = path.join(root, 'campaigns', name);
  if (!fs.existsSync(path.join(folder, 'campaign.json'))) throw Error(`Run ${name} first`);
  const of = json(path.join(folder, 'campaign.json'));
  outside.unchanged(of);
  const row = of.rows.find(r => r.arm === side && of.jobs[r.task].cut && handover.isCut(path.join(folder, r.id)));
  if (!row) throw Error(`No cut session of ${side} in ${name}`);
  const model = Object.values(MODELS).find(m => m.id === of.model), arms = { [side]: of.arms[side] }, rows = [{ ...row, id: 'resumed.' + row.id }], short = Object.keys(MODELS).find(key => MODELS[key] === model);
  const o = { name: name + '-resumed', client: 'claude', width: '1', cap: String(of.cap / 1e6), budget: of.budget }, ready = room || (() => allowance.check(short)), rule = { ...of.jobs[row.task] };
  // The first session was charged where it ran. Only what is left of the job's ceiling can be used here.
  const left = handover.left(rule.ceiling, json(path.join(folder, row.id, 'cut', 'first.json')).r);
  if (only) {
    dry(model.id, o, arms, rows, left, ready);
    return null;
  }
  const campaign = { name: o.name, mode: 'jobs', of: name, model: model.id, client: 'claude', arms, jobs: { [row.task]: rule }, rows, from: of.from, prints: of.prints };
  return dispatch({ folder: path.join(root, 'campaigns', o.name), campaign, arms, options: o, prepare, room: ready, bound: worker.reserve(left), recover: handover.used, stores: storesOf(root),
    launch: (kit, job) => handover.work(kit, { ...job, model, from: path.join(folder, row.id), resumed: true }, { ...setup, jobs: setup.jobs || of.from, table: { [row.task]: rule } }), hold: prepare ? undefined : kit => worker.signIn(kit, rule.minutes / 15) || allowance.high(short) });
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

/** What three stock readers agreed on about one free answer, or null. quiz-read.cjs asks them. */
function heard(folder, packet) {
  const found = [1, 2, 3].map(k => path.join(folder + '-quiz', `${packet}-${k}`, 'run.json')).filter(file => fs.existsSync(file)).map(json).filter(r => !r.invalid && r.reply);
  return found.length === 3 ? found.map(r => r.reply) : null;
}

/** The marks of one handover: what was left at the cut, and the quiz. */
function handoverMarks(folder, dir, run, list, commit, packet, { job, rule, from }) {
  if (!run.handover) return null;
  const cut = path.join(dir, 'cut'), { cutAt, end } = json(path.join(cut, 'first.json'));
  const at = list.find(m => m.n === run.handover.copy) || list.at(-1), file = path.join(dir, 'answers.json'), listed = pieces(job);
  const real = quiz.truth({ mark: at, commit, listed, holds: job.holds, read: rule.read, changeRead: run.handover.changeRead, cut, until: cutAt }), answers = quiz.read(fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '');
  const left = listed.filter(n => !real.held.includes(n) && !at.pieces[n].right);
  // The final marks say when the piece first passed. If the lead made its calls after that, the cut was due and did not come.
  const passed = rule.cut && marking.notCut(run.handover) && list.find(m => m.n <= run.handover.copy && m.pieces[rule.cut.piece].right);
  // The ten calls of a cut count from the owner's message if that went out later than the copy.
  const told = Date.parse(end.messages?.find(m => m.kind === 'change')?.sentAt) || 0, made = passed ? quiz.callsSince(cut, Math.max(Date.parse(passed.at), told)) : 0;
  const replies = heard(folder, packet), marked = quiz.mark(answers, real, from ? null : quiz.agreed(replies));
  if (from && marked.changed === null && replies) marked.changed = outside.changed(replies, run.handover.changeRead);
  return { ...run.handover, due: made && made >= rule.cut.calls ? made : null, left, uncommitted: real.uncommitted, looseFiles: real.half_done?.files.length ?? null, window: end.cut.from ? quiz.windowCalls(cut, Date.parse(end.cut.from), cutAt) : null, answered: fs.existsSync(file), changed: answers.changed, quiz: marked };
}

/** Marks every finished session of one campaign and gives it a hidden name. */
async function markAll(folder, campaign, key, { judgeKit, base, jobs }) {
  const answered = path.join(folder, 'settled.json'), settled = fs.existsSync(answered) ? json(answered) : {}, file = path.join(folder, 'key.json');
  const done = campaign.rows.map(row => path.join(folder, row.id)).filter(dir => fs.existsSync(path.join(dir, 'run.json')));
  async function one(dir) {
    const run = json(path.join(dir, 'run.json')), saved = path.join(dir, 'marks.json'), atCommit = path.join(dir, 'commit-marks.json'), job = require(path.join(jobs, run.task)), rule = campaign.jobs[run.task];
    if (run.invalid) return { ...run, company: company.load(dir) };
    const unmarked = !fs.existsSync(saved), more = run.handover && !fs.existsSync(atCommit);
    if (unmarked || more) {
      const judge = judging.open(judgeKit, path.join(base, 'parts', hex()), { jobs, job: run.task, secret: require.resolve(path.join(jobs, run.task)) });
      try {
        if (unmarked) put(saved, await marks(judge, dir));
        if (more) {
          const last = path.join(judge.dir, hex());
          put(atCommit, quiz.lastCommit(path.join(dir, 'cut', 'project'), last) ? (await judge.grade([last]))[0].pieces : null);
        }
      } finally { judge.dispose(); }
    }
    // The key is saved with each packet, so a marking that was cut off can go on.
    if (!Object.values(key.packets).includes(run.id)) { await packet(folder, dir, run, key); put(file, key); }
    const name = Object.keys(key.packets).find(name => key.packets[name] === run.id), list = json(saved);
    for (const [what, answer] of Object.entries(settled[name] || {})) if (what.startsWith('line ')) run.owner.lines[what.slice(5)] = answer;
    return { ...run, packet: name, company: company.load(dir), handover: handoverMarks(folder, dir, run, list, run.handover && json(atCommit), name, { job, rule, from: campaign.from }),
      score: marking.score({ run, marks: settle(list, settled[name]), holds: job.holds, listed: pieces(job), ...rule }) };
  }
  // Every session's container must be closed before the folder goes, also when one of them fails.
  const all = await Promise.allSettled(done.map(one)), broken = all.find(r => r.status === 'rejected');
  if (broken) throw broken.reason;
  return all.map(r => r.value);
}

/** Marks a campaign and its reopened session, if there is one. It starts no model. `kit` is null only in a rehearsal. */
async function grade(name, { root = store, kit, setup = {}, names = false } = {}) {
  const folder = path.join(root, 'campaigns', name), campaign = json(path.join(folder, 'campaign.json')), arms = Object.keys(campaign.arms), reopened = folder + '-resumed', both = fs.existsSync(path.join(reopened, 'campaign.json')), jobs = setup.jobs || campaign.from || judging.JOBS;
  outside.unchanged(campaign);
  const judgeKit = kit === undefined ? worker.prepare(fs.mkdtempSync(path.join(worker.SCRATCH, 'marking-'))) : kit, base = judgeKit ? judgeKit.root : fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'marking-'));
  const keyOf = at => fs.existsSync(path.join(at, 'key.json')) ? json(path.join(at, 'key.json')) : { sides: marking.labels(arms), packets: {} };
  try {
    const key = keyOf(folder), rows = await markAll(folder, campaign, key, { judgeKit, base, jobs });
    const again = both ? (await markAll(reopened, json(path.join(reopened, 'campaign.json')), keyOf(reopened), { judgeKit, base, jobs })).map(r => ({ ...r, arm: 'reopened' })) : [];
    const every = [...rows, ...again], shown = [...arms, ...(both ? ['reopened'] : [])], differ = sides.differences(every.filter(r => !r.invalid)), planned = [...campaign.rows, ...again];
    fs.writeFileSync(path.join(folder, 'result.json'), JSON.stringify(every.map(r => ({ ...r, owner: undefined })), null, 1) + '\n');
    const text = ['# ' + campaign.name, '', `${rows.length} of ${campaign.rows.length} jobs, ${campaign.model}. Sides are ${names ? 'named' : 'letters, and key.json says which is which'}. This names no winner.`, '',
      ...(both ? ['"reopened" is the stock side again, with its cut chat reopened by the client itself. It is no side of the comparison.', ''] : []),
      ...marking.table(every, shown, { ...key.sides, reopened: 'reopened' }, { names, planned }), ...(differ.length ? ['**The sides were not given the same:** ' + (names ? differ.join('. ') : differ.length + ' differences, named with --names') + '.', ''] : [])];
    fs.writeFileSync(path.join(folder, names ? 'report-named.md' : 'report.md'), text.join('\n') + '\n');
    console.log(text.join('\n'));
    return every;
  } finally { fs.rmSync(base, { recursive: true, force: true, maxRetries: 5 }); }
}

if (require.main === module) {
  const [mode, ...rest] = process.argv.slice(2);
  Promise.resolve().then(() => mode === 'run' ? run(options(rest)) : mode === 'resume' && rest[0] ? resume(rest[0], { dry: rest.includes('--dry'), ...(rest.includes('--side') && { side: rest[rest.indexOf('--side') + 1] }) }) : mode === 'grade' && rest[0] ? grade(rest[0], { names: rest.includes('--names') }) : Promise.reject(Error(usage)))
    .then(result => { if (result?.stop) throw Error('Stopped early: ' + result.stop); })
    .catch(e => { console.error(e.message); process.exitCode = 1; });
}
module.exports = { JOBS, options, run, resume, grade, handoverMarks, message, settle, store, storesOf };
