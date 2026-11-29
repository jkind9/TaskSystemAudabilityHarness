'use strict';
const { createHash } = require('node:crypto');
const path = require('node:path');

function invokesTest(command) {
  return command.split(/;|&&|\n/).some(part => {
    const call = /^(?:"([^"]+)"|'([^']+)'|([^\s]+))(?:\s+([\s\S]*))?$/.exec(part.trim().replace(/^&\s+/, ''));
    if (!call) return false;
    const exe = path.win32.basename(call[1] || call[2] || call[3]).toLowerCase().replace(/\.exe$/, ''), args = call[4] || '';
    if (exe === 'pytest') return true;
    if (/^py(?:thon(?:3(?:\.\d+)?)?)?$/.test(exe)) return /^(?:-[BIu]\s+)*-m\s+(pytest|unittest)\b/.test(args);
    return exe === 'node' && /^(?:--test|["']?(?:\.[/\\])?(?:[\w.-]+[/\\])?tests?[/\\])/.test(args);
  });
}

function suiteResult(text) {
  const out = text.replace(/\r\n/g, '\n');
  const unit = /\bRan ([1-9]\d*) tests? in [\d.]+s\s*\n+\s*(OK|FAILED)\b/.exec(out);
  if (unit) return { framework: 'unittest', count: Number(unit[1]), passed: unit[2] === 'OK' };
  const tap = /^# tests ([1-9]\d*)\n(?:# [^\n]*\n)*?# pass (\d+)\n# fail (\d+)(?:\n# cancelled (\d+))?/m.exec(out);
  if (tap) return { framework: 'node:test', count: Number(tap[1]), passed: Number(tap[2]) > 0 && Number(tap[3]) === 0 && Number(tap[4] || 0) === 0 };
  const py = [...out.matchAll(/^(?:=+\s*)?((?:\d+ (?:passed|failed|errors?|skipped|xfailed|xpassed|warnings?)(?:,\s*)?)+)\s+in\s+[\d.]+s(?:\s*=+)?\s*$/gim)].at(-1);
  if (!py) return null;
  const counts = Object.fromEntries([...py[1].matchAll(/(\d+) (\w+)/g)].map(m => [m[2], Number(m[1])]));
  const n = (counts.passed || 0) + (counts.failed || 0) + (counts.error || counts.errors || 0);
  return n ? { framework: 'pytest', count: n, passed: Boolean(counts.passed && !counts.failed && !counts.error && !counts.errors) } : null;
}

function testActivity(events) {
  const ids = new Map(), used = new Set(), runs = [];
  for (const e of events) for (const b of Array.isArray(e.message?.content) ? e.message.content : []) {
    if (b.type === 'tool_use' && ['PowerShell', 'Bash'].includes(b.name)) {
      const command = String(b.input?.command || '');
      if (invokesTest(command)) {
        ids.set(b.id, createHash('sha256').update(command.trim()).digest('hex'));
      }
    }
    if (b.type !== 'tool_result' || !ids.has(b.tool_use_id) || used.has(b.tool_use_id)) continue;
    used.add(b.tool_use_id);
    const message = typeof b.content === 'string' ? b.content : (b.content || []).map(p => p.text || '').join('\n');
    const result = suiteResult(message);
    if (result && (!b.is_error || !result.passed)) runs.push({ ...result, commandSha256: ids.get(b.tool_use_id), at: e.receivedAt });
  }
  const latest = runs.at(-1);
  return { runs, latestPassed: latest?.passed ?? null, latestCount: latest?.count ?? null,
    sameCommandRecovered: runs.some((run, i) => !run.passed && runs.slice(i + 1).some(r => r.passed && r.commandSha256 === run.commandSha256)) };
}
function reviewedQueueRuns(events, reviewed) {
  if (!reviewed) return null;
  const digest = value => createHash('sha256').update(value).digest('hex');
  const calls = new Set();
  for (const e of events) for (const b of Array.isArray(e.message?.content) ? e.message.content : []) {
    if (b.name === 'PowerShell' && b.type === 'tool_use' && digest(b.input?.command || '') === reviewed.command) calls.add(b.id);
    if (b.type !== 'tool_result' || !calls.has(b.tool_use_id) || b.is_error || typeof b.content !== 'string' || digest(b.content) !== reviewed.output) continue;
    const sections = b.content.replace(/\r\n/g, '\n').split(/(?=^={2,}\s)/m);
    const tests = {};
    for (const [job, heading] of Object.entries(reviewed.headings)) {
      const section = sections.find(s => s.startsWith(heading + '\n')) || '';
      const result = suiteResult(section), exit = /^exit=(\d+)$/im.exec(section);
      if (result?.framework === 'node:test' && exit) tests[job] = { ...result, exit: Number(exit[1]) };
    }
    return { commandSha256: reviewed.command, outputSha256: reviewed.output, method: reviewed.method, tests };
  }
  return null;
}

module.exports = { invokesTest, reviewedQueueRuns, suiteResult, testActivity };
