"use strict";
// Which open tasks of other sessions already list a path. A file belongs to one session at a time.
// Callers hold the board's "files" lock from conflict() until the record is written.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { readText, filesOf, ownerOf, openTasks, sessionActivity, repoTop } = require("./lean-board.js");
const { load } = require("../checks/baseline.cjs");
const { fromShell, fromTop, outside } = require("./repository-file.js");

const rootOf = taskRoot => repoTop(taskRoot) || path.dirname(taskRoot);

/** A listed path seen from the repository's top folder. A pattern keeps its text from the first wildcard on. */
function place(root, listed, base = root) {
  const full = path.resolve(base, fromShell(listed)), wild = full.search(/[^\\/]*[*?]/), at = wild < 0 ? full.length : wild;
  return [fromTop(root, full.slice(0, at)), full.slice(at).replace(/\\/g, "/")].filter(Boolean).join("/") || ".";
}

/** A listed path as the record keeps it, which is how the write hook names files. A path that leaves the repository
 *  from its top folder may have been typed in a subfolder. Any other path outside the repository stays as typed. */
function recorded(root, listed) {
  const inside = [root, process.cwd()].map(base => place(root, listed, base)).find(found => !outside(found));
  return inside ? inside + (/[\\/]$/.test(listed) && !inside.endsWith("**") ? "/" : "") : listed;
}

// Each way to read a pattern's **/ parts: as no folder, or as one or more whole folders.
function depths(name) {
  const at = name.lastIndexOf("**/");
  return at < 0 ? [name] : depths(name.slice(0, at)).flatMap(head => [head + name.slice(at + 3), head + name.slice(at)]);
}

/** What a listed path can stand for: a file, the files in a folder, or both. A path that does not exist yet can be
 *  both, unless its name has an extension, which marks a file. */
function readings(root, listed, name) {
  const inside = name + "/**";
  if (/[\\/]$/.test(listed)) return [inside];
  if (/[*?]/.test(listed)) return [name];
  try {
    const found = fs.statSync(path.join(root, name), { throwIfNoEntry: false });
    if (found) return [found.isDirectory() ? inside : name];
    if (/[^./]\.[^./]+$/.test(name)) return [name];
  } catch { /* Unreadable, so it can be either. */ }
  return [name, inside];
}

/** The patterns one listed path covers. Older records can hold absolute paths. */
function patterns(root, listed) {
  const name = place(root, listed);
  return name === "." ? ["**"] : readings(root, listed, name).flatMap(reading => depths(reading.toLowerCase()));
}

const takes = (part, char) => part === "**" || part === char || (/^[*?]$/.test(part) && char !== "/");

/** Whether some path fits both patterns. As in globMatch, ** spans folders and * stays in one. */
function meet(one, two) {
  const [a, b] = [one, two].map(pattern => pattern.match(/\*\*|[^]/g));
  const tried = new Set();
  const from = (i, j) => {
    const at = i + " " + j;
    if (tried.has(at)) return false;
    tried.add(at);
    if (i === a.length && j === b.length) return true;
    const wildA = a[i]?.startsWith("*"), wildB = b[j]?.startsWith("*");
    if ((wildA && from(i + 1, j)) || (wildB && from(i, j + 1))) return true;
    if (i === a.length || j === b.length || (wildA && wildB)) return false;
    if (!takes(a[i], b[j]) && !takes(b[j], a[i])) return false;
    return from(wildA ? i : i + 1, wildB ? j : j + 1);
  };
  return from(0, 0);
}

/** A test for the typed paths, files or folders, that share a file with the `listed` ones. */
function overlaps(root, listed) {
  const held = listed.flatMap(name => patterns(root, name));
  return file => {
    const wanted = patterns(root, file);
    return held.some(a => wanted.some(b => meet(a, b)));
  };
}

/** How closely `listed` names a file: the characters its closest path spells out, or -1 when none covers it. A plain name beats a pattern. */
function closeness(root, listed) {
  const held = listed.flatMap(name => patterns(root, name).map(pattern => ({ pattern, spelled: pattern.replace(/[*?]/g, "").length - (/[*?]/.test(name + pattern) ? 0.5 : 0) })));
  return file => {
    const name = place(root, file).toLowerCase();
    return Math.max(-1, ...held.filter(({ pattern }) => meet(pattern, name)).map(({ spelled }) => spelled));
  };
}

/** A test for the files that the `listed` paths cover. */
function covers(root, listed) {
  const near = closeness(root, listed);
  return file => near(file) > -1;
}

// PowerShell also ends a quoted name at a curly quote.
const SINGLE = /['\u2018-\u201b]/;
/** A path for a printed command. Without quotes the shell splits it at a space and fills in $id. PowerShell splits -d.js at the dot. */
function shellName(name) {
  if (name.startsWith("-")) name = "./" + name;
  if (/^[\w./-]+$/.test(name)) return name;
  return SINGLE.test(name) ? '"' + name + '"' : "'" + name + "'";
}
/** Whether shellName gives a name that Bash and PowerShell both read back unchanged. */
const sameInShells = name => !(SINGLE.test(name) && /[$`"\u201c-\u201e]/.test(name));

/** [old, new] for each listed file Git sees as renamed since `commit`, staged or not. */
function renames(root, commit, listed) {
  // Git refuses the whole question when one path lies outside the repository.
  const named = listed.map(name => place(root, name).replace(/^\.$/, "**")).filter(name => !outside(name));
  const specs = [...new Set(named.map(name => ":(glob,icase)" + name.replace(/[[\]]/g, "\\$&")))];
  const git = (args, env) => {
    const run = spawnSync("git", args, { cwd: root, env: { ...process.env, ...env }, encoding: "utf8", windowsHide: true });
    return run.status === 0 ? run.stdout.split("\0").filter(Boolean) : [];
  };
  if (!git(["diff", "--name-only", "--no-renames", "--diff-filter=D", "-z", commit, "--", ...specs]).length) return [];
  // Git compares only files its index names. A scratch index leaves the user's staged work alone.
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "claims-")), env = { GIT_INDEX_FILE: path.join(scratch, "index") };
  try {
    git(["read-tree", commit], env);
    for (const spec of specs) git(["add", "--intent-to-add", "--", spec], env);
    const out = git(["diff", "--name-status", "--find-renames", "--diff-filter=R", "-z", commit, "--", ...specs], env);
    return out.flatMap((part, i) => (i % 3 ? [] : [[out[i + 1], out[i + 2]]]));
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
}

/** The paths in `files` that `task` also lists, by any spelling or under a renamed path. */
function sharedWith(root, task, files) {
  const listed = filesOf(task.text), theirs = covers(root, listed), ours = covers(root, files);
  const direct = files.filter(overlaps(root, listed));
  if (direct.length) return direct;
  return renames(root, load(root, task.id)?.commit || "HEAD", [...listed, ...files])
    .filter(([was, now]) => (theirs(was) && ours(now)) || (theirs(now) && ours(was)))
    .map(([was, now]) => now + " (renamed from " + was + ")");
}

/** Whether --share names a task. */
const agreed = (share, id) => (share?.match(/\d+/g) || []).map(Number).includes(Number(id));

/** Each open task of another session that lists one of `files`, with those files. A missing session id
 *  equals only another missing one: owns() accepts it for any session, which would let two share a file.
 *  `moving` names tasks this session is adopting. */
function holders(taskRoot, session, files, moving = []) {
  return openTasks(taskRoot).filter(task => ownerOf(task.text) !== session && !moving.includes(task.id))
    .map(task => ({ id: task.id, owner: ownerOf(task.text), files: sharedWith(rootOf(taskRoot), task, files) }))
    .filter(held => held.files.length);
}

/** Why `session` may not claim `files`, or "". `share` names the tasks the owner agreed may share them. */
function conflict(taskRoot, session, files, share, moving = []) {
  const refused = holders(taskRoot, session, files, moving).filter(held => !agreed(share, held.id));
  if (!refused.length) return "";
  const activity = sessionActivity(taskRoot);
  const lines = refused.map(({ id, owner, files: names }) => "Open task " + id + " in another session already lists " + names.join(", ")
    + (owner ? ". Session " + owner + " (" + (activity.has(owner) ? "last recorded activity: " + activity.get(owner) : "no recorded activity") + ")."
      : ". Its record names no session."));
  // One command per session: a joint one would also move the task of a session that is still working.
  const sessionOf = held => held.owner || "of task " + held.id;
  const ended = [...new Set(refused.map(sessionOf))].map(session => "If the user says the session " + session + " has ended, run task.js adopt "
    + [...moving, ...refused.filter(held => sessionOf(held) === session).map(held => held.id)].join(" ") + ".");
  return [...lines, "No file was claimed. Ask the user which goes first.", ...ended,
    "If the user agrees that both may edit, add --share " + refused.map(held => held.id).join(",") + "."].join("\n");
}

/** Keeps the owner's decision to share in the record that relied on it. */
function recordShare(taskRoot, session, files, record) {
  const lines = holders(taskRoot, session, files).map(held => "shared_with: task " + held.id + ", " + held.files.join(", ") + " (owner agreed)\n");
  fs.writeFileSync(record, readText(record).replace(/^status:/m, () => lines.join("") + "status:"));
}

/** Tasks of one session may share a file, so the overlap is only named. */
function sameSessionNote(taskRoot, id, session, files) {
  return openTasks(taskRoot).filter(task => task.id !== id && ownerOf(task.text) === session).flatMap(task => {
    const names = files.filter(overlaps(rootOf(taskRoot), filesOf(task.text)));
    return names.length ? ["Note: open task " + task.id + " in this session also lists " + names.join(", ") + ". Agree which task edits the shared files first."] : [];
  }).join("\n");
}

module.exports = { recorded, covers, closeness, shellName, sameInShells, agreed, conflict, recordShare, sameSessionNote };
