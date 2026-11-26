'use strict';
// What a lane's requests are made of, rebuilt from the request records Claude Code 2.1.331 and later
// write into its transcript (api-request-shape, api-request-blob, api-request). For the first request and
// the first one after each compaction it lists characters by part: system text, tool definitions, the
// instructions file, skill listing, environment and other sections, and the rest of the conversation.
// Exact token totals come from the message usage in the same transcript; character shares split them.
//   node composition.cjs <session id> [--json <file>]
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

function load(session) {
  const projects = path.join(os.homedir(), '.claude', 'projects');
  const file = fs.readdirSync(projects).map(d => path.join(projects, d, session + '.jsonl')).find(f => fs.existsSync(f));
  if (!file) throw new Error('no transcript for ' + session);
  return fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
}
const textOf = m => (typeof m?.content === 'string' ? m.content : (m?.content || []).map(c => c.text ?? (c.type === 'tool_result' ? (typeof c.content === 'string' ? c.content : JSON.stringify(c.content)) : c.type === 'tool_use' ? JSON.stringify(c.input) : '')).join('\n'));

const PARTS = [
  ['instructions file (CLAUDE.md)', /^Contents of .*CLAUDE\.md/], ['skill listing', /^The following skills are available/], ['invoked skills', /^The following skills were invoked/],
  ['deferred tools list', /^The following deferred tools/], ['hook notes', /hook additional context:/], ['environment', /^# Environment/],
];
function sections(messages) {
  const sizes = {};
  for (const m of messages) {
    let current = 'conversation and other';
    for (const line of textOf(m).split('\n')) {
      const hit = PARTS.find(([, re]) => re.test(line));
      if (hit) current = hit[0];
      else if (/^# /.test(line) && current !== 'instructions file (CLAUDE.md)') current = 'conversation and other';
      sizes[current] = (sizes[current] || 0) + line.length + 1;
    }
  }
  return sizes;
}

function compose(lines) {
  const blobs = new Map(lines.filter(l => l.type === 'api-request-blob').map(l => [l.hash, l.message]));
  const shapes = lines.filter(l => l.type === 'api-request-shape'), requests = lines.filter(l => l.type === 'api-request');
  const byId = new Map(requests.map(r => [r.id, r]));
  const chain = r => [...(r.base ? chain(byId.get(r.base)).slice(0, r.keep) : []), ...r.tail];
  const usages = []; const seen = new Set();
  let boundary = false, order = 0; const marks = [];
  for (const l of lines) {
    if (l.type === 'system' && l.subtype === 'compact_boundary') boundary = true;
    if (l.type === 'assistant' && l.message?.usage && !seen.has(l.message.id)) { seen.add(l.message.id); usages.push(l.message.usage); if (boundary) { marks.push(order); boundary = false; } order++; }
  }
  const sh = shapes[0]?.shape || { system: [], tools: [] };
  const system = (sh.system || []).map(s => s.text || '').join('').length, tools = JSON.stringify(sh.tools || []).length;
  const request = index => ({ request: index, systemChars: system, toolChars: tools, toolCount: (sh.tools || []).length, ...sections(chain(requests[index]).map(h => blobs.get(h))), totalTokens: usages[index] && (usages[index].input_tokens || 0) + (usages[index].cache_read_input_tokens || 0) + (usages[index].cache_creation_input_tokens || 0), written: usages[index]?.cache_creation_input_tokens });
  return { requests: requests.length, steps: usages.length, compactionsAt: marks, first: request(0), afterCompaction: marks.slice(0, 3).map(request) };
}

if (require.main === module) {
  const r = compose(load(process.argv[2]));
  const at = process.argv.indexOf('--json');
  if (at > 0) fs.writeFileSync(process.argv[at + 1], JSON.stringify(r, null, 2) + '\n');
  console.log(JSON.stringify(r, null, 2));
}
module.exports = { compose, load };
