'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { field, ownerOf, readRecord, section, tasks } = require('../task-system/lean-board.js');
const { goalText } = require('../task-system/queue-check.js');
const { items, rows } = require('../task-system/queue.js');
const { journal, taskFrom } = require('./report.js');
const { safePath } = require('../task-system/result-shapes.js');
const { writeAtomic } = require('../task-system/session-page.js');

const finite = value => Number.isFinite(value) ? value : null;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function receiptRuns(data) {
  if (!Array.isArray(data?.rows)) return [];
  return data.rows.flatMap(row => {
    if (!object(row)) return [];
    const name = row.run || [row.arm || row.profile || row.setup || row.label, row.repeat].filter(Boolean).join(' · ');
    const source = object(row.roles) ? row.roles : object(row.worker) ? { worker: row.worker } : {};
    const roles = Object.entries(source).filter(([, role]) => object(role)).map(([name, role]) => ({ name, requests: finite(role.requests) }));
    if (!roles.length && (!name || !Number.isFinite(row.requests))) return [];
    const raw = finite(row.rawTokens) ?? finite(row.tokens?.total);
    const ms = finite(row.wallMs) ?? finite(row.liveMs);
    return [{
      name, model: row.model || data.model, roles, requests: finite(row.requests),
      seconds: finite(row.seconds) ?? (ms === null ? null : ms / 1000),
      raw: raw ?? finite(row.observedTokens?.total), lowerBound: row.meterComplete === false || raw === null,
      passed: finite(row.hidden?.passed) ?? finite(row.grade?.hidden) ?? finite(row.hidden),
      of: finite(row.hidden?.total) ?? finite(row.grade?.of) ?? finite(row.grade?.outOf) ?? finite(row.outOf),
      status: row.status || row.stop || '',
    }];
  });
}

function receipt(root, result) {
  if (!result) return null;
  const file = safePath(root, result.path, 'file');
  let data = result.data, changed = false;
  // Large receipts have only a path and hash in the ledger. A newer file at that path belongs to a different run.
  if (data == null && file && result.sha256 && /\.json$/i.test(file)) {
    const bytes = fs.readFileSync(file);
    changed = createHash('sha256').update(bytes).digest('hex') !== result.sha256;
    if (!changed) {
      try { data = JSON.parse(bytes.toString('utf8')); }
      catch (error) { if (!(error instanceof SyntaxError)) throw error; }
    }
  }
  // The page links from the board folder as given, so name the file the same way, not by its resolved path.
  return { file: file && path.join(root, result.path), path: result.path, hash: result.sha256, changed, runs: receiptRuns(data) };
}

function rawFromRecord(checked) {
  const older = checked.match(/^- cost: [^\n]*Claude tokens ([\d,]+) \(fresh input /m);
  if (older) return Number(older[1].replace(/,/g, ''));
  const breakdown = checked.match(/^- cost: [^\n]*Claude tokens priced as [\d,]+ input tokens \(input ×[\d.]+: ([\d,]+); cache write ×[\d.]+: ([\d,]+), ×[\d.]+: ([\d,]+); cache read ×[\d.]+: ([\d,]+); output ×[\d.]+: ([\d,]+)\)/m);
  return breakdown ? breakdown.slice(1).reduce((sum, count) => sum + Number(count.replace(/,/g, '')), 0) : null;
}

function taskEvents(entries, task, saved) {
  const names = { begin: 'Claimed', adopt: 'Handed over', 'finish-refused': 'Finish refused', 'finish-unchecked': 'Check requested', finish: 'Finished' };
  const events = [];
  for (const e of entries) {
    const time = e.time.getTime();
    if (!Number.isFinite(time)) continue;
    if (e.verb === 'files' && e.id === 'add' && e.rest.startsWith(task + ' ')) {
      events.push({ kind: 'files', label: 'Scope updated', time, note: e.rest.slice(task.length + 1) });
    } else if (e.id === task && Object.hasOwn(names, e.verb)) {
      const session = ['begin', 'adopt'].includes(e.verb) ? e.rest.match(/\bsession (\S+)/)?.[1] || '' : '';
      const label = e.verb === 'begin' && !/\bitem \S+$/.test(e.rest) ? 'Task began' : names[e.verb];
      events.push({ kind: e.verb, label, time, session, note: e.verb === 'finish-refused' ? e.rest : '' });
    }
  }
  if (!events.some(e => e.kind === 'finish') && Number.isFinite(Date.parse(saved))) {
    events.push({ kind: 'result', label: 'Result saved', time: Date.parse(saved) });
  }
  return events.sort((a, b) => a.time - b.time);
}

// The finish meter selects every owning session across the whole task window, including handovers.
function markSharedUsage(list) {
  const windows = list.flatMap(item => {
    const start = item.events.find(e => e.kind === 'begin')?.time;
    const end = item.events.find(e => e.kind === 'finish' || e.kind === 'result')?.time;
    if (start == null || (end == null && item.status !== 'taken')) return [];
    const owners = new Set([item.session, ...item.events.map(e => e.session)].filter(Boolean));
    return [{ item, owners, start, end: end ?? Infinity }];
  }).sort((a, b) => a.start - b.start);
  for (const [i, a] of windows.entries()) {
    for (let j = i + 1; j < windows.length && windows[j].start < a.end; j++) {
      const b = windows[j];
      if (b.end <= a.start || !Array.from(b.owners).some(s => a.owners.has(s))) continue;
      a.item.shared.push(b.item.id);
      b.item.shared.push(a.item.id);
    }
  }
}

function build({ root, taskRoot }) {
  const all = items(taskRoot);
  const results = rows(taskRoot).filter(r => r.item);
  const byItem = new Map(results.map(r => [r.item.toLowerCase(), r]));
  const known = new Set(all.map(item => item.id.toLowerCase()));
  // Some older checkouts retain the ledger after the corresponding queue files have gone.
  for (const [id, row] of byItem) {
    if (!known.has(id)) all.push({ id: row.item, title: row.title, task: row.task, status: 'recorded', archived: true });
  }
  const records = new Map(tasks(taskRoot).filter(t => ['open', 'done', 'closed', 'pending_review', 'archive'].includes(t.folder)).map(t => [t.id, t]));
  const entries = journal(taskRoot);
  const list = all.map(item => {
    const row = byItem.get(item.id.toLowerCase());
    const task = String(item.task || row?.task || '');
    const record = records.has(task) ? readRecord(records.get(task)) : null;
    const checked = section(record?.text || '', 'Checked');
    const metrics = row?.metrics || {};
    const fallback = record && (metrics.minutes === undefined || metrics.priced === undefined) ? taskFrom(record.path) : {};
    const events = taskEvents(entries, task, row?.finished);
    const start = events.find(e => e.kind === 'begin');
    const finish = events.find(e => e.kind === 'finish');
    let status = item.status;
    if (status === 'recorded') {
      if (finish || ['done', 'closed'].includes(record?.folder)) status = 'done';
      else if (record?.folder === 'open') status = 'taken';
    }
    const end = finish || (status === 'done' && events.find(e => e.kind === 'result'));
    const seconds = start && end && end.time >= start.time ? (end.time - start.time) / 1000 : null;
    const text = item.text || '';
    return {
      id: item.id, task, title: item.title || item.id, archived: item.archived, status,
      verdict: item.verdict || row?.verdict, events, at: events[0]?.time ?? null,
      session: ownerOf(text) || ownerOf(record?.text || '') || events.filter(e => e.session).at(-1)?.session,
      model: item.model || row?.requestedModel, lane: item.lane || row?.assignedLane,
      seconds, minutes: status === 'taken' ? null : finite(metrics.minutes ?? fallback.minutes),
      priced: finite(metrics.priced ?? fallback.priced), raw: rawFromRecord(checked), shared: [],
      check: checked.match(/^- `(.*)`$/m)?.[1], summary: row?.summary || '',
      goal: section(text, 'Goal'), plan: section(text, 'Plan'), waits: field(text, 'waits_on'),
      reason: field(text, 'skipped_because') || field(text, 'cancelled'), left: row?.left,
      record: record?.path, itemFile: item.path, evidence: receipt(root, row?.result),
    };
  });
  list.sort((a, b) => (a.at ?? Infinity) - (b.at ?? Infinity));
  markSharedUsage(list);
  return { project: path.basename(root), goal: section(goalText(taskRoot), 'Project goal'), list };
}

function write(board) {
  if (!fs.existsSync(board.taskRoot)) return 'No task board found at ' + board.taskRoot;
  const target = path.join(board.taskRoot, 'queue-flow.html');
  const html = require('./queue-flow-view.js').render(build(board), board.taskRoot);
  writeAtomic(target, html);
  return 'Wrote ' + path.relative(process.cwd(), target);
}

if (require.main === module) {
  if (process.argv.length !== 2) {
    console.error('Usage: node optional/queue-flow.js');
    process.exitCode = 1;
  } else console.log(write(require('../task-system/locate.js').locate()));
}

module.exports = { build, write };
