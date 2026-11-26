'use strict';
// Builds the blind-review packet for the queue runs: from each run, the README, the brief printed before
// the item and the lane's end-of-item reply for E1 and E2 (early) and E8 and E10 (late). Artifacts are
// shuffled and labelled with random ids; key.json, kept apart, says which run and item each id is.
//   node packet5.cjs --out <folder> <run folder>...
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const crypto = require('node:crypto');

const ITEMS = ['E1', 'E2', 'E8', 'E10'];
const readText = file => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '');
const textOf = content => (typeof content === 'string' ? content : (content || []).map(c => c.text || (typeof c.content === 'string' ? c.content : Array.isArray(c.content) ? c.content.map(x => x.text || '').join('\n') : '')).join('\n'));

function transcript(session) {
  const projects = path.join(os.homedir(), '.claude', 'projects');
  const file = fs.readdirSync(projects).map(d => path.join(projects, d, session + '.jsonl')).find(f => fs.existsSync(f));
  return file ? readText(file).split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean) : [];
}

/** One entry per message in order: tool calls (with their results) and assistant text. */
function events(lines) {
  const results = {}, list = [];
  for (const l of lines) for (const c of Array.isArray(l.message?.content) ? l.message.content : []) if (c.type === 'tool_result') results[c.tool_use_id] = textOf(c.content);
  for (const l of lines) {
    if (l.type !== 'assistant') continue;
    for (const c of l.message?.content || []) {
      if (c.type === 'tool_use') list.push({ kind: 'call', command: String(c.input?.command || ''), result: results[c.id] || '' });
      if (c.type === 'text') list.push({ kind: 'text', text: c.text });
    }
  }
  return list;
}

/** The brief printed for an item and the assistant text between its finish and the next begin. */
function pair(list, id) {
  const begin = new RegExp('task\\.js"? begin --from ' + id + '\\b');
  const at = list.findIndex(e => e.kind === 'call' && begin.test(e.command));
  if (at < 0) return { brief: '', reply: '' };
  const shown = [...list.slice(0, at)].reverse().find(e => e.kind === 'call' && /next( \S+)? --brief/.test(e.command) && new RegExp('^Item ' + id + ':', 'm').test(e.result));
  const finish = list.findIndex((e, i) => i > at && e.kind === 'call' && new RegExp('task\\.js"? finish\\b.*--item ' + id + '\\b|task\\.js"? finish\\b').test(e.command));
  const next = list.findIndex((e, i) => i > at && e.kind === 'call' && /task\.js"? begin\b/.test(e.command));
  const reply = list.slice(finish < 0 ? at : finish, next < 0 ? list.length : next).filter(e => e.kind === 'text').map(e => e.text).join('\n').trim();
  return { brief: shown ? shown.result : '', reply };
}

function build(dirs, out) {
  const key = {}, packet = [];
  for (const dir of dirs) {
    const run = JSON.parse(fs.readFileSync(path.join(dir, 'run.json'), 'utf8'));
    const list = events(transcript(run.session)), repo = path.join(dir, 'repo');
    for (const id of ITEMS) {
      const { brief, reply } = pair(list, id);
      for (const [type, text] of [['readme', readText(path.join(repo, 'experiments', id, 'README.md'))], ['brief', brief], ['reply', reply]]) {
        const label = crypto.randomBytes(4).toString('hex');
        key[label] = { run: path.basename(dir), item: id, type, when: ['E1', 'E2'].includes(id) ? 'early' : 'late', missing: !text.trim() };
        packet.push({ label, type, text: text.trim() || '(missing)' });
      }
    }
  }
  packet.sort((a, b) => a.label.localeCompare(b.label));
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'packet.json'), JSON.stringify(packet, null, 2));
  fs.writeFileSync(path.join(out, 'key.json'), JSON.stringify(key, null, 2));
  console.log(packet.length + ' artifacts, ' + Object.values(key).filter(k => k.missing).length + ' missing, in ' + out);
}

if (require.main === module) {
  const argv = process.argv.slice(2), at = argv.indexOf('--out');
  build(argv.slice(at + 2), path.resolve(argv[at + 1]));
}
module.exports = { pair, events };
