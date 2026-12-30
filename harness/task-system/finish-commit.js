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
const { BOARD } = require("../checks/baseline.cjs");
const { covers, shellName, sameInShells } = require("./shared-files.js");

const GITREAD = path.join(__dirname, "..", "checks", "gitread.cjs");
const queueDir = taskRoot => path.join(taskRoot, "queue");
const blobId = bytes => crypto.createHash("sha1").update("blob " + bytes.length + "\0").update(bytes).digest("hex");

// Without this Git reads app/[id].js as a pattern that also fits app/i.js. check-ignore refuses it and reads plain names anyway.
const LITERAL = "--literal-pathspecs";
const FROM_INPUT = ["--pathspec-from-file=-", "--pathspec-file-nul"];

/** Runs git with the absolute paths in names on its standard input, where neither their number nor their length matters. */
const gitOn = (root, names, ...args) => spawnSync("git", args, { cwd: root, input: names.map(f => path.relative(root, f).replaceAll(path.sep, "/") + "\0").join(""),
  encoding: "utf8", windowsHide: true, maxBuffer: 256 << 20 });
const git = (root, ...args) => gitOn(root, [], ...args);
const onDisk = f => fs.lstatSync(f, { throwIfNoEntry: false });

/** What a failed git call said. Warnings and hints come first, so they hid the error. */
function reason(r) {
  const lines = ((r.stderr || "") + "\n" + (r.stdout || "")).split(/\r?\n/).map(l => l.trim()).filter(l => l && !/^(warning|hint):/i.test(l));
  const errors = lines.filter(l => /^(fatal|error):/.test(l)), said = (errors.length ? errors : lines.slice(-5)).join(" / ") || r.error?.message
    || "Git gave no reason. A commit hook may have stopped it.";
  return /[.!?]$/.test(said) ? said : said + ".";
}

const inside = (root, f) => /^(?!\.\.([\\/]|$))./.test(path.relative(root, f)) && !path.isAbsolute(path.relative(root, f));

/** Why finish --commit cannot work, asked while the task can still stay open. "" when nothing is known to stop it. */
function blocked(root, message, result) {
  if (!message.trim()) return "--commit needs a message.";
  if (result && !inside(root, path.resolve(result))) return "--commit cannot save a --result outside this repository. Copy it in, or finish without --commit.";
  const unfinished = ["MERGE_HEAD", "CHERRY_PICK_HEAD"].map(ref => git(root, "rev-parse", "-q", "--verify", ref));
  if (unfinished.some(r => r.status === 0)) return "A merge or cherry-pick is unfinished, and until it ends Git cannot commit only this task's files. End it first, or finish without --commit.";
  const failed = [...unfinished, git(root, "var", "GIT_COMMITTER_IDENT")].find(r => r.status !== 0 && r.status !== 1);
  return failed ? "Git cannot commit here: " + reason(failed) + " Fix that, or finish without --commit." : "";
}

/** Files of files that git ignores. Absolute paths in and out. */
function ignored(root, files) {
  const r = gitOn(root, [...new Set(files)].filter(f => inside(root, f)), "check-ignore", "-z", "--stdin");
  return r.status === 0 ? r.stdout.split("\0").filter(Boolean).map(f => path.resolve(root, f)) : [];
}

/** This task's tracked files that differ from the last commit, staged or not, with git status's two letters for each. */
function unsaved(root, scope, board, skip) {
  const listed = covers(root, scope), rows = (git(root, "status", "--porcelain", "-z", "--no-renames", "-uno").stdout || "").split("\0").filter(Boolean);
  const own = f => board.includes(path.resolve(root, f)) || !BOARD.test(f) && listed(f) && !skip(f);
  return new Map(rows.filter(l => own(l.slice(3))).map(l => [path.resolve(root, l.slice(3)), l.slice(0, 2)]));
}
const some = names => names.slice(0, 5).join(", ") + (names.length > 5 ? " and " + (names.length - 5) + " more" : "") + ".";
const stillUnsaved = (root, files) => !files.length ? "" : "\nNOT SAVED: " + some(files.map(f => path.relative(root, f).replaceAll(path.sep, "/")))
  + " Run git status and commit what you mean to keep. A file removed only from Git, or renamed only in letter case, needs git commit -m \"<message>\" without file names. That also commits everything else that is staged.";

/** What to commit: the changed files the record lists and board, as absolute paths. hidden are those git ignores. left are those
 *  a commit that names files cannot save: removed from Git but still on disk, or out of its reach, as in a nested repository.
 *  note names the changed files not listed. */
function toSave(root, changed, scope, board, skip) {
  const listed = changed.filter(covers(root, scope));
  const states = [...unsaved(root, scope, board, skip)], added = new Set(states.filter(([, state]) => state[0] === "A").map(([f]) => f.toLowerCase()));
  const staged = states.filter(([f, state]) => state[0] === "D" && onDisk(f)?.isDirectory() === false).map(([f]) => f);
  // After git mv Foo.js foo.js on Windows the old name still opens the file, and Git refuses the new name alone.
  const recased = staged.filter(f => added.has(f.toLowerCase()));
  // Naming any other removed file would track it again.
  const dropped = new Set(staged.filter(f => !recased.includes(f)));
  const wanted = [...new Set([...listed.map(f => path.resolve(root, f)), ...board, ...recased])];
  // An ignored file is in no list of changes, so a listed one is looked up by name.
  const named = scope.filter(f => !/[*?]/.test(f)).map(f => path.resolve(root, f));
  const hidden = new Set(ignored(root, [...wanted, ...named]).filter(f => onDisk(f) && !dropped.has(f)));
  const tracked = new Set(trackedFiles(root).map(f => f.toLowerCase()));
  const beyond = tracked.size ? named.filter(f => onDisk(f)?.isFile() && !tracked.has(f.toLowerCase()) && !wanted.includes(f) && !hidden.has(f)) : [];
  const others = changed.filter(f => !wanted.includes(path.resolve(root, f)));
  return { files: wanted.filter(f => !hidden.has(f) && !dropped.has(f)), hidden: [...hidden], left: [...new Set([...staged, ...beyond])],
    note: others.length ? " Left out, because the record does not list them: " + some(others) : "" };
}

const trackedFiles = root => (git(root, "ls-files", "-z").stdout || "").split("\0").filter(Boolean).map(f => path.resolve(root, f));

/** Files of files that git add must name first. The commit alone saves changes, deletions and renames of the rest,
 *  and git add fails on a file already removed with git rm. Without a git program, every file that exists. */
function untracked(root, files) {
  const known = new Set(trackedFiles(root));
  return files.filter(f => !known.has(f) && onDisk(f));
}

/** One command that saves the same files, for a worker that did not use --commit. It works in Bash and PowerShell.
 *  The commit names the files too, or it would take whatever another session has staged. */
function byHand(root, changed, scope, board, skip, then) {
  const { files, left, note } = toSave(root, changed, scope, board, skip), shown = f => path.relative(process.cwd(), f).replaceAll(path.sep, "/");
  const plain = files.filter(f => sameInShells(shown(f))), odd = files.filter(f => !plain.includes(f)), fresh = untracked(root, plain);
  const names = list => list.map(f => shellName(shown(f))).join(" "), git = "git " + (/[[*?\]]/.test(names(plain)) ? LITERAL + " " : "");
  const command = (fresh.length ? git + "add -- " + names(fresh) + "; " : "") + git + 'commit -qm "<message>" -- ' + names(plain) + (then ? "; " + then : "");
  // Git Bash on Windows cuts a command short after about 8,180 characters.
  const advice = !plain.length ? "Nothing to commit by name." : command.length < 8000 ? "Commit the work and its records:  " + command
    : "Commit the work and its records in parts: " + plain.length + " names are too many for one command. Name the files of each part in git add -- and in git commit -m \"<message>\" --. The record lists them.";
  return advice + (odd.length ? "\nNOT SAVED by that: " + some(odd.map(shown)) + " Bash and PowerShell cannot quote such a name the same way. Commit it yourself, quoted for your shell." : "")
    + stillUnsaved(root, left) + (note && "\n" + note.trim());
}

/** Commits the same files. Anything already staged for other work stays staged.
 *  Returns what to tell the worker. A commit that fails leaves the task closed and says why. */
function commit(root, message, ...work) {
  const { files, left, note } = toSave(root, ...work), fresh = untracked(root, files);
  // Without a name Git would commit everything staged, whoever staged it.
  if (!files.length) return "NOT COMMITTED: there is nothing to commit by name." + stillUnsaved(root, left) + note;
  const added = fresh.length ? gitOn(root, fresh, LITERAL, "add", ...FROM_INPUT) : { status: 0 };
  const saved = added.status === 0 ? gitOn(root, files, LITERAL, "commit", "-q", "-m", message, ...FROM_INPUT) : added;
  if (saved.status !== 0) return "NOT COMMITTED: " + reason(saved) + " The task is closed. Commit its files yourself once that is fixed.\n" + byHand(root, ...work);
  // Counted from the commit: a file to save can be the same as in the last one.
  const count = git(root, "show", "--format=", "--name-only", "--no-renames", "-z", "HEAD").stdout.split("\0").filter(Boolean).length;
  return "Committed " + git(root, "rev-parse", "--short", "HEAD").stdout.trim() + " with " + count + " files." + note + stillUnsaved(root, [...new Set([...unsaved(root, ...work.slice(1)).keys(), ...left])]);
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

module.exports = { blobId, blocked, boardChanges, byHand, commit, toSave };
