"use strict";
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { section, replaceSection } = require("./lean-board.js");
const { withBoardLock } = require("./queue-claim.js");
const { sessionFile, goalText, planText, withPlan, optionalText, GOAL_TEMPLATE } = require("./queue-check.js");
const { archiveNote, archivedPlans } = require("./queue-archive.js");

const digest = value => crypto.createHash("sha256").update(value).digest("hex");
const blockSize = 1024;
const pageFormat = 3;
const stateDir = root => path.join(root, ".ids");
const indexFile = root => path.join(stateDir(root), "session-page.json");
const notesDir = root => path.join(root, "queue", "stage-updates");
const stageFile = (root, name) => path.join(notesDir(root), digest(name) + ".json");
const readNote = (root, name) => json(stageFile(root, name));
function json(file, cache = false) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (e) {
    if (e.code === "ENOENT" || cache && e instanceof SyntaxError) return null;
    throw e;
  }
}
function writeAtomic(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + "." + crypto.randomUUID() + ".tmp";
  try { fs.writeFileSync(tmp, text); fs.renameSync(tmp, file); }
  finally { fs.rmSync(tmp, { force: true }); }
}
const save = (file, value) => writeAtomic(file, JSON.stringify(value) + "\n");
function signature(file) {
  const s = fs.statSync(file, { bigint: true, throwIfNoEntry: false });
  return s && [s.ino, s.size, s.mtimeNs, s.ctimeNs].join(":");
}

// Equal blocks need no file read. Within a changed block preserve its equal prefix and suffix.
function patchBlock(fd, position, old, next) {
  let first = 0, last = next.length;
  while (first < old.length && first < last && old[first] === next[first]) first++;
  while (last > first && old[last - 1] === next[last - 1]) last--;
  const count = last - first;
  while (first < last) first += fs.writeSync(fd, next, first, last - first, position + first);
  return count;
}
function sourceStamp(root) {
  // Claims expire and results can be edited, staged or committed without a board edit.
  const ids = stateDir(root);
  if (fs.existsSync(path.join(root, "results.jsonl")) || fs.existsSync(ids) && fs.readdirSync(ids).some(name => name.startsWith("item-"))) return null;
  const hash = crypto.createHash("sha256");
  const include = file => hash.update(path.relative(root, file)).update("\0").update(signature(file) || "missing").update("\0");
  include(path.join(root, "usage"));
  include(path.join(root, ".journal.log"));
  include(path.join(root, "GOAL.md"));
  for (const dir of [path.join(root, "queue"), notesDir(root), path.join(root, "queue", "archive")]) {
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir).sort()) {
      if (name !== "stage-updates" && !name.endsWith(".tmp")) include(path.join(dir, name));
    }
  }
  return hash.digest("hex");
}
function latest(root, rebuild, report = false) {
  const inputs = sourceStamp(root), cached = json(indexFile(root), true);
  const before = signature(path.join(root, "SESSION.md"));
  if (inputs && cached?.format === pageFormat && cached.inputs === inputs && cached.stamp === before) return cached;
  if (!rebuild(inputs)) return null;
  const updated = json(indexFile(root));
  if (report && (!cached || updated.stamp !== before)) console.error("Rebuilt stale SESSION.md from the queue and current evidence.");
  return updated;
}
function refresh(root, rebuild) {
  return latest(root, rebuild) ? path.join(root, "SESSION.md") : null;
}
function publish(root, text, view, inputs = sourceStamp(root)) {
  const file = path.join(root, "SESSION.md"), prior = json(indexFile(root), true), stamp = signature(file);
  const known = stamp && prior?.stamp === stamp ? prior.blocks : [];
  const body = Buffer.from(text), blocks = [], oldSize = stamp ? fs.statSync(file).size : 0;
  let fd, bytes = 0;
  try {
    for (let pos = 0; pos < body.length; pos += blockSize) {
      const part = body.subarray(pos, pos + blockSize), hash = digest(part);
      blocks.push(hash);
      if (known[blocks.length - 1] === hash) continue;
      fd ??= fs.openSync(file, stamp ? "r+" : "wx+");
      const old = Buffer.alloc(Math.max(0, Math.min(blockSize, oldSize - pos)));
      if (old.length) fs.readSync(fd, old, 0, old.length, pos);
      bytes += patchBlock(fd, pos, old, part);
    }
    if (oldSize > body.length) { fd ??= fs.openSync(file, "r+"); fs.ftruncateSync(fd, body.length); }
  } finally { if (fd !== undefined) fs.closeSync(fd); }
  // The queue records survive an interrupted write. A changed stamp forces repair on the next lookup.
  const sections = Object.fromEntries(text.split(/\n(?=## )/).map(part => [part.split("\n", 1)[0].replace(/^#+ /, ""), digest(part)]));
  const index = { format: pageFormat, stamp: signature(file), inputs, blocks, view, sections };
  if (JSON.stringify(prior) !== JSON.stringify(index)) save(indexFile(root), index);
  return { file, bytes };
}
function status(root, session, full, refresh) {
  return withBoardLock(root, "queue-page", () => {
    const index = latest(root, refresh, true);
    if (!index) return "The queue is empty.";
    const cursor = session && path.join(stateDir(root), "session-status-" + digest(session) + ".json");
    const last = cursor && json(cursor, true), current = {}, lines = [];
    for (const [name, value] of Object.entries(index.view)) {
      current[name] = digest(value);
      if (full || last?.[name] !== current[name]) lines.push(name + ": " + value);
    }
    if (last?.sections && !full) {
      const names = new Set([...Object.keys(last.sections), ...Object.keys(index.sections)]);
      const changed = [...names].filter(name => last.sections[name] !== index.sections[name]);
      if (!lines.length && changed.length) lines.push("Updated on the session page: " + changed.join(", "));
    }
    current.sections = index.sections;
    if (cursor && JSON.stringify(last) !== JSON.stringify(current)) save(cursor, current);
    return lines.join("\n") || "No queue status changes since your last check.";
  });
}

function setGoal(root, values, replaceFinished) {
  const fields = [["goal", "Project goal"], ["target", "Session target"], ["done", "Done looks like"]];
  if (!fields.some(([key]) => values[key]?.trim())) throw new Error("Use queue goal --goal <project> --target <target> --done <success test>, or supply just the field that changed.");
  withBoardLock(root, "queue-page", () => {
    const file = sessionFile(root), page = optionalText(file);
    const old = goalText(root) || planText(GOAL_TEMPLATE);
    let next = old;
    for (const [key, heading] of fields) {
      if (values[key]?.trim() && section(next, heading) !== values[key].trim()) next = replaceSection(next, heading, values[key].trim());
    }
    const updated = withPlan(page, next);
    if (page !== updated) writeAtomic(file, replaceFinished?.(page) ? withPlan("", planText(next)) : updated);
  });
}

function archiveSession(root, page) {
  if (!page) return;
  const file = path.join(archivedPlans(root), "SESSION-" + digest(page).slice(0, 12) + ".md");
  if (!fs.existsSync(file)) writeAtomic(file, page);
}
function notes(root) {
  const dir = notesDir(root);
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith(".json")).map(f => json(path.join(dir, f))).filter(Boolean)
    .sort((a, b) => b.at.localeCompare(a.at) || a.name.localeCompare(b.name)) : [];
}
/** Saves a stage and returns the text it replaced, or "". */
function note(root, name, value, oldText, session, append) {
  if (!name?.trim() || /[\r\n]/.test(name) || !value?.trim()) throw new Error('Use queue note "<stage>" "<update>" [--replace "<old text>" | --append].');
  const file = stageFile(root, name);
  return withBoardLock(root, "stage-" + digest(name), () => {
    const before = json(file);
    let text = append && before ? before.text + "\n" + value : value;
    if (oldText !== undefined) {
      const start = before?.text.indexOf(oldText) ?? -1;
      if (!oldText || start < 0 || before.text.indexOf(oldText, start + 1) >= 0) throw new Error("The old text must match exactly once in this stage. No update was written.");
      text = before.text.slice(0, start) + value + before.text.slice(start + oldText.length);
    }
    if (before?.text !== text) save(file, { name, text, at: before?.at || new Date().toISOString(), session });
    return before && oldText === undefined && !append && before.text !== text ? before.text : "";
  });
}
function archiveStage(root, name, liveSessions) {
  return withBoardLock(root, "stage-" + digest(name), () => {
    const latest = readNote(root, name);
    if (!latest || liveSessions?.has(latest.session)) return false;
    archiveNote(root, path.relative(root, stageFile(root, name)));
    return true;
  });
}
function archiveNotes(root, liveSessions) {
  for (const { name } of notes(root)) archiveStage(root, name, liveSessions);
}
module.exports = { publish, refresh, status, setGoal, archiveSession, notes, note, notesDir, readNote, archiveStage, archiveNotes, writeAtomic };
