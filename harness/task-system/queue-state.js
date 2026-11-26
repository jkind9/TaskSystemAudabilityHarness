"use strict";
// Whether the queue is planned (the owner is reviewing it, so nothing starts) or running, and what has
// changed in the plan since it was written.
//   queue/STATE    one line while planned: "planned: <why> (<when>)". Without the file the queue runs,
//                  as every queue did before this file, so an older board needs no change.
//   queue/CHANGES  one dated line per change to the plan (added, skipped, moved, steered, planned,
//                  started), so the owner sees on the page how the plan evolved.
const fs = require("fs");
const path = require("path");

const inQueueDir = (taskRoot, name) => path.join(taskRoot, "queue", name);
const stateFile = taskRoot => inQueueDir(taskRoot, "STATE");
const changesFile = taskRoot => inQueueDir(taskRoot, "CHANGES");
const now = () => new Date().toLocaleString("sv-SE").slice(0, 16);
const oneLine = text => String(text).replace(/\s+/g, " ").trim();

/** { why, since } while the queue is planned, else null. */
function planned(taskRoot) {
  let text = "";
  try { text = fs.readFileSync(stateFile(taskRoot), "utf8"); } catch { return null; }
  const m = text.match(/^planned: (.*) \(([^()]*)\)\s*$/);
  return m ? { why: m[1], since: m[2] } : null;
}
function plan(taskRoot, why) {
  fs.mkdirSync(inQueueDir(taskRoot, ""), { recursive: true });
  fs.writeFileSync(stateFile(taskRoot), "planned: " + (oneLine(why) || "the owner reviews it") + " (" + now() + ")\n");
}
const start = taskRoot => fs.rmSync(stateFile(taskRoot), { force: true });

/** What a refused start says: why nothing runs, and how the owner's go-ahead starts it. */
function notice(taskRoot) {
  const p = planned(taskRoot);
  return p ? "The queue is planned, not running (" + p.why + ", since " + p.since + "). Nothing starts until the owner gives the go-ahead; then run task.js queue start \"<the owner's words>\"." : "";
}

/** One dated line in queue/CHANGES. */
const logChange = (taskRoot, text) => {
  fs.mkdirSync(inQueueDir(taskRoot, ""), { recursive: true });
  fs.appendFileSync(changesFile(taskRoot), "- " + now() + " " + oneLine(text) + "\n");
};
/** The newest `count` changes, newest first. */
function changeLines(taskRoot, count = 15) {
  let text = "";
  try { text = fs.readFileSync(changesFile(taskRoot), "utf8"); } catch { return []; }
  const lines = text.split(/\r?\n/).filter(Boolean);
  return { total: lines.length, lines: lines.slice(-count).reverse() };
}

module.exports = { stateFile, changesFile, planned, plan, start, notice, logChange, changeLines };
