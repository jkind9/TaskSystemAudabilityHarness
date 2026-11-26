"use strict";
// A queue of work items, one file per item in task_list/queue/<id>.md, so a session asks for the next
// ready item instead of reading a long queue document, and parallel sessions never edit one file.
//   queue add "<title>" --id <id> [--waits-on a,b,owner: <reason>] [--adopt-if "<rule>"] [--goal ..] [--plan ..] [--rank n] [--proposed]
//   queue                    lists every item with its status and verdict (for the owner)
//   queue skip <id> "<why>"  takes an item off the queue without running it, or rejects a proposal
//   queue rank <id> <n>      accepts a proposal, or moves a queued item; the lowest rank runs first
//   queue steer "<owner's words>" --change "<what changed>"   one dated line under Owner steers in GOAL.md
//   queue page               rewrites task_list/SESSION.md
//   next [<id>] [--brief]    prints the first ready item (or the ready item named) and the two commands that
//                            run it, or why none is ready; --brief prints it as a whole brief for a fresh
//                            worker (one subagent per item)
// begin --from <id> takes an item (lean.js); finish --verdict closes it and appends one row to
// task_list/results.jsonl, written from the results file rather than typed by the model.
// An item waits on other items until they are done, and on the owner ("owner: <reason>") until the
// owner removes that entry. Status: queued, then taken (by a task), then done or skipped. An item added
// with --proposed (by another session, such as a research session working beside the queue session)
// waits as proposed until the queue session accepts it with queue rank or rejects it with queue skip,
// so the session that runs the queue keeps deciding what runs and in what order.
// task_list/queue/GOAL.md holds the owner's end goal (project goal, session target, what done looks
// like, and each steer the owner gave); no item starts until it is written (queue-check.js).
// task_list/queue/NOTES.md holds the lane's own notes, shown on the live page; it is not a queue item.
// task_list/queue/RULES.md holds the owner's standing rules. Every brief, the live page and the note
// after a compaction carry both as text, so what the owner said in conversation survives compaction
// and reaches every worker. task_list/SESSION.md, the live session page, is rewritten from the item
// files, GOAL.md and results.jsonl, so it never drifts from them. A board may be docs/tasks/ instead.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { spawnSync } = require("child_process");
const { readText, section, replaceSection, frontOf, field, sessionId, openIn, repoTop } = require("./lean-board.js");
const pageStore = require("./session-page.js");
const { goalFile, goalText, goalGaps, deadEnds, GOAL_TEMPLATE, PARTS } = require("./queue-check.js");
const { STALE_MS, claimOf, withLock, withBoardLock, claim, release, laneFile, laneId, lanes, joinLane } = require("./queue-claim.js");
const { planned, plan: setPlanned, start: setRunning, notice, stateFile, changesFile, logChange } = require("./queue-state.js");
const page = require("./queue-page.js");
const { notesText, ownerSteers, sentences } = page;

const VERDICTS = ["adopted", "not-adopted", "measured", "inconclusive", "failed"];
const TASK = 'node "$HOME/.claude/task-system/task.js"';
const FINISH = TASK + ' finish --checked "<command> -> <result>" --verdict <' + VERDICTS.join("|") + '> --result <results file it wrote> --summary "<two or three plain sentences: what ran, what it found, what changes>" --left "<short points separated by ;, or none>"';
const finishItem = id => FINISH + " --item " + id;
const queueDir = taskRoot => path.join(taskRoot, "queue");
const rulesFile = taskRoot => path.join(queueDir(taskRoot), "RULES.md");
/** The lane's own notes (where it stands, timings, run order, problems), in full on the page. */
const notesFile = taskRoot => path.join(queueDir(taskRoot), "NOTES.md");
const pageFile = taskRoot => path.join(taskRoot, "SESSION.md");
/** The board folder as named from the repository top (locate.js finds task_list/ or docs/tasks/). */
const boardName = taskRoot => (/[\\/]docs[\\/]tasks$/.test(taskRoot) ? "docs/tasks" : "task_list");
const local = iso => new Date(iso).toLocaleString("sv-SE").slice(0, 16);
function rows(taskRoot) {
  try { return fs.readFileSync(path.join(taskRoot, "results.jsonl"), "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l)); }
  catch (e) { if (e.code === "ENOENT") return []; throw e; }
}

function die(msg) { process.stderr.write(String(msg).replace(/\n?$/, "\n")); process.exit(1); }
function say(msg) { process.stdout.write(String(msg).replace(/\n?$/, "\n")); }

/** Every item, in rank order (then id), with its parsed fields. */
function items(taskRoot) {
  const dir = queueDir(taskRoot);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => f.endsWith(".md") && !["RULES.md", "GOAL.md", "NOTES.md"].includes(f)).map(f => {
    const text = readText(path.join(dir, f));
    const waits = field(text, "waits_on").split(",").map(s => s.trim()).filter(Boolean);
    const deps = waits.filter(w => !/^owner\b/i.test(w)).map(w => w.split(":").map(s => s.trim()));
    return {
      id: field(text, "id") || f.replace(/\.md$/, ""), path: path.join(dir, f), text, title: field(text, "title"),
      status: field(text, "status") || "queued", rank: Number(field(text, "rank")) || 0, task: field(text, "task"),
      verdict: field(text, "verdict"), adoptIf: field(text, "adopt_if"), why: field(text, "why"), cost: field(text, "cost"), laneTag: field(text, "lane"),
      owner: waits.filter(w => /^owner\b/i.test(w)).map(w => w.replace(/^owner:?\s*/i, "")),
      after: deps.map(d => d[0]), needs: Object.fromEntries(deps.map(([id, need]) => [id.toLowerCase(), need || "done"])),
    };
  }).sort((x, y) => x.rank - y.rank || x.id.localeCompare(y.id, undefined, { numeric: true }));
}
const find = (taskRoot, id) => items(taskRoot).find(i => i.id.toLowerCase() === String(id).toLowerCase());

/** Why an item cannot start yet, or "" when it is ready. */
function blocker(item, all) {
  if (item.status === "proposed") return "proposed: accept it with task.js queue rank " + item.id + " <n>, or reject it with task.js queue skip " + item.id + ' "<why>"';
  if (item.status !== "queued") return item.status + (item.task ? " by task " + item.task : "");
  const held = claimOf(path.dirname(path.dirname(item.path)), item.id);
  if (held && !held.abandoned) return "claimed by task " + (held.task || "?") + (held.at ? " at " + local(held.at) : "")
    + (held.recorded ? ", which finishes it (task.js adopt " + held.task + " if its session ended)" : ", whose record is not written; the claim lapses " + STALE_MS / 60000 + " minutes after it was made if that begin stopped");
  if (item.owner.length) return "waits on the owner: " + item.owner.join("; ");
  const dep = id => all.find(i => i.id.toLowerCase() === id.toLowerCase()), need = id => item.needs[id.toLowerCase()];
  const pending = item.after.filter(id => !met(dep(id), need(id)));
  return pending.length ? "waits on " + pending.map(id => {
    const unpublished = dep(id)?.status === "done" ? published(dep(id)).why : "";
    if (need(id) === "done") return id + (unpublished ? " (" + unpublished + ")" : "");
    const why = dep(id)?.status === "done" && !never(dep(id), need(id)) ? unpublished || proof(dep(id)).why : "";
    return id + " (needs " + (need(id) === "result" ? "a result" : "adopted") + (why ? ": " + why : "") + ")";
  }).join(", ") : "";
}

/** Whether a dependency is met. "done" (a plain id) is met by any finished item, failed included, so
 *  an item can run after a failure (Study 3's E7 after E3). "result" needs a verdict other than failed,
 *  "adopted" an adopted verdict, and both the results file committed as finish recorded it (proof). */
const met = (dep, need = "done") => dep?.status === "done" && !never(dep, need) && !published(dep).why && (need === "done" || !proof(dep).why);

/** Why a finished item can never meet a need, or "": the wrong verdict, or a results file that is
 *  missing or changed since finish (waiting will not bring it back). */
function never(dep, need) {
  if (need === "done") return "";
  if (need === "adopted" && dep.verdict !== "adopted") return dep.id + " finished " + (dep.verdict || "without a verdict");
  if (need === "result" && dep.verdict === "failed") return dep.id + " failed";
  const p = proof(dep);
  return p.pending ? "" : p.why;
}

const GITREAD = path.join(__dirname, "..", "checks", "gitread.cjs");
const sha256 = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
const blobId = bytes => crypto.createHash("sha1").update("blob " + bytes.length + "\0").update(bytes).digest("hex");
const heads = new Map();  // the last commit, read once per command: null without a git folder or a commit
const headOf = root => {
  if (!heads.has(root)) { try { heads.set(root, require(GITREAD).headFiles(root)); } catch { heads.set(root, null); } }
  return heads.get(root);
};
const seen = new Map();  // per command: git check-ignore answers, tracked boards, done-record names
const once = (key, make) => { if (!seen.has(key)) seen.set(key, make()); return seen.get(key); };
/** Whether git ignores `rel`; null when git cannot start (Codex's sandbox). */
const ignored = (root, rel) => once("ignored\0" + root + "\0" + rel, () => {
  const r = spawnSync("git", ["check-ignore", "-q", "--", rel], { cwd: root, windowsHide: true });
  return r.error ? null : r.status === 0;
});

/** Why a finished item is not yet published in the last commit, or "". A dependent starts only once the
 *  commit holds the item file marked done, its results row for its task and that task's done record:
 *  the audit saw a dependent start while all three were uncommitted. A file git ignores counts as it is
 *  on disk. A board with nothing committed yet, or without git, keeps the board on disk as its record. */
function published(dep) {
  const taskRoot = path.dirname(path.dirname(dep.path)), root = repoTop(taskRoot), head = headOf(root);
  const rel = p => path.relative(root, p).replace(/\\/g, "/"), board = rel(taskRoot), itemFile = rel(dep.path);
  const tracked = head && ignored(root, itemFile) !== null && once("tracked\0" + root + "\0" + board, () => [...head.files.keys()].some(p => p.startsWith(board + "/")));
  if (!tracked) return { why: "" };
  const holds = (file, test) => ignored(root, file) || (head.files.has(file) && test(head.read(file)));
  const left = [];
  if (!holds(itemFile, text => field(text, "status") === "done")) left.push(itemFile);
  if (dep.task) {
    const rowsFile = board + "/results.jsonl";
    const hasRow = text => text.split("\n").some(l => { try { const r = JSON.parse(l); return r.item === dep.id && String(r.task) === dep.task; } catch { return false; } });
    if (!holds(rowsFile, hasRow)) left.push(rowsFile);
    const records = once("done\0" + taskRoot, () => { try { return fs.readdirSync(path.join(taskRoot, "done")); } catch { return []; } });
    const record = records.find(f => f.startsWith(dep.task + "_"));
    if (record && !holds(board + "/done/" + record, () => true)) left.push(board + "/done/" + record);
  }
  return { why: left.length ? "finished, not committed yet: " + left.join(", ") : "" };
}

/** Whether a finished item's results file is saved: why "" when the last commit holds it exactly as
 *  finish recorded it (a file git ignores: unchanged on disk). Otherwise why not, with pending true
 *  when committing the file as it stands would do. The audit removed and replaced results files
 *  after finish, and the dependent still started. */
function proof(dep) {
  const taskRoot = path.dirname(path.dirname(dep.path)), root = repoTop(taskRoot);
  const r = rows(taskRoot).filter(x => x.item === dep.id).pop()?.result;
  if (!r) return { why: dep.id + " recorded no results file" };
  const file = path.join(root, r.path), bytes = fs.existsSync(file) ? fs.readFileSync(file) : null;
  if (!r.blob) return { why: !bytes ? r.path + " is missing" : sha256(bytes) === r.sha256 ? "" : r.path + " changed since finish" };
  if (headOf(root)?.files.get(r.path) === r.blob) return { why: "" };
  // The blob git would store: the bytes as they are, or with CRLF turned into LF (core.autocrlf).
  const asIs = bytes && [bytes, Buffer.from(bytes.toString("latin1").replace(/\r\n/g, "\n"), "latin1")].some(b => blobId(b) === r.blob);
  return asIs ? { why: r.path + " is not committed yet", pending: true } : { why: r.path + (bytes ? " changed since finish" : " is missing") };
}

/** The id git gives `file` once committed (git hash-object applies the line-ending rules), or null
 *  when git ignores the file or cannot start: then the row's SHA-256 of the working file is the check. */
function blobFor(root, file) {
  const git = (...args) => spawnSync("git", args, { cwd: root, encoding: "utf8", windowsHide: true });
  const rel = path.relative(root, file);
  if (git("check-ignore", "-q", "--", rel).status !== 1) return null;
  const r = git("hash-object", "--", rel);
  return r.status === 0 ? r.stdout.trim() : null;
}
const NEEDS = ["done", "result", "adopted"];

/** Why no item may start: the owner's end goal is not written, or a dependency is a planning mistake
 *  (an unknown id or a cycle). "" when items may start. */
function cannotStart(taskRoot, all) {
  const gaps = goalGaps(taskRoot), { broken } = deadEnds(all, never);
  return [
    ...(notice(taskRoot) ? [notice(taskRoot)] : []),
    ...(gaps.length ? ["No item starts until the owner's end goal is written. " + boardName(taskRoot) + "/queue/GOAL.md needs: " + gaps.join(", ")
      + ". Write it from the owner's words in this form, then run task.js next again:\n\n" + GOAL_TEMPLATE] : []),
    ...(broken.length ? [fixDeps(taskRoot, broken)] : []),
  ].join("\n\n");
}
const fixDeps = (taskRoot, problems) => "These dependencies can never be met: " + problems.join("; ") + ". Correct the waits_on line in "
  + boardName(taskRoot) + '/queue/<id>.md, or skip the item with task.js queue skip <id> "<why>". Then run task.js next again.';

/** Every decision and open question finished items left (finish --left), newest first. */
const decisionLines = all => all.filter(r => r.left && !/^none\.?$/i.test(r.left.trim())).reverse()
  .map(r => "- " + (r.item ? r.item + " (task " + r.task + ")" : "task " + r.task) + ": " + r.left.replace(/\s+/g, " "));
/** GOAL.md without its title line, for the page and briefs. */
function itemDirections(all) { return all.flatMap(i => section(i.text, "Owner directions").split("\n").filter(Boolean)).sort(); }
function goalBody(taskRoot, all = items(taskRoot)) {
  const goal = goalText(taskRoot).replace(/^# .*\n+/, "").trim(), directions = itemDirections(all);
  return [goal, ...(directions.length ? ["## Directions recorded with queue changes\n\n" + directions.join("\n")] : [])].filter(Boolean).join("\n\n");
}
function recordDirection(text, words, change) {
  if (!words) return text;
  const line = ", owner: " + JSON.stringify(words) + ". Changed: " + change;
  const before = section(text, "Owner directions");
  if (before.split("\n").at(-1)?.endsWith(line)) return text;
  return replaceSection(text, "Owner directions", [before, "- " + new Date().toISOString() + line].filter(Boolean).join("\n"));
}
/** The owner's goal for a brief: the three goal sections and every steer. Other sections of GOAL.md (notes
 *  folded in by hand, say) stay on the page and out of every helper's context. */
const goalForBrief = taskRoot => { const text = goalBody(taskRoot); return [...PARTS, "Owner steers", ...(section(text, "Directions recorded with queue changes") ? ["Directions recorded with queue changes"] : [])].map(p => "## " + p + "\n\n" + section(text, p)).join("\n\n"); };

/** Rewrites an item's fields under its lock, from the file as it is now, so no other command's change
 *  is lost. `fields` is an object, or a function of the current text returning one (null: no write). */
function setFields(item, fields, words, change) {
  return withLock(path.dirname(path.dirname(item.path)), item.id, () => {
    let text = readText(item.path);
    const set = typeof fields === "function" ? fields(text) : fields;
    if (!set) return null;
    for (const [name, value] of Object.entries(set)) {
      const line = name + ": " + value;
      text = new RegExp("^" + name + ":.*$", "m").test(frontOf(text)) ? text.replace(new RegExp("^" + name + ":.*$", "m"), line) : text.replace(/^---\n/, "---\n" + line + "\n");
    }
    fs.writeFileSync(item.path, recordDirection(text, words, change));
    return set;
  });
}
/** Only a lane may decide a proposal once the queue has one (LANE); before, the owner is building it. */
function laneOnly(taskRoot, item, verb) {
  const all = lanes(taskRoot), me = laneId();
  if (item.status === "proposed" && all.length && me && !all.includes(me)) die("only a session running this queue (" + boardName(taskRoot) + "/queue/LANE: " + all.join(", ") + ") " + verb + " proposals. Nothing was changed. If the owner says this session runs the queue now, run task.js queue lane first.");
}

function add(a, { taskRoot }) {
  const title = a._[1];
  if (!title || !a.id) die('usage:  task.js queue add "<title>" --id <id> [--waits-on a,b,owner: <reason>] [--adopt-if "<rule>"] [--goal "<text>"] [--plan "<text>"] [--rank <n>] [--why "<reason>"] [--cost "<estimate>"] [--lane "<where>"] [--proposed]');
  if (!/^[0-9A-Za-z][0-9A-Za-z._-]*$/.test(a.id)) die("--id may hold letters, digits, dots, dashes and underscores only.");
  if (find(taskRoot, a.id)) die("item " + a.id + " is already in the queue. Nothing was changed.");
  const odd = String(a["waits-on"] || "").split(",").map(s => s.trim()).filter(w => w && !/^owner\b/i.test(w) && w.includes(":") && !NEEDS.includes(w.split(":")[1].trim()));
  if (odd.length) die("--waits-on " + odd.join(", ") + ": after the colon put result (a results file, not failed) or adopted; a plain id waits for the item to finish. Nothing was changed.");
  const all = items(taskRoot);
  const rank = a.rank || String(all.length ? Math.max(...all.map(i => i.rank)) + 1 : 1);
  const front = ["id: " + a.id, "title: " + title, "status: " + (a.proposed ? "proposed" : "queued"), "rank: " + rank, "waits_on: " + (a["waits-on"] || ""), "adopt_if: " + (a["adopt-if"] || ""),
    ...["why", "cost", "lane"].filter(k => a[k]).map(k => k + ": " + String(a[k]).replace(/\s+/g, " ")),
    ...(a.proposed ? ["proposed_by: " + (sessionId() || "unknown")] : []), "changed_by: " + (sessionId() || "unknown")];
  fs.mkdirSync(queueDir(taskRoot), { recursive: true });
  fs.writeFileSync(path.join(queueDir(taskRoot), a.id + ".md"), recordDirection("---\n" + front.join("\n") + "\n---\n# " + title + "\n\n## Goal\n\n" + (a.goal || title) + "\n\n## Plan\n\n" + (a.plan || "1. " + title) + "\n", a.steer, "Queued " + a.id), { flag: "wx" });
  // The session that builds the queue runs it, so only it decides proposals (a research session
  // could accept another's proposal while the queue was being planned).
  if (!a.proposed) joinLane(taskRoot);
  logChange(taskRoot, (a.proposed ? "proposed " : "added ") + a.id + " \"" + title + "\" at rank " + rank + (a.why ? ": " + a.why : ""));
  writePage(taskRoot);
  say(a.proposed ? "Proposed " + a.id + ": " + title + ". It runs only once the queue session accepts it (task.js queue rank " + a.id + " <n>); it may reject it (task.js queue skip)."
    : "Queued " + a.id + " at rank " + rank + ": " + title);
}

/** queue skip: a queued or proposed item is skipped, even while a begin is claiming it (that begin
 *  then gives it up). A running item keeps running but carries the owner's cancellation, which next,
 *  the page and the stop gate show to the task holding it. */
function skip(a, { taskRoot }) {
  const [, id, ...words] = a._;
  const item = id && find(taskRoot, id), why = words.join(" ");
  if (!item || !why) die('usage:  task.js queue skip <id> "<why>"   (an item that is queued, proposed or running)');
  laneOnly(taskRoot, item, "rejects");
  let was = "", holder = "";
  setFields(item, text => {
    was = field(text, "status") || "queued";
    holder = field(text, "task");
    if (["queued", "proposed"].includes(was)) return { status: "skipped", skipped_because: why, changed_by: sessionId() || "unknown" };
    if (was === "taken") return { cancelled: why + " (" + local(new Date().toISOString()) + ")", changed_by: sessionId() || "unknown" };
    die("item " + item.id + " is " + was + ", so it cannot be skipped. Nothing was changed.");
  }, a.steer, "Stop " + item.id + ": " + why);
  logChange(taskRoot, (was === "taken" ? "owner cancelled running " : was === "proposed" ? "rejected " : "skipped ") + item.id + ": " + why);
  writePage(taskRoot);
  say(was === "taken" ? "Item " + item.id + " is running in task " + holder + ", so it was not skipped: the cancellation is recorded on it, and that task is told at its next task.js next and when it tries to stop."
    : "Skipped " + item.id + ": " + why);
}
/** The owner's cancellation of the item a task record holds, as an instruction, or "". */
function cancelNote(taskRoot, record) {
  const item = find(taskRoot, field(record, "item")), why = item && field(item.text, "cancelled");
  return why ? "The owner cancelled item " + item.id + ": " + why + ". Stop its job and finish it: --verdict inconclusive with the reason in --summary, or the verdict of what was measured." : "";
}

/** queue rank: the queue session accepts a proposal or moves an item. Ranks need not be whole numbers,
 *  so 2.5 puts an item between ranks 2 and 3, and 0 runs it before every item ranked 1 or more. */
function rank(a, { taskRoot }) {
  const [, id, n] = a._;
  const item = id && find(taskRoot, id);
  if (!item || !/^-?\d+(\.\d+)?$/.test(n || "")) die("usage:  task.js queue rank <id> <n>   (accepts a proposed item or moves a queued one; the lowest rank runs first)");
  if (!["queued", "proposed"].includes(item.status)) die("item " + item.id + " is " + item.status + ", so it cannot be ranked. Nothing was changed.");
  if (item.status === "proposed" && field(item.text, "proposed_by") === sessionId()) die("this session proposed " + item.id + "; the queue session decides whether it runs. Nothing was changed.");
  laneOnly(taskRoot, item, "accepts");
  setFields(item, text => {
    if (!["queued", "proposed"].includes(field(text, "status"))) die("item " + item.id + " is " + field(text, "status") + ", so it cannot be ranked. Nothing was changed.");
    return { status: "queued", rank: n, changed_by: sessionId() || "unknown" };
  }, a.steer, "Rank " + item.id + " at " + n);
  logChange(taskRoot, (item.status === "proposed" ? "accepted " : "moved ") + item.id + " to rank " + n);
  writePage(taskRoot);
  const order = items(taskRoot).filter(i => i.status === "queued").map(i => i.id);
  say((item.status === "proposed" ? "Accepted " : "Moved ") + item.id + " to rank " + n + ". Queued items in run order: " + order.join(", ") + ".");
}

/** queue plan: the owner is reviewing the plan, so nothing starts until queue start. */
function planQueue(a, { taskRoot }) {
  const why = a._.slice(1).join(" ").trim();
  setPlanned(taskRoot, why);
  logChange(taskRoot, "planned" + (why ? ": " + why : "") + "; nothing starts until the owner says go");
  writePage(taskRoot);
  say("The queue is planned. " + notice(taskRoot));
}

/** queue start: the owner's go-ahead, in their words. */
function startQueue(a, { taskRoot }) {
  const words = a._.slice(1).join(" ").trim();
  if (!words) die('usage:  task.js queue start "<the owner\'s words>"   (the owner\'s go-ahead, quoted, so the record shows why the queue began)');
  if (!planned(taskRoot)) die("The queue is not planned, so it needs no go-ahead. Run task.js next. Nothing was changed.");
  setRunning(taskRoot);
  logChange(taskRoot, 'started, owner: "' + words + '"');
  writePage(taskRoot);
  say("The queue is running. Run task.js next to take the first item.");
}

/** The proposals waiting on the queue session, as one paragraph, or "". */
function proposalNote(all) {
  const waiting = all.filter(i => i.status === "proposed");
  if (!waiting.length) return "";
  return "Proposed by another session, for you to accept or reject: " + waiting.map(i => i.id + " " + i.title).join("; ") + ".\n"
    + "  Accept: " + TASK + " queue rank <id> <n> (the lowest rank runs first; 0 runs it next). Reject: " + TASK + ' queue skip <id> "<why>".';
}

function list({ taskRoot }) {
  const all = items(taskRoot);
  if (!all.length) return say("The queue is empty (no files in " + path.relative(process.cwd(), queueDir(taskRoot)).replace(/\\/g, "/") + "/).");
  if (planned(taskRoot)) say(notice(taskRoot));
  for (const i of all) say([i.id, i.status, i.verdict || blocker(i, all) || "ready", i.title].join("  |  "));
  if (proposalNote(all)) say(proposalNote(all));
}

/** "Queue: 2 ready, 1 taken, 3 waiting, 5 done." with ", 1 proposed" while any proposal waits. */
function counts(all) {
  const state = i => (i.status !== "queued" ? i.status : blocker(i, all) ? "waiting" : "ready");
  const kinds = ["ready", "taken", "waiting", "done", ...(all.some(i => i.status === "proposed") ? ["proposed"] : [])];
  return "Queue: " + kinds.map(k => all.filter(i => state(i) === k).length + " " + k).join(", ") + ".";
}

function next(a, { taskRoot }) {
  const held = openIn(taskRoot, sessionId());
  if (held.length && !a.brief) {
    const cancelled = held.map(t => cancelNote(taskRoot, t.text)).filter(Boolean);
    const [first] = held, item = field(first.text, "item");
    const command = item ? finishItem(item) : TASK + ' finish --checked "<command> -> <result>" --left "<what is left, or none>"';
    const note = held.length === 1 ? "Task " + first.id + " is still open in this session. Finish it before taking the next item:\n  " + command
      : "Open tasks in this session: " + held.map(t => t.id).join(", ") + ". Use task.js finish --task <id> to finish a specific task.";
    return say([...cancelled, note, "To dispatch another ready item, run task.js next --brief."].join("\n"));
  }
  const all = items(taskRoot);
  const ready = all.filter(i => !blocker(i, all));
  // next <id> names one ready item, for a session that must pass over the first one (the owner said
  // not to run it, or skipping it was refused): Study 3b sessions stopped there with others ready.
  const asked = a._[0] && all.find(i => i.id.toLowerCase() === a._[0].toLowerCase());
  if (a._[0] && !asked) die("no item " + a._[0] + " in the queue. Run task.js next to see what is ready.");
  if (asked && blocker(asked, all)) die("item " + asked.id + " is not ready: " + blocker(asked, all) + ".");
  const item = asked || ready[0];
  const proposals = proposalNote(all);
  const { broken, stuck } = deadEnds(all, never);
  // Three ways to have nothing ready, each with its own words: stuck (a dependency can never be met,
  // which the session must fix), waiting (on the owner or a running item), finished.
  if (!item) {
    const left = all.filter(i => !["done", "skipped", "proposed"].includes(i.status));
    if (proposals) say("No item is ready, but proposals wait for you. Accept or reject each, then run task.js next again.\n" + proposals);
    else if (broken.length || stuck.length) die("The queue is stuck: no item is ready. " + fixDeps(taskRoot, [...broken, ...stuck]) + "\n" + counts(all));
    else say(left.length ? "No item is ready: the rest wait on the owner or on an item still running. Stop here unless the user said otherwise."
      : "No item is ready: the queue is finished. Stop here unless the user said otherwise.");
    for (const i of left) say("  " + i.id + ": " + blocker(i, all));
    return say(counts(all));
  }
  const why = cannotStart(taskRoot, all);
  if (why) die(why);
  // A dispatcher hands the brief to a worker unread, so proposals are decided before any worker starts.
  if (a.brief && proposals) return say(proposals + "\nDecide these before the next worker starts, then run task.js next --brief again.");
  if (a.brief) return say(brief(taskRoot, item));
  const others = ready.filter(i => i !== item).map(i => i.id);
  if (proposals) say(proposals + "\n\n");
  say("Next: " + item.id + " " + item.title + (item.adoptIf ? "\nAdopt if: " + item.adoptIf : "") + "\n\nGoal: " + section(item.text, "Goal") + "\n\nPlan:\n" + section(item.text, "Plan"));
  say("\nStart it with:\n  " + TASK + " begin --from " + item.id + " --files <the files you will change>");
  say("When it is done (failed and inconclusive are allowed results; never write numbers you did not measure):\n  " + finishItem(item.id));
  say("Then run task.js next again.\n" + counts(all) + (others.length ? " Also ready: " + others.join(", ") + " (task.js next <id> shows one)." : "")
    + (stuck.length ? "\nCan never start: " + stuck.join("; ") + ". Skip each, or correct its waits_on line." : ""));
}

/** queue steer: the owner's words and what changed, one dated line under Owner steers in GOAL.md, so a
 *  steer given in conversation reaches the page, every brief and the note after a compaction. */
function steer(a, { taskRoot }) {
  const words = a._.slice(1).join(" ").trim();
  if (!words || !a.change) die('usage:  task.js queue steer "<the owner\'s words>" --change "<what you changed in the queue>" [--summary "<one plain line the owner reads on the page>"]');
  const line = withBoardLock(taskRoot, "queue-goal", () => {
    const text = goalText(taskRoot);
    if (!text) die("Write the owner's end goal first (" + boardName(taskRoot) + "/queue/GOAL.md), in this form:\n\n" + GOAL_TEMPLATE);
    const before = section(text, "Owner steers");
    // A multi-line instruction keeps its lines, indented so none reads as a steer of its own.
    const line = ("- " + local(new Date().toISOString()) + ', owner: "' + words + '". Changed: ' + a.change + (a.summary ? " Summary: " + String(a.summary).replace(/\s+/g, " ") : "")).replace(/\r?\n\s*/g, "\n  ");
    fs.writeFileSync(goalFile(taskRoot), replaceSection(text, "Owner steers", (!before || /^- none yet\.?$/i.test(before) ? "" : before + "\n") + line).replace(/\n+$/, "\n"));
    logChange(taskRoot, "steer: " + (a.summary || a.change));
    return line;
  });
  writePage(taskRoot);
  say("Recorded under Owner steers in " + boardName(taskRoot) + "/queue/GOAL.md: " + line.slice(2));
}

/** The notes finished items left (finish --left), newest first, each distinct text once with every item
 *  that left it. Only line endings and outer whitespace are normalised, so two notes that differ in
 *  wording, threshold or line breaks stay apart, and the sources stay attributable. */
function distinctNotes(done) {
  const sources = new Map();
  for (const r of [...done].reverse()) {
    const text = (r.left || "").replace(/\r\n?/g, "\n").trim();
    if (!text || /^none\.?$/i.test(text)) continue;
    const from = r.item ? r.item + " (task " + r.task + ")" : "task " + r.task;
    sources.set(text, [...(sources.get(text) || []), from]);
  }
  return [...sources].map(([text, from]) => "- " + from.join(", ") + ": " + text.replace(/\n/g, "\n  "));
}

/** A result's evidence: its path and the git blob finish recorded, or for a file git ignores its SHA-256. */
const evidence = r => (r.result?.path ? r.result.path + (r.result.blob ? ", blob " + r.result.blob.slice(0, 12) : r.result.sha256 ? ", sha256 " + r.result.sha256.slice(0, 12) : "") : "no results file");

/** Everything a fresh worker needs for one item, so it starts from a small context: the item first, then
 *  the owner's end goal and rules, the results it builds on, earlier items' decisions (each said once),
 *  the commands and the reply wanted. The full history is on the board, named by path. */
function brief(taskRoot, item) {
  const b = boardName(taskRoot), rules = fs.existsSync(rulesFile(taskRoot)) ? readText(rulesFile(taskRoot)).trim() : "";
  const done = rows(taskRoot), notes = distinctNotes(done);
  const builds = item.after.map(id => done.filter(r => r.item.toLowerCase() === id.toLowerCase()).pop()).filter(Boolean)
    .map(r => "- " + r.item + " " + r.verdict + ": " + (r.summary || JSON.stringify(r.result?.data ?? null).slice(0, 300)) + " (results: " + evidence(r) + ")");
  // Every adopted result, not only this item's own dependencies: Study 5's E10 ran "the adopted settings"
  // with a brief that named only E8, and a lane missed E7's filter. An item's latest row counts.
  const latest = new Map();
  for (const r of done.filter(r => r.item)) { latest.delete(r.item.toLowerCase()); latest.set(r.item.toLowerCase(), r); }
  const inForce = [...latest.values()].filter(r => r.verdict === "adopted" && r.item.toLowerCase() !== item.id.toLowerCase()).reverse()
    .map(r => "- " + r.item + " " + r.title + (r.adoptIf ? ". Adopted under: " + r.adoptIf : "") + ". Found: " + (sentences(r.summary)[0] || JSON.stringify(r.result?.data ?? null).slice(0, 200)) + " (results: " + evidence(r) + ")");
  return [
    "You are doing one queue item in this repository, start to finish, in this one turn. Work in the current folder.",
    "", "Item " + item.id + ": " + item.title, ...(item.adoptIf ? ["Adopt if: " + item.adoptIf] : []),
    "", "Goal: " + section(item.text, "Goal"), "", "Plan:", section(item.text, "Plan"),
    ...(inForce.length ? ["", "Decisions in force, newest first (every adopted result so far; use the ones that apply to this item's settings):", ...inForce] : []),
    "", "The owner's end goal, which this item serves (" + b + "/queue/GOAL.md):", goalForBrief(taskRoot),
    ...(rules ? ["", "Standing rules from the owner (" + b + "/queue/RULES.md):", rules] : []),
    ...(builds.length ? ["", "Results this item builds on:", ...builds] : []),
    ...(notes.length ? ["", "Decisions and open questions from earlier items, newest first:", ...notes] : []),
    "", "Full history: " + b + "/SESSION.md. Every result: " + b + "/results.jsonl.",
    "", "Steps:",
    "1. " + TASK + " begin --from " + item.id + " --files <the files you will change>",
    "   If begin is refused, correct a command error and retry; otherwise stop and report item " + item.id + " and the reason to the dispatcher so it can choose the next item.",
    "2. Do the work. Run every command in the foreground (Bash timeout up to 600000 ms; wait for longer jobs in steps of up to 10 minutes). Never start a background job: you stop when you reply.",
    "3. " + finishItem(item.id),
    "   failed and inconclusive are allowed results; never write numbers you did not measure.",
    "4. Commit your files and the task board files finish names, with git add of named files.",
    "5. Reply in at most five lines: the item and its verdict; the headline numbers; the files changed; any problem; anything the owner must decide.",
  ].join("\n");
}

/** task_list/SESSION.md, the live session page: rewritten from the item files and results.jsonl after
 *  every add, skip, begin --from and finish, so it is current without the model writing it. */
function writePage(taskRoot) {
  if (!fs.existsSync(queueDir(taskRoot))) return null;
  return withBoardLock(taskRoot, "queue-page", () => pageStore.refresh(taskRoot, inputs => refreshPage(taskRoot, inputs)));
}

const refreshPage = (taskRoot, inputs) => page.render(taskRoot, { items, blocker, rows, itemDirections, counts, local }, boardName(taskRoot), inputs);

/** One line for the session-start note: where the queue stands and where its rules and page are. */
function stateLine(taskRoot) {
  const all = items(taskRoot);
  if (!all.length) return "";
  const item = all.find(i => !blocker(i, all)), b = boardName(taskRoot), hold = planned(taskRoot);
  if (hold) return counts(all) + " " + notice(taskRoot) + " Live page: " + b + "/SESSION.md.";
  return counts(all) + (item ? " Next ready: " + item.id + " " + item.title + "." : " Nothing is ready.") + (fs.existsSync(rulesFile(taskRoot)) ? " The owner's standing rules: " + b + "/queue/RULES.md." : "")
    + " Live page: " + b + "/SESSION.md. Run task.js next to carry on.";
}

/** Where the queue stands, as a few lines, for a session that starts or resumes without having read the
 *  page: the same facts SESSION.md leads with, so the two never differ. */
function standing(taskRoot, all) {
  const hold = planned(taskRoot), notes = notesText(taskRoot), b = boardName(taskRoot);
  const queued = all.filter(i => i.status === "queued"), ready = all.filter(i => !blocker(i, all)).slice(0, 5);
  const last = rows(taskRoot).filter(r => r.item).slice(-3).reverse();
  const line = (name, list) => (list.length ? name + ": " + list.slice(0, 5).join("; ") + (list.length > 5 ? "; and " + (list.length - 5) + " more" : "") : "");
  return [
    "Where the queue stands (" + b + "/SESSION.md): " + (hold ? "planned, " + hold.why + "; nothing starts until the owner says go" : "running") + ". " + counts(all),
    line("Now", all.filter(i => i.status === "taken").map(i => i.id + " " + i.title + " (task " + i.task + ")")),
    line("Next", ready.map(i => i.id + " " + i.title)),
    line("Waiting on the owner", queued.filter(i => i.owner.length).map(i => i.id + ": " + i.owner.join("; "))),
    line("Last finished", last.map(r => r.item + " " + r.verdict + (r.summary ? " (" + r.summary.replace(/\s+/g, " ").slice(0, 140) + ")" : ""))),
    notes ? "Notes:\n" + (notes.length > 900 ? notes.slice(0, 900) + " ... (cut; the rest is in " + b + "/queue/NOTES.md)" : notes) : "",
  ].filter(Boolean).join("\n");
}

/** The session-start note's text while items remain: where the queue stands, the end goal, the latest
 *  steers, the standing rules and the decisions so far. Study 4's lane was compacted 16 times and re-read
 *  the live page twice when the note only named the files, so the note carries the text itself, cut short. */
function handover(taskRoot) {
  const all = items(taskRoot);
  if (!all.some(i => ["queued", "taken", "proposed"].includes(i.status))) return "";
  const b = boardName(taskRoot), g = goalText(taskRoot);
  const directions = itemDirections(items(taskRoot)).slice(-3);
  const cut = (text, n) => (text.length > n ? text.slice(0, n) + " ... (cut; the rest is in the file)" : text);
  const steers = ownerSteers(taskRoot);
  const rules = fs.existsSync(rulesFile(taskRoot)) ? readText(rulesFile(taskRoot)).trim() : "";
  const decisions = decisionLines(rows(taskRoot));
  return [
    standing(taskRoot, all),
    g ? "The owner's end goal (" + b + "/queue/GOAL.md):\n" + cut(PARTS.map(p => p + ": " + section(g, p).replace(/\s+/g, " ")).join("\n"), 1800)
      + (steers.length ? "\nLatest owner steers, newest first (" + steers.length + " in all):\n" + steers[steers.length - 1]
        + (steers.length > 1 ? "\n" + cut(steers.slice(-5, -1).reverse().join("\n"), 1200) : "") : "")
      : "The owner's end goal is not written yet (" + b + "/queue/GOAL.md); task.js next starts no item until it is.",
    ...(directions.length ? ["Latest directions recorded with queue changes:\n" + cut(directions.join("\n"), 900)] : []),
    ...(rules ? ["Standing rules (" + b + "/queue/RULES.md):\n" + cut(rules, 1200)] : []),
    ...(decisions.length ? ["Decisions and open questions so far, newest first:\n" + cut(decisions.join("\n"), 900)] : []),
  ].join("\n\n");
}

/** Queue mode: this session's lane runs the queue (LANE), an item has started, and an item is ready or
 *  running, so it works while the owner is away and nobody answers a question; it would wait until
 *  the owner returns (owner, 25 November 2026). While the queue is being built the owner is there.
 *  The audit found the old rule (this session once took an item) refused questions after the queue
 *  had finished and never applied to a restarted session. Read by the ask gate and the stop gate. */
function inQueue(taskRoot, session) {
  const me = laneId(session);
  if (!me || !lanes(taskRoot).includes(me) || planned(taskRoot)) return false;
  const all = items(taskRoot);
  return all.some(i => ["taken", "done"].includes(i.status)) && all.some(i => i.status === "taken" || !blocker(i, all));
}
const AWAY = "Queue mode: the owner is away, so a question stops the queue until they return. Do not ask: decide it yourself (the safer choice when unsure) and write the question and your choice in finish --left.";

/** begin --from: the item to take, refused unless it is ready. */
function itemToTake(taskRoot, id) {
  const all = items(taskRoot);
  const item = all.find(i => i.id.toLowerCase() === String(id).toLowerCase());
  if (!item) die("no item " + id + " in the queue. Run task.js next to see what is ready. Nothing was changed.");
  const why = blocker(item, all);
  if (why) die("item " + item.id + " cannot start: " + why + ". Run task.js next to see what is ready. Nothing was changed.");
  const stop = cannotStart(taskRoot, all);
  if (stop) die(stop + "\nNothing was changed.");
  return { ...item, goal: section(item.text, "Goal"), plan: section(item.text, "Plan") };
}
/** Marks the item taken by the task, and this session's lane as running the queue. Returns why not
 *  when the item changed after begin read it (skipped meanwhile): begin then removes its record and claim. */
function take(item, taskId, taskRoot) {
  let why = "";
  setFields(item, text => {
    if ((field(text, "status") || "queued") === "queued") return { status: "taken", task: taskId, session: sessionId() };
    why = field(text, "status") + (field(text, "skipped_because") ? ": " + field(text, "skipped_because") : "");
    return null;
  });
  if (!why) joinLane(taskRoot);
  writePage(taskRoot);
  return why;
}

/** finish: refuses a missing or unknown verdict for a queue item, or a results file that is not there.
 *  A verdict on a task with no item, on a board with a queue, is refused too: the item it ran would
 *  stay queued (Study 3b: a Haiku worker began with a title instead of --from, and its item never
 *  closed). --item <id> ties the task to its item at finish. */
function checkVerdict(a, record, taskRoot, taskId) {
  const linked = field(record, "item");
  if (linked && a.item && linked.toLowerCase() !== a.item.toLowerCase()) die("Task " + taskId + " holds item " + linked + ". Nothing was changed.");
  const itemId = linked || a.item || "";
  if (!itemId && !a.verdict) return null;
  if (a.item && !find(taskRoot, a.item)) die("no item " + a.item + " in the queue. Run task.js queue to see the items. Nothing was changed.");
  // A task closes only the item it holds, or an unclaimed one; a done item of its own is a retried
  // finish (the first attempt stopped after writing the row), which recordResult does not repeat.
  const item = itemId ? find(taskRoot, itemId) : null;
  if (item && item.task && item.task !== taskId) die("item " + item.id + " belongs to task " + item.task + ", not task " + taskId + ". Nothing was changed.");
  if (item && !item.task && !["queued", "taken"].includes(item.status)) die("item " + item.id + " is " + item.status + ", so no task can close it. Nothing was changed.");
  const all = items(taskRoot);
  // --item ties a task begun without --from to an item, so it passes the check begin --from makes (the
  // audit closed an item the owner was holding this way, and its dependent started).
  const why = item && !item.task && !field(record, "item") ? blocker(item, all) : "";
  if (why) die("item " + item.id + " cannot be closed by this task: " + why + ". Nothing was changed.");
  if (!itemId && all.length) {
    const title = field(record, "title"), named = all.find(i => i.status !== "done" && (new RegExp("\\b" + i.id + "\\b", "i").test(title) || title.toLowerCase().includes(i.title.toLowerCase())));
    die("This task has no queue item, so --verdict would close none" + (named ? " (its title names " + named.id + ")" : "") + ". Add --item <id> for the item it ran, or leave --verdict out if it ran none.");
  }
  if (!VERDICTS.includes(a.verdict)) die("finish needs --verdict " + VERDICTS.join(", ") + (itemId ? " for queue item " + itemId : "") + ". failed and inconclusive are allowed; never write numbers you did not measure.");
  // A verdict that reports a measurement names the file holding it; one that reports no measurement
  // says why. The audit adopted an item with neither, and its dependent started.
  if (!["failed", "inconclusive"].includes(a.verdict) && !a.result) die("--verdict " + a.verdict + " needs --result <the results file the run wrote>: an item that builds on this one reads it. A run with no results file finishes failed or inconclusive, with the cause in --summary. Nothing was changed.");
  if (["failed", "inconclusive"].includes(a.verdict) && !a.summary) die("--verdict " + a.verdict + ' needs --summary "<what went wrong, in two or three plain sentences>". Nothing was changed.');
  if (a.result && !fs.existsSync(path.resolve(a.result))) die("--result " + a.result + " does not exist. Point it at the file the run wrote, or leave it out for a failed run.");
  return item?.id || itemId;
}

/** finish: one results row, built from the results file itself, and the item marked done. Returns the
 *  record's line, the board files finish changes, which the session commits with its work (Haiku
 *  runs left them uncommitted in 3 of 6 runs when finish did not name them), and publish(), which
 *  finish calls once the finished record is saved: the audit's failed record write left the item
 *  done and its dependent offered while the task stayed open. */
function recordResult(a, { root, taskRoot }, taskId, title, itemId, metrics = null) {
  let result = null;
  if (a.result) {
    const file = path.resolve(a.result), bytes = fs.readFileSync(file);
    let data = null;
    try { if (bytes.length <= 20000) data = JSON.parse(bytes.toString("utf8")); } catch { /* not JSON: path and hash only */ }
    result = { path: path.relative(root, file).replace(/\\/g, "/"), sha256: sha256(bytes), blob: blobFor(root, file), data };
  }
  // The commit the work ran on. The row is written before the work is committed and results.jsonl is
  // in that commit, so no row can name the commit holding its own results: result.blob ties the two.
  let ranAt = "";
  try { ranAt = require(GITREAD).headFiles(root).sha; } catch { /* no commit yet */ }
  const item = itemId ? find(taskRoot, itemId) : null;
  if (item && item.status === "queued") claim(taskRoot, item, taskId);
  // One row per task: a retried finish keeps the row its first attempt wrote.
  const earlier = rows(taskRoot).find(r => r.task === taskId && r.item === (itemId || ""));
  const cancelled = item ? field(item.text, "cancelled") : "";
  const row = earlier || { item: itemId || "", task: taskId, title, verdict: a.verdict, adoptIf: item?.adoptIf || "", summary: a.summary || "", left: a.left || "",
    ...(cancelled ? { cancelled } : {}), result, ran_at: ranAt, finished: new Date().toISOString(), metrics };
  return {
    line: "- verdict: " + row.verdict + (row.adoptIf ? " (adopt if: " + row.adoptIf + ")" : "") + (row.result ? "; result " + row.result.path + " sha256 " + row.result.sha256.slice(0, 12) : "; no results file") + "; row in " + boardName(taskRoot) + "/results.jsonl"
      + (row.result?.blob ? ". Commit " + row.result.path + " with the work: an item that needs this result starts once it is committed" : ""),
    files: [path.join(taskRoot, "results.jsonl"), ...(item ? [item.path] : []), ...(items(taskRoot).length ? [pageFile(taskRoot)] : [])],
    publish() {
      if (!earlier) fs.appendFileSync(path.join(taskRoot, "results.jsonl"), JSON.stringify(row) + "\n");
      if (item) setFields(item, { status: "done", verdict: row.verdict, task: taskId });
      writePage(taskRoot);
    },
  };
}

/** Every task board file that differs from the last commit, the journal aside (a local log), after
 *  the known ones: a rule added to RULES.md or an item added or skipped between items is then
 *  committed with the next item (Study 3b: a dispatcher's RULES.md edit stayed uncommitted). Without
 *  a git program (Codex's sandbox), only the known files. */
function boardChanges(root, taskRoot, known) {
  const mine = known.map(p => path.resolve(p));
  const r = spawnSync("git", ["-c", "core.quotepath=off", "status", "--porcelain", "-uall", "--", path.relative(root, taskRoot) || "."], { cwd: root, encoding: "utf8", windowsHide: true });
  if (r.error || r.status !== 0) return { mine: mine.filter(p => fs.existsSync(p)), others: [] };
  const changed = r.stdout.split("\n").filter(Boolean).map(l => path.resolve(root, l.slice(3).replace(/^"|"$/g, ""))).filter(p => !/[\\/]\.journal\.log$/.test(p));
  // This session's: this attempt's files (a removed open record included once git tracks it), the
  // board page finish rewrites, RULES.md (the queue session keeps the owner's rules), and every queue
  // unclaimed item this session last changed (changed_by: add, skip, rank). The rest, such as a
  // research session's waiting proposal or another session's record, is named apart (the review saw
  // finish sweep those in; Study 4 then saw lanes leave their own skips and rules uncommitted when
  // every queue file was named apart). A project's rules can still reserve the board page.
  const session = sessionId(), queueFile = p => path.dirname(p) === path.resolve(queueDir(taskRoot)) && p.endsWith(".md");
  const ours = p => {
    if ([path.resolve(taskRoot, "README.md"), path.resolve(rulesFile(taskRoot)), path.resolve(notesFile(taskRoot)), path.resolve(goalFile(taskRoot)), path.resolve(laneFile(taskRoot)), path.resolve(stateFile(taskRoot)), path.resolve(changesFile(taskRoot))].includes(p)) return true;
    if (path.dirname(p) === pageStore.notesDir(taskRoot) && fs.existsSync(p)) return JSON.parse(readText(p)).session === (session || "unknown");
    if (!queueFile(p) || !fs.existsSync(p)) return false;
    const text = readText(p);
    return !field(text, "task") && field(text, "changed_by") === (session || "unknown");
  };
  const own = [...mine.filter(p => fs.existsSync(p) || changed.includes(p)), ...changed.filter(p => !mine.includes(p) && ours(p))];
  return { mine: own, others: changed.filter(p => !own.includes(p)) };
}

const QUEUE_USAGE = 'usage:  task.js queue            (list the items)\n        task.js queue add "<title>" --id <id> [--waits-on a,b,owner: <reason>] [--adopt-if "<rule>"] [--goal "<text>"] [--plan "<text>"] [--rank <n>] [--why "<reason>"] [--cost "<estimate>"] [--lane "<where>"] [--proposed]\n        task.js queue skip <id> "<why>"\n        task.js queue rank <id> <n>\n        task.js queue steer "<the owner\'s words>" --change "<what you changed>" [--summary "<one plain line>"]\n        task.js queue plan ["<why>"]   (nothing starts until queue start)\n        task.js queue start "<the owner\'s words>"\n        task.js queue lane     (this session runs the queue from now on)\n        task.js queue page\n        task.js queue status [--full]\n        task.js queue goal --goal <project> --target <target> --done <test>\n        task.js queue note <stage> [<update>] [--replace <old text>]\n        task.js next [<id>] [--brief]   (the next ready item, or the one named)';

function run(cmd, a, board) {
  if (cmd === "next") return next(a, board);
  // Two Study 5 lanes read "unknown flag --help" as "the queue has no add command" and ran an urgent item outside it.
  if (a.help || a._[0] === "help") return say(QUEUE_USAGE);
  if (a._[0] === "status") return say(pageStore.status(board.taskRoot, sessionId(), a.full, inputs => refreshPage(board.taskRoot, inputs)));
  if (a._[0] === "goal") { pageStore.setGoal(board.taskRoot, a); writePage(board.taskRoot); return say("Goal saved on the session page."); }
  if (a._[0] === "note") {
    const [, name, text] = a._;
    if (name && text === undefined) {
      const stage = pageStore.readNote(board.taskRoot, name);
      if (!stage) die("Unknown stage: " + name);
      return say(stage.text);
    }
    pageStore.note(board.taskRoot, name, text, a.replace, sessionId() || "unknown");
    writePage(board.taskRoot);
    return say("Stage saved: " + name);
  }
  if (a._[0] === "add") return add(a, board);
  if (a._[0] === "skip") return skip(a, board);
  if (a._[0] === "rank") return rank(a, board);
  if (a._[0] === "steer") return steer(a, board);
  if (a._[0] === "plan") return planQueue(a, board);
  if (a._[0] === "start") return startQueue(a, board);
  if (a._[0] === "lane") return lane(board);
  if (a._[0] === "page") return say("Wrote " + (writePage(board.taskRoot) || "nothing (the queue is empty)"));
  if (a._.length) die(QUEUE_USAGE);
  return list(board);
}

/** queue lane: this session's lane runs the queue from now on, for a session that carries on a queue
 *  after the one running it ended (the owner says so), when no open task can be adopted. */
function lane({ taskRoot }) {
  if (!laneId()) die("this shell has no session id and no HARNESS_LANE, so there is no lane to add. Nothing was changed.");
  joinLane(taskRoot);
  say("This session (lane " + laneId() + ") runs the queue. Lanes: " + lanes(taskRoot).join(", ") + ". Run task.js next to carry on.");
}

/** adopt: the item a task holds moves to the adopting session, and so does the ended session's lane. */
function reassign(taskRoot, itemId, session, was = "") {
  const item = find(taskRoot, itemId);
  if (item) setFields(item, { session });
  joinLane(taskRoot, laneId(session), was);
}

module.exports = { run, items, rows, blocker, claim, release, itemToTake, take, reassign, checkVerdict, recordResult, boardChanges, stateLine, handover, inQueue, cancelNote, AWAY, VERDICTS };
