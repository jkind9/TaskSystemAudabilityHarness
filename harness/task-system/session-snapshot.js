"use strict";
// The session-start snapshot: a content hash of every file already uncommitted when a session
// started, written by scripts/hooks/docs-snapshot.js. The task gate reads it, so a code file left
// over from earlier work, and not changed since, does not use up the session's one free code file.
const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");

const snapshotFile = session => path.join(os.tmpdir(), "claude-docs-gate", String(session).replace(/[^A-Za-z0-9_.-]/g, "_") + ".json");

function hashFile(abs) {
  try {
    const st = fs.statSync(abs);
    if (!st.isFile()) return "NOTFILE";
    if (st.size > 5 * 1024 * 1024) return "LARGE";
    return crypto.createHash("sha1").update(fs.readFileSync(abs)).digest("hex");
  } catch { return "MISSING"; }
}

/** Those of files (repository paths) that were uncommitted at the session's start and are unchanged
 *  since. Empty with no session id, no snapshot, or a snapshot of another repository. */
function unchangedSinceStart(session, root, files) {
  if (!session) return [];
  let snap;
  try { snap = JSON.parse(fs.readFileSync(snapshotFile(session), "utf8")); } catch { return []; }
  if (snap.root !== root || !snap.files) return [];
  return files.filter(rel => snap.files[rel] && snap.files[rel] === hashFile(path.join(root, rel)));
}

module.exports = { snapshotFile, hashFile, unchangedSinceStart };
