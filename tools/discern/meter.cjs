'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { pool, unknown } = require('./plan.cjs');
const worker = require('./worker.cjs');
const company = require('./company.cjs');
const { alive } = require('./leftovers.cjs');

const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const write = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 1) + '\n', { flag: 'wx' });

// Match the scheduled practice even when the caller uses another campaign name or longer Git IDs.
function practiceCap({ name, mode, rows }, arms) {
  const revisions = Object.values(arms).map(id => id.split('@')[0]);
  const pair = revisions.includes('c423e6bfdc340fa17f584050b0f4f4b2425f33fe') &&
    revisions.includes('2f06f5cd0857e5f37552b48ea1f1263aea61d006');
  const named = ['practice-again', 'second-look-2'].includes(name.toLowerCase());
  if (!mode && (named || pair && rows.some(r => ['file_backup', 'etl_pipeline'].includes(r.task)))) return 25e6;
  if (named || mode === 'quick' && pair) return 35e6;
  return null;
}

function receipt(dir, row, original = false) {
  const file = path.join(dir, 'run.json'), charge = path.join(dir, 'charge.json');
  const r = fs.existsSync(file) ? json(file) : null;
  const paid = fs.existsSync(charge) ? json(charge) : original ? r : null;
  if (!paid || !r || r.id !== row.id || ['tokens', 'tokensPartial', 'usd', 'exit', 'invalid'].some(k => paid[k] !== r[k])) {
    return { tokens: paid?.tokens, invalid: row.id + ': missing or inconsistent receipt', tokensPartial: true };
  }
  return r;
}

const readable = file => { try { return json(file); } catch { return null; } };

/**
 * Makes sense of what a killed runner left, for a job that asks for it. A session without a saved charge is charged its
 * whole reservation, unless `known` can say what it used. A session without a saved result is kept as an attempt, and its row waits for a new one.
 */
function salvage(folder, rows, bound, starts, known) {
  for (const row of rows) {
    const out = path.join(folder, row.id), past = path.join(folder, 'attempts', row.id), charge = path.join(out, 'charge.json'), file = path.join(out, 'run.json');
    if (!fs.existsSync(out)) continue;
    const saves = fs.existsSync(past) ? fs.readdirSync(past).length : 0;
    // The folder is made just before the start is noted. Without that note nothing ran in it.
    if (starts.filter(id => id === row.id).length === saves) { fs.rmSync(out, { recursive: true, force: true }); continue; }
    const paid = readable(charge), whole = readable(file);
    // A result that says `interrupted` was written here, by a runner that was killed before it could move the folder.
    if (paid && whole && !whole.interrupted) continue;
    const lost = paid || known?.(out) || { late: true, exit: -1, usd: null, tokens: bound, estimated: bound, tokensPartial: false, invalid: null };
    fs.writeFileSync(charge, JSON.stringify(lost) + '\n');
    fs.writeFileSync(file, JSON.stringify({ ...row, ...lost, interrupted: true }, null, 1) + '\n');
    // One that the service refused stays where it is, and holds the campaign as before.
    if (lost.invalid) continue;
    fs.mkdirSync(past, { recursive: true });
    fs.renameSync(out, path.join(past, String(saves + 1)));
    console.log(`${row.id} was cut off when its runner was killed. It is charged ${(lost.tokens / 1e6).toFixed(2)} million tokens and runs again.`);
  }
}

/** The plan and the launch log are written before anything starts. A runner killed between the two left only half of them. */
function unbegun(file, log) {
  if (readable(file) || !fs.existsSync(log) || fs.readFileSync(log, 'utf8').split('\n').filter(Boolean).length > 1) return;
  for (const half of [file, log]) fs.rmSync(half, { force: true });
}

/** A lock whose runner is dead holds nothing. */
function release(lock) {
  if (fs.existsSync(lock) && !alive(readable(lock)?.pid)) fs.rmSync(lock, { force: true });
}

function resume(folder, rows, client, bound, starts, originals) {
  const waiting = [];
  let spent = 0, stop = null;
  function count(dir, row, original) {
    const r = receipt(dir, row, original);
    if (Number.isSafeInteger(r.tokens) && r.tokens > 0) spent += r.tokens;
    if (!r.id) stop = r.invalid;
    else if (bound && r.tokens > bound && !r.over) stop = 'worker exceeded its token bound';
    else stop ||= unknown(r, client);
    return r;
  }
  for (const row of rows) {
    const past = path.join(folder, 'attempts', row.id), out = path.join(folder, row.id);
    const saves = fs.existsSync(past) ? fs.readdirSync(past).length : 0;
    const attempts = starts.filter(id => id === row.id).length;
    const recorded = saves + Number(fs.existsSync(out));
    const original = originals.includes(row.id);
    if (recorded !== attempts + Number(original)) stop = row.id + ': missing attempt or launch record';
    for (let i = 1; i <= saves; i++) count(path.join(past, String(i)), row, original && i === 1);
    const previous = fs.existsSync(out) && count(out, row, original && !saves);
    if (!previous || previous.invalid) waiting.push({ row, out, past, previous, attempt: saves + 1 });
  }
  return { waiting, spent, stop };
}

async function dispatch(job) {
  const { folder, campaign, arms, options, launch } = job;
  const width = Number(options.width), limit = practiceCap(campaign, arms);
  const cap = options.cap === undefined ? Infinity : Number(options.cap) * 1e6;
  if (!Number.isInteger(width) || width < 1 || width > 4) throw Error('Expected 1 to 4 workers');
  if ((options.cap !== undefined && (!Number.isSafeInteger(cap) || cap <= 0)) || (limit && cap > limit)) {
    throw Error('Set a positive token cap within the campaign allowance');
  }
  const room = job.room?.();
  if (room && !room.ok) throw Error('Not started. ' + room.text);
  // The original practice commands stop new starts at completed spend. Reserve only an enforced maximum.
  const bound = job.bound || (limit ? launch.maxTokens : undefined);
  if (bound !== undefined && !(Number.isSafeInteger(bound) && bound > 0)) return { stop: 'no verified token bound', spent: null };
  const { budget } = options;
  if (budget && !(bound && Number.isFinite(cap))) throw Error('A shared budget needs --model and --cap');
  if (budget && !/^[a-z0-9-]+$/.test(budget)) throw Error('Name a budget with lowercase letters, digits and dashes');
  return holding(budget && path.join(job.stores[0], `budget-${budget}.lock`), job.recover, () => dispatchOne(job, width, cap, bound, limit && bound === undefined));
}

/** One lock covers a whole budget, from before the others are counted until the last session is charged. */
async function holding(file, recover, work) {
  if (!file) return work();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (recover) release(file);
  try { write(file, { pid: process.pid }); } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    throw Error('Another campaign is using this budget. If none is running, delete ' + file);
  }
  try { return await work(); } finally { fs.unlinkSync(file); }
}

async function dispatchOne(job, width, cap, bound, cutoff) {
  const { folder } = job, lock = path.join(folder, 'controller.lock');
  fs.mkdirSync(folder, { recursive: true });
  if (job.recover) release(lock);
  write(lock, { pid: process.pid });
  try {
    if (cutoff) console.warn(`The ${cap} raw token cutoff controls new starts only. Running jobs may add charges beyond it.`);
    const result = await runLocked(job, width, cap, bound);
    // The report says why a session has not started, also when it is printed again later.
    fs.writeFileSync(path.join(folder, 'status.json'), JSON.stringify({ stop: result.stop, first: job.options.first || null }) + '\n');
    if (cutoff && result.spent !== null) {
      const excess = Math.max(0, result.spent - cap);
      console.warn(`Recorded charges including jobs already running total ${result.spent} raw tokens (${excess} above the cutoff).`);
    }
    return result;
  } finally {
    fs.unlinkSync(lock);
  }
}

/** What other campaigns on the same budget have used. A start without a full count is charged at its ceiling. */
function shared(budget, folder, cap, stores) {
  let spent = 0;
  for (const store of stores.filter(s => fs.existsSync(s))) for (const name of fs.readdirSync(store)) {
    const other = path.join(store, name), file = path.join(other, 'campaign.json');
    if (path.resolve(other) === path.resolve(folder) || !fs.existsSync(file) || json(file).budget !== budget) continue;
    const plan = json(file);
    if (plan.cap !== cap) throw Error(name + ' shares this budget with another cap');
    const starts = fs.readFileSync(path.join(other, 'starts.jsonl'), 'utf8').split('\n').filter(Boolean).length - 1;
    const charges = fs.readdirSync(other, { recursive: true }).filter(f => path.basename(f) === 'charge.json').map(f => json(path.join(other, f)));
    const full = charges.filter(c => Number.isSafeInteger(c.tokens) && c.tokens > 0 && !c.tokensPartial);
    spent += full.reduce((n, c) => n + c.tokens, 0) + (starts - full.length) * plan.bound;
  }
  return spent;
}

async function runLocked({ folder, campaign, arms, options, launch, prepare, hold, stores, recover }, width, cap, bound) {
  const { client, budget } = options;
  const plan = { ...campaign, ...(Number.isFinite(cap) && { cap }), ...(budget && { budget }), bound, meter: 1 };
  const elsewhere = budget ? shared(budget, folder, cap, stores) : 0;
  const file = path.join(folder, 'campaign.json'), log = path.join(folder, 'starts.jsonl');
  if (recover) unbegun(file, log);
  const saved = fs.existsSync(file) && json(file);
  const legacy = cap === Infinity && saved && JSON.stringify(saved) === JSON.stringify(campaign);
  if (saved && !legacy && JSON.stringify(saved) !== JSON.stringify(plan)) {
    throw Error(campaign.name + ' exists with a different plan or allowance');
  }
  if (!saved && fs.readdirSync(folder).length > 1) throw Error('Missing campaign plan');
  if (!saved || legacy && !fs.existsSync(log)) {
    const ids = campaign.rows.map(r => r.id).filter(id => fs.existsSync(path.join(folder, id)));
    fs.writeFileSync(log, JSON.stringify(ids) + '\n', { flag: 'wx' });
  }
  if (!saved) write(file, plan);
  const [originals, ...starts] = fs.readFileSync(log, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line));
  if (!Array.isArray(originals) || (!legacy && originals.length)) throw Error('Missing or inconsistent launch log');
  if (recover) salvage(folder, campaign.rows, bound, starts, typeof recover === 'function' ? recover : null);
  const { waiting, spent, stop } = resume(folder, campaign.rows, client, bound, starts, originals);
  if (stop || !waiting.length) return { stop, spent };
  // The clients can report a service refusal without naming the limit. Hold every invalid row.
  const refused = waiting.filter(job => job.previous).map(({ previous, attempt }) => ({ previous, attempt }));
  let clearance;
  if (refused.length) {
    const hold = createHash('sha256').update(JSON.stringify([plan, client, arms, refused])).digest('hex');
    // Only simulated launchers provide a verifier. A fresh command supplies no evidence.
    clearance = await launch.verifyAllowance?.();
    if (clearance?.hold !== hold || typeof clearance.evidence !== 'string' || !clearance.evidence.trim()) {
      return { stop: refused[0].previous.invalid, spent, hold };
    }
  }
  // The first session of a campaign can run alone. Repeating the command without `first` starts the rest.
  const due = options.first ? waiting.filter(job => job.row.arm === options.first).slice(0, 1) : waiting;
  if (!due.length) throw Error('No session of ' + options.first + ' is waiting');
  let kit;
  function delay() {
    kit ||= prepare ? prepare() : worker.prepare(fs.mkdtempSync(path.join(worker.SCRATCH, campaign.name + '-')));
    // Stopping before a job is taken lets the same command go on later. A session that fails to start or is refused does not.
    const held = hold?.(kit);
    if (held) throw Error(held);
    return os.freemem() < 3.5 * 2 ** 30 && new Promise(resolve => setTimeout(resolve, 5000));
  }
  const beside = company.follow(width);
  return pool(due, width, async ({ row, out, past, previous, attempt }) => {
    if (previous) {
      fs.mkdirSync(past, { recursive: true });
      const archived = path.join(past, String(attempt));
      fs.renameSync(out, archived);
      write(path.join(archived, 'clearance.json'), clearance);
    }
    // Keep the launch count outside the row so a lost directory cannot become a free retry.
    fs.mkdirSync(out);
    fs.appendFileSync(log, JSON.stringify(row.id) + '\n');
    const charge = path.join(out, 'charge.json');
    const record = result => write(charge, result);
    beside.start(row.id);
    try {
      await launch(kit, { row, out, revision: arms[row.arm], client, record });
      const r = receipt(out, row);
      console.log(row.id, r.invalid || (r.late ? 'timed out' : 'done'), r.seconds + ' s', (r.tokens / 1e6).toFixed(2) + ' M tokens');
      return r;
    } catch (error) {
      if (!fs.existsSync(charge)) throw error;
      return { ...json(charge), invalid: row.id + ': ' + error.message };
    } finally { company.save(out, beside.end(row.id)); }
  }, cap, spent + elsewhere, { bound, delay, client });
}

module.exports = { dispatch };
