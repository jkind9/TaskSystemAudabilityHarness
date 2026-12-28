"use strict";
// Running Claude Code sessions, from the one file Claude Code keeps per session in
// ~/.claude/sessions/<process id>.json (seen on 2.1.325: sessionId, cwd, name, status busy, idle or
// waiting, waitingFor, statusUpdatedAt in milliseconds, peerProtocol 1). The files are internal to
// Claude Code, not a documented interface, so a file that cannot be read is returned with its error
// and callers treat it as busy. Codex sessions keep no such file.
const fs = require("fs");
const os = require("os");
const path = require("path");

/** True when a process with this id exists (EPERM means it exists but belongs to another user). */
function running(pid) {
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === "EPERM"; }
}

/** Every session file: { file, pid, sessionId, cwd, name, status, waitingFor, statusUpdatedAt, running }
 *  or { file, error } for a file that is unreadable or not in the expected shape. */
function sessions(home = os.homedir()) {
  const dir = path.join(home, ".claude", "sessions");
  let names = [];
  try { names = fs.readdirSync(dir).filter(n => n.endsWith(".json")); } catch (e) { if (e.code !== "ENOENT") throw e; }
  return names.map(name => {
    const file = path.join(dir, name);
    try {
      const s = JSON.parse(fs.readFileSync(file, "utf8"));
      if (!Number.isInteger(s.pid) || typeof s.sessionId !== "string" || typeof s.status !== "string") throw new Error("missing pid, sessionId or status");
      const statusUpdatedAt = Number(s.statusUpdatedAt || s.updatedAt);
      if (!Number.isFinite(statusUpdatedAt) || statusUpdatedAt <= 0) throw new Error("missing or invalid status timestamp");
      return { file, pid: s.pid, sessionId: s.sessionId, cwd: s.cwd || "", name: s.name || "", status: s.status, waitingFor: s.waitingFor || "",
        statusUpdatedAt, peerProtocol: s.peerProtocol, running: running(s.pid) };
    } catch (e) { return e.code === "ENOENT" ? null : { file, error: e.message }; }  // gone: that session closed
  }).filter(Boolean);
}

module.exports = { sessions, running };
