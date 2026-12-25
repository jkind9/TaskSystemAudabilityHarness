'use strict';
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { randomUUID } = require('node:crypto');
const { runBounded } = require('./bounded.cjs');
const { findPython } = require('./python.cjs');

const PYTHON = /\.py$/i;
const SCRIPT = /\.(?:js|cjs|mjs|jsx|ts|tsx)$/i;

/** Python source with strings and comments blanked to spaces (line breaks kept). */
function pythonCodeOnly(source) {
  let out = '', i = 0;
  while (i < source.length) {
    const c = source[i];
    if (c === '#') { while (i < source.length && source[i] !== '\n') { out += ' '; i++; } continue; }
    if (c !== '"' && c !== "'") { out += c; i++; continue; }
    const quote = source.startsWith(c.repeat(3), i) ? c.repeat(3) : c;
    out += ' '.repeat(quote.length); i += quote.length;
    while (i < source.length && !source.startsWith(quote, i) && (quote.length === 3 || source[i] !== '\n')) {
      const step = source[i] === '\\' ? 2 : 1;
      out += source.slice(i, i + step).replace(/[^\n]/g, ' '); i += step;
    }
    out += ' '.repeat(Math.min(quote.length, source.length - i)); i += quote.length;
  }
  return out;
}

// When Python cannot start, estimate nesting from the indentation of control statements.
function pythonApproximate(source) {
  const lines = pythonCodeOnly(source).split('\n');
  const indent = line => line.match(/^[ \t]*/)[0].replace(/\t/g, '    ').length;
  const blocks = [];
  lines.forEach((line, start) => {
    const m = line.match(/^[ \t]*(?:async\s+)?(def|class)\s+([A-Za-z_]\w*)/);
    if (!m) return;
    let end = start + 1;
    while (end < lines.length && (!lines[end].trim() || indent(lines[end]) > indent(line))) end++;
    blocks.push({ kind: m[1], name: m[2], start, end });
  });
  return blocks.filter(b => b.kind === 'def').map(b => {
    const nested = blocks.filter(c => c.start > b.start && c.start < b.end);
    const levels = [];
    let depth = 0;
    for (let i = b.start + 1; i < b.end; i++) {
      if (nested.some(c => i >= c.start && i < c.end)) continue;
      if (!/^\s*(?:async\s+)?(?:if|elif|else|for|while|try|except|finally|with|match)\b/.test(lines[i])) continue;
      const column = indent(lines[i]);
      while (levels.at(-1) >= column) levels.pop();
      levels.push(column);
      depth = Math.max(depth, levels.length);
    }
    return { name: b.name, line: b.start + 1, depth };
  });
}

function measure(files, exe, args, method) {
  if (!Object.keys(files).length) return { method: null, functions: {} };
  // An inherited regular file reaches EOF inside the network-disabled Linux worker.
  const input = path.join(os.tmpdir(), 'harness-complexity-' + randomUUID() + '.json');
  let writer, fd, run;
  try {
    writer = fs.openSync(input, 'wx', 0o600);
    fs.writeFileSync(writer, JSON.stringify({ files }));
    fd = fs.openSync(input, 'r');
    run = runBounded(exe, args, {
      stdio: [fd, 'pipe', 'pipe'], encoding: 'utf8', windowsHide: true, maxBuffer: 32 * 1024 * 1024,
    });
  } catch (error) {
    run = { error, method: 'approximate (scoring input unavailable)' };
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
    if (writer !== undefined) {
      fs.closeSync(writer);
      fs.unlinkSync(input);
    }
  }
  if (run.error?.code === 'CLEANUP_FAILED') throw run.error;
  if (run.error && method === 'python ast') {
    const reason = run.error.code === 'ETIMEDOUT' ? 'python timed out' : 'python could not start';
    const functions = Object.entries(files).map(([name, source]) => [name, pythonApproximate(source)]);
    return { method: run.method || 'approximate (' + reason + ')', functions: Object.fromEntries(functions) };
  }
  if (run.status !== 0) return { reason: method + ' unavailable', functions: {} };
  return { method, functions: JSON.parse(run.stdout) };
}

function functionComplexity(files, { pythonExe = findPython() } = {}) {
  const select = pattern => Object.fromEntries(Object.entries(files).filter(([file]) => pattern.test(file)));
  const python = measure(select(PYTHON), pythonExe, [path.join(__dirname, 'complexity.py')], 'python ast');
  const script = measure(select(SCRIPT), process.execPath, ['--expose-internals', path.join(__dirname, 'script-depth.cjs')], 'script ast');
  const functions = { ...python.functions, ...script.functions };
  const missed = Object.keys(functions).filter(file => functions[file] === null);
  const reason = [python.reason, script.reason, missed.length && 'could not parse ' + missed.join(', ')].filter(Boolean).join('; ');
  return { ok: !reason, reason, method: python.method, functions };
}

module.exports = { functionComplexity, PYTHON, SCRIPT };
