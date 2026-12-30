'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { pool, unknown } = require('./plan.cjs');
const worker = require('./worker.cjs');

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

function resume(folder, rows, client, bound, starts, originals) {
  const waiting = [];
  let spent = 0, stop = null;
  function count(dir, row, original) {
    const r = receipt(dir, row, original);
    if (Number.isSafeInteger(r.tokens) && r.tokens > 0) spent += r.tokens;
    if (!r.id) stop = r.invalid;
    else if (bound && r.tokens > bound) stop = 'worker exceeded its token bound';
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
  // The original practice commands stop new starts at completed spend. Reserve only an enforced maximum.
  const bound = limit ? launch.maxTokens : undefined;
  if (bound !== undefined && !(Number.isSafeInteger(bound) && bound > 0)) return { stop: 'no verified token bound', spent: null };
  const cutoff = limit && bound === undefined;
  const lock = path.join(folder, 'controller.lock');
  fs.mkdirSync(folder, { recursive: true });
  write(lock, { pid: process.pid });
  try {
    if (cutoff) console.warn(`The ${cap} raw token cutoff controls new starts only. Running jobs may add charges beyond it.`);
    const result = await runLocked(job, width, cap, bound);
    if (cutoff && result.spent !== null) {
      const excess = Math.max(0, result.spent - cap);
      console.warn(`Recorded charges including jobs already running total ${result.spent} raw tokens (${excess} above the cutoff).`);
    }
    return result;
  } finally {
    fs.unlinkSync(lock);
  }
}

async function runLocked({ folder, campaign, arms, options, launch, prepare }, width, cap, bound) {
  const { client } = options;
  const plan = { ...campaign, ...(Number.isFinite(cap) && { cap }), bound, meter: 1 };
  const file = path.join(folder, 'campaign.json'), log = path.join(folder, 'starts.jsonl');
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
  let kit;
  function delay() {
    kit ||= prepare ? prepare() : worker.prepare(fs.mkdtempSync(path.join(worker.SCRATCH, campaign.name + '-')));
    return os.freemem() < 3.5 * 2 ** 30 && new Promise(resolve => setTimeout(resolve, 5000));
  }
  return pool(waiting, width, async ({ row, out, past, previous, attempt }) => {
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
    try {
      await launch(kit, { row, out, revision: arms[row.arm], client, record });
      const r = receipt(out, row);
      console.log(row.id, r.invalid || (r.late ? 'timed out' : 'done'), r.seconds + ' s', (r.tokens / 1e6).toFixed(2) + ' M tokens');
      return r;
    } catch (error) {
      if (!fs.existsSync(charge)) throw error;
      return { ...json(charge), invalid: row.id + ': ' + error.message };
    }
  }, cap, spent, { bound, delay, client });
}

module.exports = { dispatch };
