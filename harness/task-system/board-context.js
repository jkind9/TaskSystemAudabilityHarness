"use strict";
// What a long-running worker is told about the queue, and when (PLAN.md of the study repository,
// 27 November 2026). Only a reader gets board text: a session in queue/LANE or holding an item record.
// - recovery(): at session start, resume, compaction, takeover and a reader's first tool call, the
//   current state in at most 1,024 UTF-8 bytes. Hold, runners and the next allowed action come first,
//   then the goal, latest steer and last result, then where the detail is.
// - changes(): at a tool or turn boundary, only the owner facts (goal, steers, directions, holds,
//   cancellations, skips, proposals, rules) this reader has not been given. An unchanged board adds 0 bytes.
// What a reader was given lives in .ids/session-owner-<digest>.json and is saved by commit(), which the
// hook calls only after its note is written, so an interrupted delivery is given again.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { readText, section, field, openIn } = require("./lean-board.js");
const { goalText, PARTS } = require("./queue-check.js");
const { lanes, laneId } = require("./queue-claim.js");
const { readHold } = require("./queue-hold.js");
const queue = require("./queue.js");
const route = require("./queue-routing.js");

// The paired endurance trials turn off automatic delivery while keeping the same queue commands.
const enabled = process.env.HARNESS_BOARD_CONTEXT !== "off";
const LIMIT = 1024, CHANGE_LIMIT = 4096, LINE = 280;
const bytes = s => Buffer.byteLength(s, "utf8");
const boardName = taskRoot => (/[\\/]docs[\\/]tasks$/.test(taskRoot) ? "docs/tasks" : "task_list");
const cursorFile = (taskRoot, session) => path.join(taskRoot, ".ids", "session-owner-" + crypto.createHash("sha256").update(session).digest("hex").slice(0, 32) + ".json");
const live = all => all.some(i => ["queued", "taken", "proposed"].includes(i.status));
function cut(text, limit) {
  if (bytes(text) <= limit) return text;
  let n = limit;
  while (bytes(text.slice(0, n) + " ...") > limit) n--;
  return text.slice(0, n) + " ...";
}
function readCursor(taskRoot, session) {
  try { return JSON.parse(fs.readFileSync(cursorFile(taskRoot, session), "utf8")); }
  catch (e) { if (e.code === "ENOENT") return null; throw e; }
}
function saveCursor(taskRoot, session, cursor) {
  const file = cursorFile(taskRoot, session), tmp = file + "." + process.pid + ".tmp";
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(tmp, JSON.stringify(cursor) + "\n");
  fs.renameSync(tmp, file);
}

/** The facts only the owner (or a session speaking for the owner) changes, each a list of lines. */
function facts(taskRoot) {
  const all = queue.items(taskRoot), g = goalText(taskRoot), rules = path.join(taskRoot, "queue", "RULES.md");
  const flat = s => cut(s.replace(/\s+/g, " ").trim(), LINE);
  const hold = readHold(taskRoot);
  return {
    Hold: hold ? [hold] : [],
    Goal: PARTS.map(p => [p, section(g, p)]).filter(([, v]) => v).map(([p, v]) => flat(p + ": " + v)),
    "Owner steer": queue.steerLines(taskRoot),
    Direction: queue.itemDirections(all).map(flat),
    "Waiting on you": all.filter(i => i.status === "queued" && i.owner.length).map(i => flat(i.id + " " + i.title + ": " + i.owner.join("; "))),
    Cancelled: all.filter(i => i.status === "taken" && field(i.text, "cancelled")).map(i => flat(i.id + ": " + field(i.text, "cancelled"))),
    Skipped: all.filter(i => i.status === "skipped").map(i => flat(i.id + ": " + field(i.text, "skipped_because"))),
    Proposed: all.filter(i => i.status === "proposed").map(i => flat(i.id + " " + i.title)),
    Rule: fs.existsSync(rules) ? readText(rules).split("\n").map(l => l.trim()).filter(Boolean) : [],
  };
}
const holdsItem = (taskRoot, session) => openIn(taskRoot, session).filter(t => field(t.text, "item"));
const isReader = (taskRoot, session) => Boolean(session) && (lanes(taskRoot).includes(laneId(session)) || holdsItem(taskRoot, session).length > 0);

/** The current state for a reader starting or resuming, or "" when no item remains. */
function recovery(taskRoot, session, current = facts(taskRoot)) {
  const all = queue.items(taskRoot);
  const pause = current.Hold[0];
  if (!live(all) && !pause) return "";
  const b = boardName(taskRoot), me = laneId(session), runners = lanes(taskRoot), mine = holdsItem(taskRoot, session);
  const unavailable = i => queue.blocker(i, all) || route.mismatch(i, undefined, me);
  const running = all.filter(i => i.status === "taken"), ready = all.filter(i => !unavailable(i));
  const left = all.filter(i => ["queued", "taken"].includes(i.status) && unavailable(i));
  const hold = [pause, ...all.filter(i => i.status === "queued" && i.owner.length).map(i => i.id + " waits on you (" + i.owner.join("; ") + ")"),
    ...running.filter(i => field(i.text, "cancelled")).map(i => i.id + " cancelled by the owner: " + field(i.text, "cancelled")),
    ...(all.some(i => i.status === "proposed") ? ["proposals not yet accepted: " + all.filter(i => i.status === "proposed").map(i => i.id).join(", ")] : [])].filter(Boolean);
  const cancelled = mine.map(t => field(t.text, "item")).filter(id => current.Cancelled.some(line => line.startsWith(id + ":")));
  const next = cancelled.length ? "Stop " + cancelled.join(", ") + " and record the cancellation" : mine.length ? "finish task " + mine.map(t => t.id + " (item " + field(t.text, "item") + ")").join(", ")
    : pause ? "wait for the owner to release the queue"
    : !runners.includes(me) ? "none: this session does not run the queue (task.js queue lane only if the owner says it does)"
      : ready.length ? "task.js next, then begin --from " + ready[0].id
        : "wait (" + (left.map(i => i.id + ": " + unavailable(i)).slice(0, 2).join("; ") || "the queue is finished") + ")";
  const g = goalText(taskRoot), change = queue.latestChange(taskRoot), last = queue.rows(taskRoot).filter(r => r.item).pop();
  const lines = [
    "Queue state. Hold: " + (hold.join("; ") || "none") + ".",
    "Runners: " + (runners.map(l => l + (l === me ? " (you)" : "")).join(", ") || "none") + ". Running: "
      + (running.map(i => i.id + " in task " + i.task + (field(i.text, "session") === session ? " (you)" : "")).join(", ") || "none") + ".",
    "Next allowed action: " + next + ".",
    PARTS.slice(0, 2).map(p => p + ": " + section(g, p).replace(/\s+/g, " ")).join(" "),
    change ? "Latest plan change: " + change : "",
    last ? "Last result: " + last.item + " " + last.verdict + (last.result?.path ? " (" + last.result.path + ")" : "") + "." : "",
  ].filter(Boolean).map(l => cut(l, LINE));
  const detail = "Detail: " + [...mine.map(t => b + "/queue/" + field(t.text, "item") + ".md"), b + "/SESSION.md"].join(", ") + ".";
  const rule = current.Rule.length ? "Rule: " + current.Rule.join(" / ") : "";
  const lookup = "Before acting read " + b + "/queue/RULES.md.";
  const required = lines.splice(0, 3);
  if (current.Cancelled.length && bytes(hold.join("; ")) > LINE - 24) required.push("Check cancellations in " + b + "/SESSION.md.");
  if (rule) required.push(bytes(rule) > LINE ? lookup : rule);
  const latest = current["Owner steer"].at(-1);
  if (latest) {
    const seen = readCursor(taskRoot, session)?.facts;
    const pending = seen && !seen["Owner steer"]?.includes(latest);
    required.push(pending || bytes(latest) > LINE ? "Read " + b + "/queue/STEERS before acting." : "Latest owner request: " + latest);
  }
  if (pause && bytes(pause) > LINE - 24) required.push("Read " + b + "/queue/STATE before acting.");
  const note = () => [...required, ...lines, detail].join("\n");
  while (lines.length && bytes(note()) > LIMIT) lines.pop();
  if (bytes(note()) > LIMIT) return "Stop. Read " + b + "/SESSION.md and run task.js queue status --full." + (rule ? " " + lookup : "");
  return note();
}

/** A recovery note summarizes the board. Keep an existing delivery cursor through resume or compaction. */
function attach(taskRoot, session) {
  const cursor = readCursor(taskRoot, session), now = facts(taskRoot);
  const text = recovery(taskRoot, session, now);
  const shown = cursor?.facts ? { ...cursor.facts, Hold: now.Hold, Rule: now.Rule, Cancelled: now.Cancelled } : now;
  return { text, commit: () => saveCursor(taskRoot, session, { facts: shown }) };
}

/** What this reader should be told now, and commit() to record it as given. text is "" for a session
 *  that is not a reader, or when nothing it has not seen changed. */
function changes(taskRoot, session) {
  const none = { text: "", commit() {} };
  if (!isReader(taskRoot, session)) return none;
  const cursor = readCursor(taskRoot, session);
  let now;
  try { now = facts(taskRoot); } catch (e) {
    const text = "The queue board could not be read (" + e.message + "). Make no new claim (begin --from) until task.js queue status works.";
    return cursor?.error === text ? none : { text, commit: () => saveCursor(taskRoot, session, { ...cursor, error: text }) };
  }
  if (!cursor?.facts) return attach(taskRoot, session);
  const entries = [];
  for (const [key, list] of Object.entries(now)) {
    const had = cursor.facts[key] || [];
    const timed = key === "Owner steer" || key === "Direction";
    const newestGiven = timed ? list.findLastIndex(line => had.includes(line)) : -1;
    const added = list.map((line, index) => ({ line, index })).filter(e => !had.includes(e.line));
    for (const { line, index } of added) {
      const label = timed && index < newestGiven ? "Earlier " + key.toLowerCase() : key;
      const source = key === "Rule" ? "RULES.md" : key === "Hold" ? "STATE" : "";
      const display = source && bytes(line) > LINE ? "Read " + boardName(taskRoot) + "/queue/" + source + " before acting."
        : key === "Owner steer" && bytes(line) > LIMIT ? cut(line, LIMIT) + " (full text: " + boardName(taskRoot) + "/queue/STEERS)" : line;
      entries.push({ key, line, add: true, latest: timed && index === list.length - 1, text: label + ": " + display });
    }
    for (const line of had.filter(l => !list.includes(l))) entries.push({ key, line, add: false, text: key + " no longer: " + cut(line, LINE) });
  }
  if (!entries.length) return cursor.error ? { text: "", commit: () => saveCursor(taskRoot, session, { facts: now }) } : none;

  // Reserve space for the latest steer even when several items carry older directions.
  const safety = entries.filter(e => e.key === "Hold" || e.key === "Cancelled");
  const history = entries.filter(e => e.key === "Owner steer" || e.key === "Direction");
  const ordered = [...safety, ...history.filter(e => e.latest), ...history.filter(e => !e.latest).reverse(),
    ...entries.filter(e => !safety.includes(e) && !history.includes(e))];
  const head = "Owner changes since this session last read the board:";
  const tail = n => n ? " (" + n + " more owner change" + (n === 1 ? "" : "s") + " at the next tool call; owner words in full: " + boardName(taskRoot) + "/queue/STEERS)" : "";
  const selected = new Set();
  let size = bytes(head);
  for (const entry of ordered) {
    const addedBytes = 1 + bytes(entry.text);
    if (size + addedBytes + bytes(tail(ordered.length - selected.size - 1)) > CHANGE_LIMIT) break;
    selected.add(entry);
    size += addedBytes;
  }
  // Within a batch, an older steer appears before the one that superseded it. An older
  // steer delivered in a later batch has the "Earlier owner steer" label.
  const shown = [...safety, ...entries.filter(e => !safety.includes(e))].filter(e => selected.has(e));
  const text = [head, ...shown.map(e => e.text)].join("\n") + tail(ordered.length - shown.length);
  const next = {};
  for (const key of Object.keys(now)) {
    const delivered = shown.filter(e => e.key === key);
    next[key] = [...(cursor.facts[key] || []).filter(line => !delivered.some(e => !e.add && e.line === line)),
      ...delivered.filter(e => e.add).map(e => e.line)];
  }
  return { text, commit: () => saveCursor(taskRoot, session, { facts: next }) };
}

/** After this session's own command: what it changed counts as given; other changes stay to be told. */
function own(taskRoot, session, before) {
  const cursor = session && before && readCursor(taskRoot, session);
  if (!cursor?.facts) return;
  const after = facts(taskRoot), next = {};
  for (const key of Object.keys(after)) {
    const added = after[key].filter(l => !(before[key] || []).includes(l)), removed = (before[key] || []).filter(l => !after[key].includes(l));
    next[key] = [...new Set([...(cursor.facts[key] || []), ...added])].filter(l => !removed.includes(l));
  }
  saveCursor(taskRoot, session, { facts: next });
}

module.exports = { enabled, facts, recovery, attach, changes, own, isReader, LIMIT };
