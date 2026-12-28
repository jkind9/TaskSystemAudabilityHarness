"use strict";
// The commit reminder (docs/release-1-plan.md R1.5): one line at session start and after finish when there is
// uncommitted work. In the week of 7-14 November 2026 no session owned commits, and the longest gap
// between commits was 94 hours. Committing stays the user's call, so the line only says to ask.
// It needs the git program; inside Codex's sandbox finish cannot start it and prints no line.
const { spawnSync } = require("child_process");

/** { files, committedAt } for the repository holding dir, or null when git cannot answer. */
function gitState(dir) {
  const run = args => spawnSync("git", args, { cwd: dir, encoding: "utf8", windowsHide: true });
  const status = run(["status", "--porcelain", "-uall"]);
  if (status.error || status.status !== 0) return null;
  const log = run(["log", "-1", "--format=%ct"]);
  const seconds = log.status === 0 ? Number(log.stdout.trim()) : NaN;
  return { files: status.stdout.split("\n").filter(Boolean).length, committedAt: seconds ? seconds * 1000 : null };
}

/** The reminder line for a state from gitState, or "" for a clean tree. */
function commitNote({ files, committedAt }, now) {
  if (!files) return "";
  const count = files + " file" + (files === 1 ? "" : "s") + " uncommitted";
  if (committedAt === null) return count + ", and the repository has no commits yet. Ask the user whether to commit.";
  const hours = Math.floor((now.getTime() - committedAt) / 3600000);
  return count + ", " + (hours < 1 ? "under an hour" : hours + " hour" + (hours === 1 ? "" : "s")) + " since the last commit. Ask the user whether to commit.";
}

module.exports = { gitState, commitNote };
