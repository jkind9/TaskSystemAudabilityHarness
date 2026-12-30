"use strict";
// The record list on the task board page. begin, finish and adopt rewrite one marked section of
// task_list/README.md from the record folders and the journal, so the page people open lists
// every record without anyone keeping it by hand. FYLD's hand-kept page stopped on 23 November
// 2026 while its sessions wrote 82 records, and the owner read that as no tasks being created.
// Text outside the two marker lines is the owner's and is never changed.
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { readRecord, title, ownerOf, tasks } = require("./lean-board.js");
const { withBoardLock } = require("./queue-claim.js");

const START = "<!-- task.js board: start. begin, finish and adopt rewrite this section from the record folders; edits inside it are lost. -->";
const END = "<!-- task.js board: end -->";
const SECTION = /<!-- task\.js board: start[\s\S]*?<!-- task\.js board: end -->/;
const RECENT = 25;

/** The journal's last begin and finish time for each task id ("YYYY-MM-DD HH:MM"). */
function times(taskRoot) {
  const begun = {}, finished = {};
  let text = "";
  try { text = fs.readFileSync(path.join(taskRoot, ".journal.log"), "utf8"); }
  catch (e) { if (e.code !== "ENOENT") throw e; }
  for (const m of text.matchAll(/^(\d{4}-\d\d-\d\d \d\d:\d\d)\S* (begin|finish) (\S+) /gm)) (m[2] === "begin" ? begun : finished)[m[3]] = m[1];
  return { begun, finished };
}

const created = t => (t.text.match(/^created:\s*(\S+)/m) || [])[1] || "";
const name = t => title(t.text) || t.file.replace(/^[^_]*_/, "").replace(/\.md$/, "").replace(/_/g, " ");
const link = t => "[" + t.id + "](" + encodeURI(t.folder + "/" + t.file) + ") " + name(t);

function workingLine(t, begun) {
  const owner = ownerOf(t.text).slice(0, 8);
  return "- " + link(t) + " (" + (owner ? "session " + owner + ", " : "") + "begun " + (begun[t.id] || created(t)) + ")";
}

/** Counts of the records that are neither in progress nor done, by folder. */
function othersLines(all, working) {
  const counts = {};
  for (const t of all) if (t.folder !== "done" && !working.includes(t)) counts[t.folder] = (counts[t.folder] || 0) + 1;
  const parts = Object.entries(counts).map(([folder, n]) => n + " in " + folder + "/" + (folder === "open" ? " waiting" : ""));
  return parts.length ? ["", "Also on the board: " + parts.join(", ") + "."] : [];
}

/** The board's records less those git ignores. A repository may keep a record out of git on purpose
 *  (FYLD_research is public and excludes one), and the page is committed, so its title must not appear. */
function visible(taskRoot) {
  const all = tasks(taskRoot);
  if (!all.length) return [];
  const rel = t => path.relative(taskRoot, t.path).replace(/\\/g, "/");
  // Git lists the records this repository can publish without reading names from an input pipe.
  const folders = [...new Set(all.map(t => t.folder))];
  const r = spawnSync("git", ["--literal-pathspecs", "ls-files", "--cached", "--others", "--exclude-standard", "-z", "--", ...folders], {
    cwd: taskRoot, env: { ...process.env, LC_ALL: "C" }, stdio: ["ignore", "pipe", "pipe"], encoding: "utf8", windowsHide: true,
  });
  if (r.status === 128 && r.stderr.startsWith("fatal: not a git repository (or any ")) return all;
  if (r.status !== 0 || r.error) throw new Error("git ls-files failed: " + (r.stderr || r.error?.message || r.status));
  const visiblePaths = new Set(r.stdout.split("\0"));
  return all.filter(t => visiblePaths.has(rel(t)));
}

function sectionLines(taskRoot) {
  const all = visible(taskRoot).map(readRecord).filter(Boolean);
  const { begun, finished } = times(taskRoot);
  const working = all.filter(t => t.folder === "open" && /^status:\s*in_progress/m.test(t.text));
  const done = all.filter(t => t.folder === "done").map(t => ({ ...t, at: finished[t.id] || created(t) }))
    .sort((x, y) => y.at.localeCompare(x.at) || parseInt(y.id, 10) - parseInt(x.id, 10));
  return [
    "## Records (kept current by task.js)",
    "",
    working.length ? "In progress:" : "In progress: none.",
    ...working.map(t => workingLine(t, begun)),
    "",
    "Finished, newest first (" + Math.min(RECENT, done.length) + " of " + done.length + " in done/):",
    ...done.slice(0, RECENT).map(t => "- " + link(t) + " (" + t.at + ")"),
    ...othersLines(all, working),
  ];
}

/** The page with the block placed under its first "# " heading, or at the top if it has none. */
function underHeading(old, block, eol) {
  const heading = old.match(/^# [^\n]*\n?/m);
  const at = heading ? heading.index + heading[0].length : 0;
  const head = old.slice(0, at).replace(/\r?\n?$/, at ? eol : ""), rest = old.slice(at).replace(/^(\r?\n)+/, "");
  return head + (at ? eol : "") + block + eol + (rest ? eol + rest : "");
}

/** Rewrites the section in task_list/README.md, creating the page, or the section, if missing. */
function update(taskRoot, managedOnly = false) {
  const file = path.join(taskRoot, "README.md");
  if (managedOnly && !fs.existsSync(file)) return;
  return withBoardLock(taskRoot, "task-board", () => {
    const old = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "# Task board\n";
    if (managedOnly && !SECTION.test(old)) return;
    const eol = old.includes("\r\n") ? "\r\n" : "\n";
    const block = [START, ...sectionLines(taskRoot), END].join(eol);
    const text = SECTION.test(old) ? old.replace(SECTION, () => block) : underHeading(old, block, eol);
    if (text !== old) require("./session-page.js").writeAtomic(file, text);
    return file;
  });
}

module.exports = { update, START, END };
