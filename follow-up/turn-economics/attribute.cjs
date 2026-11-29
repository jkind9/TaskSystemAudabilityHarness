'use strict';
// Splits each Claude Code process's raw tokens by what each API request did.
// Raw tokens = uncached input + cache writes + cache reads + output, as in Study 8.
const fs = require('node:fs');
const path = require('node:path');

const CATEGORIES = ['bookkeeping', 'planning', 'implementation', 'verification', 'reporting', 'other'];
const RECORD = /task\.js|task-system|task_list|SESSION\.md|\.journal\.log|CONSTITUTION\.md|harness-session|[\\/]\.claude[\\/]|CLAUDE\.md/i;
const NOTES = /(^|[\\/])(QUEUE|PLAN|PLANS|HANDOVER|NOTES|PROGRESS|STATUS)\.md$|[\\/]docs[\\/](plans|superpowers)[\\/]/i;
const REFUSAL = /\[Hook\]|TASK GATE|not finished:|finish needs --|needs --summary|hook error|Refusing to /;
const TEST_RUN = /\bnode\s+(--test\b|[^;|&\n]*\.test\.[cm]?js|test[\\/])|\bnpm\s+(run\s+)?test\b|\bpytest\b|\bunittest\b|\bjest\b|\bvitest\b/i;
const COMMIT = /\bgit\s+(-C\s+\S+\s+)?(commit|push|tag)\b/i;
const CHECK = /\bgit\s+(-C\s+\S+\s+)?(diff|status|show)\b/i;
const JOB = /experiment\.cjs|wait\.cjs/i;
const SETUP = /\bpip\s+install\b|\bvenv\b\s|Start-Sleep/i;
const WRITES = /Set-Content|Out-File\s+(-FilePath\s+)?(?!\$null)[^-\s]|Add-Content|New-Item\s[^;|\n]*-ItemType\s+File|Copy-Item|Move-Item|\bsed\s+-i|\bgit\s+(apply|mv|rm)\b/i;
const RUNS_CODE = /(^|[\s;&|("'\\/])(node|python[0-9.]*|py)(\.exe)?(["'\s]|$)(?!\s*--version)/i;
const EDIT_TOOLS = new Set(['Write', 'Edit', 'MultiEdit', 'NotebookEdit']);
const READ_TOOLS = new Set(['Read', 'Glob', 'Grep', 'LS']);
const TODO_TOOLS = new Set(['TodoWrite', 'TaskCreate', 'TaskUpdate', 'TaskList', 'TaskGet']);

function readEvents(file) {
  return fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line));
}

const inputSide = u => u.input_tokens + u.cache_creation_input_tokens + u.cache_read_input_tokens;
const textOf = content => typeof content === 'string' ? content : (content || []).map(b => b.text || '').join(' ');

// One request per assistant message id. Stream events repeat the id once per content block and
// carry only the opening output count, so each turn's reported output is shared out by size.
function requestsOf(events) {
  const requests = [], byId = new Map(), results = new Map();
  let pendingThinking = 0, turn = 0;
  const turnOutput = [];
  for (const e of events) {
    if (e.type === 'system' && e.subtype === 'thinking_tokens') pendingThinking += e.estimated_tokens_delta || 0;
    if (e.type === 'result') { turnOutput[turn] = e.usage.output_tokens; turn++; }
    if (e.type === 'user') {
      // A blocking Stop hook answers a finished turn with feedback, forcing another request.
      if (requests.length && /^Stop hook feedback/.test(textOf(e.message.content))) requests[requests.length - 1].stopBounce = true;
      for (const b of e.message.content || []) {
        if (b.type === 'tool_result') results.set(b.tool_use_id, { error: !!b.is_error, text: textOf(b.content) });
      }
    }
    if (e.type !== 'assistant') continue;
    const m = e.message;
    let r = byId.get(m.id);
    if (!r) {
      r = { id: m.id, turn, sidechain: !!e.parent_tool_use_id, usage: m.usage, tools: [], text: '', weight: 1 };
      byId.set(m.id, r);
      requests.push(r);
    }
    r.weight += pendingThinking;
    pendingThinking = 0;
    for (const b of m.content) {
      if (b.type === 'tool_use') { r.tools.push({ id: b.id, name: b.name, input: b.input || {} }); r.weight += JSON.stringify(b.input || {}).length / 4; }
      if (b.type === 'text') { r.text += b.text; r.weight += b.text.length / 4; }
    }
  }
  for (const r of requests) {
    const peers = requests.filter(q => q.turn === r.turn);
    const total = peers.reduce((sum, q) => sum + q.weight, 0);
    r.output = turnOutput[r.turn] === undefined ? r.usage.output_tokens : turnOutput[r.turn] * r.weight / total;
    r.context = inputSide(r.usage);
    r.raw = r.context + r.output;
    r.lastInTurn = peers[peers.length - 1] === r;
    r.results = r.tools.map(t => results.get(t.id) || { error: false, text: '' });
  }
  return requests;
}

// The last result's modelUsage is cumulative for the process and includes calls absent from
// the stream, such as a 5-minute cache write; the per-turn usage blocks cover streamed requests.
// A request after the last result means the process was stopped mid-turn: no complete meter.
function meterOf(events) {
  const at = events.map(e => e.type).lastIndexOf('result');
  if (at < 0 || events.slice(at).some(e => e.type === 'assistant')) return null;
  const last = events[at];
  const sum = { input: 0, cacheCreation: 0, cacheRead: 0, output: 0 };
  for (const m of Object.values(last.modelUsage || {})) {
    sum.input += m.inputTokens; sum.cacheCreation += m.cacheCreationInputTokens;
    sum.cacheRead += m.cacheReadInputTokens; sum.output += m.outputTokens;
  }
  sum.total = sum.input + sum.cacheCreation + sum.cacheRead + sum.output;
  return sum;
}

// A task.js step (record:begin, record:queue, ...) is bookkeeping. Otherwise a command counts as
// bookkeeping only when every statement in it touches the record, so a `git status` that also
// lists task_list/ stays planning: that request would happen without the harness too.
const STEP = /(?:task\.js["']?|\$\w+["']?)[ \t]+(?:--\S+[ \t]+)*(begin|finish|files|adopt|queue|next|current|status|list|new|help|init|show)\b/i;

function classifyShell(command, edited) {
  const step = STEP.exec(command);
  if (step) return ['bookkeeping', 'record:' + step[1].toLowerCase()];
  if (COMMIT.test(command)) return ['reporting', 'commit'];
  const statements = command.split(/;|\r?\n|&&|\|\|/).map(s => s.trim()).filter(s => s && !/^(Write-Output|echo)\b/i.test(s));
  const work = statements.filter(s => !RECORD.test(s)).join('\n');
  if (!work) return ['bookkeeping', 'record'];
  if (TEST_RUN.test(work)) return ['verification', 'tests'];
  if (JOB.test(work)) return ['implementation', 'job'];
  if (SETUP.test(work)) return ['planning', 'setup'];
  if (WRITES.test(work)) return ['implementation', 'shell-write'];
  if (edited && (RUNS_CODE.test(work) || CHECK.test(work))) return ['verification', 'probe'];
  return ['planning', RUNS_CODE.test(work) ? 'probe' : 'read'];
}

function classifyTool(tool, edited) {
  const input = tool.input, target = String(input.file_path || input.notebook_path || input.path || input.pattern || '');
  if (tool.name === 'Bash' || tool.name === 'PowerShell') return classifyShell(String(input.command || ''), edited);
  if (EDIT_TOOLS.has(tool.name)) {
    if (RECORD.test(target) || NOTES.test(target)) return ['bookkeeping', 'notes'];
    return ['implementation', /test/i.test(target) ? 'test' : /\.md$/i.test(target) ? 'docs' : 'source'];
  }
  if (READ_TOOLS.has(tool.name)) return RECORD.test(target) || RECORD.test(String(input.path || '')) ? ['bookkeeping', 'read'] : ['planning', 'read'];
  if (TODO_TOOLS.has(tool.name)) return ['bookkeeping', 'todo'];
  if (tool.name === 'Skill') return /experiment-queue/.test(String(input.skill || input.command || '')) ? ['bookkeeping', 'skill'] : ['planning', 'skill'];
  if (tool.name === 'Task' || tool.name === 'Agent') return ['planning', 'agent'];
  return ['other', tool.name];
}

// Labels each request. Shares split evenly between the tools a request called.
function classify(requests) {
  let edited = false, refusedUntilFix = false;
  for (const r of requests) {
    if (!r.tools.length) {
      const [category, sub] = r.stopBounce ? ['bookkeeping', 'stop-gate'] : [r.lastInTurn ? 'reporting' : 'planning', 'text'];
      r.shares = [{ category, sub, weight: 1 }];
    } else {
      r.shares = r.tools.map(t => {
        const [category, sub] = classifyTool(t, edited);
        return { category, sub, weight: 1 / r.tools.length };
      });
    }
    r.afterRefusal = refusedUntilFix;
    if (r.tools.some(t => EDIT_TOOLS.has(t.name))) edited = true;
    if (r.stopBounce || r.results.some(x => x.error && REFUSAL.test(x.text))) refusedUntilFix = true;
    else if (r.shares.some(s => s.category === 'bookkeeping') && r.results.every(x => !x.error)) refusedUntilFix = false;
    r.pure = r.shares.every(s => s.category === r.shares[0].category) ? r.shares[0].category : 'mixed';
  }
  return requests;
}

function attribute(requests) {
  const byCategory = Object.fromEntries(CATEGORIES.map(c => [c, { requests: 0, raw: 0 }]));
  const bySub = {};
  let afterRefusal = { requests: 0, raw: 0 };
  for (const r of requests) {
    for (const s of r.shares) {
      byCategory[s.category].requests += s.weight;
      byCategory[s.category].raw += r.raw * s.weight;
      const key = s.category + '.' + s.sub;
      bySub[key] = bySub[key] || { requests: 0, raw: 0 };
      bySub[key].requests += s.weight;
      bySub[key].raw += r.raw * s.weight;
    }
    if (r.afterRefusal) { afterRefusal.requests++; afterRefusal.raw += r.raw; }
  }
  return { byCategory, bySub, afterRefusal };
}

// Saving if the selected requests did not happen. "merged" keeps what they added to the
// context (the work moves into a neighbouring request); "removed" also drops it from every
// later request (a hook does the work without a model turn). The request's own output, mostly
// thinking about the next real step, would happen in a neighbouring request either way, so only
// the tool result and hook text count as removed. A drop of more than 30% in context marks a
// compaction, after which earlier additions no longer carry.
function counterfactual(requests, selected) {
  let merged = 0, removed = 0;
  const main = requests.filter(r => !r.sidechain);
  for (let i = 0; i < main.length; i++) {
    if (!selected(main[i])) continue;
    merged += main[i].raw;
    const added = i + 1 < main.length ? Math.max(0, main[i + 1].context - main[i].context - main[i].output) : 0;
    let carried = 0;
    for (let k = i + 1; k < main.length; k++) {
      if (main[k].context < 0.7 * main[k - 1].context) break;
      if (!selected(main[k])) carried++;
    }
    removed += main[i].raw + added * carried;
  }
  return { merged: Math.round(merged), removed: Math.round(removed) };
}

function analyseFile(file) {
  const events = readEvents(file);
  const requests = classify(requestsOf(events));
  const meter = meterOf(events);
  const streamed = requests.reduce((sum, r) => sum + r.raw, 0);
  const first = requests.find(r => !r.sidechain);
  const init = events.find(e => e.type === 'system' && e.subtype === 'init');
  return {
    session: init ? init.session_id : null,
    requests: requests.length,
    streamed: Math.round(streamed),
    // Cumulative for the whole session on a resume; sessionMeters() takes the largest per session.
    meter: meter ? meter.total : null,
    firstContext: first ? first.context : null,
    maxContext: Math.max(0, ...requests.map(r => r.context)),
    ...attribute(requests),
    pureBookkeeping: requests.filter(r => r.pure === 'bookkeeping').length,
    mixedBookkeeping: requests.filter(r => r.pure === 'mixed' && r.shares.some(s => s.category === 'bookkeeping')).length,
    saving: {
      bookkeeping: counterfactual(requests, r => r.pure === 'bookkeeping'),
      refusalRework: counterfactual(requests, r => r.afterRefusal),
    },
    // Per bookkeeping step, for requests that did nothing else.
    steps: Object.fromEntries([...new Set(requests.filter(r => r.pure === 'bookkeeping').map(r => r.shares[0].sub))].map(sub =>
      [sub, { requests: requests.filter(r => r.pure === 'bookkeeping' && r.shares[0].sub === sub).length,
        ...counterfactual(requests, r => r.pure === 'bookkeeping' && r.shares[0].sub === sub) }])),
  };
}

// <campaign>/private-receipts/<run>/<role>.events.jsonl (Study 8) or <campaign>/<run>/receipts/<role>.events.jsonl (Study 6).
function caseOf(file) {
  const parts = file.split(/[\\/]/);
  const role = path.basename(file, '.events.jsonl');
  const at = parts.lastIndexOf('private-receipts') >= 0 ? parts.lastIndexOf('private-receipts') : parts.lastIndexOf('receipts') - 1;
  const campaign = parts[at - 1], run = parts.lastIndexOf('private-receipts') >= 0 ? parts[at + 1] : parts[at];
  const setup = /-stock$/.test(run) ? 'stock' : /-(everyday|deployed-current)$/.test(run) ? 'deployed'
    : /-superpowers-windows$/.test(run) ? 'superpowers' : /-candidate-page$/.test(run) ? 'candidate' : 'unknown';
  const fixture = run.replace(/-(stock|everyday|deployed-current|superpowers-windows|candidate-page)$/, '');
  return { campaign, run, fixture, setup, role };
}

// Per session: the largest cumulative meter against the streamed sum of its processes.
// A session with any stopped process has no complete meter.
function sessionMeters(rows) {
  const sessions = new Map();
  for (const row of rows) {
    const s = sessions.get(row.session) || { meter: 0, streamed: 0, complete: true };
    if (row.meter === null) s.complete = false; else s.meter = Math.max(s.meter, row.meter);
    s.streamed += row.streamed;
    sessions.set(row.session, s);
  }
  for (const s of sessions.values()) s.hidden = s.complete ? s.meter - s.streamed : null;
  return sessions;
}

module.exports = { CATEGORIES, readEvents, requestsOf, meterOf, classifyShell, classifyTool, classify, attribute, counterfactual, analyseFile, caseOf, sessionMeters };

if (require.main === module) {
  const list = fs.readFileSync(process.argv[2], 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
  const rows = list.map(file => ({ file, ...caseOf(file), ...analyseFile(file) }));
  fs.writeFileSync(process.argv[3], JSON.stringify(rows, null, 1) + '\n');
  console.log(rows.length + ' processes written to ' + process.argv[3]);
}
