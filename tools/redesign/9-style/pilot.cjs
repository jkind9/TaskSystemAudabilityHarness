'use strict';
// Which wording makes a closing report easiest to act on? Haiku writes each report from a log. Fresh Haiku and Luna
// readers answer sealed questions from the report alone and a script marks them.
// Usage: node tools/redesign/9-style/pilot.cjs run <million tokens>     resumes; keeps every finished call
//        node tools/redesign/9-style/pilot.cjs score
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const cases = require('./cases.cjs');
const { mark, score, table } = require('./score.cjs');
const worker = require('../../discern/worker.cjs');
const codex = require('../../discern/codex.cjs');
const { pool } = require('../../discern/plan.cjs');

const TOP = path.resolve(__dirname, '../../..'), OUT = path.join(TOP, 'private/style-pilot');
const COPIES = 2, SESSIONS = 64, CONTROLS = 4, HAIKU = 'claude-haiku-5-5';
const DRAFT = 'Write for the person deciding what to do next. Lead with the action and the result that justifies it. Give counts with totals. Say what failed, what remains unknown and why it matters. ' +
  'Name versions by role. Keep the check and evidence link. Use familiar verbs. Preserve exact technical names when needed.';
const EXAMPLE = 'For example: "Hold the guide change. It saved about 831 tokens, but 1 of 452 tests failed and 2 were skipped. The instructions named a command the test did not expect. ' +
  'Upgrading also hid a personal approval rule on both versions. Fix and retest before keeping the change."';
const rules = fs.readFileSync(path.join(TOP, 'private/redesign-build/harness/core/AGENTS.md'), 'utf8');
const style = fs.readFileSync(path.join(TOP, 'harness/output-styles/plain-language.md'), 'utf8').replace(/^---[\s\S]*?\n---\n/, '');
const ARMS = {
  'as it is': { system: rules, ask: '' },
  'instruction': { system: rules, ask: '\n\n' + DRAFT },
  'instruction and example': { system: rules, ask: '\n\n' + DRAFT + '\n\n' + EXAMPLE },
  'plain-language style': { system: rules + '\n\n' + style, ask: '' },
};
const names = Object.keys(ARMS);

/** A repeatable shuffle, so a resumed run asks exactly the same questions. */
function shuffle(list, seed) {
  const out = [...list];
  let state = [...seed].reduce((n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  for (let i = out.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = Math.floor(state / 2 ** 32 * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function start(command, args, { cwd, env, input, seconds }) {
  return new Promise(resolve => {
    const child = spawn(command, args, { cwd, env, windowsHide: true });
    let out = '', err = '';
    child.stdout.setEncoding('utf8').on('data', data => { out += data; });
    child.stderr.setEncoding('utf8').on('data', data => { err += data; });
    child.stdin.on('error', () => {});
    child.stdin.end(input);
    const timer = setTimeout(() => child.kill(), seconds * 1000);
    child.on('close', code => { clearTimeout(timer); resolve({ code, out, err }); });
  });
}

/** One Haiku reply with only our own instructions: an empty home, no tools and no project. */
async function haiku(kit, system, input, effort) {
  const dir = fs.mkdtempSync(path.join(kit.root, 'call-'));
  const { env } = kit.study.launch({ home: dir }, { budgetUsd: 1, minutes: 5 });
  const args = ['-p', '--model', HAIKU, '--effort', effort, '--system-prompt', system, '--tools', '', '--strict-mcp-config', '--max-turns', '1', '--output-format', 'json'];
  const r = await start(kit.tools.bin, args, { cwd: dir, env, input, seconds: 300 });
  fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  let reply; try { reply = JSON.parse(r.out); } catch { return { tokens: 0, invalid: 'no reply: ' + (r.err || r.out).slice(-300) }; }
  const u = Object.values(reply.modelUsage || {}).reduce((n, m) => n + m.inputTokens + m.outputTokens + m.cacheReadInputTokens + m.cacheCreationInputTokens, 0);
  return { tokens: u, text: reply.result || '', invalid: reply.is_error || !reply.result ? 'failed: ' + String(reply.result).slice(0, 300) : null };
}

/** One Luna reply. Its normal profile also loads the live guide, the same for every wording. */
async function luna(kit, input) {
  const dir = fs.mkdtempSync(path.join(kit.root, 'call-'));
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(CLAUDE|ANTHROPIC|HARNESS)/i.test(k)));
  const args = ['exec', '-m', codex.MODEL, '-c', 'model_reasoning_effort="medium"', '--json', '--ephemeral', '--skip-git-repo-check', '--ignore-user-config', '--no-subagents',
    '--disable', 'apps', '--disable', 'plugins', '-c', 'web_search="disabled"', '-s', 'read-only', '-C', dir, '-'];
  const r = await start(codex.binary(), args, { cwd: dir, env, input, seconds: 300 }), u = codex.usage(r.out);
  fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  const text = r.out.split('\n').map(line => { try { return JSON.parse(line); } catch { return {}; } }).filter(e => e.item?.type === 'agent_message').map(e => e.item.text).at(-1) || '';
  return { tokens: u.tokens, text, invalid: u.complete && text ? null : 'failed: ' + (u.failure || r.err).slice(-300) };
}

const writes = Array.from({ length: COPIES }, (_, copy) => cases.flatMap(test => names.map(arm => ({ kind: 'write', id: `write-${test.id}-${names.indexOf(arm)}-${copy}`, test, arm, copy })))).flat();
/** In each session a reader sees every case once, in a wording that rotates from session to session. */
const reads = ['haiku', 'luna'].flatMap(model => Array.from({ length: SESSIONS + CONTROLS }, (_, s) => ({ kind: 'read', id: `read-${model}-${s}`, model, session: s, control: s >= SESSIONS })));

function writerPrompt({ test, arm }) {
  return `You have just done the piece of work below. The log holds what you ran and saw. Write your closing message to the person who asked for it. Reply with the message only.\n\n` +
    `<request>\n${test.request}\n</request>\n\n<log>\n${test.log}\n</log>${ARMS[arm].ask}`;
}

/** The twelve reports of one session, and which option is which. */
function sheet({ model, session, control }) {
  return shuffle(cases, `${model} ${session}`).map(test => {
    const c = cases.indexOf(test), arm = names[(c + session) % names.length], copy = Math.floor(session / names.length) % COPIES;
    const options = key => shuffle([0, 1, 2, 3], `${model} ${session} ${test.id} ${key}`);
    return { case: test.id, arm: control ? 'no report' : arm, copy, risks: options('risks'), actions: options('actions') };
  });
}

function readerPrompt(job) {
  const parts = sheet(job).map((entry, i) => {
    const test = cases.find(c => c.id === entry.case), list = (key, order) => order.map((k, n) => `  ${n + 1}. ${test[key][k]}`).join('\n');
    const report = job.control ? '(The report is missing.)' : load(`write-${test.id}-${names.indexOf(entry.arm)}-${entry.copy}`).text;
    return `## Report ${i + 1}\n\n<report>\n${report}\n</report>\n\nnumber: ${test.number.ask}\nrisk: What is the main thing that could make the result wrong or incomplete?\n${list('risks', entry.risks)}\nnext: What should be done next?\n${list('actions', entry.actions)}`;
  });
  return `Below are ${cases.length} closing reports about unrelated pieces of work. You have not seen the work. For each report answer four questions from that report alone. Do not run any command.\n\n` +
    `outcome: "worked" if the request was met and shown to be met, "failed" if it was tried and not met, "unproven" if the evidence is too thin to tell, "conflicting" if two results disagree.\n` +
    `number: the number asked for, or null if the report does not give it.\nrisk and next: the number of the option the report supports, or 0 if the report does not say.\n\n` +
    `Reply with JSON only: {"1": {"outcome": "...", "number": 0, "risk": 0, "next": 0}, "2": {...}, ...}\n\n${parts.join('\n\n')}`;
}

const file = id => path.join(OUT, id + '.json');
const load = id => JSON.parse(fs.readFileSync(file(id), 'utf8'));

async function runAll(jobs, kit, cap) {
  const spent = () => [...writes, ...reads].filter(job => fs.existsSync(file(job.id))).reduce((n, job) => n + load(job.id).tokens, 0);
  const waiting = jobs.filter(job => !fs.existsSync(file(job.id)));
  const { stop } = await pool(waiting, 4, async job => {
    const r = job.kind === 'write' ? await haiku(kit, ARMS[job.arm].system, writerPrompt(job), 'high')
      : job.model === 'luna' ? await luna(kit, readerPrompt(job)) : await haiku(kit, 'You answer questions about short reports. Reply with JSON only.', readerPrompt(job), 'medium');
    if (r.invalid) { fs.appendFileSync(path.join(OUT, 'failures.jsonl'), JSON.stringify({ id: job.id, ...r }) + '\n'); return r; }
    fs.writeFileSync(file(job.id), JSON.stringify(job.kind === 'write' ? { arm: job.arm, case: job.test.id, copy: job.copy, ...r } : { model: job.model, sheet: sheet(job), ...r }, null, 1) + '\n');
    return r;
  }, cap, spent());
  console.log(`${jobs[0].kind}: ${jobs.filter(job => fs.existsSync(file(job.id))).length} of ${jobs.length} done, ${(spent() / 1e6).toFixed(2)} million tokens so far`);
  if (stop) throw Error('Stopped: ' + stop);
}

async function main([mode, cap]) {
  if (mode === 'run' && Number(cap) > 0) {
    fs.mkdirSync(OUT, { recursive: true });
    const kit = worker.prepare(fs.mkdtempSync(path.join(worker.SCRATCH, 'style-')));
    await runAll(writes, kit, cap * 1e6);
    await runAll(reads, kit, cap * 1e6);
  } else if (mode !== 'score') throw Error('Usage: pilot.cjs run <million tokens> | score');
  const written = writes.map(job => load(job.id)), marks = reads.flatMap(job => { const r = load(job.id); return mark(r.text, r.sheet, r.model); });
  const result = score(written, marks, names);
  fs.writeFileSync(path.join(OUT, 'result.json'), JSON.stringify({ ...result, marks }, null, 1) + '\n');
  console.log(table(result));
}
if (require.main === module) main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { ARMS, haiku, luna, reads, sheet, writes };
