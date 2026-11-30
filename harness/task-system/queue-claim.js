"use strict";
// Who holds a queue item, one change to an item at a time, and which sessions run the queue
// (audit of 25 November 2026, docs/queue-audit-validation.md).
// - A claim is the folder .ids/item-<id>: creating it succeeds for one caller only, so two sessions
//   that both saw an item ready cannot both take it. attempt.json inside names the task and session
//   that made it. A claim whose task has no record after STALE_MS is abandoned (its begin stopped
//   between the claim and the record) and the next begin takes the item over; the audit left such an
//   item offered by next and refused to every session.
// - An item's lock (.ids/lock-<id>) lets one command at a time read and rewrite the item's file; the
//   audit lost an owner's skip to a claim that wrote back text it had read before the skip.
// - task_list/queue/LANE lists the lanes running the queue, one per line: HARNESS_LANE when a
//   controller gives every session it starts one lane name, else the session id.
const fs = require("fs");
const path = require("path");
const { tasks, sessionId, sessionActivity, journal, journalText } = require("./lean-board.js");

const STALE_MS = 2 * 60 * 1000, LOCK_STALE_MS = 30 * 1000;
function die(msg) { process.stderr.write(String(msg).replace(/\n?$/, "\n")); process.exit(1); }
const idsDir = taskRoot => path.join(taskRoot, ".ids");
const claimDir = (taskRoot, id) => path.join(idsDir(taskRoot), "item-" + id.toLowerCase());

/** The claim on an item, or null: { task, session, at, recorded, abandoned }. A claim with no record
 *  can be reclaimed under the lock after STALE_MS, or at once by the session that made it. */
function claimOf(taskRoot, id) {
  let stat;
  try { stat = fs.statSync(claimDir(taskRoot, id)); } catch { return null; }
  let who = {};
  try { who = JSON.parse(fs.readFileSync(path.join(claimDir(taskRoot, id), "attempt.json"), "utf8")); } catch { /* an older harness's claim, or one stopped before attempt.json */ }
  const recorded = Boolean(who.task) && tasks(taskRoot).some(t => t.id === who.task);
  const mine = Boolean(who.session) && who.session === sessionId();
  return { ...who, recorded, abandoned: !recorded && (mine || Date.now() - stat.mtimeMs > STALE_MS) };
}

const held = new Set();
// die() ends the process inside a locked change; release its locks on the way out.
function unlock(lock) {
  if (path.basename(lock) === "lock.git-handoff") fs.rmSync(path.join(lock, String(process.pid)), { force: true });
  fs.rmdirSync(lock);
}
process.on("exit", () => { for (const lock of held) try { unlock(lock); } catch { /* already gone */ } });
const pause = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

/** fn() while this process holds the lock. A lock older than LOCK_STALE_MS was left by a
 *  command that crashed, and is removed. */
function underLock(taskRoot, name, label, fn) {
  const lock = path.join(idsDir(taskRoot), name);
  fs.mkdirSync(idsDir(taskRoot), { recursive: true });
  for (let tries = 0; ; tries++) {
    try { fs.mkdirSync(lock); break; } catch (e) {
      if (e.code !== "EEXIST") throw e;
      try {
        if (Date.now() - fs.statSync(lock).mtimeMs > LOCK_STALE_MS) {
          if (name === "lock.git-handoff") {
            // A real pre-commit hook can run longer than the stale interval.
            const owner = fs.readdirSync(lock).find(entry => /^\d+$/.test(entry));
            if (owner) try { process.kill(Number(owner), 0); } catch (error) { if (error.code === "ESRCH") fs.unlinkSync(path.join(lock, owner)); }
          }
          fs.rmdirSync(lock); // A live Git owner's PID file keeps the directory in place.
        }
      } catch { /* released meanwhile */ }
      if (tries > 500) throw new Error(label + " stayed locked by another task.js command for 10 seconds. Run the command again.");
      pause(20);
    }
  }
  held.add(lock);
  try {
    if (name === "lock.git-handoff") fs.writeFileSync(path.join(lock, String(process.pid)), "");
    return fn();
  } finally { held.delete(lock); try { unlock(lock); } catch { /* removed as stale */ } }
}
const withLock = (taskRoot, id, fn) => underLock(taskRoot, "lock-" + id.toLowerCase(), "item " + id, fn);
const withBoardLock = (taskRoot, name, fn) => underLock(taskRoot, "lock." + name, name, fn);

/** Claims an item for `task`. Its own claim passes (a retried finish, or a begin that stopped before
 *  marking the item taken); an abandoned one is taken over. */
function claim(taskRoot, item, task, writeRecord) {
  withLock(taskRoot, item.id, () => {
    const dir = claimDir(taskRoot, item.id), now = claimOf(taskRoot, item.id);
    if (now && now.task === task) return;
    if (now?.abandoned) fs.rmSync(dir, { recursive: true, force: true });
    try { fs.mkdirSync(dir); }
    catch (e) {
      if (e.code === "EEXIST") die("item " + item.id + " was just taken by another task. Nothing was changed. Run task.js next for another item.");
      throw e;
    }
    fs.writeFileSync(path.join(dir, "attempt.json"), JSON.stringify({ task, session: sessionId(), at: new Date().toISOString() }) + "\n");
    // A second helper in this session must see the record before it can reclaim a stopped begin.
    if (writeRecord) writeRecord();
  });
}
function release(taskRoot, item, task) {
  withLock(taskRoot, item.id, () => {
    if (claimOf(taskRoot, item.id)?.task === task) fs.rmSync(claimDir(taskRoot, item.id), { recursive: true, force: true });
  });
}

const laneFile = taskRoot => path.join(taskRoot, "queue", "LANE");
/** This process's lane name: HARNESS_LANE, else the session id ("" outside an agent session). */
const laneId = (session = sessionId()) => process.env.HARNESS_LANE || session;
const lanes = taskRoot => { try { return fs.readFileSync(laneFile(taskRoot), "utf8").split(/\r?\n/).map(s => s.trim()).filter(Boolean); } catch { return []; } };
function laneMode(taskRoot, session) {
  const prefix = " lane-mode " + session + " ";
  const entry = journalText(taskRoot).split(/\r?\n/).findLast(line => line.includes(prefix));
  return entry?.endsWith(" interactive") ? "interactive" : "unattended";
}
function describeLanes(taskRoot) {
  const activity = sessionActivity(taskRoot);
  return lanes(taskRoot).map(lane => {
    const at = activity.get(lane);
    return lane + " (" + (at ? "last recorded activity: " + at : "no recorded activity") + ")";
  }).join(", ") || "none";
}
/** Adds `lane` to LANE, in place of `replacing` (queue lane --replace: the session that ended), or
 *  removes `replacing` alone when `lane` is "" (queue leave). */
function joinLane(taskRoot, lane = laneId(), replacing = "", mode = "") {
  if (!lane && !replacing) return;
  withBoardLock(taskRoot, "lane", () => {
    const now = lanes(taskRoot).filter(l => l !== replacing);
    if (lane && !now.includes(lane)) now.push(lane);
    fs.mkdirSync(path.dirname(laneFile(taskRoot)), { recursive: true });
    fs.writeFileSync(laneFile(taskRoot), now.join("\n") + "\n");
    if (lane) journal(taskRoot, "lane " + lane);
    if (mode && sessionId()) journal(taskRoot, "lane-mode " + sessionId() + " " + mode);
  });
}

module.exports = { STALE_MS, claimOf, withLock, withBoardLock, claim, release, laneFile, laneId, lanes, laneMode, describeLanes, joinLane };
