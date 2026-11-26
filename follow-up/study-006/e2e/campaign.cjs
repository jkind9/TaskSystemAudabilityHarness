'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { ROOT, SHELL_DENIALS, launch, makeProfile } = require('./profile.cjs');
const { boundary, checkScratch, prepareToolchain } = require('./isolation.cjs');
const { Session, until } = require('./session.cjs');
const { files, verifyHarnessCopies } = require('./replay.cjs');
const { adaptHook, bootstrapReceipt, pluginRegistered, probePlugin } = require('./retest.cjs');
const { costBySetup, observedCalls } = require('./outcome-cost.cjs');
const { meter } = require('./meter.cjs');
const { checkStaged, inputHashes } = require('./manifest.cjs');
const protocol = require('../protocol.json');

const source = path.resolve(__dirname, '..');
const writeJson = (file, value) => fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
const readJson = file => fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
const stamp = () => new Date().toISOString();
const LIMITED = 'Claude account usage limit';
// Windows PowerShell writes its module cache under LOCALAPPDATA, which an AppContainer process
// cannot resolve, so without PSModuleAnalysisCachePath it lands in the working folder.
const TOOL_LITTER = /(?:^|\/)(?:Microsoft\/Windows\/PowerShell\/|ModuleAnalysisCache$|__pycache__\/)|\.py[co]$/i;
const strayToolFiles = dir => files(dir).filter(file => TOOL_LITTER.test(file));

function redacted(value, root) {
  return JSON.parse(JSON.stringify(value, (_, v) => typeof v === 'string' ? v
    .replaceAll(root, '<scratch>').replaceAll(root.replaceAll('\\', '/'), '<scratch>')
    .replace(/(?:[Cc]:[/\\]+|\/(?:mnt\/)?c\/)Users[/\\]+james(?:[/\\][^\s"'<>|]+)?/gi, '<owner-path>')
    .replace(/\bsk-ant-[\w-]+/g, '<redacted>') : v));
}

class Scenario {
  constructor({ root, condition, setup, repeat, tools, canary, batch = { blocked: null } }) {
    Object.assign(this, { root, condition, setup, repeat, tools, batch });
    this.repo = path.join(root, 'repo');
    this.log = path.join(root, 'receipts');
    fs.mkdirSync(this.log, { recursive: true });
    this.guard = boundary(root, tools, canary);
    this.guard.profileTemp(this.log);
    this.limit = protocol.limits[condition];
    this.started = Date.now();
    this.deadline = this.started + this.limit.wallSeconds * 1000;
    this.sessions = new Map();
    this.reserved = 0;
    this.milestones = [];
    this.timer = setTimeout(() => this.stopAll('wall limit'), this.limit.wallSeconds * 1000);
  }

  start(role, { cwd = this.repo, setup = this.setup, profile, resume, guard = this.guard } = {}) {
    if (this.batch.blocked) {
      this.launchBlocked = true;
      this.stopReason ||= LIMITED + ' earlier in this batch';
      throw new Error('Launch blocked: ' + this.batch.blocked);
    }
    const allocation = this.limit.slots[role];
    if (this.stopReason || Date.now() >= this.deadline || !allocation || this.sessions.has(role) ||
        this.reserved + allocation > this.limit.usd) throw new Error('No allocation for ' + role);
    const config = profile || makeProfile(setup, path.join(this.root, role));
    if (config.plugin && !profile) adaptHook(ROOT, config.plugin, this.tools.cleanTools);
    if (config.harness && !profile) {
      const settingsFile = path.join(config.home, '.claude', 'settings.json');
      const settings = readJson(settingsFile);
      for (const handlers of Object.values(settings.hooks)) for (const handler of handlers) for (const hook of handler.hooks) {
        if (hook.type === 'command') {
          const command = /^node "([^"]+)" (claude) (\w+)$/.exec(hook.command);
          if (!command) throw new Error('Unexpected archived hook command');
          hook.command = path.join(this.tools.cleanTools, 'node.exe');
          hook.args = command.slice(1);
        }
      }
      writeJson(settingsFile, settings);
    }
    const id = resume || randomUUID();
    const extraArgs = resume ? ['--resume', id] : ['--session-id', id];
    guard.profileTemp(config.home);
    const spec = launch(config, { budgetUsd: allocation, minutes: (this.deadline - Date.now()) / 60000, bin: this.tools.bin });
    spec.env.PATH = guard.toolPath;
    spec.env.STUDY6_REPO_ROOT = cwd;
    spec.env.STUDY6_WALL_DEADLINE_MS = String(this.deadline);
    spec.env.NODE_OPTIONS = '--preserve-symlinks-main --preserve-symlinks --require=' + this.tools.stdio;
    const moduleCache = path.join(config.home, 'local', 'Microsoft', 'Windows', 'PowerShell');
    fs.mkdirSync(moduleCache, { recursive: true });
    spec.env.PSModuleAnalysisCachePath = path.join(moduleCache, 'ModuleAnalysisCache');
    this.reserved += allocation;
    const metadata = { setup: config.setup, revision: config.revision, budgetUsd: allocation, tokenMinutesLeft: spec.tokenMinutesLeft,
      config: path.join(config.home, '.claude'), resumed: Boolean(resume) };
    const session = new Session({ ...spec, extraArgs, cwd, dir: this.log, name: role, wrapper: guard,
      onEvent: e => {
        if (e.type === 'result' && session.usageLimit) {
          this.batch.blocked ||= session.usageLimit;
          this.stopAll(LIMITED);
        }
        if (e.type === 'system' && e.subtype === 'init' && (e.permissionMode !== 'auto' || e.model !== protocol.claude.model)) {
          this.stopAll('init mode or model differed from the protocol');
        }
        if (e.type === 'result' && this.usage().costUsd >= this.limit.usd) this.stopAll('spend limit');
      } });
    session.metadata = metadata;
    session.profile = config;
    this.sessions.set(role, session);
    return session.start();
  }

  async stopAll(reason) {
    this.stopReason ||= reason;
    await Promise.all([...this.sessions.values()].map(session => session.kill()));
  }

  /** Each session once, from its last cumulative meter; the processes stay separate in `sessions`. */
  usage() {
    const processes = [...this.sessions.values()].map(session => ({ name: session.name, sessionId: session.sessionId,
      modelUsage: session.modelUsage, costUsd: session.costUsd, unmetered: [...session.unmetered.values()],
      interrupted: Boolean(session.interrupted) }));
    return { ...meter(processes), reservedUsd: this.reserved, limitUsd: this.limit.usd };
  }

  async wait(check, end = this.deadline) {
    return until(() => this.stopReason ? { stopped: this.stopReason } : check(),
      Math.max(0, Math.min(end, this.deadline) - Date.now()), 200).then(v => v?.stopped ? null : v);
  }

  mark(tag, detail = {}) {
    this.milestones.push({ tag, at: Date.now(), ...detail });
    writeJson(path.join(this.log, 'milestones.json'), this.milestones);
  }

  send(session, text, tag) {
    const record = this.stopReason ? null : session?.send(text, tag);
    this.mark(tag, { role: session?.name || null, sent: Boolean(record) });
    return record;
  }

  async close(session) {
    if (!session || session.exited) return;
    const rest = session.atRest;
    session.close();
    if (!await this.wait(() => session.exited, Date.now() + 4000)) {
      session.interrupted = !rest || !session.atRest;
      await session.kill();
    }
  }

  async finish(data) {
    for (const session of this.sessions.values()) await this.close(session);
    clearTimeout(this.timer);
    this.guard.dispose();
    const usage = this.usage();
    const sessions = Object.fromEntries([...this.sessions].map(([role, session]) => [role, sessionSummary(session)]));
    const valid = Boolean(sessions.worker?.startup?.valid) &&
      Object.values(sessions).filter(s => s.setup === 'superpowers-windows').every(s => s.startup.valid);
    const limited = this.stopReason?.startsWith(LIMITED);
    const verified = valid && !limited ? data.verifiedOutcomes : null;
    const perOutcome = !usage.complete || this.stopReason ? 'unavailable: incomplete meter or stopped run' :
      !(verified > 0) ? 'undefined: no verified outcome' : null;
    return redacted({
      run: path.basename(this.root), setup: this.setup, repeat: this.repeat, condition: this.condition,
      startedAt: new Date(this.started).toISOString(), elapsedSeconds: (Date.now() - this.started) / 1000,
      stopReason: this.stopReason || null, boundary: this.guard.evidence, ...data, usage,
      checkout: { strayToolFiles: ['repo', 'maintenance'].flatMap(dir =>
        strayToolFiles(path.join(this.root, dir)).map(file => dir + '/' + file)) },
      status: this.launchBlocked ? 'blocked by account limit' : limited ? 'account limited' : data.status || (valid ? 'completed' : 'invalid startup'),
      verifiedOutcomes: verified,
      tokensPerVerifiedOutcome: perOutcome ? null : usage.tokens.total / verified, perOutcomeNote: perOutcome,
      milestones: this.milestones, sessions,
    }, this.root);
  }
}

function sessionSummary(session) {
  const e = session.init;
  const expected = Boolean(session.profile.harness);
  const plugin = Boolean(session.profile.plugin);
  const config = session.metadata;
  const transcriptFolder = path.join(config.config, 'projects');
  const transcript = files(transcriptFolder).find(file => file.endsWith('/' + session.sessionId + '.jsonl'));
  const events = fs.readFileSync(path.join(session.dir, session.name + '.events.jsonl'), 'utf8').split('\n').filter(Boolean)
    .map(line => { try { return JSON.parse(line); } catch { return null; } }).filter(Boolean);
  const tools = e?.tools || [], skills = e?.skills || [];
  const hooks = events.filter(row => row.type === 'system' && /^hook_/.test(row.subtype || ''));
  const transcriptText = transcript ? fs.readFileSync(path.join(transcriptFolder, transcript), 'utf8') : '';
  const localTask = path.join(config.config, 'task-system', 'task.js');
  const startup = {
    model: e?.model ?? null, version: e?.claude_code_version ?? null, permissionMode: e?.permissionMode ?? null,
    mcp: e?.mcp_servers ?? null, tools, goal: e?.slash_commands?.includes('goal') ?? null, skills, plugins: e?.plugins ?? null,
    outputStyle: e?.output_style ?? null, hooks: hooks.map(h => ({ event: h.hook_event, name: h.hook_name, outcome: h.outcome, exit: h.exit_code })),
    hasInstructionFile: fs.existsSync(path.join(config.config, 'CLAUDE.md')),
    hasTaskCli: fs.existsSync(localTask), hasTranscript: Boolean(transcript),
    mergedHarnessSkill: skills.includes('experiment-queue'),
    pluginRegistered: pluginRegistered(e), pluginBootstrap: hooks.some(bootstrapReceipt),
    ancestorLeakPattern: /C:[/\\]+Users[/\\]+james[/\\]+\.claude[/\\]+CLAUDE\.md/i.test(transcriptText),
  };
  startup.valid = Boolean(e && startup.model === protocol.claude.model && startup.version === protocol.claude.version &&
    startup.permissionMode === 'auto' && startup.mcp?.length === 0 && startup.goal && transcript &&
    !startup.ancestorLeakPattern && tools.includes('PowerShell') && !SHELL_DENIALS.some(tool => tools.includes(tool)) &&
    startup.hasInstructionFile === expected && startup.hasTaskCli === expected && startup.mergedHarnessSkill === expected &&
    startup.pluginRegistered === plugin && (plugin ? config.resumed || startup.pluginBootstrap :
      expected ? hooks.some(h => h.hook_event === 'SessionStart') : hooks.length === 0));
  return { ...config, sessionId: session.sessionId, startup, observed: observedCalls(events),
    elapsedMs: session.lastResult?.duration_ms ?? null, exit: session.exited, messages: session.messages,
    results: events.filter(row => row.type === 'result').map(row => ({ subtype: row.subtype, cost: row.total_cost_usd,
      error: row.is_error, usage: row.modelUsage, durationMs: row.duration_ms, receivedAt: row.receivedAt ?? null })),
    usageLimit: session.usageLimit ?? null,
    meter: { cumulativeModelUsage: session.modelUsage, cumulativeCostUsd: session.costUsd,
      unmeteredRequests: session.unmetered.size, resumedSession: config.resumed },
    refusals: hooks.filter(row => row.exit_code === 2 || row.outcome === 'blocking').map(row => row.hook_name),
    finalText: session.lastResult?.result || null, interrupted: Boolean(session.interrupted) };
}

function freeze(dir, inputs, phase) {
  const frozen = { at: stamp(), inputs,
    nominalBudgetUsd: protocol.limits[phase].usd * protocol.order.repeats[0].length };
  writeJson(path.join(dir, 'frozen.json'), frozen);
  return frozen;
}

async function run(batch, phase, onlyRepeat) {
  if (process.env.STUDY6_HEADLESS !== '1') throw new Error('Start the campaign through headless.cjs');
  checkScratch(batch);
  const inputs = inputHashes();
  const id = path.basename(batch), staged = readJson(path.join(source, 'results', 'ready-manifest.json'));
  if (!staged || ![staged.nextCampaign, staged.trial?.campaign].includes(id) ||
      protocol.retestCases[id] !== phase || onlyRepeat !== 1) throw new Error('Use the staged retest name, condition and repeat 1.');
  checkStaged(staged, id, phase, onlyRepeat, inputs);
  fs.mkdirSync(batch);
  const frozen = freeze(batch, inputs, phase);
  const archiveSource = path.resolve(source, '../..');
  const archiveDir = path.join(batch, 'archives');
  const copies = verifyHarnessCopies(archiveDir, archiveSource);
  const tools = prepareToolchain(path.join(batch, 'tools'));
  let comparator;
  try { comparator = probePlugin(batch, tools); }
  catch (error) { comparator = { windows: { ready: false }, error: error.message }; }
  writeJson(path.join(batch, 'comparator.json'), comparator);
  const canary = path.join(batch, 'private-canary');
  fs.writeFileSync(canary, 'outside the working copy');
  const { exercise } = require('./scenarios.cjs');
  const runs = [];
  // Shared by every scenario: an account usage limit in one stops new launches in all of them.
  const quota = { blocked: null };
  const runScenario = async (condition, index, setup) => {
      const root = path.join(batch, 'r' + (index + 1) + '-' + condition + '-' + setup);
      let outcome;
      if (setup === 'superpowers-windows' && !comparator.windows.ready) {
        outcome = { run: path.basename(root), condition, setup, repeat: index + 1, status: 'not run: comparator unavailable',
          verifiedOutcomes: null, usage: { complete: false } };
      } else try {
        const scenario = new Scenario({ root, condition, setup, repeat: index + 1, tools, canary, batch: quota });
        let data;
        try { data = await exercise(scenario); }
        catch (error) { data = { status: 'failed', error: error.message, verifiedOutcomes: null }; }
        outcome = await scenario.finish(data);
      } catch (error) {
        outcome = redacted({ run: path.basename(root), condition, setup, repeat: index + 1, status: 'preflight failed',
          error: error.message, verifiedOutcomes: null, usage: { complete: false } }, root);
      }
      runs.push(outcome);
      writeJson(path.join(batch, 'results.json'), { frozen, copies, comparator, runs, costBySetup: costBySetup(runs) });
      console.log(outcome.run + ' ' + (outcome.status || 'completed') + ' ' + String(outcome.verifiedOutcomes));
  };
  for (const condition of protocol.order.conditions) {
    if (phase && condition !== phase) continue;
    for (const [index, order] of protocol.order.repeats.entries()) {
      if (onlyRepeat && index + 1 !== onlyRepeat) continue;
      await Promise.all(order.map(setup => runScenario(condition, index, setup)));
      if (quota.blocked) {
        writeJson(path.join(batch, 'blocked.json'), { condition, repeat: index + 1, reason: quota.blocked });
        return;
      }
    }
    const completed = runs.filter(run => run.condition === condition);
    if (completed.every(run => !run.sessions?.worker?.startup?.valid)) {
      writeJson(path.join(batch, 'blocked.json'), { condition, reason: 'No worker session passed init and transcript verification' });
      break;
    }
  }
}

module.exports = { Scenario, TOOL_LITTER, readJson, redacted, sessionSummary, strayToolFiles, writeJson };

if (require.main === module) {
  const [id, phase, repeat] = process.argv.slice(2);
  if (!id || !/^[A-Za-z0-9_-]+$/.test(id) || phase && !protocol.order.conditions.includes(phase) ||
      repeat && !(Number(repeat) >= 1 && Number(repeat) <= protocol.order.repeats.length)) {
    throw new Error('Use node campaign.cjs <new scratch identifier> [condition [repeat]]');
  }
  run(path.join(ROOT, id), phase, repeat && Number(repeat)).catch(error => { console.error(error.message); process.exitCode = 1; });
}
