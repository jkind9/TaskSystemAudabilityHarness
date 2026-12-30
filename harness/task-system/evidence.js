"use strict";
// What proves a closed item, read from the disk each time it is shown. Nothing here comes from the worker's wording.
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { spawnSync } = require("node:child_process");

const git = (root, ...args) => spawnSync("git", args, { cwd: root, stdio: ["ignore", "pipe", "ignore"], encoding: "utf8", windowsHide: true });
const sha = bytes => createHash("sha256").update(bytes).digest("hex");

/** Who ran the check: finish itself (--run keeps the command, exit code, output and input hashes in checks/), or the worker. */
const checkedBy = row => (row.result?.verified ? "tool-checked" : "self-checked");

/** Why the file on disk is not the one this row closed with, or "". A later item may rightly write the same file. */
function fault(root, rows, row) {
  if (!row.result) return "";
  const { path: name, sha256 } = row.result, file = path.join(root, name);
  if (!fs.existsSync(file)) return "FILE MISSING: " + name + ".";
  const bytes = fs.readFileSync(file);
  // Git may have changed the line endings since.
  if ([bytes, bytes.toString("utf8").replaceAll("\r\n", "\n"), bytes.toString("utf8").replace(/\r?\n/g, "\r\n")].some(b => sha(b) === sha256)) return "";
  const later = rows.slice(rows.indexOf(row) + 1).find(r => r.result?.path === name);
  return later ? "File rewritten by " + later.item + "." : "CHANGED AFTER CLOSING: " + name + " no longer matches this record.";
}

/** The commit holding the result, or the task record when the item has no result file. */
function savedIn(root, taskRoot, row) {
  const board = path.relative(root, taskRoot).replace(/\\/g, "/"), name = row.result?.path;
  if (name && row.result.blob) {
    // A replacement also mentions the old object. Only the new column belongs to this commit.
    const log = git(root, "--literal-pathspecs", "log", "--format=%h", "--raw", "--no-abbrev", "--no-renames", "--", name);
    if (log.status !== 0) return "";
    let commit = "";
    for (const line of log.stdout.split("\n")) {
      if (/^[0-9a-f]+$/.test(line)) commit = line;
      if (line.startsWith(":") && line.split(" ")[3] === row.result.blob) return git(root, "rev-parse", "--short", commit).stdout.trim();
    }
    return "";
  }
  const last = git(root, "log", "-1", "--format=%h", "--", name || board + "/done/" + row.task + "_*");
  return last.status === 0 ? last.stdout.trim() : "";
}

module.exports = { checkedBy, fault, savedIn };
