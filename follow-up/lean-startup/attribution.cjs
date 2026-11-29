'use strict';
// Reads the study-008 SlopCodeBench receipts without changing them. For each matched checkpoint it
// splits model requests at the first observed edit and prices two counterfactuals:
// a smaller fixed startup prefix, and removing requests whose only action was a task-record command.
const fs = require('node:fs');
const path = require('node:path');
const { toolType } = require('../study-008/token-attribution.cjs');
const { readEvents } = require('../study-008/telemetry.cjs');

const arms = ['stock', 'everyday', 'superpowers-windows'];
const fields = ['input_tokens', 'cache_creation_input_tokens', 'cache_read_input_tokens'];
const sum = (xs, f = x => x) => xs.reduce((n, x) => n + f(x), 0);
const median = xs => {
  const s = [...xs].sort((a, b) => a - b), m = s.length >> 1;
  return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : null;
};

const bytes = value => Buffer.byteLength(typeof value === 'string' ? value : JSON.stringify(value ?? ''));

// One row per model response. Stream events repeat a response, so keep each field's largest count.
// `visible` counts the bytes of tool calls, their results and reply text, which excludes thinking.
function trace(events) {
  const rows = new Map(), owner = new Map();
  for (const e of events) {
    const m = e.message;
    for (const b of Array.isArray(m?.content) ? m.content : []) {
      if (b.type === 'tool_result' && owner.has(b.tool_use_id)) {
        owner.get(b.tool_use_id).visible += bytes(b.content);
        owner.delete(b.tool_use_id);
      }
    }
    if (e.type !== 'assistant' || !m?.id || !m.usage) continue;
    const row = rows.get(m.id) || { at: Date.parse(e.receivedAt), counts: fields.map(() => 0), kinds: new Set(), tools: new Set(), texts: new Set(), visible: 0 };
    row.counts = row.counts.map((n, i) => Math.max(n, Number(m.usage[fields[i]]) || 0));
    for (const b of m.content || []) {
      if (b.type === 'text' && !row.texts.has(b.text)) { row.texts.add(b.text); row.visible += bytes(b.text); }
      if (b.type !== 'tool_use' || row.tools.has(b.id)) continue;
      row.tools.add(b.id);
      row.kinds.add(toolType(b));
      row.visible += bytes(b.input);
      owner.set(b.id, row);
    }
    rows.set(m.id, row);
  }
  return [...rows.values()].map(r => ({ at: r.at, input: sum(r.counts), cacheRead: r.counts[2], visible: r.visible,
    action: r.kinds.size > 1 ? 'Mixed actions' : [...r.kinds][0] || 'No tool call' }));
}

// Dropping request i saves its own input and the tokens it added, which every later request carries.
// High: the next request's growth, which includes any thinking. Low: visible bytes at 4 bytes per token.
function withoutRecords(rows) {
  const saved = { low: 0, high: 0 };
  rows.forEach((r, i) => {
    if (r.action !== 'Record command') return;
    const later = rows.length - i - 1, growth = i + 1 < rows.length ? Math.max(0, rows[i + 1].input - r.input) : 0;
    saved.high += r.input + growth * later;
    saved.low += r.input + Math.min(growth, Math.round(r.visible / 4)) * later;
  });
  return saved;
}

function measure(rows, firstEditAt) {
  const before = firstEditAt ? rows.filter(r => r.at < firstEditAt) : [];
  const actions = {};
  for (const r of before) actions[r.action] = (actions[r.action] || 0) + 1;
  return { requests: rows.length, input: sum(rows, r => r.input), first: rows[0]?.input ?? null,
    beforeEdit: firstEditAt ? { requests: before.length, input: sum(before, r => r.input), actions } : null,
    records: rows.filter(r => r.action === 'Record command').length, recordSaving: withoutRecords(rows) };
}

function load(campaign) {
  const cases = [];
  for (const name of fs.readdirSync(campaign)) {
    if (!name.endsWith('.json') || !name.includes('-')) continue;
    const receipt = JSON.parse(fs.readFileSync(path.join(campaign, name), 'utf8'));
    if (receipt.condition !== 'scbench' || !receipt.usage?.complete) continue;
    const rows = trace(readEvents(path.join(campaign, 'private-receipts', receipt.run, 'worker.events.jsonl')));
    const meter = receipt.usage.tokens;
    if (!rows.length || sum(rows, r => r.input) !== meter.input + meter.cacheCreation + meter.cacheRead) continue;
    cases.push({ id: receipt.run, block: receipt.problem + '/' + receipt.checkpoint, arm: receipt.setup,
      raw: meter.total, ...measure(rows, receipt.timing?.firstEditAt) });
  }
  return cases;
}

function summarise(cases) {
  const blocks = new Map();
  for (const c of cases) blocks.set(c.block, [...(blocks.get(c.block) || []), c]);
  const matched = [...blocks.values()].filter(cs => arms.every(a => cs.some(c => c.arm === a)));
  const byArm = Object.fromEntries(arms.map(a => {
    const cs = matched.map(b => b.find(c => c.arm === a)), edited = cs.filter(c => c.beforeEdit);
    const actions = {};
    for (const c of edited) for (const [k, n] of Object.entries(c.beforeEdit.actions)) actions[k] = (actions[k] || 0) + n;
    return [a, { cases: cs.length, raw: sum(cs, c => c.raw), requests: sum(cs, c => c.requests), firstMedian: median(cs.map(c => c.first)),
      beforeEditMedian: median(edited.map(c => c.beforeEdit.input)), beforeEditRequestsMedian: median(edited.map(c => c.beforeEdit.requests)),
      beforeEditActions: actions, records: sum(cs, c => c.records),
      recordSaving: { low: sum(cs, c => c.recordSaving.low), high: sum(cs, c => c.recordSaving.high) } }];
  }));
  const prefix = byArm.everyday.firstMedian - byArm.stock.firstMedian;
  return { blocks: matched.map(b => b[0].block).sort(), byArm,
    prefixDelta: prefix, prefixSaving: prefix * byArm.everyday.requests, gap: byArm.everyday.raw - byArm.stock.raw };
}

// Prices each probed profile on the matched checkpoints, assuming the same requests as observed.
// Bytes per token come from the two measurements both sources share: deployed minus stock.
function project(summary, profiles) {
  const bytesOf = name => profiles.rows.find(r => r.name === name).bytes.total;
  const ratio = (bytesOf('deployed') - bytesOf('stock')) / summary.prefixDelta;
  const { requests, raw } = summary.byArm.everyday;
  return { bytesPerToken: Number(ratio.toFixed(3)), rows: profiles.rows.filter(r => r.name !== 'deployed-repeat').map(r => {
    const perRequest = Math.round((bytesOf('deployed') - r.bytes.total) / ratio);
    return { name: r.name, bytes: r.bytes.total, tokensSavedPerRequest: perRequest, projectedSaving: perRequest * requests,
      shareOfDeployed: Number((perRequest * requests / raw).toFixed(4)), shareOfGap: Number((perRequest * requests / summary.gap).toFixed(4)) };
  }) };
}

module.exports = { median, measure, project, summarise, trace, withoutRecords };

if (require.main === module) {
  const campaign = process.argv[2] || 'C:\\tmp\\h6\\study8-slop-20261129';
  const cases = load(campaign), result = summarise(cases);
  const file = path.join(__dirname, 'results.json');
  const saved = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  const classifier = path.join(__dirname, '..', 'study-008', 'token-attribution.cjs');
  saved.attribution = { campaign, at: new Date().toISOString(),
    classifierSha256: require('node:crypto').createHash('sha256').update(fs.readFileSync(classifier)).digest('hex'), ...result, cases };
  if (saved.profiles) saved.projection = project(result, saved.profiles);
  fs.writeFileSync(file, JSON.stringify(saved, null, 2) + '\n');
  console.log(JSON.stringify({ ...result, cases: undefined, projection: saved.projection }, null, 2));
}
