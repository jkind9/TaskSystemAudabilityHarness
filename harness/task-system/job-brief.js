"use strict";
// The brief a worker sees when it claims a queue item, and again from task.js next while it holds one:
// the item's goal, its files, how finish keeps the evidence, and the owner's latest words.
// It is rebuilt from the board each time, so a new owner steer or a restarted session reads current words
// instead of the whole board or the queue skill.
const path = require("node:path");
const { section, filesOf } = require("./lean-board.js");

const CLI = 'node "' + path.join(__dirname, "task.js").replace(/\\/g, "/") + '"';
const flat = text => String(text || "").replace(/\s+/g, " ").trim();

/** The newest owner direction on any item (a reorder or cancel of another item matters too) and the newest plan steer. */
function ownerWords(taskRoot, queue) {
  return { direction: queue.itemDirections(queue.items(taskRoot)).at(-1), steer: queue.steerLines(taskRoot).at(-1) };
}

function jobBrief(item, files, { direction, steer } = {}) {
  const plan = flat(section(item.text, "Plan"));
  return [
    "Job " + item.id + ": " + item.title,
    "Goal: " + flat(section(item.text, "Goal")),
    ...(plan && plan !== "1. " + item.title ? ["Plan: " + plan] : []),
    "Files: " + files.join(", "),
    "Evidence: " + CLI + " finish --item " + item.id + ' --commit "<one line>", then --verdict adopted --run <test> [args] for code,' +
      ' or --verdict <measured|inconclusive|failed> --result <file> --checked "<command> -> <outcome>" --summary "<finding>" for a measurement.',
    ...(direction ? ["Latest owner instruction: " + flat(direction).replace(/^- /, "")] : []),
    ...(steer ? ["Latest plan change: " + flat(steer).replace(/^- /, "")] : []),
  ].join("\n");
}

const claimBrief = (taskRoot, item, files, queue) => jobBrief(item, files, ownerWords(taskRoot, queue));

/** The brief for the item a held task record names, or "" when the record names none. */
function heldBrief(taskRoot, record, queue) {
  const id = (record.text.match(/^item:\s*(.+)$/m) || [])[1]?.trim();
  const item = id && queue.items(taskRoot).find(i => i.id.toLowerCase() === id.toLowerCase());
  return item ? claimBrief(taskRoot, item, filesOf(record.text), queue) : "";
}

module.exports = { CLI, jobBrief, claimBrief, heldBrief };
