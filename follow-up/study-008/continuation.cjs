'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { access, write } = require('./queued.cjs');
const { blocks, blockLimit, reservation, serviceStop } = require('./day.cjs');
const { hash, scratch } = require('./scbench-tools.cjs');
const hunt = require('./bughunt.cjs');
const { waitForLease } = require('./renewal.cjs');
const { adminDeferral } = require('./audit.cjs');
const main = require('./protocol.json'), scb = require('./slop.json'), queued = require('./queued.json'), review = require('./review.json');
const id = main.id + '-continuation', root = path.join(scratch, id), readyPath = root + '-ready.json';
const read = name => JSON.parse(fs.readFileSync(name, 'utf8'));
const progress = name => { const f = path.join(scratch, name, 'progress.json'); return fs.existsSync(f) ? read(f) : null; };
const order = ['handover-close', 'handover-takeover', 'delivery', 'concurrent', 'easy', 'hard'];

function remaining() {
  const all = blocks(main);
  return [hunt.schedule(), ...[...order.map(c => all.find(r => r.repeat === 1 && r.condition === c)), ...all.filter(r => r.repeat > 1)]
    .map(r => r.arms.map(setup => ({ setup, condition: r.condition, repeat: r.repeat })))];
}

function service(reason) {
  if (/^Claude (?:account (?:usage )?limit|sign-in|service unavailable)/i.test(reason || '')) return reason;
  return serviceStop({ type: 'result', is_error: true, result: reason }) ||
    (/access token has|invalid startup|boundary check|isolation failed/i.test(reason || '') ? reason : null);
}

function signature() {
  return Object.fromEntries(['continuation.cjs', 'bughunt.cjs', 'review.json', 'mutations.cjs', 'renewal.cjs', 'audit.cjs'].map(name => [name, hash(path.join(__dirname, name))]));
}

async function run(support) {
  const primary = progress(main.id), official = progress(scb.id), queue = progress(queued.id);
  if (!primary?.ended || !official?.gradesFinished || (queue && !queue.ended)) throw new Error('Earlier testing is still active');
  const block = [primary.stop, official.serviceStop, official.stop, queue?.stop].map(service).find(Boolean);
  if (block) throw new Error(block);
  const ready = read(readyPath);
  if (JSON.stringify(signature()) !== JSON.stringify(ready.signature)) throw new Error('Blind review inputs changed');
  const native = require(path.join(support.receipt.stage, 'follow-up/study-006/protocol.json'));
  for (const c of review.conditions) native.limits[c] = review.limit;
  const { Scenario } = support.load('campaign'), cases = support.load('cases'), taskMap = cases.fixtures();
  const quota = { blocked: null };
  class Trial extends Scenario {
    start(role, options) {
      const session = super.start(role, options), normal = session.onEvent;
      session.onEvent = event => { normal(event); const reason = serviceStop(event); if (reason) { quota.blocked ||= reason; void this.stopAll(reason); } };
      return session;
    }
  }
  fs.mkdirSync(root);
  const first = path.join(scratch, main.id), withheld = scb.stopBefore;
  const credit = primary.completed.includes(withheld) && adminDeferral(first, withheld, read(path.join(first, withheld + '.json'))) ?
    native.limits.hard.usd : 0;
  const state = { started: Date.now(), deadline: primary.deadline, adminCredit: credit,
    previousCharge: primary.charged - credit + official.charged + (queue?.charged || 0),
    charged: 0, completed: [], skipped: [], active: null, stop: null, controls: ready.controls };
  const save = () => write(path.join(root, 'progress.json'), state);
  save();
  for (const cohort of remaining()) {
    const limit = native.limits[cohort[0].condition];
    const held = blockLimit(cohort.length, limit, state.previousCharge + state.charged, main.budgetUsd, Date.now(), state.deadline);
    if (held) { state.skipped.push({ condition: cohort[0].condition, repeat: cohort[0].repeat, reason: held }); continue; }
    for (const { setup, condition, repeat, version } of cohort) {
      const ref = 'r' + repeat + '-' + condition + '-' + setup;
      state.stop = blockLimit(1, limit, state.previousCharge + state.charged, main.budgetUsd, Date.now(), state.deadline);
      if (state.stop) break;
      state.stop = await waitForLease(support, limit.wallSeconds, state.deadline - limit.wallSeconds * 1000,
        value => { state.lease = value; save(); });
      if (state.stop) break;
      state.active = ref;
      save();
      console.log('Starting ' + ref);
      let s, result;
      try {
        s = new Trial({ root: path.join(root, ref), condition, setup, repeat, tools: support.ready.tools, batch: quota });
        const task = taskMap.find(t => t.id === condition);
        let found;
        try {
          if (version) found = await hunt.exercise(s, support, version, ready.controls);
          else if (task) found = await cases.coding(s, task, main);
          else found = await support.load('scenarios').exercise(s);
        } catch (err) {
          found = { status: 'failed', error: err.message, verifiedOutcomes: null };
          if (!s.sessions.size || service(err.message)) quota.blocked ||= err.message;
        }
        result = await s.finish(found);
      } catch (err) {
        if (s) { clearTimeout(s.timer); await s.stopAll('controller error'); }
        result = { run: ref, setup, condition, repeat, status: 'controller error', usage: s?.usage() || null, error: err.message };
        quota.blocked ||= err.message;
      }
      write(path.join(root, ref + '.json'), result);
      state.charged += s && !s.sessions.size ? 0 : reservation(result.usage, limit.usd);
      state.completed.push(ref);
      state.active = null;
      state.stop = quota.blocked || (result.status === 'invalid startup' ? 'invalid startup' : null);
      save();
      if (state.stop) break;
    }
    if (state.stop) break;
  }
  state.stop ||= state.skipped.length ? 'remaining complete blocks exceed time or dollar limit' : 'eligible original schedule finished';
  state.ended = Date.now();
  save();
  console.log('Ended after ' + state.completed.length + ' further attempts. ' + state.stop);
}

function start() {
  const [, , mode, marker] = process.argv;
  if (!['prepare', 'run'].includes(mode) || (marker && marker !== '--inside')) throw new Error('Use prepare or run');
  const support = access(), tools = support.ready.tools;
  if (!marker) {
    execFileSync(tools.launcher, ['headless', '', '', __dirname, process.execPath, __filename, mode, '--inside'], { stdio: 'inherit', windowsHide: true });
    return;
  }
  if (execFileSync(tools.launcher, ['proof'], { encoding: 'utf8', windowsHide: true }).trim() !== 'non-interactive') throw new Error('Interactive desktop');
  if (mode === 'run') return run(support);
  const controls = hunt.prepare(support, tools);
  write(readyPath, { signature: signature(), controls });
  console.log(JSON.stringify(controls));
}

module.exports = { remaining, service };
if (require.main === module) Promise.resolve().then(start).catch(e => { console.error(e.message); process.exitCode = 1; });
