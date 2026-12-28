"use strict";
// The session-start snapshot: a content hash of every file already uncommitted when a session
// started, written by scripts/hooks/docs-snapshot.js for the documentation check.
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

module.exports = { snapshotFile, hashFile };
