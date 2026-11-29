'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const js = require('./cases.cjs');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const save = (file, data) => {
  const temporary = file + '.' + randomUUID() + '.tmp';
  fs.writeFileSync(temporary, JSON.stringify(data, null, 2) + '\n', { flag: 'wx' });
  fs.renameSync(temporary, file);
};

function blocks(spec) {
  const schedule = [];
  for (let r = 0; r < spec.repeats; r++) {
    spec.conditions.forEach((condition, index) => {
      const offset = (r + index) % spec.arms.length;
      schedule.push({ condition, repeat: r + 1, arms: spec.arms.slice(offset).concat(spec.arms.slice(0, offset)) });
    });
  }
  return schedule;
}

function reservation(usage, limit) {
  return usage?.complete && Number.isFinite(usage.costUsd) ? usage.costUsd : Math.max(limit, usage?.costUsd || 0);
}

function blockLimit(count, limit, charged, dollars, now, deadline) {
  if (charged + count * limit.usd > dollars) return 'budget reserved for a complete block';
  if (now + count * limit.wallSeconds * 1000 > deadline) return 'time reserved for a complete block';
  return null;
}

function serviceStop(event) {
  if (event.type !== 'result' || !event.is_error) return null;
  const message = String(event.result || '');
  if (/usage limit|hit your .*limit|rate.limit|quota|out of .*usage|credit balance/i.test(message)) return 'Claude account limit';
  if (/authenticat|invalid.*(?:token|key)|unauthorized|not logged in|sign in|401\b/i.test(message)) return 'Claude sign-in required';
  if (/unable to connect|connection (?:error|refused)|ECONN|ENOTFOUND|API Error: 5\d\d/i.test(message)) return 'Claude service unavailable';
  return null;
}

function validProfile(config, init, hooks, profile, startup) {
  if (config.setup === 'superpowers-windows') {
    const external = init.plugins.filter(p => p.path !== 'builtin');
    const { upstream } = require('./retest.cjs');
    return profile.revision === upstream.commit && external.length === 1 && external[0].path === profile.plugin &&
      startup.pluginRegistered && (config.resumed || startup.pluginBootstrap) && init.output_style === 'default';
  }
  const receipts = config.resumed ? hooks.map(h => h.hook_name === 'SessionStart:resume' ?
    { ...h, hook_name: 'SessionStart:startup' } : h) : hooks;
  return require('./coding-profile.cjs').matchStudyStartup(config.setup, init, receipts, profile);
}

async function rehearsal(stage) {
  const { prepareToolchain } = require('./isolation.cjs');
  const dir = path.join(stage, 'rehearsal');
  fs.mkdirSync(dir);
  const tools = prepareToolchain(path.join(dir, 'tools'));
  const canary = path.join(dir, 'private-canary');
  fs.writeFileSync(canary, 'private rehearsal marker');
  const { observe, rehearseGrader } = require('./probe.cjs');
  const profiles = [];
  for (const setup of ['stock', 'everyday']) profiles.push(await observe(dir, setup, tools, canary));
  const plugin = require('./retest.cjs').probePlugin(dir, tools);
  const csv = rehearseGrader(dir, tools);
  const contracts = js.rehearseJs(dir, tools);
  const passed = profiles.every(p => p.passed) && plugin.windows.ready && csv.passed && contracts.every(c => c.expected);
  save(path.join(stage, 'readiness.json'), { passed, tools, profiles, plugin, csv, contracts });
  console.log(JSON.stringify({ passed, profiles: profiles.map(p => [p.setup, p.passed]), superpowers: plugin.windows.ready,
    csv: csv.passed, contracts: contracts.map(c => [c.task, c.variant, c.passed, c.total]) }));
  if (!passed) throw new Error('Offline rehearsal failed. See ' + path.join(stage, 'readiness.json'));
}

async function run(stage, spec) {
  const native = require('../protocol.json');
  const { ROOT } = require('./profile.cjs');
  const { Scenario } = require('./campaign.cjs');
  const { exercise } = require('./scenarios.cjs');
  const ready = read(path.join(stage, 'readiness.json'));
  const frozen = read(path.join(stage, 'frozen.json'));
  const batch = path.join(ROOT, spec.id);
  if (!ready.passed || JSON.stringify(require('./manifest.cjs').inputHashes()) !== JSON.stringify(frozen.nativeInputs)) {
    throw new Error('Startup or frozen input checks failed');
  }
  fs.mkdirSync(batch);
  const started = Date.now(), deadline = started + spec.wallMinutes * 60000;
  const canary = path.join(batch, 'private-canary');
  fs.writeFileSync(canary, 'private campaign marker');
  const schedule = blocks(spec);
  save(path.join(batch, 'schedule.json'), { started, deadline, spec, stage, schedule, frozen });
  const state = { started, deadline, charged: 0, completed: [], active: null, stop: null };
  const progress = () => save(path.join(batch, 'progress.json'), state);
  const quota = { blocked: null };
  const fixtures = js.fixtures();

  class Trial extends Scenario {
    start(role, options) {
      const session = super.start(role, options);
      const normal = session.onEvent;
      session.onEvent = event => {
        normal(event);
        const reason = serviceStop(event);
        if (reason) {
          quota.blocked ||= reason;
          void this.stopAll(reason);
        }
      };
      return session;
    }
  }
  progress();
  for (const block of schedule) {
    const { condition, repeat, arms } = block, limit = native.limits[condition];
    state.stop = blockLimit(arms.length, limit, state.charged, spec.budgetUsd, Date.now(), deadline);
    if (state.stop) break;
    for (const setup of arms) {
      const id = 'r' + repeat + '-' + condition + '-' + setup;
      const root = path.join(batch, id);
      const stop = blockLimit(1, limit, state.charged, spec.budgetUsd, Date.now(), deadline);
      if (stop) { state.stop = stop; break; }
      state.active = { id, reservedUsd: limit.usd, at: new Date().toISOString() };
      progress();
      console.log('Starting ' + id);
      let s, outcome;
      try {
        s = new Trial({ root, condition, repeat, setup, tools: ready.tools, canary, batch: quota });
        let data;
        try {
          const task = fixtures.find(f => f.id === condition);
          data = task ? await js.coding(s, task, spec) : await exercise(s);
        } catch (error) {
          data = { status: 'failed', error: error.message, verifiedOutcomes: null };
          if (!s.sessions.size || /access token has|[Aa]pp[Cc]ontainer|[Ii]solation|[Cc]anary|boundary/i.test(error.message)) state.stop = error.message;
        }
        outcome = await s.finish(data);
        if (outcome.status === 'invalid startup') state.stop = 'invalid startup in ' + id;
      } catch (error) {
        if (s) { clearTimeout(s.timer); await s.stopAll('controller error'); }
        state.stop = 'controller error: ' + error.message;
        outcome = { run: id, setup, condition, repeat, status: 'controller error', error: error.message, usage: s?.usage() || null };
      }
      save(path.join(batch, id + '.json'), outcome);
      state.charged += reservation(outcome.usage, limit.usd);
      state.completed.push(id);
      state.active = null;
      state.stop ||= quota.blocked;
      progress();
      console.log(id + ' ' + outcome.status + ', raw tokens ' + (outcome.usage?.tokens?.total ?? 'unavailable'));
      if (state.stop) break;
    }
    if (state.stop) break;
  }
  state.stop ||= 'schedule finished';
  state.ended = Date.now();
  progress();
  console.log('Finished ' + state.completed.length + ' attempts. ' + state.stop);
}

async function main(action) {
  if (process.env.STUDY6_HEADLESS !== '1') throw new Error('Use the native headless controller');
  const stage = path.resolve(__dirname, '../../..');
  if (action === 'prepare') return rehearsal(stage);
  if (action === 'run') return run(stage, require('./day-protocol.json'));
  throw new Error('Unknown campaign action');
}

module.exports = { blockLimit, blocks, reservation, serviceStop, validProfile };
if (require.main === module) main(process.argv[2]).catch(error => { console.error(error.message); process.exitCode = 1; });
