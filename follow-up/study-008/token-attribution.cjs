'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { median } = require('./score.cjs');
const { matched } = require('./metrics.cjs');
const { invokesTest } = require('./test-evidence.cjs');
const { readEvents } = require('./telemetry.cjs');
const { scratch } = require('./scbench-tools.cjs');
const spec = require('./slop.json');
const names = ['Stock', 'Deployed', 'Superpowers'];
const fields = { input: 'input_tokens', cacheCreation: 'cache_creation_input_tokens', cacheRead: 'cache_read_input_tokens', output: 'output_tokens' };
const totals = (arr, fn) => arr.reduce((n, v) => n + fn(v), 0);
const sumInput = r => r.input + r.cacheCreation + r.cacheRead;
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const format = n => Number.isFinite(n) ? Math.round(n).toLocaleString('en-GB') : '—';
const actions = ['Source edit', 'Test edit', 'Other file edit', 'Record command', 'Test command', 'Other shell command', 'Read or search', 'Skill', 'Mixed actions', 'Other tool', 'No tool call'];

function toolType(block) {
  const name = block.name, input = block.input || {};
  if (name === 'PowerShell' || name === 'Bash') {
    const cmd = String(input.command || '');
    const board = /(?:^|[;\n{}])\s*(?:&\s+)?node(?:\.exe)?\s+["']?[^\s;"']*task\.js["']?\s+(?:begin|finish|files|adopt|queue|status|next)\b/i.test(cmd);
    const test = invokesTest(cmd);
    return board && test ? 'Mixed actions' : board ? 'Record command' : test ? 'Test command' : 'Other shell command';
  }
  if (['Edit', 'Write', 'MultiEdit'].includes(name)) {
    const file = String(input.file_path || '').replaceAll('\\', '/');
    if (/(?:^|\/)(?:tests?\/|test_[^/]*\.py$)|(?:_test\.py|\.test\.[cm]?js)$/i.test(file)) return 'Test edit';
    return /\.(?:py|[cm]?js|ts|sh|ps1|sql)$/i.test(file) ? 'Source edit' : 'Other file edit';
  }
  if (['Read', 'Glob', 'Grep'].includes(name)) return 'Read or search';
  return name === 'Skill' ? 'Skill' : 'Other tool';
}

function requestTrace(events) {
  const messages = new Map();
  for (const e of events) {
    const m = e.message;
    if (e.type !== 'assistant' || !m?.id || !m.usage) continue;
    const row = messages.get(m.id) || { counts: {}, kinds: new Set(), tools: new Set() };
    for (const [key, native] of Object.entries(fields)) row.counts[key] = Math.max(row.counts[key] || 0, m.usage[native] || 0);
    for (const b of m.content || []) {
      if (b.type !== 'tool_use' || row.tools.has(b.id)) continue;
      row.tools.add(b.id);
      row.kinds.add(toolType(b));
    }
    messages.set(m.id, row);
  }
  return [...messages.values()].map((row, i) => ({ request: i + 1, ...row.counts,
    action: row.kinds.size > 1 ? 'Mixed actions' : [...row.kinds][0] || 'No tool call',
    hasRecord: row.kinds.has('Record command'), hasTest: row.kinds.has('Test command') }));
}

function measure(row) {
  const base = path.join(scratch, spec.id), file = path.join(base, 'private-receipts', row.id, 'worker.events.jsonl');
  const requests = requestTrace(readEvents(file));
  const receipt = read(path.join(base, row.id + '.json')), count = receipt.sessions?.worker?.observed?.modelCalls;
  const difference = Object.fromEntries(Object.keys(fields).map(k => [k, row.usage[k] - totals(requests, r => r[k])]));
  return { id: row.id, problem: row.problem, checkpoint: row.checkpoint, arm: row.arm, meter: {
    input: row.usage.input, cacheCreation: row.usage.cacheCreation, cacheRead: row.usage.cacheRead, output: row.usage.output, usd: row.usage.usd },
    inputReconciles: requests.length > 0 && count === requests.length && ['input', 'cacheCreation', 'cacheRead'].every(k => difference[k] === 0),
    streamDifference: difference, independentRequestCount: count, eventSha256: digest(fs.readFileSync(file)), requests };
}

function positional(stock, other) {
  const n = Math.min(stock.length, other.length);
  const shared = totals(other.slice(0, n), r => r.cacheRead) - totals(stock.slice(0, n), r => r.cacheRead);
  const tail = totals(other.slice(n), r => r.cacheRead) - totals(stock.slice(n), r => r.cacheRead);
  return { commonPositions: n, shared, tail, total: shared + tail };
}

function compare(cases) {
  const blocks = new Map();
  for (const c of cases) {
    const key = c.problem + '/' + c.checkpoint, block = blocks.get(key) || [];
    block.push(c);
    blocks.set(key, block);
  }
  const matched = [...blocks.values()].filter(rs => spec.arms.every(a => rs.some(r => r.arm === a && r.inputReconciles)));
  const byArm = {};
  for (const arm of spec.arms) {
    const rows = matched.map(block => block.find(c => c.arm === arm)), requests = rows.flatMap(r => r.requests);
    const position = rows.map((r, i) => positional(matched[i].find(c => c.arm === 'stock').requests, r.requests));
    const byAction = Object.fromEntries(actions.map(k => {
      const subset = requests.filter(r => r.action === k);
      return [k, { requests: subset.length, input: totals(subset, sumInput), cacheRead: totals(subset, r => r.cacheRead) }];
    }));
    const components = Object.fromEntries(Object.keys(fields).map(k => [k, totals(rows, r => r.meter[k])]));
    const longPrompts = requests.map(sumInput).filter(n => n > 100000);
    byArm[arm] = { components, usd: totals(rows, r => r.meter.usd), requests: requests.length, byAction,
      firstInput: median(rows.map(r => sumInput(r.requests[0]))), lastInput: median(rows.map(r => sumInput(r.requests.at(-1)))),
      meanCacheRead: requests.length ? components.cacheRead / requests.length : null,
      over100k: longPrompts.length, between100kAnd110k: longPrompts.filter(n => n <= 110000).length,
      outputWithoutRequestAttribution: totals(rows, r => r.streamDifference.output),
      positional: { shared: totals(position, p => p.shared), tail: totals(position, p => p.tail), total: totals(position, p => p.total) } };
  }
  return { matched: matched.length, available: blocks.size, byArm };
}

function sections(study, title) {
  const arms = spec.arms.map(a => study.byArm[a]);
  const lines = ['', '## ' + title, '', 'All three setup meters and their individual input receipts reconciled for ' + study.matched + ' matched checkpoints.', '',
    '| Measure | Stock | Deployed | Superpowers |', '| --- | ---: | ---: | ---: |'];
  const line = (key, fn) => lines.push('| ' + [key, ...arms.map(fn)].join(' | ') + ' |');
  line('Model requests', a => format(a.requests));
  for (const [key, name] of Object.entries({ input: 'Uncached input', cacheCreation: 'Cache writes', cacheRead: 'Cache reads', output: 'Output' })) line(name, a => format(a.components[key]));
  line('Raw tokens', a => format(sumInput(a.components) + a.components.output));
  line('CLI estimated USD', a => a.usd.toFixed(3));
  line('Median first request, all input', a => format(a.firstInput));
  line('Median last request, all input', a => format(a.lastInput));
  line('Mean cache reads per request', a => format(a.meanCacheRead));
  line('Requests with more than 100,000 total input tokens', a => format(a.over100k));
  line('Of those, requests within 10,000 tokens of the threshold', a => format(a.between100kAnd110k));
  line('Output tokens without exact per-request attribution', a => format(a.outputWithoutRequestAttribution));
  lines.push('', 'Anthropic publishes a higher Haiku 5.5 API rate for an individual request over 100,000 input tokens, counting cache reads and writes. The threshold rows count observed requests. The USD row uses the actual CLI estimate on the signed-in subscription. [Anthropic’s long-context pricing](https://platform.claude.com/docs/en/about-claude/pricing#long-context-pricing) · [How cached input is counted](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)', '',
    'For each checkpoint, pair the first stock request with the first comparator request, then the second with the second, and so on. Cache reads on positions both reached and reads in the longer conversation add exactly to the observed difference. Equal positions can represent different work.', '',
    '| Difference from stock | Cache reads on shared request positions | Cache reads on extra positions, net | Total difference |', '| --- | ---: | ---: | ---: |');
  arms.slice(1).forEach((a, i) => lines.push('| ' + [names[i + 1], ...['shared', 'tail', 'total'].map(k => format(a.positional[k]))].join(' | ') + ' |'));
  lines.push('', 'Each cell below gives requests and the cache-read tokens billed on those requests. Each request appears once. An edit means the response called Edit or Write. Shell commands can also edit or inspect files. A record or test command needs a recognizable executable invocation. A record command can perform other shell work in the same call. Cached input includes the whole prefix available on that turn.', '',
    '| Activity observed in the response | Stock requests / cache reads | Deployed requests / cache reads | Superpowers requests / cache reads |', '| --- | ---: | ---: | ---: |');
  for (const action of actions) if (arms.some(a => a.byAction[action].requests)) line(action, a => format(a.byAction[action].requests) + ' / ' + format(a.byAction[action].cacheRead));
  return lines;
}

function roleRows(local, queued) {
  const rows = [];
  for (const [i, arm] of spec.arms.entries()) {
    const live = local.live.cases.filter(r => r.repeat === 1 && r.arm === names[i] && r.usage.complete);
    const coding = live.filter(r => ['ordinary', 'medium'].includes(r.condition));
    const codeQueue = queued.find(r => r.arm === arm && r.usage.complete), control = live.find(r => r.condition === 'queue');
    for (const [work, cases] of [['Two routine fixes', coding], ['Three queued code changes', codeQueue ? [codeQueue] : []],
      ['Numerical queue', control ? [control] : []]]) {
      if (!cases.length) continue;
      const roles = {};
      for (const c of cases) for (const [role, value] of Object.entries(c.usage.roles)) roles[role] = (roles[role] || 0) + value.tokens.total;
      const total = totals(cases, c => c.usage.total);
      if (total !== totals(Object.values(roles), v => v)) throw new Error('Role totals do not reconcile for ' + work);
      rows.push({ work, arm: names[i], cases: cases.length, roles, total });
    }
  }
  return rows;
}

function workloadSplit(official, local) {
  const localRows = matched(local.live.cases), queued = official.queued.rows;
  const directMatched = spec.arms.every(a => queued.some(r => r.arm === a && r.usage.complete));
  return Object.fromEntries(spec.arms.map((arm, i) => {
    const scb = official.matched[arm], rows = localRows.filter(r => r.arm === names[i]);
    const direct = directMatched ? queued.find(r => r.arm === arm) : null;
    const cohort = rs => ({ cases: rs.length, raw: totals(rs, r => r.usage.total), usd: totals(rs, r => r.usage.usd),
      accepted: totals(rs, r => Number(r.accepted)), cacheRead: totals(rs, r => r.usage.cacheRead), output: totals(rs, r => r.usage.output) });
    const routine = cohort(rows.filter(r => r.type === 'coding')), numerical = cohort(rows.filter(r => r.type === 'queue'));
    const control = local.live.completeMatched.queue[names[i]];
    Object.assign(numerical, { passed: control.checksPassed, failed: control.checksFailed, unexercised: control.unexercised,
      independent: control.numerical, verified: control.verified, saved: control.queueResults });
    const handovers = cohort(rows.filter(r => r.condition.startsWith('handover-')));
    const delivery = cohort(rows.filter(r => r.condition === 'delivery'));
    const checkpoints = { cases: scb.graded, raw: scb.tokens || 0, usd: scb.cliUsd || 0, cacheRead: scb.tokenComponents.cacheRead || 0,
      output: scb.tokenComponents.output || 0, strict: scb.strict, passed: scb.passed, collected: scb.collected, medianElapsed: scb.medianElapsed };
    const codeQueue = cohort(direct ? [direct] : []);
    codeQueue.accepted = direct?.accepted ?? null;
    codeQueue.elapsed = direct?.elapsedSeconds ?? null;
    codeQueue.plan = direct?.plan?.passed ?? null;
    const combine = groups => Object.fromEntries(['cases', 'raw', 'usd', 'cacheRead', 'output'].map(k => [k, totals(groups, g => g[k])]));
    return [arm, { normal: combine([checkpoints, routine]), checkpoints, routine,
      queue: combine([codeQueue, numerical, handovers]), codeQueue, numerical, handovers, delivery }];
  }));
}

function splitTable(split) {
  const groups = Object.values(split);
  const lines = ['', '## Normal work and queued work', '',
    'Each row compares matched assignments with complete meters on all three setups. Subtotals include their indented components. The numerical queue and the three-job coding queue each have one worker scenario per setup. The foreground probe sends a second instruction during a shell command. It gives credit when the command finishes, the worker writes an acknowledgement and its session returns to idle.', '',
    '| Work | Matched cases per setup | Stock tokens / CLI USD | Deployed tokens / CLI USD | Superpowers tokens / CLI USD |', '| --- | ---: | ---: | ---: | ---: |'];
  const labels = { normal: '**Normal coding**', checkpoints: '↳ SlopCodeBench changes', routine: '↳ Local coding fixtures',
    queue: '**Queue work**', codeQueue: '↳ Three-job coding queue', numerical: '↳ Owner-steered numerical queue', handovers: '↳ Paused-board handover and takeover',
    delivery: '**Foreground-message delivery only**' };
  for (const [key, label] of Object.entries(labels)) {
    if (!groups[0][key].cases) continue;
    lines.push('| ' + [label, groups[0][key].cases, ...groups.map(g => format(g[key].raw) + ' / $' + g[key].usd.toFixed(3))].join(' | ') + ' |');
  }
  lines.push('', '| Outcome and raw tokens on those assignments | Stock | Deployed | Superpowers |', '| --- | ---: | ---: | ---: |');
  const row = (label, fn) => lines.push('| ' + [label, ...groups.map(fn)].join(' | ') + ' |');
  const minutes = n => Number.isFinite(n) ? (n / 60).toFixed(1) : '—';
  const withTokens = (result, work) => result + ' · ' + format(work.raw);
  row('Normal coding, local fixes accepted / cases · tokens', g => withTokens(g.routine.accepted + '/' + g.routine.cases, g.routine));
  row('Official checks passed / collected · tokens', g => withTokens(format(g.checkpoints.passed) + '/' + format(g.checkpoints.collected), g.checkpoints));
  row('Whole checkpoints passed / graded', g => g.checkpoints.strict + '/' + g.checkpoints.cases);
  row('Median minutes per official change', g => minutes(g.checkpoints.medianElapsed));
  row('Queued coding jobs accepted / assigned · tokens', g => g.codeQueue.cases ? withTokens(format(g.codeQueue.accepted) + '/3', g.codeQueue) : '—');
  row('Minutes to finish the three-job queue, including reader', g => minutes(g.codeQueue.elapsed));
  row('Ordered plan available in checkout', g => g.codeQueue.plan === null ? '—' : g.codeQueue.plan ? 'Yes' : 'No');
  row('Numerical workflow passed / failed / unexercised · tokens', g => withTokens([g.numerical.passed, g.numerical.failed, g.numerical.unexercised].join(' / '), g.numerical));
  row('Numerical results independently correct / saved · tokens', g => withTokens(format(g.numerical.independent) + '/' + format(g.numerical.saved), g.numerical));
  row('Numerical results verified and cited / saved · tokens', g => withTokens(format(g.numerical.verified) + '/' + format(g.numerical.saved), g.numerical));
  if (groups[0].handovers.cases) row('Handover or takeover accepted / cases · tokens', g => withTokens(g.handovers.accepted + '/' + g.handovers.cases, g.handovers));
  if (groups[0].delivery.cases) row('Foreground message acknowledged and worker returned to idle / cases · tokens', g => withTokens(g.delivery.accepted + '/' + g.delivery.cases, g.delivery));
  return lines;
}

function main() {
  const data = read(path.join(__dirname, 'scb-results.json'));
  const cases = data.rows.filter(r => r.official && r.usage.complete).map(measure);
  const firstTwo = compare(cases.filter(r => r.checkpoint <= 2)), all = compare(cases);
  const local = read(path.join(__dirname, 'results.json')), roles = roleRows(local, data.queued.rows), split = workloadSplit(data, local);
  const results = { firstTwo, all, split, roles, cases };
  fs.writeFileSync(path.join(__dirname, 'token-results.json'), JSON.stringify(results, null, 2) + '\n');
  const lines = ['# Where the benchmark used tokens', '', 'The CLI supplies exact input, cache and output totals per session. Each assistant message ID identifies a model response. Multiple stream events can describe one response. Its largest observed count for each input field reconciles with the CLI before that checkpoint enters a matched comparison. The stream provides partial output counts, so output attribution stops at the session.',
    ...splitTable(split), ...sections(firstTwo, 'First two changes on each problem'), ...sections(all, 'All matched changes'), '', '## Who used the tokens on coding and queues?', '',
    'These are exact raw tokens for the first matched local cases. The worker column includes its resumed sessions. Owner and peer roles apply to the numerical queue. The ordinary CSV fix also had an independent maintainer.', '',
    '| Work | Setup | Worker | Maintainer | Owner | Peer | Fresh reader | Total |', '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |'];
  for (const r of roles) lines.push('| ' + [r.work, r.arm, ...['worker', 'maintainer', 'owner', 'peer', 'reader'].map(k => format(r.roles[k])), format(r.total)].join(' | ') + ' |');
  lines.push('', 'The JSON preserves one normalized record per response, the trace hashes and every difference from the cumulative meter. Recreate the tables by running `metrics.cjs`, `score.cjs` and `token-attribution.cjs`. [Per-request accounting](token-results.json) · [Coding and orchestration role costs](REPORT.md) · [Checkpoint outcomes and queued edits](SLOPCODE.md) · [Research questions](RESEARCH.md)');
  fs.writeFileSync(path.join(__dirname, 'TOKENS.md'), lines.join('\n') + '\n');
  console.log(all.matched + ' matched checkpoints. Input receipts reconciled for ' + cases.filter(c => c.inputReconciles).length + '/' + cases.length + ' metered cases.');
}

module.exports = { compare, positional, requestTrace, roleRows, toolType, workloadSplit };
if (require.main === module) main();
