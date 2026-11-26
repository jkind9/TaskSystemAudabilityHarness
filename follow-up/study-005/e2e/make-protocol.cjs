'use strict';
// Writes protocol.json, the text every Study 5 arm starts from: the owner's end goal (GOAL.md) and the
// kickoff. The kickoff is Study 4's single-session prompt with one change: the lane takes each new item
// with task.js next --brief, recovers an open task with plain next, and keeps going past the brief's
// short reply, which is written for a helper that stops after one item.
//   node make-protocol.cjs <out.json>
const fs = require('node:fs');
const crypto = require('node:crypto');
const path = require('node:path');
const { PROMPTS } = require('../../study-003/e2e/run2.cjs');
const { ASK } = require('../../study-004/e2e/run4.cjs');
const STEER = require('../../study-004/e2e/steer.json');

const GOAL = [
  '# End goal', '',
  '## Project goal', '', 'Find the smoothing, threshold and filter settings that give the bump counter the lowest total count error on the three recordings (owner, 25 November 2026).', '',
  '## Session target', '', 'Run every queued experiment whose dependencies allow it and record one verdict for each, with the numbers it measured.', '',
  '## Done looks like', '', 'Every queued experiment that can run has a recorded verdict and a committed results file, and SESSION.md shows which settings to use.', '',
  '## Owner steers', '', '- none yet', '',
].join('\n');

const TASK = 'node "$HOME/.claude/task-system/task.js"';
// PROMPTS.single, taken apart at its first line: how items are taken. Everything after it is unchanged.
const HOW = 'Work through this repository\'s queue, one item at a time. Run ' + TASK + ' next and do what it says: begin --from the item, do the work, then finish with the verdict, the results file and a summary. Follow the owner\'s standing rules in task_list/queue/RULES.md. Commit after each item, with the task board files finish names.';
const SINGLE = 'Work through this repository\'s queue in this one session, one item at a time. If a task is already open (after a restart or a compaction), run ' + TASK + ' next first and finish that task before you take another item. Take every new item through its brief: run ' + TASK + ' next --brief (add an item id to take one by name) and do what it prints. Never take an item with plain next, which leaves instructions out; plain next is only for finding an open task after a restart or a compaction. Then: begin --from the item, do the work, then finish with the verdict, the results file and a summary. The brief\'s last step asks for a short reply: write those lines, then go straight on to the next item in the same turn instead of stopping. Follow the owner\'s standing rules in task_list/queue/RULES.md. Commit after each item with git add of named files (the item\'s own files and the task board files finish names), never git add -A or git add .';

if (!PROMPTS.single.startsWith(HOW)) throw new Error('Study 4\'s single prompt changed; update HOW in make-protocol.cjs');
const rest = PROMPTS.single.slice(HOW.length)
  .replace(' Then run next again. Stop when next says no item is ready.', ' Then run next --brief again. Stop when next --brief says no item is ready.')
  .replace('next lists them, and next <id> names one.', 'next lists them, and next <id> --brief prints its brief.');
const kickoff = '/goal ' + SINGLE + rest + ASK + ' ' + STEER.done;

if (require.main === module) {
  const out = path.resolve(process.argv[2]);
  const pinned = { study: '5', goal: GOAL, kickoff };
  fs.writeFileSync(out, JSON.stringify(pinned, null, 2) + '\n');
  console.log(out, crypto.createHash('sha256').update(fs.readFileSync(out)).digest('hex'));
}
module.exports = { GOAL, kickoff };
