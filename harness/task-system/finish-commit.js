"use strict";
// finish --commit: saves an item's own files and its board records in one commit, so the worker need not list them.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawnSync } = require("node:child_process");
const { readText, field, sessionId } = require("./lean-board.js");
const { stateFile, holdChangedBy } = require("./queue-hold.js");
const { laneFile } = require("./queue-claim.js");
const { sessionFile: pageFile } = require("./queue-check.js");
const { notesDir } = require("./session-page.js");
const { covers, shellName } = require("./shared-files.js");

const GITREAD = path.join(__dirname, "..", "checks", "gitread.cjs");
const queueDir = taskRoot => path.join(taskRoot, "queue");
const blobId = bytes => crypto.createHash("sha1").update("blob " + bytes.length + "\0").update(bytes).digest("hex");

const git = (root, ...args) => spawnSync("git", args, { cwd: root, stdio: ["ignore", "pipe", "pipe"], encoding: "utf8", windowsHide: true });

/** Files of `files` that git ignores. Absolute paths in and out. */
function ignored(root, files) {
  const r = git(root, "-c", "core.quotePath=false", "check-ignore", "--", ...new Set(files.map(f => path.relative(root, f))));
  return r.status === 0 ? r.stdout.split(/\r?\n/).filter(Boolean).map(f => path.resolve(root, f)) : [];
}

/** The changed files the record lists and `board`, as absolute paths, and a note on the changed files it does not list. */
function toSave(root, changed, scope, board) {
  const listed = changed.filter(covers(root, scope));
  const wanted = [...new Set([...listed.map(f => path.resolve(root, f)), ...board])], hidden = new Set(ignored(root, wanted));
  const others = changed.filter(f => !wanted.includes(path.resolve(root, f)));
  const more = others.length > 5 ? " and " + (others.length - 5) + " more" : "";
  return { files: wanted.filter(f => !hidden.has(f)), note: others.length ? " Left out, because the record does not list them: " + others.slice(0, 5).join(", ") + more + "." : "" };
}

/** Files of `files` that git add must name first. The commit alone saves changes, deletions and renames of the rest,
 *  and git add fails on a file already removed with git rm. Without a git program, every file that exists. */
function untracked(root, files) {
  const r = git(root, LITERAL, "ls-files", "-z", "--", ...files.map(f => path.relative(root, f)));
  const known = new Set((r.stdout || "").split("\0").map(f => path.resolve(root, f)));
  return files.filter(f => !known.has(f) && fs.lstatSync(f, { throwIfNoEntry: false }));
}

/** One command that saves the same files, for a worker that did not use --commit. It works in Bash and PowerShell.
 *  The commit names the files too, or it would take whatever another session has staged. */
function byHand(root, changed, scope, board, then) {
  const { files, note } = toSave(root, changed, scope, board);
  const names = list => list.map(f => shellName(path.relative(process.cwd(), f).replace(/\\/g, "/"))).join(" ");
  const git = "git " + (/[[*?\]]/.test(names(files)) ? LITERAL + " " : ""), fresh = untracked(root, files);
  return "Commit the work and its records:  " + (fresh.length ? git + "add -- " + names(fresh) + "; " : "") + git + 'commit -qm "<message>" -- ' + names(files) + (then ? "; " + then : "")
    + (note && "\n" + note.trim());
}

// Without this Git reads app/[id].js as a pattern that also fits app/i.js. check-ignore refuses it and reads plain names anyway.
const LITERAL = "--literal-pathspecs";

/** Commits the same files. Anything already staged for other work stays staged.
 *  Returns what to tell the worker. A commit that fails leaves the item closed and says why. */
function commit(root, message, changed, scope, board) {
  const { files, note } = toSave(root, changed, scope, board), fresh = untracked(root, files);
  const run = (command, list) => git(root, LITERAL, ...command, "--", ...list.map(f => path.relative(root, f)));
  const added = fresh.length ? run(["add"], fresh) : { status: 0 }, saved = added.status === 0 ? run(["commit", "-q", "-m", message], files) : added;
  if (saved.status !== 0) return "NOT COMMITTED: " + (saved.stderr || saved.stdout).trim().split("\n")[0] + " The item is closed. Commit its files yourself.";
  // Counted from the commit: a file to save can be the same as in the last one.
  const count = git(root, "show", "--format=", "--name-only", "--no-renames", "-z", "HEAD").stdout.split("\0").filter(Boolean).length;
  return "Committed " + git(root, "rev-parse", "--short", "HEAD").stdout.trim() + " with " + count + " files." + note;
}

/** Every task board file that differs from the last commit, the journal and .ids/ aside (local state), after
 *  the known ones: a rule added to RULES.md or an item added or skipped between items is then
 *  committed with the next item (Study 3b: a dispatcher's RULES.md edit stayed uncommitted). Without
 *  a git program (Codex's sandbox), only the known files. */
function boardChanges(root, taskRoot, known) {
  const rulesFile = path.join(queueDir(taskRoot), "RULES.md"), steerFile = path.join(queueDir(taskRoot), "STEERS");
  const rel = p => path.relative(root, p).replace(/\\/g, "/");
  const mine = known.map(p => path.resolve(p)), state = path.resolve(stateFile(taskRoot)), session = sessionId();
  const rules = fs.existsSync(rulesFile) ? readText(rulesFile) : "";
  const held = new Set([...rules.matchAll(/\bnever commit[ \t]+(?:`([^`\r\n]+)`|([\w./-]+))/gi)]
    .map(m => (m[1] || m[2].replace(/\.$/, "")).toLowerCase()));
  const reserved = p => held.has(rel(p).toLowerCase());
  const split = (own, others) => ({ mine: own.filter(p => !reserved(p)), others: others.filter(p => !reserved(p)),
    reserved: [...own, ...others].filter(reserved) });
  const ownsHold = () => session && holdChangedBy(taskRoot) === session;
  const r = spawnSync("git", ["status", "--porcelain", "-z", "--no-renames", "-uall", "--", rel(taskRoot) || "."], {
    cwd: root, stdio: ["ignore", "pipe", "pipe"], encoding: "utf8", windowsHide: true,
  });
  if (r.error || r.status !== 0) {
    const present = mine.filter(p => fs.existsSync(p));
    if (ownsHold() && stateDiffers(root, state, rel(state))) present.push(state);
    return split(present, []);
  }
  const changed = r.stdout.split("\0").filter(Boolean).map(l => path.resolve(root, l.slice(3))).filter(p => !/[\\/](\.journal\.log$|\.ids[\\/])/.test(p));
  // This session's: this attempt's files (a removed open record included once git tracks it), the
  // session page finish rewrites, RULES.md (the queue session keeps the owner's rules), and every queue
  // unclaimed item this session last changed (changed_by: add, skip, rank). The rest, such as a
  // research session's waiting proposal or another session's record, is named apart (the review saw
  // finish sweep those in; Study 4 then saw lanes leave their own skips and rules uncommitted when
  // every queue file was named apart). A project's rules can still reserve the board page.
  const queueFile = p => path.dirname(p) === path.resolve(queueDir(taskRoot)) && p.endsWith(".md");
  const ours = p => {
    if (p === state) return ownsHold();
    if ([path.resolve(rulesFile), path.resolve(pageFile(taskRoot)), path.resolve(steerFile), path.resolve(laneFile(taskRoot))].includes(p)) return true;
    if (path.dirname(p) === notesDir(taskRoot) && fs.existsSync(p)) return JSON.parse(readText(p)).session === (session || "unknown");
    if (!queueFile(p) || !fs.existsSync(p)) return false;
    const text = readText(p);
    return !field(text, "task") && field(text, "changed_by") === (session || "unknown");
  };
  const own = [...mine.filter(p => fs.existsSync(p) || changed.includes(p)), ...changed.filter(p => !mine.includes(p) && ours(p))];
  return split(own, changed.filter(p => !own.includes(p)));
}

function stateDiffers(root, state, rel) {
  const present = fs.existsSync(state);
  try {
    const head = require(GITREAD).headFiles(root);
    return (present ? blobId(fs.readFileSync(state)) : undefined) !== head.files.get(rel);
  } catch { return present; }
}

module.exports = { blobId, boardChanges, byHand, commit, ignored };
