"use strict";
// What must hold before a queue item starts (audit of 25 November 2026): the owner's end goal is
// written down, and every dependency can still be met. The audit's queue accepted a cycle and an
// unknown id, then `next` told the session to stop with nothing done.
const fs = require("fs");
const path = require("path");
const { readText, section } = require("./lean-board.js");

const PARTS = ["Project goal", "Session target", "Done looks like"];
const goalFile = taskRoot => path.join(taskRoot, "queue", "GOAL.md");
const sessionFile = taskRoot => path.join(taskRoot, "SESSION.md");
const PLAN = /^<!-- task\.js plan: start -->\n([\s\S]*?)^<!-- task\.js plan: end -->$/m;
function optionalText(file) {
  try { return readText(file); }
  catch (e) { if (e.code === "ENOENT") return ""; throw e; }
}
const planText = text => PARTS.map(p => "## " + p + "\n\n" + section(text, p)).join("\n\n").trimEnd();
function goalText(root) {
  const current = PLAN.exec(optionalText(sessionFile(root)));
  if (current) return current[1];
  const legacy = optionalText(goalFile(root)) || optionalText(path.join(root, "GOAL.md"));
  return legacy ? planText(legacy) : "";
}
const planBlock = text => "<!-- task.js plan: start -->\n" + text.replace(/\n?$/, "\n") + "<!-- task.js plan: end -->";
function withPlan(page, text) {
  const block = planBlock(text);
  return PLAN.test(page) ? page.replace(PLAN, () => block) : "# Queue session\n\n" + block + "\n";
}
const GOAL_TEMPLATE = [
  "# End goal", "", "## Project goal", "", "<what the owner wants in the end; who said it and when>",
  "", "## Session target", "", "<what this run should achieve>", "", "## Done looks like", "", "<how the owner will judge it>",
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

const ownerWait = /^owner(?:\s*:\s*|\s+|$)/i;
/** The entries of a waits_on line. An owner's reason may hold commas, so it runs on until the next entry that is
 *  plainly a prerequisite (one id, with or without :result or :adopted) or another owner wait. */
function waitsOf(text) {
  const entries = [];
  for (const part of text.match(/(?:[^",]|"[^"]*")+/g) || []) {
    const inReason = entries.length && ownerWait.test(entries.at(-1).trim());
    if (inReason && !ownerWait.test(part.trim()) && !/^\s*[\w.-]+(?::\w+)?\s*$/.test(part)) entries[entries.length - 1] += "," + part;
    else entries.push(part);
  }
  return entries.map(s => s.trim()).filter(Boolean);
}

/** Questions finished items left for the owner, until a later owner change names the item. */
function openQuestions(results, steers) {
  return results.flatMap(r => {
    const at = r.finished ? new Date(r.finished).toLocaleString("sv-SE").slice(0, 16) : "";
    const answered = steers.some(s => s.slice(2, 18) >= at && s.toLowerCase().split(/[^\w.-]+/).map(w => w.replace(/\.+$/, "")).includes(r.item.toLowerCase()));
    return answered ? [] : ((r.left || "").match(/[^.!?\n]+\?/g) || []).map(q => ({ item: r.item, question: q.trim() }));
  });
}

module.exports = { ownerWait, waitsOf, openQuestions, goalFile, sessionFile, goalText, planText, planBlock, withPlan, optionalText, goalGaps, deadEnds, GOAL_TEMPLATE, PARTS };
