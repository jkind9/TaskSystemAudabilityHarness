'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const omitted = new Set(['.git', '.venv', 'node_modules', '__pycache__', '.pytest_cache', '.ruff_cache', '.mypy_cache', '.claude', 'task_list']);
const source = /\.(?:py|js|cjs|mjs|ts|sh|ps1|sql)$/i;
const tokenFields = ['input_tokens', 'cache_creation_input_tokens', 'cache_read_input_tokens', 'output_tokens'];

function sourceState(root) {
  const hashes = {};
  function walk(dir) {
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
      if (omitted.has(item.name) || item.isSymbolicLink()) continue;
      const file = path.join(dir, item.name);
      if (item.isDirectory()) walk(file);
      else if (item.isFile() && source.test(item.name)) {
        hashes[path.relative(root, file).split(path.sep).join('/')] = createHash('sha256').update(fs.readFileSync(file)).digest('hex');
      }
    }
  }
  walk(root);
  return hashes;
}

function changed(a, b) {
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(key => a[key] !== b[key]).sort();
}

function observeSource(root) {
  const before = sourceState(root);
  let firstEditAt = null, firstFiles = [], missedSamples = 0;
  function sample() {
    if (firstEditAt) return;
    try {
      const differences = changed(before, sourceState(root));
      if (differences.length) { firstEditAt = Date.now(); firstFiles = differences; }
    } catch (error) {
      if (error.code !== 'ENOENT' && error.code !== 'EBUSY' && error.code !== 'EPERM') throw error;
      missedSamples++;
    }
  }
  const timer = setInterval(sample, 200);
  return () => {
    clearInterval(timer);
    sample();
    const after = sourceState(root);
    return { firstEditAt, firstFiles, missedSamples, changed: changed(before, after), after };
  };
}

function telemetry(events, started, edit, project = '') {
  const requests = new Map(), calls = new Map(), outcomes = new Map(), reads = new Map();
  const readKeys = new Map(), readHashes = new Set(), readKinds = {};
  let completionAt = null, helpCalls = 0, compactions = 0, identicalReads = 0, repeatedBytes = 0;
  const origin = project.replaceAll('\\', '/').toLowerCase().replace(/\/$/, '') + '/';
  for (const e of events) {
    const at = Date.parse(e.receivedAt);
    const message = e.message;
    if (e.type === 'system' && e.subtype === 'compact_boundary') compactions++;
    if (e.type === 'result') completionAt = at;
    if (e.type === 'assistant' && message?.id && message.usage) {
      const first = requests.get(message.id);
      const latest = tokenFields.map((field, i) => Math.max(first?.counts[i] || 0, Number(message.usage[field]) || 0));
      requests.set(message.id, { at: first?.at ?? at, counts: latest });
    }
    for (const block of Array.isArray(message?.content) ? message.content : []) {
      if (block.type === 'tool_result' && !outcomes.has(block.tool_use_id)) {
        outcomes.set(block.tool_use_id, Boolean(block.is_error));
        const key = readKeys.get(block.tool_use_id);
        if (key && !block.is_error && block.content) {
          const payload = typeof block.content === 'string' ? block.content : JSON.stringify(block.content);
          const fingerprint = key + ':' + createHash('sha256').update(payload).digest('hex');
          if (readHashes.has(fingerprint)) { identicalReads++; repeatedBytes += Buffer.byteLength(payload); }
          readHashes.add(fingerprint);
        }
      }
      if (block.type !== 'tool_use' || calls.has(block.id)) continue;
      calls.set(block.id, block.name);
      if (block.name === 'AskUserQuestion') helpCalls++;
      if (block.name === 'Read') {
        let name = String(block.input?.file_path || '').replaceAll('\\', '/').toLowerCase();
        if (name.startsWith(origin)) name = name.slice(origin.length);
        else if (path.win32.isAbsolute(name)) name = '<profile>/' + name.split('/').slice(-2).join('/');
        const key = name + '@' + (block.input?.offset ?? 0) + '+' + (block.input?.limit ?? 'all');
        reads.set(key, (reads.get(key) || 0) + 1);
        readKeys.set(block.id, key);
        const kind = name.startsWith('task_list/') ? 'task records' : name.startsWith('<profile>/') ? 'profile or external' :
          /(?:^|\/)tests?[/_]|_test\./.test(name) ? 'tests' : source.test(name) ? 'source' : 'other project files';
        readKinds[kind] = (readKinds[kind] || 0) + 1;
      }
    }
  }
  const rows = [...requests.values()];
  const before = edit ? rows.filter(r => r.at < edit) : [];
  const sum = (items, last) => items.reduce((total, row) => total + (last ? row.counts[last - 1] : row.counts.reduce((a, b) => a + b, 0)), 0);
  const failedTools = {};
  for (const [id, failure] of outcomes) if (failure && calls.has(id)) {
    const name = calls.get(id);
    failedTools[name] = (failedTools[name] || 0) + 1;
  }
  return { requests: requests.size, toolCalls: calls.size, completedTools: [...outcomes.keys()].filter(id => calls.has(id)).length,
    failedTools, helpCalls, compactions, readCalls: [...reads.values()].reduce((a, b) => a + b, 0),
    repeatedReadCalls: [...reads.values()].reduce((a, b) => a + b - 1, 0), identicalReads, repeatedBytes, readKinds,
    repeatedReads: Object.fromEntries([...reads].filter(([, n]) => n > 1)), editObserved: Boolean(edit),
    firstEditSeconds: edit ? (edit - started) / 1000 : null, requestsBeforeEdit: edit ? before.length : null,
    observedTokensBeforeEdit: edit && before.length ? sum(before) : null,
    observedCacheReadsBeforeEdit: edit && before.length ? sum(before, 3) : null,
    completionSeconds: completionAt ? (completionAt - started) / 1000 : null };
}

function readEvents(file) {
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8').split(/\r?\n/).filter(Boolean).map(line => JSON.parse(line));
}

module.exports = { changed, observeSource, omitted, readEvents, sourceState, telemetry };
