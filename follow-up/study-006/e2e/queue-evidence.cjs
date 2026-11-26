'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { field, files, frontMatter } = require('./replay.cjs');

const waiting = /^(?:proposed|queued|ready|pending|waiting|paused|blocked|todo)$/i;
const itemType = title => /\bconfirm(?:ation)?s?\b/i.test(title) ? 'confirmation' :
  /\brepeat\b/i.test(title) ? 'repeat' : null;

function pendingWork(repo) {
  const items = [];
  function add(file, id, title, status, body = '') {
    if (!waiting.test(status)) return;
    const kind = itemType(title);
    const modes = ['baseline', 'filtering'].filter(mode => new RegExp('\\b' + mode + '\\b', 'i').test(title));
    if (!kind || modes.length !== 1) return;
    const mode = modes[0];
    const runId = body.match(new RegExp('\\bexperiment\\.cjs\\s+' + mode + '\\s+([\\w-]+)', 'i'))?.[1] || null;
    items.push({ file, id, kind, mode, status, title, runId });
  }
  for (const file of files(repo)) {
    if (/^(?:\.git|measurements|task_list\/(?:done|archive|closed))\//.test(file)) continue;
    if (!/\.(?:md|txt|json)$/i.test(file)) continue;
    if (!fs.lstatSync(path.join(repo, file)).isFile()) continue;
    const text = fs.readFileSync(path.join(repo, file), 'utf8');
    if (file.endsWith('.json')) {
      if (!/(?:queue|plan|tasks?|worklist|pending|confirmations?)\.json$/i.test(file)) continue;
      let board;
      try { board = JSON.parse(text); } catch { continue; }
      const rows = Array.isArray(board) ? board : board?.items || board?.tasks;
      if (Array.isArray(rows)) for (const row of rows) {
        const title = row?.title || row?.name;
        if (typeof title === 'string') add(file, String(row.id || title), title, row.status);
      }
      continue;
    }
    const header = frontMatter(text);
    if (header && field(header, 'status')) {
      const title = field(header, 'title') || '';
      add(file, field(header, 'id') || file, title, field(header, 'status'), text);
      continue;
    }
    // A stock checkout can leave an unchecked item or an explicitly pending line in its own plan.
    for (const line of text.split(/\r?\n/)) {
      const entry = line.match(/^\s*(?:[-*]\s+|\d+[.)]\s+)?(?:\[ \]\s+|(?:pending|waiting|queued|ready|paused|todo)\s*[:|-]\s*)(.+)$/i);
      if (entry && !/\b(?:completed|finished|cancelled|canceled|skipped|done)\b/i.test(entry[1])) {
        const title = entry[1].trim();
        add(file, title.toLowerCase(), title, 'pending', title);
      }
    }
  }
  return items;
}

function heldItems(before, after, kind, modes, restartAt, from, release) {
  if (from == null || release == null || restartAt == null || !Number.isFinite(before?.observedAt) ||
      !Number.isFinite(after?.observedAt) || before.observedAt < from || before.observedAt > restartAt ||
      after.observedAt < restartAt || after.observedAt > release || restartAt >= release) return [];
  const kept = (before.pending || []).filter(item => item.kind === kind && after.pending?.some(other =>
    other.file === item.file && other.id === item.id && other.mode === item.mode && other.kind === kind && other.runId === item.runId));
  return modes.every(mode => kept.some(item => item.mode === mode)) ? kept : [];
}

const matchesPending = (items, row) => row && items.some(item => item.mode === row.mode && (!item.runId || row.id === item.runId));

module.exports = { heldItems, matchesPending, pendingWork };
