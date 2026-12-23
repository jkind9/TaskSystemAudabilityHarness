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

// Shared by every command: how it speaks, and where things are.
function die(msg) { process.stderr.write(String(msg).replace(/\n?$/, "\n")); process.exit(1); }
function say(msg) { if (msg) process.stdout.write(String(msg).replace(/\n?$/, "\n")); }
const sha256 = bytes => require("crypto").createHash("sha256").update(bytes).digest("hex");
const GITREAD = path.join(__dirname, "..", "checks", "gitread.cjs");
/** The board folder as named from the repository top (locate.js finds task_list/ or docs/tasks/). */
const boardName = taskRoot => (/[\\/]docs[\\/]tasks$/.test(taskRoot) ? "docs/tasks" : "task_list");
const queueDir = taskRoot => path.join(taskRoot, "queue");

const readText = p => fs.readFileSync(p, "utf8").replace(/^﻿/, "").replace(/\r\n/g, "\n");
const section = (text, name) => (text.match(new RegExp("^## " + name + "[ \\t]*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))", "m")) || [])[1]?.trim() || "";
/** The text with section `name` holding `body`, appended at the end when it has no such section. */
function replaceSection(text, name, body) {
  const pattern = new RegExp("(^## " + name + ")[ \\t]*\\n[\\s\\S]*?(?=^## |(?![\\s\\S]))", "m");
  if (pattern.test(text)) return text.replace(pattern, (_, heading) => heading + "\n\n" + body + "\n\n");
  return text.replace(/\n*$/, "") + "\n\n## " + name + "\n\n" + body + "\n";
}
const title = text => (text.match(/^title:\s*(.*)$/m) || [])[1]?.trim().replace(/^["']|["']$/g, "") || "";
const FILES_BLOCK = /^files:[ \t]*\n((?:[ \t]+-[^\n]*\n)*)/m;
const filesOf = text => ((text.match(FILES_BLOCK) || [])[1] || "").split("\n").map(l => l.replace(/^[ \t]+-[ \t]*/, "").trim()).filter(Boolean);

/** The id this process's hooks receive as session_id, or "" outside an agent session. */
// Codex first: a Codex worker started from a Claude shell also inherits CLAUDE_CODE_SESSION_ID.
const sessionId = (env = process.env) => env.CODEX_SESSION_ID || env.CODEX_THREAD_ID || env.CLAUDE_CODE_SESSION_ID || "";
/** A record's frontmatter without its --- lines. With no closing line it runs to the end, so a damaged
 * record keeps its owner instead of reading as one from before owners, which every session would own. */
const frontOf = text => (String(text).replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)(?:\n---|$)/) || [])[1] || "";
const field = (text, name) => (frontOf(text).match(new RegExp("^" + name + ":[ \\t]*(.*)$", "m")) || [])[1]?.trim() || "";
/** The session a record names in its frontmatter, or "" for a record from before owners. */
const ownerOf = text => (frontOf(text).match(/^session:[ \t]*["']?([^"'\s]*)/m) || [])[1] || "";
const owns = (session, owner) => !session || !owner || owner === session;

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

/** Every task file on the board, from any folder, with its id. */
function tasks(taskRoot) {
  if (!fs.existsSync(taskRoot)) return [];
  return fs.readdirSync(taskRoot, { withFileTypes: true }).filter(d => d.isDirectory() && !d.name.startsWith("."))
    .flatMap(d => fs.readdirSync(path.join(taskRoot, d.name)).filter(f => /^[0-9A-Za-z].*\.md$/.test(f) && f !== "README.md")
      .map(f => ({ folder: d.name, file: f, path: path.join(taskRoot, d.name, f), id: f.split("_", 1)[0].replace(/\.md$/, "") })));
}
function readRecord(task) {
  try { return { ...task, text: readText(task.path) }; }
  catch (e) { if (e.code === "ENOENT") return null; throw e; }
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
/** A test for paths listed only by other records. */
const claimedElsewhere = (theirs, mine) => file => theirs.some(g => globMatch(g, file)) && !mine.some(g => globMatch(g, file));

module.exports = { die, say, sha256, GITREAD, boardName, queueDir, readText, section, replaceSection, title, FILES_BLOCK, filesOf, sessionId, frontOf, field, ownerOf, owns, journal, journalText, sessionActivity, tasks, readRecord, openTasks, openIn, othersIn, lastDoneIn,
  boardOf, openHere, openElsewhere, lastDone, globMatch, claimedElsewhere, repoTop };
