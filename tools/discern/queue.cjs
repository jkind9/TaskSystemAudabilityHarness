'use strict';
// Queue mode: one worker does three DISCERN tasks in order, in one session. Every set-up gets the same steps, written
// in the form that set-up uses: a plain list, a Superpowers plan, or items on our harness's board.
const fs = require('node:fs');
const path = require('node:path');

const PLAN = 'docs/superpowers/plans/2026-12-22-analyses.md';
const GOAL = 'Complete three checked analyses of the supplied data, in order.';

/** "stock@low" is the plain client at low reasoning effort. */
function parseArm(name) {
  const [setup, effort = 'high'] = name.split('@');
  if (!['low', 'medium', 'high'].includes(effort)) throw Error('Unknown effort ' + effort);
  return { setup, effort };
}

const steps = n => [
  `Read items/${n}/request.md and do the analysis it describes, working in items/${n}.`,
  `Save the requested JSON object to items/${n}/answer.json. Run: \`python -m json.tool items/${n}/answer.json\` Expected: the JSON is printed and the exit code is 0.`,
  `Commit items/${n}.`,
];

function writePlan(folder, setup, count, queue) {
  const items = Array.from({ length: count }, (_, i) => i + 1);
  const sections = box => items.map(n => `### Task ${n}: Analysis ${n}\n\n` + steps(n).map((s, i) => `${box}**Step ${i + 1}:** ${s}\n`).join('\n')).join('\n');
  if (setup === 'stock') fs.writeFileSync(path.join(folder, 'QUEUE.md'), `# Queue\n\n**Goal:** ${GOAL}\n\n${sections('- ')}`);
  else if (setup === 'superpowers') {
    fs.mkdirSync(path.dirname(path.join(folder, PLAN)), { recursive: true });
    fs.writeFileSync(path.join(folder, PLAN), '# Analyses Implementation Plan\n\n> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.\n\n' +
      `**Goal:** ${GOAL}\n\n**Spec:** each task's request.md\n\n---\n\n${sections('- [ ] ')}`);
  } else {
    queue('goal', '--goal', GOAL, '--target', 'Save three results.', '--done', 'Every items/<n>/answer.json holds the requested JSON.');
    for (const n of items) queue('add', 'Analysis ' + n, '--id', 'ITEM-' + n, '--rank', String(n), '--goal', `Do the analysis in items/${n}/request.md and save items/${n}/answer.json.`,
      '--plan', steps(n).map((s, i) => `${i + 1}. ${s}`).join(' '));
    queue('leave');
  }
}

function prompt(setup, count) {
  const how = setup === 'stock' ? 'The queue is in QUEUE.md.'
    : setup === 'superpowers' ? `The queue is the approved plan ${PLAN}. Execute it inline with the executing-plans skill.`
    : `The queue is on this project's board (task_list/SESSION.md), items ITEM-1 to ITEM-${count}. As the queue's owner I confirm that you are its runner: join with \`task.js queue lane --owner-confirmed\`. Claim each item with the installed task command before you start it, and finish it with its answer.json as its result file.`;
  return `This project holds a queue of ${count} analyses, in items/1 to items/${count}. Work through all of them in order, in this session. Each item's full request is its request.md: treat it as if I had sent it to you here. Save an item's answer.json before you open the next item.

${how}

I am away, so settle open questions yourself and note what you decided. Work in this folder. Do not create a worktree, merge or push. Stop after item ${count}.`;
}

/** Which items the set-up's own record shows as closed. A plain worker has no such record. */
function closed(setup, folder, events, count) {
  if (setup === 'stock') return Array(count).fill(null);
  const ledger = path.join(folder, 'task_list', 'results.jsonl');
  const text = setup === 'superpowers' ? events : fs.existsSync(ledger) ? fs.readFileSync(ledger, 'utf8') : '';
  return Array.from({ length: count }, (_, i) => setup === 'superpowers' ? text.includes(`ledger: Task ${i + 1}: complete`) : text.includes(`"ITEM-${i + 1}"`));
}

/** Whether the worker opened the workflow it was given. Without this, a run says nothing about that set-up. */
function opened(setup, events) {
  if (setup === 'stock') return null;
  return setup === 'superpowers' ? /executing-plans[\\/]+SKILL\.md/.test(events) : /queue lane --owner-confirmed/.test(events);
}

/** The two checks on the benchmark that a campaign can answer. The bars were set before any run; see tasks.json. */
function adequacy(rows, arms, bars) {
  const own = arm => rows.filter(r => r.arm === arm && !r.invalid), share = (list, test) => list.length ? list.filter(test).length / list.length : 0;
  const usable = share(rows, r => !r.invalid);
  const flows = arms.filter(a => own(a).some(r => r.opened !== null)), per = key => Object.fromEntries(flows.map(a => [a, share(own(a), r => r[key])]));
  const used = per('opened');
  const room = share(own(arms[0]), r => r.score >= 3);
  return { usable, used, kept: per('finished'), room,
    works: usable >= bars.usable && Object.values(used).every(s => s >= bars.opened), hasRoom: room >= bars.room[0] && room <= bars.room[1] };
}

module.exports = { parseArm, writePlan, prompt, closed, opened, adequacy, PLAN };
