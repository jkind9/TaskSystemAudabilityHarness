"use strict";
// What must hold before a queue item starts (audit of 25 November 2026): the owner's end goal is
// written down, and every dependency can still be met. The audit's queue accepted a cycle and an
// unknown id, then `next` told the session to stop with nothing done.
const fs = require("fs");
const path = require("path");
const { readText, section } = require("./lean-board.js");

const PARTS = ["Project goal", "Session target", "Done looks like"];
const goalFile = taskRoot => path.join(taskRoot, "queue", "GOAL.md");
const goalText = taskRoot => (fs.existsSync(goalFile(taskRoot)) ? readText(goalFile(taskRoot)) : "");
const GOAL_TEMPLATE = [
  "# End goal", "", "## Project goal", "", "<what the owner wants in the end; who said it and when>",
  "", "## Session target", "", "<what this run should achieve>", "", "## Done looks like", "", "<how the owner will judge it>",
  "", "## Owner steers", "", "- none yet", "",
].join("\n");

/** The end goal's required sections that are empty or still hold the template's <placeholder>. */
function goalGaps(taskRoot) {
  const text = goalText(taskRoot);
  return PARTS.filter(p => !section(text, p).replace(/^<[^>]*>$/, ""));
}

/** Dependencies of queued items that can never be met. broken: an id not in the queue, or a cycle
 *  (planning mistakes, refused before any item starts). stuck: a dependency that was skipped or
 *  finished without what the item needs (`never(dep, need)` says why a done item cannot meet it). */
function deadEnds(all, never) {
  const byId = new Map(all.map(i => [i.id.toLowerCase(), i]));
  const queued = all.filter(i => i.status === "queued");
  const broken = [], stuck = [];
  for (const i of queued) for (const d of i.after) {
    const dep = byId.get(d.toLowerCase()), need = i.needs[d.toLowerCase()];
    if (!dep) broken.push(i.id + " waits on " + d + ", which is not in the queue");
    else if (dep.status === "skipped") stuck.push(i.id + " waits on " + dep.id + ", which was skipped");
    else if (dep.status === "done" && never(dep, need)) stuck.push(i.id + " needs " + (need === "adopted" ? dep.id + " adopted" : "a result from " + dep.id) + ", but " + never(dep, need));
  }
  // Loops keyed by their members, so one loop reached from two of its items is named once.
  const seen = new Set(), loops = new Map();
  const walk = (i, trail) => {
    if (trail.includes(i)) {
      const loop = trail.slice(trail.indexOf(i));
      return loops.set(loop.map(x => x.id).sort().join(), loop.concat(i).map(x => x.id).join(" waits on "));
    }
    if (seen.has(i)) return;
    for (const d of i.after) { const dep = byId.get(d.toLowerCase()); if (dep?.status === "queued") walk(dep, [...trail, i]); }
    seen.add(i);
  };
  queued.forEach(i => walk(i, []));
  return { broken: [...broken, ...[...loops.values()].map(l => "cycle: " + l)], stuck };
}

module.exports = { goalFile, goalText, goalGaps, deadEnds, GOAL_TEMPLATE, PARTS };
