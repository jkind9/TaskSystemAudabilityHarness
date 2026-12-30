"use strict";
// Lean task board reads shared by task.js begin/finish and the lean hooks: every task file, the
// open (in_progress) tasks and the last finished one. Hooks pass the session folder; only a folder
// inside a git repository has a board (the board never sits above the repository; locate.js).
// Each record names the session that began it (session:), so parallel sessions on one board see
// only their own open tasks. A record with no session, or a caller with no session id, matches
// every session, which is how the board behaved before owners were recorded.
const fs = require("fs");
const path = require("path");
const { locate } = require("./locate.js");

const { readText, frontOf, field, tasks, readRecord } = require("./board.js");
const { sessionId, ownerOf, owns } = require("./claim.js");
const section = (text, name) => (text.match(new RegExp("^## " + name + "[ \\t]*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))", "m")) || [])[1]?.trim() || "";
/** The text with section `name` holding `body`, appended at the end when it has no such section. */
function replaceSection(text, name, body) {
  // A pasted heading must not become the target of the next section update.
  body = body.replace(/^## /gm, "\\## ");
  const pattern = new RegExp("(^## " + name + ")[ \\t]*\\n[\\s\\S]*?(?=^## |(?![\\s\\S]))", "m");
  if (pattern.test(text)) return text.replace(pattern, (_, heading) => heading + "\n\n" + body + "\n\n");
  return text.replace(/\n*$/, "") + "\n\n## " + name + "\n\n" + body + "\n";
}
const title = text => (text.match(/^title:\s*(.*)$/m) || [])[1]?.trim().replace(/^["']|["']$/g, "") || "";
const FILES_BLOCK = /^files:[ \t]*\n((?:[ \t]+-[^\n]*\n)*)/m;
const filesOf = text => ((text.match(FILES_BLOCK) || [])[1] || "").split("\n").map(l => l.replace(/^[ \t]+-[ \t]*/, "").trim()).filter(Boolean);

const journalFile = taskRoot => path.join(taskRoot, ".journal.log");
const journal = (taskRoot, line) => fs.appendFileSync(journalFile(taskRoot), new Date().toLocaleString("sv-SE") + " " + line + "\n");
function journalText(taskRoot) {
  try { return fs.readFileSync(journalFile(taskRoot), "utf8"); }
  catch (e) { if (e.code === "ENOENT") return ""; throw e; }
}

/** Last board activity recorded for a session or lane. An entry does not establish liveness. */
function sessionActivity(taskRoot) {
  const owners = new Map(), activity = new Map();
  for (const [, at, event] of journalText(taskRoot).matchAll(/^(\d{4}-\d\d-\d\d \d\d:\d\d):\d\d ([^\r\n]*)/gm)) {
    const owner = event.match(/^(?:begin|adopt) (\d+) .*?\bsession (\S+)/);
    if (owner) {
      owners.set(owner[1], owner[2]);
      activity.set(owner[2], at);
    } else {
      const session = event.startsWith("lane ") ? event.slice(5) : owners.get(event.match(/^(?:finish|files add) (\d+) /)?.[1]);
      if (session) activity.set(session, at);
    }
  }
  return activity;
}

function repoTop(dir) {
  for (let p = path.resolve(dir); ; p = path.dirname(p)) {
    if (fs.existsSync(path.join(p, ".git"))) return p;
    if (path.dirname(p) === p) return null;
  }
}

const openTasks = taskRoot => tasks(taskRoot).filter(t => t.folder === "open").map(readRecord).filter(t => t && /^status:\s*in_progress/m.test(t.text));
const openIn = (taskRoot, session = "") => openTasks(taskRoot).filter(t => owns(session, ownerOf(t.text)));
const othersIn = (taskRoot, session = "") => openTasks(taskRoot).filter(t => !owns(session, ownerOf(t.text)));
const lastDoneIn = taskRoot => tasks(taskRoot).filter(t => t.folder === "done").sort((x, y) => parseInt(y.id, 10) - parseInt(x.id, 10))[0];

/** The board of the repository holding cwd, or null outside a repository. */
function boardOf(cwd) { return repoTop(cwd) ? locate(cwd, "").taskRoot : null; }
const openHere = (cwd, session = "") => { const b = boardOf(cwd); return b ? openIn(b, session) : []; };
const openElsewhere = (cwd, session = "") => { const b = boardOf(cwd); return b ? othersIn(b, session) : []; };
const lastDone = cwd => { const b = boardOf(cwd); return b ? lastDoneIn(b) : undefined; };

/** A task's files: entry against a repository path: ** spans folders, * stays in one, case-insensitive. */
function globMatch(glob, file) {
  const [g, f] = [glob, file].map(s => String(s).replace(/\\/g, "/").trim());
  const re = g.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*\*\/?|\*/g, m => (m === "*" ? "[^/]*" : ".*"));
  try { return g === f || new RegExp("^" + re + "$", "i").test(f); } catch { return false; }
}
/** Adds paths to the files: list of an open record. Returns the ones it did not list yet. Throws when
 *  another session's open task lists one. Callers hold the board's "files" lock. */
function addFiles(taskRoot, { id, path: record }, paths, share) {
  const { conflict, recordShare } = require("./shared-files.js");  // it reads the board through this file
  const text = readText(record), block = text.match(FILES_BLOCK), listed = filesOf(text), owner = ownerOf(text);
  const added = [...new Set(paths)].filter(p => !listed.includes(p));
  const refusal = conflict(taskRoot, owner, added, share);
  if (refusal) throw Object.assign(new Error(refusal), { expected: true });
  fs.writeFileSync(record, text.replace(block[0], () => block[0] + added.map(p => "  - " + p + "\n").join("")));
  if (share) recordShare(taskRoot, owner, added, record);
  journal(taskRoot, "files add " + id + " " + (added.join(",") || "(none new)"));
  return added;
}
/** A test for paths listed only by other records. */
const claimedElsewhere = (theirs, mine) => file => theirs.some(g => globMatch(g, file)) && !mine.some(g => globMatch(g, file));

module.exports = { readText, section, replaceSection, title, FILES_BLOCK, filesOf, addFiles, sessionId, frontOf, field, ownerOf, owns, journal, journalText, sessionActivity, tasks, readRecord, openTasks, openIn, othersIn, lastDoneIn,
  boardOf, openHere, openElsewhere, lastDone, globMatch, claimedElsewhere, repoTop };
