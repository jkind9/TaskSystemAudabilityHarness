'use strict';
// Prints one queue case's conversations in time order: owner messages, assistant text, tool calls,
// and short tool results. It reads the receipts the Study 8 controller kept outside the worker's
// checkout. Usage: node trace.cjs <receipt folder> [role ...]
const fs = require('node:fs');
const path = require('node:path');

const clip = (text, n) => String(text).replace(/\s+/g, ' ').slice(0, n);

function lines(dir, role) {
  const meta = JSON.parse(fs.readFileSync(path.join(dir, role + '.messages.json'), 'utf8'));
  const out = meta.messages.map(m => ({ at: Date.parse(m.sentAt), role, kind: 'OWNER', text: m.tag + ': ' + m.text }));
  for (const raw of fs.readFileSync(path.join(dir, role + '.events.jsonl'), 'utf8').split('\n')) {
    if (!raw) continue;
    const e = JSON.parse(raw), at = Date.parse(e.receivedAt || 0);
    if (e.type === 'system' && e.subtype === 'hook_response' && e.output) out.push({ at, role, kind: 'HOOK', text: e.hook_name + ' ' + e.output });
    for (const c of e.type === 'assistant' ? e.message.content || [] : []) {
      if (c.type === 'text') out.push({ at, role, kind: 'SAY', text: c.text });
      if (c.type === 'tool_use') out.push({ at, role, kind: 'TOOL', text: c.input.command || c.input.file_path || JSON.stringify(c.input) });
    }
    for (const c of e.type === 'user' && Array.isArray(e.message?.content) ? e.message.content : []) {
      if (c.type === 'tool_result') out.push({ at, role, kind: 'GOT', text: typeof c.content === 'string' ? c.content : JSON.stringify(c.content) });
    }
  }
  return out;
}

if (require.main === module) {
  const [dir, ...roles] = process.argv.slice(2);
  const all = (roles.length ? roles : ['worker', 'owner', 'resumedDeferred', 'resumedIdle', 'peer'])
    .flatMap(role => lines(dir, role)).sort((a, b) => a.at - b.at);
  const width = { OWNER: 400, SAY: 500, TOOL: 400, GOT: 200, HOOK: 300 };
  for (const l of all) console.log(new Date(l.at).toISOString().slice(11, 19), l.role.padEnd(15), l.kind.padEnd(5), clip(l.text, width[l.kind]));
}

module.exports = { lines };
