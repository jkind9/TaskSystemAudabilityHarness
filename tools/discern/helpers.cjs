'use strict';
// Counts what a session and its helpers use, each model reply once. The live log shows only part of a helper's work, and
// early figures. The client also saves one file for the lead and one for each helper, with final figures, so this reads
// those while the session runs. A reply has the same id wherever it appears.
const fs = require('node:fs');
const path = require('node:path');

const KEYS = ['input_tokens', 'cache_creation_input_tokens', 'cache_read_input_tokens', 'output_tokens'];
const size = usage => KEYS.map(key => usage?.[key]).filter(n => Number.isSafeInteger(n) && n >= 0).reduce((a, b) => a + b, 0);
const messages = map => [...map.values()].reduce((n, usage) => n + size(usage), 0);

/** Keeps the fullest figures seen for one reply. */
function note(seen, id, usage) {
  if (!seen.has(id) || size(usage) >= size(seen.get(id))) seen.set(id, usage);
}

const rows = text => text.split('\n').flatMap(line => { try { return [JSON.parse(line)]; } catch { return []; } });
const json = file => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return {}; } };

/** Follows the saved files under a session's own home folder. `seen` maps each reply to its figures. */
function follow(home, seen = new Map()) {
  // Replies of an earlier session whose chat is still here. They are not this session's.
  const past = new Set();
  let before = 0;
  const root = path.join(home, '.claude', 'projects'), files = new Map(), owner = new Map(), times = new Map(), models = new Set();
  const told = new Map(), guess = new Map(), cards = new Set(), old = new Set();
  let away = false, last = null, trouble = null;

  function take(file, entry) {
    const { agent } = file;
    if (entry.type !== 'assistant' || !entry.message?.id || !entry.message.usage) return;
    const { id, usage, model } = entry.message;
    if (past.has(id)) return;
    note(seen, id, usage);
    // A helper that starts from the lead's chat can carry a copy of one of its replies. That reply is the lead's.
    if (!agent || !owner.has(id)) owner.set(id, agent);
    times.set(id, Math.max(times.get(id) ?? 0, Date.parse(entry.timestamp) || 0));
    if (size(usage)) models.add(model);
  }

  /** Reads what was added to one file. A line still being written waits for its end. */
  function readFile(name) {
    const parts = name.split(/[\\/]/), helper = parts.includes('subagents'), full = path.join(root, name);
    if (!files.has(name)) files.set(name, { at: 0, agent: helper ? path.basename(name, '.jsonl') : null, card: full.replace(/\.jsonl$/, '.meta.json') });
    const file = files.get(name), handle = fs.openSync(full, 'r');
    try {
      const length = fs.fstatSync(handle).size;
      if (length <= file.at) return;
      const bytes = Buffer.alloc(length - file.at), got = fs.readSync(handle, bytes, 0, bytes.length, file.at), end = bytes.subarray(0, got).lastIndexOf(10) + 1;
      for (const entry of rows(bytes.subarray(0, end).toString('utf8'))) take(file, entry);
      file.at += end;
    } finally { fs.closeSync(handle); }
  }

  /** Reads what was added since the last call. The client can move or lock a file at any moment, so the next call tries it again. */
  function read() {
    let found = [];
    try {
      const all = fs.readdirSync(root, { recursive: true });
      found = all.filter(name => name.endsWith('.jsonl'));
      for (const name of all) if (name.endsWith('.meta.json') && !old.has(path.join(root, name))) cards.add(path.join(root, name));
    } catch (error) { if (error.code !== 'ENOENT') trouble = error.message; }
    for (const name of found) try { readFile(name); } catch (error) { if (error.code !== 'ENOENT') trouble = error.message; }
  }

  /** The live log, for a reply that is not in a file yet and for work sent to another machine. */
  function event(e) {
    if (e.type === 'assistant' && e.message?.id && e.message.usage) {
      note(seen, e.message.id, e.message.usage);
      guess.set(e.message.id, e.parent_tool_use_id);
    }
    if (e.type === 'result') { read(); last = { ids: new Set(seen.keys()), at: Date.parse(e.receivedAt) }; }
    // A helper that ended starts again when it gets a new brief.
    if (/^task_(started|notification)$/.test(e.subtype) && (e.task_type === 'local_agent' || told.has(e.task_id))) told.set(e.task_id, e.subtype === 'task_started');
    for (const b of Array.isArray(e.message?.content) ? e.message.content : []) if (b.type === 'tool_use' && b.input?.isolation === 'remote') away = true;
  }

  const helpers = () => [...files.values()].filter(f => f.agent);
  const running = () => [...told.values()].filter(Boolean).length;
  /** The live log says when a helper starts and ends. Without a word there, the card beside its file says if it finished. */
  function busy() {
    return running() + helpers().filter(f => !told.has(f.agent.replace(/^agent-/, '')) && !json(f.card).finished).length;
  }
  return { seen, read, event,
    /** Every model that answered, and those of helpers that have started. A short name such as "opus" on a helper's card is
     *  only what the lead asked for. The runner makes every short name lead to the session's own model. */
    models: () => [...new Set([...models, ...[...cards].map(file => json(file).model).filter(name => /^claude-/.test(name))])],
    /** Leaves out everything that is here already. */
    begin() { read(); for (const id of seen.keys()) past.add(id); for (const kept of [seen, owner, times, models]) kept.clear(); before = helpers().length; for (const card of cards) old.add(card); cards.clear(); },
    away: () => away, trouble: () => trouble,
    /** How many may be writing a reply now: the lead, and each helper that has not finished. */
    working: () => 1 + busy(),
    /** Helpers the live log says are at work. */
    running,
    /** Tokens of replies made after the client's last total. The clocks of two programs differ a little, so a reply
     *  known by then does not count. One that only reached its file afterwards is told apart by its time. */
    later: () => messages(new Map([...seen].filter(([id]) => !last || !last.ids.has(id) && times.get(id) > last.at))),
    split() {
      const sum = own => messages(new Map([...seen].filter(([id]) => own(owner.has(id) ? owner.get(id) : guess.get(id)))));
      return { lead: sum(agent => !agent), helpers: sum(Boolean), started: helpers().length - before };
    } };
}

module.exports = { follow, note, size, messages };
