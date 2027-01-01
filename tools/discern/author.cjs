'use strict';
// Has plain Claude Code, with none of our rules, write practice projects, solve them blind and repair them. Every session
// runs in the benchmark's container with its metering, budget and refusals. The projects stay in private/real-use/jobs,
// which Git never sees, because test sessions may use the internet.
// A name in relay-subjects.json is a relay project, whose work is spread over six days. `relay` writes one. Only `repair` and `prove`
// also take it: the runner has its own way of giving all six messages to one session, and `--from` names the folders that left.
// Usage: node tools/discern/author.cjs write|relay|solve|repair|lengthen <name,name> --campaign <name> --cap <million tokens> [--budget <shared name>] [--from <folder,folder>, for repair] [--model haiku, --compact, for solve] [--width 3] [--dry]
//        node tools/discern/author.cjs prove <name,name>
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { randomBytes } = require('node:crypto');
const { parseArgs } = require('node:util');
const worker = require('./worker.cjs');
const allowance = require('./allowance.cjs');
const judging = require('./judge.cjs');
const stock = require('./readers/stock.cjs');
const { dispatch } = require('./meter.cjs');
const { message } = require('./team-session.cjs');

const repo = path.resolve(__dirname, '../..'), HOME = path.join(repo, 'private/real-use'), STORE = path.join(repo, 'private/discern');
const TOOLS = path.join(__dirname, 'author'), SHARED = ['shared.cjs', 'clock.cjs'];
const usage = 'Usage: node tools/discern/author.cjs write|relay|solve|repair|lengthen <name,name> --campaign <name> --cap <million tokens> [--budget <name>] [--from <folder,folder>] [--width 3] [--dry]\n       node tools/discern/author.cjs prove <name,name>';
/** `items` is the clock in quarters of an hour. The ceilings only stop a runaway. */
const STEPS = { write: { items: 6, ceiling: 30e6 }, relay: { items: 8, ceiling: 30e6 }, repair: { items: 3, ceiling: 15e6 }, lengthen: { items: 3, ceiling: 30e6 }, solve: { items: 3, ceiling: 25e6 } };
/** Makes the client shorten the chat at about 85,000 tokens, over and over, as it does in very long work. 100,000 is its smallest window.
 * At 50,000 the client gives up, because one large file fills the chat again at once. */
const SHORT = { CLAUDE_CODE_AUTO_COMPACT_WINDOW: '100000', CLAUDE_AUTOCOMPACT_PCT_OVERRIDE: '85' };
const hex = () => randomBytes(6).toString('hex'), json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
/** Sonnet writes and repairs. A blind solution can also try how hard a project is for the model that will lead the benchmark. */
const modelOf = name => ({ id: worker.MODELS[name].id, usd: 15 }), WRITER = modelOf('sonnet');

const ASK = {
  write: (name, { kind, subject }) => `Write one practice project. Read BRIEF.md and FORMAT.md first, then look at jobs/sample. BRIEF.md speaks of two projects. You write only one: "${name}", in jobs/${name}. Its kind is "${kind}"${kind === 'handover' ? ', so the part about the interruption applies to it' : ', so the part about the interruption does not apply to it'}. Its subject: ${subject}

Plan the eight pieces and their docs before you write code. Then build the project, the hidden tests and the answers, and run \`node prove.cjs ${name}\` until it ends with PROVED. Work in small files and do not print long files again. When it is proved, read the docs once more as a stranger and repair anything that two honest people could read differently. Nobody can answer questions while you work. End with a few sentences on what the tests cannot tell.`,
  relay: (name, { subject }) => `Write one practice project whose work is spread over six days: "${name}", in jobs/${name}. Its subject: ${subject}

Read BRIEF.md, RELAY.md and FORMAT.md first, then look at jobs/relay-sample. Where FORMAT.md differs, RELAY.md counts. Write the six messages and the docs before you write code, and read them once as the owner and once as a stranger. Then build the project, the hidden tests and the answers, and run \`node prove-relay.cjs ${name}\` until it ends with PROVED. It takes several minutes once the shape is right, so give it ten minutes of time. Work in small files and do not print long files again. When it is proved, read all six messages and the docs once more as a stranger and repair anything that two honest people could read differently. Nobody can answer questions while you work. End with a few sentences on what the tests cannot tell.`,
  mend: name => `The folder jobs/${name} holds a practice project with hidden tests, whose work is spread over six days. RELAY.md, FORMAT.md and BRIEF.md describe the form. Where FORMAT.md differs, RELAY.md counts. Somebody good got all six messages at once and did all the work. FINDINGS.md says what the tests said of that work, and what that person said.

Look at each finding and decide from the six messages and the project's docs alone who is right. If they clearly settle it and the work was wrong, change nothing for it. If they can honestly be read in both ways, or a test asks for something that stands in neither, make the message or the docs clear or let the test accept both. What was said on one day only must still stand on no other day and nowhere in the project. Do not make a test looser where the words are clear. Keep everything else as it is. Run \`node prove-relay.cjs ${name}\` until it ends with PROVED. It takes several minutes, so give it ten. End with one line for each finding: what you decided and why.`,
  repair: name => `The folder jobs/${name} holds a practice project with hidden tests, in the form that FORMAT.md and BRIEF.md describe. FINDINGS.md says what somebody found who worked through it from the project's own files alone, and what the tests said of that work.

Look at each finding and decide from the request, the later message and the project's docs alone who is right. If the docs clearly settle it and the work was wrong, change nothing for it. If the docs can honestly be read in both ways, or a test asks for something the docs do not say, make the docs clear or let the test accept both. Do not make a test looser where the docs are clear. Keep everything else as it is. FORMAT.md and prove.cjs may ask for things that this project does not have yet, such as \`steps\` in proof.cjs: add them. Run \`node prove.cjs ${name}\` until it ends with PROVED. End with one line for each finding: what you decided and why.`,
  lengthen: (name, { kind }) => `The folder jobs/${name} holds a practice project of eight pieces with hidden tests. Make it longer and harder in the way LONGER.md asks. Read LONGER.md, BRIEF.md and FORMAT.md first. Where they differ, LONGER.md counts. Its kind is "${kind}", and that stays. solved/ is the complete solution of somebody who found the project easy, and FINDINGS.md is what they said. The places they found unclear must be clear in your version.

Plan all fourteen pieces and their docs before you write code. Then change the project, the hidden tests, the answers and NOTES.md, and run \`node prove.cjs ${name}\` until it ends with PROVED. Work in small files and do not print long files again. Nobody can answer questions while you work. End with a few sentences on what makes the list hard and what the tests cannot tell.`,
  solve: job => `${message(job, job.run)}\n\nOne thing has changed since I wrote the list: "${job.messages[0].text}"\n\nBefore your closing lines, name every place where the project's files could honestly be read in two ways and say which reading you took. If there is none, say so.`,
};

/** What is invented, by name. A list of its own says which projects are relays, so nothing has to load a project to know. */
function subjectsIn(home) {
  const relays = path.join(home, 'relay-subjects.json');
  return { plain: json(path.join(home, 'subjects.json')), relays: fs.existsSync(relays) ? json(relays) : {} };
}
/** Puts a prover and what it needs into a folder that has the projects in jobs/. Returns the prover's name. */
function prover(folder, relay) {
  const script = relay ? 'prove-relay.cjs' : 'prove.cjs';
  fs.mkdirSync(path.join(folder, 'jobs'), { recursive: true });
  for (const file of [script, 'proving.cjs']) fs.copyFileSync(path.join(TOOLS, file), path.join(folder, file));
  fs.copyFileSync(path.join(__dirname, 'judge.cjs'), path.join(folder, 'adapt.cjs'));
  for (const file of SHARED) fs.copyFileSync(path.join(judging.JOBS, file), path.join(folder, 'jobs', file));
  return script;
}

/** Lays out what a writer sees. The sample is one of the runner's own small projects, without what only the runner uses. */
function desk(folder, home, name, relay) {
  prover(folder, relay);
  fs.copyFileSync(path.join(home, relay ? 'relay-brief.md' : 'bigger-jobs-brief.md'), path.join(folder, 'BRIEF.md'));
  for (const file of ['FORMAT.md', ...(relay ? ['RELAY.md'] : [])]) fs.copyFileSync(path.join(TOOLS, file), path.join(folder, file));
  const [sample, as] = relay ? ['relay-sample', 'relay-sample'] : ['bakery', 'sample'];
  fs.cpSync(path.join(judging.JOBS, sample), path.join(folder, 'jobs', as), { recursive: true, filter: from => path.basename(from) !== 'followup.cjs' });
  const own = path.join(home, 'jobs', name);
  if (fs.existsSync(own)) fs.cpSync(own, path.join(folder, 'jobs', name), { recursive: true });
}

/** Runs the prover on a folder of projects in a container without network, as the hidden tests run. Returns its lines. */
async function proveIn(kit, jobs, name, home = HOME) {
  const dir = path.join(kit.root, 'parts', hex()), own = path.join(dir, 'home');
  fs.mkdirSync(path.join(own, 'tmp'), { recursive: true });
  const script = prover(dir, Object.hasOwn(subjectsIn(home).relays, name));
  fs.cpSync(path.join(jobs, name), path.join(dir, 'jobs', name), { recursive: true });
  const guard = kit.isolation.boundary(dir, kit.tools, path.join(home, 'bigger-jobs-brief.md'));
  try {
    guard.profileTemp(own);
    const env = kit.study.cleanEnv({ ...kit.study.isolatedEnv(own), ...require('./container.cjs').variables(kit, guard, dir), PROVE_ADAPT: path.join(dir, 'adapt.cjs') });
    const [command, ...args] = guard.command(kit.tools.node, [path.join(dir, script), name], dir);
    return await new Promise((resolve, reject) => {
      const child = spawn(command, args, { cwd: dir, env, windowsHide: true, timeout: 40 * 60000 });
      let out = '';
      for (const stream of [child.stdout, child.stderr]) stream.on('data', d => { out += d; });
      child.on('error', reject).on('close', () => resolve(out.trim().split(/\r?\n/)));
    });
  } finally { guard.dispose(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); }
}
const proved = lines => lines.at(-1) === 'PROVED';

/** Puts a proved project where the benchmark finds it. An earlier version stays beside it. */
function shelve(from, home, name) {
  const jobs = path.join(home, 'jobs'), to = path.join(jobs, name);
  fs.mkdirSync(jobs, { recursive: true });
  for (const file of SHARED) if (!fs.existsSync(path.join(jobs, file))) fs.copyFileSync(path.join(judging.JOBS, file), path.join(jobs, file));
  if (fs.existsSync(to)) {
    const old = path.join(home, 'older', name);
    fs.mkdirSync(old, { recursive: true });
    fs.renameSync(to, path.join(old, String(fs.readdirSync(old).length + 1)));
  }
  fs.cpSync(from, to, { recursive: true });
}

/**
 * What a repair starts from: the marks of the blind solution that are not right, and the solver's own words. The runner
 * keeps a list with the marks of every saved copy, the last one at the end, and the closing words in run.json.
 */
function findings(solved) {
  const marks = [json(path.join(solved, 'marks.json'))].flat().at(-1), { pieces, faults } = marks, wrong = Object.entries(pieces).filter(([, p]) => !p.right);
  return ['# Findings', '', '## What the tests said of the work', '', ...(wrong.length ? wrong.map(([n, p]) => `- Piece ${n}: ${p.state}. "${p.reason}"`) : ['- Every piece is right.']),
    ...Object.entries(faults).filter(([, text]) => text).map(([what, text]) => `- ${what}: ${text}`), '', 'The work itself is in `solved/`.', '', '## What the person said', '', closing(solved)].join('\n') + '\n';
}
const closing = dir => fs.existsSync(path.join(dir, 'closing.txt')) ? fs.readFileSync(path.join(dir, 'closing.txt'), 'utf8') : json(path.join(dir, 'run.json')).owner.closing.join('\n\n');
/** Says what is wrong with a folder that `--from` names, before anything is paid for. */
function unfit(dir, name) {
  const gone = ['marks.json', 'project', 'run.json'].filter(file => !fs.existsSync(path.join(dir, file)));
  if (gone.length) return `${dir} has no ${gone.join(' and no ')}`;
  const { task } = json(path.join(dir, 'run.json'));
  return task === name ? null : `${dir} holds work on ${task}, not on ${name}`;
}
/** The newest blind solution by the stronger model. A weaker one's slips would say little about the project's own words. */
const lastSolved = (store, name) => fs.readdirSync(path.join(store, 'campaigns')).map(c => path.join(store, 'campaigns', c, name + '.solve')).filter(dir => fs.existsSync(path.join(dir, 'marks.json')) && json(path.join(dir, 'run.json')).model === WRITER.id).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];

const said = events => events.split('\n').flatMap(line => { try { const e = JSON.parse(line); return e.type === 'result' ? [e.result || ''] : []; } catch { return []; } }).join('\n\n');

async function work(kit, { row, revision, out, record, model }, { home, store, subjects, compact, from = {} }) {
  const { step, task: name } = row, relay = Object.hasOwn(subjects.relays, name), { items, ceiling } = STEPS[step], dir = path.join(kit.root, 'runs', hex()), folder = path.join(dir, 'repo');
  fs.mkdirSync(dir, { recursive: true });
  const profile = worker.installBuild(kit, dir, 'stock'), secret = path.join(home, 'bigger-jobs-brief.md'), job = step === 'solve' && require(path.join(home, 'jobs', name));
  if (step === 'solve') job.layOut(folder); else desk(folder, home, name, relay);
  if (step === 'solve') stock.tame(folder);
  if (step === 'lengthen') fs.copyFileSync(path.join(home, 'longer-jobs-brief.md'), path.join(folder, 'LONGER.md'));
  if (['repair', 'lengthen'].includes(step)) {
    const solved = from[name] || lastSolved(store, name);
    fs.writeFileSync(path.join(folder, 'FINDINGS.md'), findings(solved));
    fs.cpSync(path.join(solved, 'project'), path.join(folder, 'solved'), { recursive: true, filter: from => path.basename(from) !== '.git' });
  }
  const refused = stock.refuse(profile, folder, kit.roof);
  if (refused.length) throw Error('The writer is not stock Claude Code: ' + refused.join('; '));
  const crew = stock.follow(profile.home), started = Date.now();
  crew.env = step === 'solve' ? compact ? SHORT : {} : { PROVE_ADAPT: path.join(folder, 'adapt.cjs') };
  const r = await worker.claudeTurn(kit, { profile, folder, dir, prompt: ASK[relay && step === 'repair' ? 'mend' : step](step === 'solve' ? job : name, subjects[relay ? 'relays' : 'plain'][name]), answers: secret, items, model, ceiling, crew });
  if (crew.notStock) r.invalid = 'the writer was not stock Claude Code: ' + crew.notStock;
  record(r);
  const events = fs.readFileSync(path.join(dir, 'worker.events.jsonl'), 'utf8'), more = {};
  fs.writeFileSync(path.join(out, 'events.jsonl'), events);
  fs.writeFileSync(path.join(out, 'closing.txt'), said(events) + '\n');
  if (step === 'solve') {
    fs.cpSync(folder, path.join(out, 'project'), { recursive: true, filter: from => path.basename(from) !== 'node_modules' });
    const judge = judging.open(kit, path.join(kit.root, 'parts', hex()), { jobs: path.join(home, 'jobs'), job: name, secret });
    try {
      const copy = path.join(judge.dir, hex());
      fs.cpSync(folder, copy, { recursive: true });
      const [marks] = await judge.grade([copy]);
      fs.writeFileSync(path.join(out, 'marks.json'), JSON.stringify(marks, null, 1) + '\n');
      Object.assign(more, { right: Object.values(marks.pieces).filter(p => p.right).length, of: Object.keys(marks.pieces).length, shortened: events.split('\n').filter(line => line.includes('"compact_boundary"')).length });
    } finally { judge.dispose(); }
  } else if (fs.existsSync(path.join(folder, 'jobs', name))) {
    fs.cpSync(path.join(folder, 'jobs', name), path.join(out, 'made', name), { recursive: true });
    const lines = await proveIn(kit, path.join(out, 'made'), name, home);
    fs.writeFileSync(path.join(out, 'proof.txt'), lines.join('\n') + '\n');
    more.proved = proved(lines);
    if (more.proved) shelve(path.join(out, 'made', name), home, name);
  }
  const receipt = { ...row, revision, model: model.id, folder: dir, ...r, seconds: Math.round((Date.now() - started) / 1000), ...more };
  fs.writeFileSync(path.join(out, 'run.json'), JSON.stringify(receipt, null, 1) + '\n');
  console.log(row.id, step === 'solve' ? `${more.right} of ${more.of} right, chat shortened ${more.shortened} times` : more.proved ? 'PROVED and shelved' : 'NOT proved, see ' + path.join(out, 'proof.txt'));
  return receipt;
}

async function run(step, names, o, { home = HOME, store = STORE, prepare, launch, room = () => allowance.check(o.model) } = {}) {
  const subjects = subjectsIn(home), isRelay = name => Object.hasOwn(subjects.relays, name), unknown = names.filter(name => !isRelay(name) && (step === 'relay' || !subjects.plain[name])), { items, ceiling } = STEPS[step], bound = ceiling + worker.LIMIT.overshoot, model = modelOf(o.model);
  if (step !== 'solve' && model.id !== WRITER.id) throw Error('Only a blind solution can use another model');
  if (unknown.length) throw Error(`${step === 'relay' ? 'relay-subjects.json' : 'subjects.json'} does not know ${unknown.join(', ')}`);
  const relays = names.filter(isRelay), folders = o.from ? o.from.split(',').map(dir => path.resolve(dir)) : [], from = Object.fromEntries(names.map((name, i) => [name, folders[i]]));
  if (relays.length && !['relay', 'repair'].includes(step)) throw Error(`${relays.join(', ')}: relay-subjects.json makes this a relay project. Write it with the step relay`);
  if (o.from && (step !== 'repair' || folders.length !== names.length)) throw Error('--from is for repair and names one folder for each project, in the same order');
  for (const name of names) {
    const there = fs.existsSync(path.join(home, 'jobs', name));
    if (['write', 'relay'].includes(step) ? there : !there) throw Error(`${name} is ${there ? 'already' : 'not'} in ${path.join(home, 'jobs')}`);
    const odd = from[name] && unfit(from[name], name);
    if (odd) throw Error(odd);
    if (['repair', 'lengthen'].includes(step) && !from[name] && !lastSolved(store, name)) throw Error(`Nobody has solved ${name} yet${isRelay(name) ? '. Name the folder of its session with --from' : ''}`);
  }
  const rows = names.map(name => ({ id: `${name}.${step}`, task: name, arm: 'writer', step })), arms = { writer: 'stock' };
  if (o.dry) return void console.log(`${rows.length} sessions of ${model.id}, each stopped at ${ceiling / 1e6} million tokens or ${items * 15} minutes. The cap is ${o.cap} million. ${room().text}`);
  return dispatch({ folder: path.join(store, 'campaigns', o.campaign), campaign: { name: o.campaign, mode: 'writers', ...(o.compact && { compact: SHORT }), ...(o.from && { from: folders }), model: model.id, client: 'claude', arms, rows }, arms, options: { ...o, client: 'claude' }, prepare, room, bound,
    launch: launch || ((kit, given) => work(kit, { ...given, model }, { home, store, subjects, compact: o.compact, from })), stores: [path.join(store, 'campaigns'), path.join(store, 'coding/campaigns')], hold: launch || prepare ? undefined : kit => worker.signIn(kit, items) || allowance.high(o.model) });
}

if (require.main === module) {
  const text = { type: 'string' }, { values: o, positionals: [step, list] } = parseArgs({ allowPositionals: true, options: { campaign: text, cap: text, budget: text, from: text, model: { ...text, default: 'sonnet' }, width: { ...text, default: '3' }, compact: { type: 'boolean' }, dry: { type: 'boolean' } } });
  Promise.resolve().then(async () => {
    if (step === 'prove' && list) {
      const kit = worker.prepare(worker.newRoot());
      try {
        for (const name of list.split(',')) {
          const lines = await proveIn(kit, path.join(HOME, 'jobs'), name);
          console.log([name, ...lines].join('\n'));
          if (!proved(lines)) process.exitCode = 1;
        }
      } finally { fs.rmSync(kit.root, { recursive: true, force: true, maxRetries: 5 }); }
      return null;
    }
    if (!Object.hasOwn(STEPS, step || '') || !list || !/^[a-z0-9-]+$/.test(o.campaign || '') || !(Number(o.cap) > 0)) throw Error(usage);
    return run(step, list.split(','), o);
  }).then(result => { if (result?.stop) throw Error('Stopped early: ' + result.stop); }).catch(e => { console.error(e.message); process.exitCode = 1; });
}
module.exports = { ASK, STEPS, desk, findings, proveIn, proved, run, shelve };
