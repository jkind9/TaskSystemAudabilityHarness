"use strict";
// finish --commit "<one line>": commit exactly the files this finish names (the claimed files it changed,
// its evidence and its board files). Git gets the message as one argument with no shell between, so
// Windows quoting cannot split it, and nothing else staged or changed in the checkout is swept in.
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const git = (root, args) => spawnSync("git", args, { cwd: root, stdio: ["ignore", "pipe", "pipe"], encoding: "utf8", windowsHide: true });
const firstLine = r => (r.stderr || r.stdout || r.error?.message || "").trim().split(/\r?\n/)[0];

function message(text) {
  const line = String(text || "").trim();
  if (!line || /[\r\n]/.test(line)) throw new Error('--commit needs a one-line message, for example --commit "Fix the interval merge".');
  return line;
}

/** paths: absolute. Returns { sha, files } or { error, files }. */
function commitNamed(root, text, paths) {
  const names = [...new Set(paths.map(p => path.relative(root, p).replace(/\\/g, "/")))].filter(n => n && !n.startsWith("../") && n !== "..");
  if (!names.length) return { error: "no files to commit", files: [] };
  const tracked = new Set(git(root, ["ls-files", "-z", "--", ...names]).stdout.split("\0").filter(Boolean));
  const files = names.filter(n => fs.existsSync(path.join(root, n)) || tracked.has(n));
  const add = git(root, ["add", "-A", "--", ...files]);
  if (add.status !== 0) return { error: firstLine(add), files };
  const commit = git(root, ["commit", "-q", "--only", "-m", message(text), "--", ...files]);
  if (commit.status !== 0) return { error: firstLine(commit), files };
  return { sha: git(root, ["rev-parse", "--short", "HEAD"]).stdout.trim(), files };
}

function report(root, text, paths) {
  const r = commitNamed(root, text, paths);
  return r.sha ? "Committed " + r.sha + ": " + r.files.join(", ")
    : "Not committed (" + r.error + "). Commit these files: " + r.files.join(", ");
}

module.exports = { message, commitNamed, report };
