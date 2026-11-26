"use strict";
// task_list/SESSION.md, the one page the owner reads, rewritten by task.js after every queue change. It
// leads with what the owner checks (status, what runs now, what waits on them, the run order) and lays
// everything out one bullet per item, with short plain points under it. The words as written stay in
// their source files (GOAL.md, RULES.md, results.jsonl), which the page names for an audit.
const fs = require("fs");
const path = require("path");
const { readText, section, field } = require("./lean-board.js");
const { goalText, PARTS } = require("./queue-check.js");
const pageStore = require("./session-page.js");
const { planned, changeLines } = require("./queue-state.js");

const queueFile = (taskRoot, name) => path.join(taskRoot, "queue", name);
/** The points in a finish --left note: one per ";" or line. */
const points = text => String(text || "").replace(/\r\n?/g, "\n").split(/;\s*|\n+/).map(s => s.trim()).filter(Boolean);
/** A summary's sentences, for one sub-bullet each. */
const sentences = text => String(text || "").replace(/\s+/g, " ").trim().split(/(?<=[.!?])\s+(?=[A-Z0-9("'`])/).filter(Boolean);
/** The first `n` words of what the owner said, quoted. */
const quote = (words, n = 14) => { const w = words.trim().split(/\s+/); return '"' + w.slice(0, n).join(" ") + (w.length > n ? " ..." : "") + '"'; };

/** The lane's own notes (NOTES.md) with their title line dropped and headings one level down, or "". */
const notesText = taskRoot => (fs.existsSync(queueFile(taskRoot, "NOTES.md")) ? readText(queueFile(taskRoot, "NOTES.md")).replace(/^# .*\n+/, "").replace(/^## /gm, "### ").trim() : "");
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
/** When a steer was given, as a number to sort by, or null: "- 2026-11-25 22:30, owner: ..." (queue steer)
 *  or "- 25 Nov 22:3x: ..." (a hand-kept list; an "x" blurs a digit). A date without a year that would lie
 *  in the future belongs to the year before. */
function steerTime(line) {
  let m = line.match(/^- (\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d)/);
  if (m) return Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]);
  m = line.match(/^- (\d{1,2}) ([A-Za-z]{3})[a-z]*\.?(?: (\d{4}))?,? (\d\d):([\dx]{2})/);
  const month = m ? MONTHS.indexOf(m[2].toLowerCase()) : -1;
  if (month < 0) return null;
  const at = year => Date.UTC(year, month, +m[1], +m[4], +m[5].replace(/x/g, "0"));
  const year = m[3] ? +m[3] : new Date().getUTCFullYear();
  return !m[3] && at(year) > Date.now() + 86400000 ? at(year - 1) : at(year);
}
/** The owner's recorded steers (GOAL.md), oldest first. A line that does not start with "- " belongs to the
 *  steer above it (a multi-line instruction). Steers are put in the order of the times they carry, because a
 *  hand-kept list can run newest first: FYLD's did, and the note after a compaction showed its oldest five
 *  as the latest. A steer without a time stays next to the one written above it. */
function ownerSteers(taskRoot) {
  const entries = [];
  for (const line of section(goalText(taskRoot), "Owner steers").split("\n")) {
    if (/^- /.test(line)) entries.push(line);
    else if (entries.length && line.trim()) entries[entries.length - 1] += "\n" + line;
  }
  let last = -Infinity;
  return entries.filter(e => !/^- none yet/i.test(e)).map((text, i) => ({ text, i, t: (last = steerTime(text) ?? last) }))
    .sort((x, y) => x.t - y.t || x.i - y.i).map(e => e.text);
}
/** A steer line from queue steer: { when, words, change, summary }. A line in another form is kept whole. */
function parseSteer(line) {
  const m = line.match(/^- (\d{4}-\d\d-\d\d \d\d:\d\d), owner: "([\s\S]*)"\. Changed: ([\s\S]*?)(?: Summary: ([\s\S]*))?$/);
  return m ? { when: m[1], words: m[2], change: m[3], summary: m[4] || "" } : { when: "", words: "", change: line.replace(/^- /, ""), summary: "" };
}

const fmt = x => Math.round(x).toLocaleString("en-US");
/** An item's cost and what finish refused, from its row's metrics: ["12 min", "1,234,567 priced tokens", "refused once"]. */
function spentText(m) {
  if (!m) return [];
  return [m.minutes !== null && m.minutes !== undefined && m.minutes + " min", m.priced && fmt(m.priced) + " priced tokens",
    m.finishRefusals && "finish refused " + m.finishRefusals + " time" + (m.finishRefusals === 1 ? "" : "s")].filter(Boolean);
}
/** " So far: 4 items, 31 min, 5,012,345 priced tokens." over the rows that carry metrics. */
function spentSoFar(done) {
  const measured = done.filter(r => r.metrics);
  if (!measured.length) return "";
  const sum = key => measured.reduce((s, r) => s + (r.metrics[key] || 0), 0);
  return " So far: " + measured.length + " item" + (measured.length === 1 ? "" : "s") + ", " + fmt(sum("minutes")) + " min, " + fmt(sum("priced")) + " priced tokens.";
}

const sub = list => list.map(x => "  - " + x);
/** GOAL.md's sections for the page: the three goal sections first, then any other (notes folded in by
 *  hand), and not the steers, which the page lists on their own. */
const goalParts = goal => [...PARTS, ...[...goal.matchAll(/^## (.+)$/gm)].map(m => m[1].trim()).filter(h => !PARTS.includes(h) && h !== "Owner steers")];
/** One item in run order, with the reason, cost and lane its planner gave as points under it. */
const runLines = (i, n) => [(n + 1) + ". " + i.id + " " + i.title, ...sub([i.why && "Why: " + i.why, i.cost && "Cost: " + i.cost, i.laneTag && "Lane: " + i.laneTag].filter(Boolean))];
/** One finished item: its verdict on the first line (graders read it there), then its summary sentence by sentence. */
const doneLines = (r, when) => ["- **" + r.item + " " + r.title + "**: " + r.verdict + (when ? " (" + when + ")" : "") + ".", ...sub([...sentences(r.summary).slice(0, 4), ...(r.result?.path ? ["Results: " + r.result.path] : [])])];
/** Each finished item's notes (finish --left), newest first: the item, then one point per line. */
function decisionLines(rows, keep = 12) {
  const noted = rows.filter(r => r.left && !/^none\.?$/i.test(r.left.trim())).reverse();
  return noted.slice(0, keep).flatMap(r => ["- **" + (r.item || "task " + r.task) + "**" + (r.item ? " (task " + r.task + ")" : ""), ...sub(points(r.left))]).concat(noted.length > keep ? ["- and " + (noted.length - keep) + " earlier items' notes: results.jsonl"] : []);
}
/** The owner's steers, newest first: the plain change, then a short quote of what they said. */
function steerLines(steers) {
  return steers.map(parseSteer).flatMap(s => ["- " + (s.when ? s.when + ": " : "") + (s.summary || s.change), ...sub([s.words && "You said: " + quote(s.words), s.summary && s.change && "Changed: " + s.change].filter(Boolean))]);
}

/** The page, from the queue's own records. q holds queue.js's readers (items, blocker, rows, counts, local). */
function render(taskRoot, q, board, inputs) {
  const all = q.items(taskRoot);
  const stages = pageStore.notes(taskRoot);
  if (!all.length && !stages.length && !goalText(taskRoot)) return null;
  const list = (lines, none) => (lines.length ? lines.join("\n") : none);
  const rows = q.rows(taskRoot), done = rows.filter(r => r.item).reverse();
  const when = r => [r.finished && q.local(r.finished), r.task && "task " + r.task, ...spentText(r.metrics)].filter(Boolean).join(", ");
  const hold = planned(taskRoot), notes = notesText(taskRoot), steers = ownerSteers(taskRoot).reverse(), changes = changeLines(taskRoot);
  const rules = fs.existsSync(queueFile(taskRoot, "RULES.md")) ? readText(queueFile(taskRoot, "RULES.md")).trim() : "";
  const queued = all.filter(i => i.status === "queued"), onYou = queued.filter(i => i.owner.length), ready = all.filter(i => !q.blocker(i, all)), goal = goalText(taskRoot), decisions = decisionLines(rows);
  const page = [
    "# Queue session", "", (hold ? "**Planned, waiting for your go-ahead** (since " + hold.since + ": " + hold.why + "). Nothing starts until you say go." : "**Running.**") + " " + q.counts(all) + spentSoFar(done)
      + " Updated by task.js when the queue changes. Update a stage with task.js queue note.",
    "", "## Now", "", list(all.filter(i => i.status === "taken").map(i => "- " + i.id + " " + i.title + " (task " + i.task + ")" + (field(i.text, "cancelled") ? "; cancelled by the owner: " + field(i.text, "cancelled") : "")), "- nothing running"),
    "", "## Waiting on you" + (onYou.length ? " (" + onYou.length + ")" : ""), "", list(onYou.map(i => "- " + i.id + " " + i.title + ": " + i.owner.join("; ")), "- nothing"),
    "", "## Run order", "", list(ready.flatMap(runLines), "- nothing ready"),
    ...(notes ? ["", "## Notes", "", notes] : []),
    ...(steers.length ? ["", "## Your steers, newest first", "", steerLines(steers.slice(0, 8)).join("\n") + (steers.length > 8 ? "\n- and " + (steers.length - 8) + " more" : "") + "\n\nYour words in full: " + board + "/queue/GOAL.md."] : []),
    ...(decisions.length ? ["", "## Decisions and open questions, newest first", "", decisions.join("\n")] : []),
    "", "## Done, newest first", "", list(done.slice(0, 20).flatMap(r => doneLines(r, when(r))), "- nothing yet") + (done.length > 20 ? "\n- and " + (done.length - 20) + " more: task.js queue" : ""),
    ...(all.some(i => i.status === "proposed") ? ["", "## Proposed, waiting for the queue session", "", all.filter(i => i.status === "proposed").map(i => "- " + i.id + " " + i.title).join("\n")] : []),
    "", "## Waiting on other items", "", list(queued.filter(i => !i.owner.length && q.blocker(i, all)).map(i => "- " + i.id + " " + i.title + ": " + q.blocker(i, all)), "- nothing"),
    ...(changes.lines?.length ? ["", "## What changed in the plan, newest first", "", changes.lines.join("\n") + (changes.total > changes.lines.length ? "\n- and " + (changes.total - changes.lines.length) + " earlier: " + board + "/queue/CHANGES" : "")] : []),
    ...(all.some(i => i.status === "skipped") ? ["", "## Skipped", "", all.filter(i => i.status === "skipped").map(i => "- " + i.id + " " + i.title + ": " + field(i.text, "skipped_because")).join("\n")] : []),
    ...(rules ? ["", "## Standing rules", "", rules] : []),
    "", "## End goal", "", goal ? goalParts(goal).map(p => "### " + p + "\n\n" + section(goal, p)).join("\n\n") : "- not written yet: " + board + "/queue/GOAL.md. task.js next starts no item until it is.",
  ];
  const directions = q.itemDirections(all);
  if (directions.length) page.push("", "## Directions recorded with queue changes", "", directions.join("\n"));
  if (stages.length) page.push("", "## Stage updates", "", ...stages.map(n => "### " + n.name + "\n\n" + n.text + "\n"));
  const short = value => value.replace(/\s+/g, " ").slice(0, 360);
  const view = { Queue: (hold ? "Held: " + hold.why + ". " : "") + q.counts(all), Target: short(section(goal, "Session target")) || "not set",
    Running: all.filter(i => i.status === "taken").map(i => i.id + " (task " + i.task + ")" + (field(i.text, "cancelled") ? " cancelled" : "")).join(", ") || "none",
    "Waiting on you": onYou.map(i => i.id + " " + i.owner.join(", ")).join("; ") || "nothing",
    Next: ready.slice(0, 3).map(i => i.id + " " + i.title).join(", ") || "nothing ready",
    "Latest result": done.length ? short(done[0].item + " " + done[0].verdict + " " + (done[0].summary || "")) : "none",
    "Latest stage": stages.length ? short(stages[0].name + " - " + stages[0].text) : "none" };
  pageStore.publish(taskRoot, page.join("\n") + "\n", view, inputs);
  return path.join(taskRoot, "SESSION.md");
}

module.exports = { render, points, sentences, notesText, ownerSteers, parseSteer };
