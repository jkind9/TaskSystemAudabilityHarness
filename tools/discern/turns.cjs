'use strict';
// Where a finished campaign's tokens went. Every turn rereads the whole conversation, so tokens follow the number of turns.
// Usage: node tools/discern/turns.cjs <private/discern/campaigns/name>
const fs = require('node:fs');
const path = require('node:path');

const BOARD = /task\.js|\bgit (add|commit|status|log|diff|show)\b|task_list[\\/]/;
// The first name whose pattern matches a board command. The order puts specific commands first.
const KINDS = [['help', /task\.js"? [^;|]*--help/], ['files add', /task\.js"? files add/], ['finish', /task\.js"? finish/], ['join or read the queue', /task\.js"? (queue|next)|SESSION\.md/],
  ['begin', /task\.js"? begin/], ['commit by hand', /\bgit /]];

/** One entry per model reply: its tokens and the commands it sent. */
function turnsOf(file) {
  const turns = new Map();
  for (const line of fs.readFileSync(file, 'utf8').split('\n').filter(Boolean)) {
    const event = JSON.parse(line), message = event.message;
    if (event.type !== 'assistant' || !message?.usage) continue;
    const u = message.usage, turn = turns.get(message.id) || { calls: [] };
    turn.tokens = (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.output_tokens || 0);
    turn.calls.push(...message.content.filter(part => part.type === 'tool_use').map(part => part.input?.command || ''));
    turns.set(message.id, turn);
  }
  return [...turns.values()];
}

/** The board job a turn did when it did nothing else, or 'work'. */
function jobOf({ calls }) {
  if (!calls.length || !calls.every(call => BOARD.test(call))) return 'work';
  const text = calls.join(' ; ');
  return KINDS.find(([, pattern]) => pattern.test(text))?.[0] || 'work';
}

function summary(folder) {
  const { rows } = JSON.parse(fs.readFileSync(path.join(folder, 'campaign.json'), 'utf8')), arms = {};
  for (const row of rows) {
    const file = path.join(folder, row.id, 'events.jsonl');
    if (!fs.existsSync(file)) continue;
    const arm = arms[row.arm] ||= { sessions: 0, turns: 0, tokens: 0, first: 0, jobs: {} }, turns = turnsOf(file);
    arm.sessions++;
    arm.turns += turns.length;
    arm.first += turns[0].tokens;
    for (const turn of turns) {
      const job = arm.jobs[jobOf(turn)] ||= { turns: 0, tokens: 0 };
      job.turns++;
      job.tokens += turn.tokens;
      arm.tokens += turn.tokens;
    }
  }
  return arms;
}

if (require.main === module) {
  const arms = summary(process.argv[2]), names = Object.keys(arms);
  const row = (label, f) => console.log(`| ${label} | ${names.map(name => f(arms[name])).join(' | ')} |`);
  row('Per session', () => '');
  console.log('|---|' + '---:|'.repeat(names.length));
  row('Build', arm => names.find(name => arms[name] === arm));
  row('Sessions', arm => arm.sessions);
  row('Turns', arm => (arm.turns / arm.sessions).toFixed(1));
  row('Tokens, thousands', arm => (arm.tokens / arm.sessions / 1000).toFixed(0));
  row('First turn, thousands', arm => (arm.first / arm.sessions / 1000).toFixed(1));
  for (const kind of [...KINDS.map(([name]) => name), 'work']) {
    row(`Turns only for: ${kind}`, arm => { const job = arm.jobs[kind] || { turns: 0, tokens: 0 }; return `${(job.turns / arm.sessions).toFixed(1)} (${(100 * job.tokens / arm.tokens).toFixed(0)}% of tokens)`; });
  }
}
module.exports = { turnsOf, jobOf, summary };
