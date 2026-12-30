"use strict";
// A queue of work items, one file per item in task_list/queue/<id>.md, so a session asks for the next
// ready item instead of reading a long queue document, and parallel sessions never edit one file.
//   queue add "<title>" --id <id> [--waits-on "a,b,owner: <reason>"] [--adopt-if "<rule>"] [--goal ..] [--plan ..] [--rank n] [--proposed]
//   queue                    lists every item with its status and verdict (for the owner)
//   queue skip <id> "<why>"  takes an item off the queue without running it, or rejects a proposal
//   queue rank <id> <n> [--remove-wait "<entry>"]  moves an item; an explicit removal changes one prerequisite
//   queue steer "<owner's words>" --change "<what changed>"   records the change on SESSION.md
//   queue pause [reason] / queue release   hold new claims until the owner gives the go-ahead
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
// task_list/SESSION.md holds the owner's end goal (project goal, session target, what done looks
// like, and each steer the owner gave); no item starts until it is written (queue-check.js).
// task_list/queue/RULES.md holds the owner's standing rules. Every brief and the live page carry both
// as text, and board-context.js tells a running worker each change once and the current state after a
// compaction, so what the owner said in conversation reaches every worker. task_list/SESSION.md, the live session page, is rewritten from the item
// files and results.jsonl. A board may be docs/tasks/ instead.
const plain = require("./plain-english.js");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { spawnSync } = require("child_process");
const { readText, section, replaceSection, frontOf, field, sessionId, ownerOf, openIn, openTasks, repoTop, journal, journalText } = require("./lean-board.js");
const pageStore = require("./session-page.js");
const { readHold, setHold, whileRunning } = require("./queue-hold.js");
const { ownerWait, waitsOf, openQuestions, goalFile, sessionFile: pageFile, goalText, planText, planBlock, optionalText, goalGaps, deadEnds, GOAL_TEMPLATE } = require("./queue-check.js");
const { itemFiles, archiveClosed, archivePlans, archiveNote } = require("./queue-archive.js");
const { blobId } = require("./finish-commit.js");
const evidence = require("./evidence.js");
const { requireRunner, STALE_MS, claimOf, withLock, withBoardLock, claim, release, laneId, lanes, describeLanes, joinLane } = require("./queue-claim.js");

const VERDICTS = ["adopted", "not-adopted", "measured", "inconclusive", "failed"];
const route = require("./queue-routing.js");
const BRIEF_DECISIONS = 10;
const { TASK } = route;
const FINISH = ' finish --checked "<command> -> <result>" --verdict <' + VERDICTS.join("|") + '> --result <file> --summary "<two or three plain sentences: what ran, what it found, what changes>" --left "<what is left, or none>"';
const finishItem = (id, cli = TASK) => cli + FINISH + " --item " + id;
const codingCheck = (id, cli = TASK) => "First full coding check: " + cli + " finish --item " + id + " --verdict adopted --run <program> [args].";
const queueDir = taskRoot => path.join(taskRoot, "queue");
const rulesFile = taskRoot => path.join(queueDir(taskRoot), "RULES.md");
const steerFile = taskRoot => path.join(queueDir(taskRoot), "STEERS");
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
  const hold = readHold(taskRoot);
  return itemFiles(taskRoot).map(({ file, text, archived }) => {
    const waits = waitsOf(field(text, "waits_on"));
    const deps = waits.filter(w => !ownerWait.test(w)).map(w => w.split(":").map(s => s.trim()));
    const check = field(text, "check"), rule = [field(text, "adopt_if"), check && "finish --run " + check + " passes"];
    return {
      id: field(text, "id") || path.basename(file, ".md"), path: file, text, title: field(text, "title"), hold, archived, current: !archived || field(text, "plan") === "open",
      status: field(text, "status") || "queued", rank: Number(field(text, "rank")) || 0, task: field(text, "task"),
      verdict: field(text, "verdict"), adoptIf: rule.filter(Boolean).join("; "), check,
      model: field(text, "model"), lane: field(text, "lane"),
      owner: waits.filter(w => ownerWait.test(w)).map(w => w.replace(ownerWait, "")),
      after: deps.map(d => d[0]), needs: Object.fromEntries(deps.map(([id, need]) => [id.toLowerCase(), need || "done"])),
    };
  }).sort((x, y) => x.rank - y.rank || x.id.localeCompare(y.id, undefined, { numeric: true }));
}
const find = (taskRoot, id) => items(taskRoot).find(i => i.id.toLowerCase() === String(id).toLowerCase());

/** Why an item cannot start yet, or "" when it is ready. */
function blocker(item, all) {
  if (item.status === "proposed") return "proposed: accept it with task.js queue rank " + item.id + " <n>, or reject it with task.js queue skip " + item.id + ' "<why>"';
  if (item.status !== "queued") return item.status + (item.task ? " by task " + item.task : "");
  if (item.hold) return "queue " + item.hold;
  const held = claimOf(path.dirname(path.dirname(item.path)), item.id);
  if (held && !held.abandoned) return "claimed by task " + (held.task || "?") + (held.at ? " at " + local(held.at) : "")
    + (held.recorded ? ", which finishes it (task.js adopt " + held.task + " if its session ended)" : ", whose record is not written; the claim lapses " + STALE_MS / 60000 + " minutes after it was made if that begin stopped");
  if (item.owner.length) return "waits on the owner: " + item.owner.join("; ");
  const dep = id => all.find(i => i.id.toLowerCase() === id.toLowerCase()), need = id => item.needs[id.toLowerCase()];
  const pending = item.after.filter(id => !met(dep(id), need(id)));
  return pending.length ? "waits on " + pending.map(id => {
    if (need(id) === "done") return id;
    if (need(id) === "result" && dep(id)?.verdict === "inconclusive") return id + " (inconclusive: decide what to check or skip)";
    const why = dep(id)?.status === "done" && !never(dep(id), need(id)) ? proof(dep(id)).why : "";
    return id + " (needs " + (need(id) === "result" ? "a result" : "adopted") + (why ? ": " + why : "") + ")";
  }).join(", ") : "";
}

/** Whether a dependency is met. "done" (a plain id) is met by any finished item, failed included, so
 *  an item can run after a failure (Study 3's E7 after E3). "result" excludes failed and inconclusive,
 *  "adopted" an adopted verdict, and both the results file committed as finish recorded it (proof). */
const met = (dep, need = "done") => dep?.status === "done" && !never(dep, need) && (need === "done" || !proof(dep).why);

/** Why a finished item can never meet a need, or "": the wrong verdict, or a results file that is
 *  missing or changed since finish (waiting will not bring it back). */
function never(dep, need) {
  if (need === "done") return "";
  if (need === "adopted" && dep.verdict !== "adopted") return dep.id + " finished " + (dep.verdict || "without a verdict");
  if (need === "result" && dep.verdict === "failed") return dep.id + " failed";
  if (need === "result" && dep.verdict === "inconclusive") return dep.id + " was inconclusive";
  const p = proof(dep);
  return p.pending ? "" : p.why;
}

const GITREAD = path.join(__dirname, "..", "checks", "gitread.cjs");
const sha256 = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
const heads = new Map();  // Another worker can commit while this command waits for the page lock.
function proof(dep) {
  return dep.pageView ? (dep.pageView.proof ??= readProof(dep)) : readProof(dep);
}
/** Whether a finished item's results file is saved: why "" when the last commit holds it exactly as
 *  finish recorded it (a file git ignores: unchanged on disk). Otherwise why not, with pending true
 *  when committing the file as it stands would do. The audit removed and replaced results files
 *  after finish, and the dependent still started. */
function readProof(dep) {
  const taskRoot = path.resolve(path.dirname(dep.path), dep.archived ? "../.." : ".."), root = repoTop(taskRoot);
  const row = rows(taskRoot).findLast(x => x.item === dep.id), r = row?.result;
  if (!r) return { why: dep.id + " recorded no results file" };
  const file = path.join(root, r.path), bytes = fs.existsSync(file) ? fs.readFileSync(file) : null;
  if (!r.blob) return { why: !bytes ? r.path + " is missing" : sha256(bytes) === r.sha256 ? "" : r.path + " changed since finish" };
  if (!heads.has(root)) { try { heads.set(root, require(GITREAD).headFiles(root).files); } catch { heads.set(root, new Map()); } }
  // The blob git would store: the bytes as they are, or with CRLF turned into LF (core.autocrlf).
  const asIs = bytes && [bytes, Buffer.from(bytes.toString("latin1").replace(/\r\n/g, "\n"), "latin1")].some(b => blobId(b) === r.blob);
  if (heads.get(root).get(r.path) === r.blob) {
    if (!asIs) return { why: r.path + (bytes ? " changed since finish" : " is missing"), pending: true };
    if (r.verified && !require("./verified-check.js").committed(root, row, heads.get(root), taskRoot, dep.path)) {
      return { why: dep.id + " needs the checked inputs committed with its evidence and board records", pending: true };
    }
    return { why: "" };
  }
  return asIs ? { why: r.path + " is not committed yet", pending: true } : { why: r.path + (bytes ? " changed since finish" : " is missing") };
}

/** The id git gives `file` once committed (git hash-object applies the line-ending rules), or null
 *  when git ignores the file or cannot start: then the row's SHA-256 of the working file is the check. */
function blobFor(root, file, requireCommit = false) {
  const git = (...args) => spawnSync("git", args, { cwd: root, encoding: "utf8", windowsHide: true });
  const rel = path.relative(root, file);
  if (!requireCommit && git("check-ignore", "-q", "--", rel).status !== 1) return null;
  const r = git("hash-object", "--", rel);
  return r.status === 0 ? r.stdout.trim() : null;
}
const NEEDS = ["done", "result", "adopted"];

/** Why no item may start: the owner's end goal is not written, or a dependency is a planning mistake
 *  (an unknown id or a cycle). "" when items may start. */
function cannotStart(taskRoot, all) {
  const gaps = goalGaps(taskRoot), { broken } = deadEnds(all, never);
  return [
    ...(gaps.length ? ["No item starts until the owner's end goal is written. " + boardName(taskRoot) + "/SESSION.md needs: " + gaps.join(", ")
      + ". Write it from the owner's words in this form, then run task.js next again:\n\n" + GOAL_TEMPLATE] : []),
    ...(broken.length ? [fixDeps(taskRoot, broken)] : []),
  ].join("\n\n");
}
const fixDeps = (taskRoot, problems) => "These dependencies can never be met: " + problems.join("; ") + ". Correct the waits_on line in "
  + boardName(taskRoot) + '/queue/<id>.md, or skip the item with task.js queue skip <id> "<why>". Then run task.js next again.';

/** Every decision and open question finished items left (finish --left), newest first. */
const decisionLines = all => all.filter(r => r.left && !/^none\.?$/i.test(r.left.trim())).reverse()
  .map(r => "- " + (r.item ? r.item + " (task " + r.task + ")" : "task " + r.task) + ": " + r.left.replace(/\s+/g, " "));
function itemDirections(all) { return all.flatMap(i => section(i.text, "Owner directions").split("\n").filter(Boolean)).sort(); }
function steerLines(taskRoot) {
  return optionalText(steerFile(taskRoot)).split("\n").filter(line => /^- /.test(line));
}
const changeText = line => line?.match(/^.*"\. Changed: (.+)$/)?.[1] || "";
const latestChange = taskRoot => changeText(steerLines(taskRoot).at(-1));
function recordDirection(text, words, change) {
  if (!words) return text;
  const line = ", owner: " + JSON.stringify(words) + ". Changed: " + change;
  const before = section(text, "Owner directions");
  if (before.split("\n").at(-1)?.endsWith(line)) return text;
  return replaceSection(text, "Owner directions", [before, "- " + new Date().toISOString() + line].filter(Boolean).join("\n"));
}

/** Rewrites an item's fields under its lock, from the file as it is now, so no other command's change
 *  is lost. `fields` is an object, or a function of the current text returning one (null: no write). */
function setFields(item, fields, words, change, record) {
  return withLock(path.dirname(path.dirname(item.path)), item.id, () => {
    let text = readText(item.path);
    const set = typeof fields === "function" ? fields(text) : fields;
    if (!set) return null;
    for (const [name, value] of Object.entries(set)) {
      const line = name + ": " + value;
      text = new RegExp("^" + name + ":.*$", "m").test(frontOf(text)) ? text.replace(new RegExp("^" + name + ":.*$", "m"), () => line) : text.replace(/^---\n/, () => "---\n" + line + "\n");
    }
    if (record) text = plain.copyExplanation(text, record);
    fs.writeFileSync(item.path, recordDirection(text, words, change));
    return set;
  });
}
/** Only a lane may decide a proposal once the queue has one (LANE); before, the owner is building it. */
function laneOnly(taskRoot, item, verb, changingWait = false) {
  const all = lanes(taskRoot), me = laneId();
  if ((item.status === "proposed" || changingWait) && all.length && me && !all.includes(me)) die("only a session running this queue (" + boardName(taskRoot) + "/queue/LANE: " + all.join(", ") + ") " + (changingWait ? "removes a wait" : verb + " proposals") + ". Nothing was changed. If the owner says this session runs the queue now, run task.js queue lane first.");
}

function add(a, { taskRoot }) {
  const title = a._[1];
  if (!title || !a.id) die('usage:  task.js queue add "<title>" --id <id> [--waits-on "a,b,owner: <reason>"] [--adopt-if "<rule>"] [--check "<command>"] [--goal "<text>"] [--plan "<text>"] [--rank <n>] [--proposed]');
  if (!/^[0-9A-Za-z][0-9A-Za-z._-]*$/.test(a.id)) die("--id may hold letters, digits, dots, dashes and underscores only.");
  if (find(taskRoot, a.id)) die("item " + a.id + " is already in the queue. Nothing was changed.");
  const waits = waitsOf(a["waits-on"] || "");
  if (a["waits-on"] !== undefined && (!waits.length || (a["waits-on"].match(/"/g) || []).length % 2 || a._.length > 2 || waits.some(w => /^owner\s*:?\s*$/i.test(w)))) die('Give the reason and quote the complete argument, for example --waits-on "owner: confirm the dataset".');
  const ids = waits.filter(w => !ownerWait.test(w)).map(w => w.split(":")[0].trim().toLowerCase());
  if (new Set(ids).size !== ids.length) die("Give one requirement for each prerequisite. Nothing was changed.");
  const odd = waits.filter(w => w && !ownerWait.test(w) && w.includes(":") && !NEEDS.includes(w.split(":")[1].trim()));
  if (odd.length) die("--waits-on " + odd.join(", ") + ": after the colon put result (a results file, excluding failed and inconclusive) or adopted; a plain id waits for the item to finish. Nothing was changed.");
  const active = items(taskRoot).filter(i => i.current);
  const rank = a.rank || String(active.length ? Math.max(...active.map(i => i.rank)) + 1 : 1);
  const { english, goal } = plain.opening(a, title);
  const front = ["id: " + a.id, "title: " + title, "status: " + (a.proposed ? "proposed" : "queued"), "rank: " + rank, "waits_on: " + (a["waits-on"] || ""), "adopt_if: " + (a["adopt-if"] || ""), ...(a.check ? ["check: " + a.check] : []),
    ...route.fields(a), ...(a.proposed ? ["proposed_by: " + (sessionId() || "unknown")] : []), "changed_by: " + (sessionId() || "unknown")];
  fs.mkdirSync(queueDir(taskRoot), { recursive: true });
  fs.writeFileSync(path.join(queueDir(taskRoot), a.id + ".md"), recordDirection("---\n" + front.join("\n") + "\n---\n# " + title + "\n\n## In plain English\n\n" + english + "\n\n## Goal\n\n" + goal + "\n\n## Plan\n\n" + (a.plan || "1. " + title) + "\n", a.steer, "Queued " + a.id), { flag: "wx" });
  // The session that builds the queue runs it, so only it decides proposals (a research session
  // could accept another's proposal while the queue was being planned).
  if (!a.proposed && !lanes(taskRoot).length) joinLane(taskRoot);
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
  const item = id && find(taskRoot, id), remove = a["remove-wait"];
  if (!item || a._.length !== 3 || !/^-?\d+(\.\d+)?$/.test(n || "")) die('usage:  task.js queue rank <id> <n> [--remove-wait "<one complete wait entry>"]');
  if (!["queued", "proposed"].includes(item.status)) die("item " + item.id + " is " + item.status + ", so it cannot be ranked. Nothing was changed.");
  if (item.status === "proposed" && field(item.text, "proposed_by") === sessionId()) die("this session proposed " + item.id + "; the queue session decides whether it runs. Nothing was changed.");
  laneOnly(taskRoot, item, "accepts", Boolean(remove));
  setFields(item, text => {
    if (!["queued", "proposed"].includes(field(text, "status"))) die("item " + item.id + " is " + field(text, "status") + ", so it cannot be ranked. Nothing was changed.");
    const update = { status: "queued", rank: n, changed_by: sessionId() || "unknown" };
    if (remove) {
      const waits = waitsOf(field(text, "waits_on"));
      if (!waits.includes(remove)) die("Item " + item.id + " has no wait named " + JSON.stringify(remove) + ". Current waits: " + waits.join(", "));
      update.waits_on = waits.filter(w => w !== remove).join(", ");
    }
    return update;
  }, a.steer, "Rank " + item.id + " at " + n + (remove ? " and remove wait " + remove : ""));
  writePage(taskRoot);
  const all = items(taskRoot), order = all.filter(i => i.status === "queued").map(i => i.id);
  const current = all.find(i => i.id === item.id), why = blocker(current, all);
  say((item.status === "proposed" ? "Accepted " : "Moved ") + item.id + " to rank " + n + ". Queue by rank: " + order.join(", ") + ".");
  if (why) say(item.id + " " + why + "." + (why.startsWith("waits on ") ? ' If the owner changed a prerequisite, use --remove-wait "<one complete wait entry>". Current waits: ' + field(current.text, "waits_on") : ""));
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
  const active = all.filter(i => i.current);
  const hold = readHold(taskRoot);
  if (hold) say("Queue " + hold + ".");
  if (!active.length) return say("The queue is empty. See " + boardName(taskRoot) + "/SESSION.md.");
  for (const i of active) say([i.id, i.status, i.verdict || blocker(i, all) || "ready", i.title + route.suffix(i)].join("  |  "));
  if (proposalNote(all)) say(proposalNote(all));
}

/** "Queue: 2 ready, 1 taken, 3 waiting, 5 done." with ", 1 proposed" while any proposal waits. */
function counts(all) {
  const state = i => (i.status !== "queued" ? i.status : blocker(i, all) ? "waiting" : "ready");
  const kinds = ["ready", "taken", "waiting", "done", ...(all.some(i => i.status === "proposed") ? ["proposed"] : [])];
  return "Queue: " + kinds.map(k => all.filter(i => i.current && state(i) === k).length + " " + k).join(", ") + ".";
}

function next(a, { taskRoot }) {
  if (a.compact && !a.brief) die("Use next <item> --brief --compact for a research handoff.");
  if (!goalGaps(taskRoot).length) writePage(taskRoot);
  const pause = readHold(taskRoot);
  const held = openIn(taskRoot, sessionId());
  const cancelled = held.map(t => cancelNote(taskRoot, t.text)).filter(Boolean);
  if (pause) return say([...cancelled, "Queue " + pause + ". Work you already hold may finish. Wait for the owner's release."].join("\n"));
  if (held.length && !a.brief) {
    const [first] = held, item = field(first.text, "item");
    const command = item ? finishItem(item) : TASK + ' finish --checked "<command> -> <result>" --left "<what is left, or none>"';
    const note = held.length === 1 ? "Task " + first.id + " is still open in this session. Finish it before taking the next item:\n  " + command
      : "Open tasks in this session: " + held.map(t => t.id).join(", ") + ". Use task.js finish --task <id> to finish a specific task.";
    return say([...cancelled, note, "To dispatch another ready item, run task.js next --brief."].join("\n"));
  }
  const all = items(taskRoot);
  const available = all.filter(i => !blocker(i, all));
  const unsuitable = i => a.brief && !a.model ? "" : route.mismatch(i, a.model);
  const ready = available.filter(i => !unsuitable(i));
  // next <id> names one ready item, for a session that must pass over the first one (the owner said
  // not to run it, or skipping it was refused): Study 3b sessions stopped there with others ready.
  const asked = a._[0] && all.find(i => i.id.toLowerCase() === a._[0].toLowerCase());
  if (a._[0] && !asked) die("no item " + a._[0] + " in the queue. Run task.js next to see what is ready.");
  if (asked && blocker(asked, all)) die("item " + asked.id + " is not ready: " + blocker(asked, all) + ".");
  if (asked && unsuitable(asked)) die(asked.id + " is " + unsuitable(asked) + ". Request its handoff with next " + asked.id + " --brief.");
  const item = asked || ready[0];
  const proposals = proposalNote(all);
  const { broken, stuck } = deadEnds(all, never);
  if (available.length) {
    const why = cannotStart(taskRoot, all);
    if (why) die(why);
  }
  // Three ways to have nothing ready, each with its own words: stuck (a dependency can never be met,
  // which the session must fix), waiting (on the owner or a running item), finished.
  if (!item) {
    if (available.length) return say("Ready for other workers: " + available.map(i => i.id + route.suffix(i)).join(", ") + ". Use next <id> --brief to dispatch one.");
    const left = all.filter(i => !["done", "skipped", "proposed"].includes(i.status));
    if (proposals) say("No item is ready, but proposals wait for you. Accept or reject each, then run task.js next again.\n" + proposals);
    else if (broken.length || stuck.length) die("The queue is stuck: no item is ready. " + fixDeps(taskRoot, [...broken, ...stuck]) + "\n" + counts(all));
    else say(left.length ? "No item is ready: the rest wait on the owner or on an item still running. Stop here unless the user said otherwise."
      : "No item is ready: the queue is finished. Stop here unless the user said otherwise.");
    for (const i of left) say("  " + i.id + ": " + blocker(i, all));
    say(counts(all));
    if (left.length || proposals) return;
    const closed = new Set(all.filter(i => i.current && i.status === "done").map(i => i.id.toLowerCase()));
    return say(require("./closing-report.js").report(rows(taskRoot).filter(r => closed.has(r.item?.toLowerCase())), taskRoot, boardName(taskRoot) + "/SESSION.md"));
  }
  // A dispatcher hands the brief to a worker unread, so proposals are decided before any worker starts.
  if (a.brief && proposals) return say(proposals + "\nDecide these before the next worker starts, then run task.js next --brief again.");
  if (a.brief) return say(brief(taskRoot, item, a.compact));
  const others = ready.filter(i => i !== item).map(i => i.id);
  if (proposals) say(proposals + "\n\n");
  say("Next: " + itemText(item));
  journal(taskRoot, "shown " + item.id + " " + (sessionId() || "-"));
  say("\nClaim it:  " + TASK + " begin --from " + item.id + route.claimModel(item) + " --files <the files you will change>\n" + counts(all)
    + (others.length ? " Also ready: " + others.join(", ") + " (task.js next <id> shows one)." : "")
    + (stuck.length ? "\nCan never start: " + stuck.join("; ") + ". Skip each, or correct its waits_on line." : ""));
}
/** An item as its worker needs it. */
const itemText = item => item.id + " " + item.title + (item.adoptIf ? "\nAdopt if: " + item.adoptIf : "") + "\n\n" + plain.brief(item.text) + "\n\nPlan:\n" + section(item.text, "Plan");

/** What begin adds for a queue item: the item, unless next has just shown it here, and how to close it. */
function claimed(taskRoot, item) {
  const last = journalText(taskRoot).split(/\r?\n/).findLast(l => l.endsWith(" " + (sessionId() || "-")) && / shown \S+ \S+$/.test(l));
  return (last?.includes(" shown " + item.id + " ") ? "" : itemText(item) + "\n")
    + "Close it:  " + TASK + " finish --item " + item.id + ' --checked "<command> -> <result>" --verdict <' + VERDICTS.join("|") + '> --result <file> --summary "<finding, number and reliability>" --left "<limit or none>" --commit "<message>" --next\n'
    + "--commit saves files and records. --next shows the next item. Add --files <paths> to claim it.\n" + codingCheck(item.id);
}

/** The item finish --next may claim, or undefined when a hold, a proposal or a planning mistake needs a decision first. */
function nextReady(taskRoot, model) {
  const all = items(taskRoot);
  return readHold(taskRoot) || proposalNote(all) || cannotStart(taskRoot, all) ? undefined : all.find(i => !blocker(i, all) && !route.mismatch(i, model));
}

/** Whether every item on the page is closed. */
const finished = taskRoot => items(taskRoot).filter(i => i.current).every(i => ["done", "skipped"].includes(i.status));

/** Keep the words for running workers; the live page shows the resulting change. */
function steer(a, { taskRoot }) {
  const words = a._.slice(1).join(" ").trim();
  if (!words || !a.change) die('usage:  task.js queue steer "<the owner\'s words>" --change "<what you changed in the queue>"');
  const change = a.change.replace(/\s+/g, " ").trim();
  withBoardLock(taskRoot, "queue-steers", () => {
    if (!goalText(taskRoot)) die("Write the owner's end goal first in " + boardName(taskRoot) + "/SESSION.md:\n\n" + GOAL_TEMPLATE);
    const line = "- " + local(new Date().toISOString()) + ", owner: " + JSON.stringify(words) + ". Changed: " + change;
    fs.mkdirSync(queueDir(taskRoot), { recursive: true });
    fs.appendFileSync(steerFile(taskRoot), line + "\n");
  });
  writePage(taskRoot);
  say("Recorded in " + boardName(taskRoot) + "/SESSION.md: " + change);
}

/** Everything a fresh worker needs for one item, so it starts from a small context: the owner's end
 *  goal, the item, the standing rules, earlier items' decisions, the results it builds on, the
 *  commands and the reply wanted. */
function brief(taskRoot, item, compact) {
  const rules = fs.existsSync(rulesFile(taskRoot)) ? readText(rulesFile(taskRoot)).trim() : "";
  const done = rows(taskRoot);
  const archived = new Set(items(taskRoot).filter(i => !i.current).map(i => i.id.toLowerCase()));
  const decisions = decisionLines(done.filter(r => !archived.has(r.item?.toLowerCase())));
  const change = latestChange(taskRoot), direction = itemDirections([item]).at(-1);
  const builds = item.after.map(id => done.filter(r => r.item.toLowerCase() === id.toLowerCase()).pop()).filter(Boolean)
    .map(r => "- " + r.item + " " + r.verdict + ": " + (r.summary || JSON.stringify(r.result?.data ?? null).slice(0, 300)) + (r.result?.path ? " (results: " + r.result.path + ")" : ""));
  if (compact) return route.compact(item, goalText(taskRoot), rules, steerLines(taskRoot).at(-1), direction, builds);
  return [
    "You are doing one queue item in this folder. Finish it this turn.",
    "", "The owner's end goal, which this item serves (" + boardName(taskRoot) + "/SESSION.md):", planText(goalText(taskRoot)),
    ...(change ? ["", "Latest plan change: " + change] : []),
    "", "Item " + item.id + ": " + item.title + route.suffix(item), ...(item.adoptIf ? ["Adopt if: " + item.adoptIf] : []),
    "", plain.brief(item.text), "", "Plan:", section(item.text, "Plan"),
    ...(direction ? ["", "Latest direction for this item:", direction] : []),
    ...(rules ? ["", "Standing rules from the owner (" + boardName(taskRoot) + "/SESSION.md):", rules] : []),
    ...(decisions.length ? ["", "Decisions and open questions from earlier items, newest first:", ...decisions.slice(0, BRIEF_DECISIONS)] : []),
    ...(decisions.length > BRIEF_DECISIONS ? ["See " + boardName(taskRoot) + "/results.jsonl for all " + decisions.length + " decisions."] : []),
    ...(builds.length ? ["", "Results this item builds on:", ...builds] : []),
    "", "Steps:", "T = " + TASK,
    "1. T begin --from " + item.id + route.claimModel(item) + " --files <paths>",
    "   If begin is refused, fix command errors and retry. Otherwise stop and report " + item.id + " and the reason to the dispatcher.",
    "2. Run commands in the foreground. For long Bash commands allow 600000 ms and wait in steps of up to 10 minutes. Never start a background job.",
    "3. " + finishItem(item.id, "T"),
    "   " + codingCheck(item.id, "T"),
    "   failed and inconclusive are allowed results; never write numbers you did not measure.",
    "4. Commit your files and the task board files with the command finish prints.",
    "5. In five lines or fewer, give the item, verdict, numbers, files, problems and owner decisions.",
  ].join("\n");
}

/** task_list/SESSION.md, the live session page: rewritten from the item files and results.jsonl after
 *  every add, skip, begin --from and finish, so it is current without the model writing it. */
function writePage(taskRoot) {
  if (!fs.existsSync(queueDir(taskRoot)) && !fs.existsSync(pageFile(taskRoot))) return null;
  return withBoardLock(taskRoot, "queue-page", () => pageStore.refresh(taskRoot, inputs => refreshPage(taskRoot, inputs)));
}

function startup(taskRoot, session) {
  if (!fs.existsSync(queueDir(taskRoot))) return;
  withBoardLock(taskRoot, "queue-page", () => {
    const all = items(taskRoot), open = openTasks(taskRoot);
    if (all.some(i => !i.archived) && finishedPlan(all, open)) {
      archiveFinishedPlan(taskRoot, all, open, optionalText(pageFile(taskRoot)));
    } else {
      archiveClosed(taskRoot, all, new Set(open.map(t => t.id)), true);
      if (fs.existsSync(goalFile(taskRoot))) pageStore.archiveNotes(taskRoot, new Set([session, ...open.map(t => ownerOf(t.text))]));
    }
    pageStore.refresh(taskRoot, inputs => refreshPage(taskRoot, inputs));
    if (!goalGaps(taskRoot).length) archivePlans(taskRoot);
  });
}

const finishedPlan = (all, open) => all.length && all.every(i => ["done", "skipped"].includes(i.status))
  && !open.some(t => field(t.text, "item"));

function archiveFinishedPlan(taskRoot, all, open, page) {
  if (all.some(i => !i.archived)) pageStore.archiveSession(taskRoot, page);
  pageStore.archiveNotes(taskRoot);
  withBoardLock(taskRoot, "queue-steers", () => archiveNote(taskRoot, "queue/STEERS"));
  archiveClosed(taskRoot, all, new Set(open.map(t => t.id)));
}

function savePlan(taskRoot, values) {
  const replaceFinished = ["goal", "target", "done"].every(key => values[key]?.trim()) && (page => {
    const all = items(taskRoot), open = openTasks(taskRoot);
    if (!finishedPlan(all, open)) return false;
    archiveFinishedPlan(taskRoot, all, open, page);
    return true;
  });
  pageStore.setGoal(taskRoot, values, replaceFinished || undefined);
  writePage(taskRoot);
}

function refreshPage(taskRoot, inputs) {
  heads.clear();
  const all = items(taskRoot);
  // Counts, waiting reasons and the next list share one check per item for this render only.
  for (const item of all) item.pageView = {};
  const active = all.filter(i => i.current);
  const archived = new Set(all.filter(i => !i.current).map(i => i.id.toLowerCase()));
  const stages = pageStore.notes(taskRoot);
  const hold = readHold(taskRoot);
  if (!all.length && !stages.length && !goalText(taskRoot) && !hold && !fs.existsSync(pageFile(taskRoot))) return null;
  const list = (lines, none) => (lines.length ? lines.join("\n") : none);
  const recent = new Set(active.filter(i => i.status === "done").map(i => i.id.toLowerCase()));
  const results = rows(taskRoot);
  const done = results.filter(r => recent.has(r.item?.toLowerCase())).reverse();
  const archivedResults = results.filter(r => archived.has(r.item?.toLowerCase())).length;
  const link = file => "../".repeat(boardName(taskRoot).split("/").length) + encodeURI(file).replace(/#/g, "%23");
  const when = r => [r.finished && local(r.finished), r.task && "task " + r.task, ...spentText(r.metrics)].filter(Boolean).join(", ");
  const goal = goalText(taskRoot);
  const rules = optionalText(rulesFile(taskRoot)).trim();
  const changes = [...new Set([...steerLines(taskRoot), ...itemDirections(active)].map(changeText).filter(Boolean))];
  const ready = active.filter(i => !blocker(i, all)), asked = openQuestions(done, steerLines(taskRoot)).map(q => q.item + " asks: " + q.question);
  const page = [
    "# Queue session", "", ...(goal ? [planBlock(goal), ""] : []),
    "## Queue status", "", counts(all),
    ...(!goal ? ["", "Set the plan with task.js queue goal before starting an item."] : []),
    ...(changes.length ? ["", "## Latest changes", "", ...changes.map(change => "- " + change)] : []),
    "", "## Now", "", list(all.filter(i => i.status === "taken").map(i => "- " + i.id + " " + i.title + route.suffix(i) + " (task " + i.task + ")" + (field(i.text, "cancelled") ? "; cancelled by the owner: " + field(i.text, "cancelled") : "")), "- nothing running"),
    "", "## Done, newest first", "", list(done.slice(0, 25).map(r => "- **" + r.item + " " + r.title + "**: " + r.verdict + (when(r) ? " (" + when(r) + ")" : "") + "." + (r.summary ? " " + r.summary.replace(/\s+/g, " ").slice(0, 240) : "") + (r.result?.path ? " [Results](" + link(r.result.path) + "), " + evidence.checkedBy(r) + "." : "") + (" " + evidence.fault(repoTop(taskRoot), results, r)).trimEnd()), "- nothing yet")
      + (done.length > 25 ? "\n- and " + (done.length - 25) + " more: task.js queue" : ""),
    "", "## Next", "", list(ready.map((i, n) => (n + 1) + ". " + i.id + " " + i.title + route.suffix(i)), "- nothing ready"),
    ...(all.some(i => i.status === "proposed") ? ["", "## Proposed, waiting for the queue session", "", all.filter(i => i.status === "proposed").map(i => "- " + i.id + " " + i.title).join("\n")] : []),
    "", "## Waiting on you", "", list([...(hold ? ["- Queue " + hold + "."] : []), ...all.filter(i => i.status === "queued" && i.owner.length).map(i => "- " + i.id + " " + i.title + ": " + i.owner.join("; ")), ...asked.map(q => "- " + q)], "- nothing"),
    "", "## Waiting on other items", "", list(all.filter(i => i.status === "queued" && !i.hold && !i.owner.length && blocker(i, all)).map(i => "- " + i.id + " " + i.title + ": " + blocker(i, all)), "- nothing"),
    ...(active.some(i => i.status === "skipped") ? ["", "## Skipped", "", active.filter(i => i.status === "skipped").map(i => "- " + i.id + " " + i.title + ": " + field(i.text, "skipped_because")).join("\n")] : []),
    ...(rules ? ["", "## Standing rules", "", rules.replace(/^#{1,4} /gm, "##$&")] : []),
    ...(archived.size ? ["", "## History", "", archived.size + " archived item" + (archived.size === 1 ? "" : "s") + ". "
      + archivedResults + " saved result" + (archivedResults === 1 ? "" : "s") + ". [Queue archive](queue/archive/) · [Archived sessions](archive/queue-plans/) · [Results ledger](results.jsonl)."] : []),
  ];
  if (stages.length) page.push("", "## Stage updates", "", ...stages.map(n => "### " + n.name + "\n\n" + n.text + "\n"));
  const short = text => text.replace(/\s+/g, " ").slice(0, 360);
  const live = all.filter(i => i.status === "taken"), waiting = all.filter(i => i.status === "queued" && i.owner.length);
  const view = { Queue: counts(all), Target: short(section(goalText(taskRoot), "Session target")) || "not set", Running: live.map(i => i.id + route.suffix(i) + " (task " + i.task + ")" + (field(i.text, "cancelled") ? " cancelled" : "")).join(", ") || "none",
    Lanes: describeLanes(taskRoot),
    "Waiting on you": [hold, ...waiting.map(i => i.id + " " + i.owner.join(", ")), ...asked].filter(Boolean).join("; ") || "nothing",
    Next: ready.slice(0, 3).map(i => i.id + " " + i.title + route.suffix(i)).join(", ") || "nothing ready",
    "Latest result": done.length ? short(done[0].item + " " + done[0].verdict + " " + (done[0].summary || "")) : "none",
    "Latest stage": stages.length ? short(stages[0].name + " - " + stages[0].text) : "none" };
  pageStore.publish(taskRoot, page.join("\n") + "\n", view, inputs);
  return pageFile(taskRoot);
}

const fmt = x => Math.round(x).toLocaleString("en-US");
/** An item's cost and what finish refused, from its row's metrics: ["12 min", "1,234,567 priced tokens", "refused once"]. */
function spentText(m) {
  if (!m) return [];
  return [m.minutes !== null && m.minutes !== undefined && m.minutes + " min", Number.isFinite(m.priced) && fmt(m.priced) + " priced tokens",
    m.finishRefusals && "finish refused " + m.finishRefusals + " time" + (m.finishRefusals === 1 ? "" : "s")].filter(Boolean);
}
/** A fresh session can outlive a hold before it joins and starts receiving board changes. */
function stateLine(taskRoot) {
  const all = items(taskRoot);
  if (!readHold(taskRoot) && !all.some(i => ["queued", "taken", "proposed"].includes(i.status))) return "";
  const first = all.find(i => !blocker(i, all));
  return "Queue board. If the owner says you run this queue, start with task.js begin --from " + (first?.id || "<id>") + " --files <files> --owner-confirmed: it joins you and shows the item. For the current state use task.js queue status --full."
    + " Live page: " + boardName(taskRoot) + "/SESSION.md.";
}

/** Queue mode: this session's lane runs the queue (LANE), an item has started, and an item is ready or
 *  running, so it works while the owner is away and nobody answers a question; it would wait until
 *  the owner returns (owner, 25 November 2026). While the queue is being built the owner is there.
 *  The audit found the old rule (this session once took an item) refused questions after the queue
 *  had finished and never applied to a restarted session. Read by the ask gate and the stop gate. */
function inQueue(taskRoot, session) {
  const me = laneId(session);
  if (!me || !lanes(taskRoot).includes(me) || readHold(taskRoot)) return false;
  const all = items(taskRoot);
  return all.some(i => ["taken", "done"].includes(i.status)) && all.some(i => i.status === "taken" || (!blocker(i, all) && !route.mismatch(i, undefined, me)));
}
const AWAY = "Queue mode: the owner is away, so a question stops the queue until they return. Do not ask: decide it yourself (the safer choice when unsure) and write the question and your choice in finish --left.";

/** begin --from: the item to take, refused unless it is ready. */
function itemToTake(taskRoot, id, model, ownerConfirmed) {
  const all = items(taskRoot);
  const item = all.find(i => i.id.toLowerCase() === String(id).toLowerCase());
  if (!item) die("no item " + id + " in the queue. Run task.js next to see what is ready. Nothing was changed.");
  const why = blocker(item, all) || route.mismatch(item, model);
  if (why) die("item " + item.id + " cannot start: " + why + ". Run task.js next to see what is ready. Nothing was changed.");
  const stop = cannotStart(taskRoot, all);
  if (stop) die(stop + "\nNothing was changed.");
  if (ownerConfirmed && !lanes(taskRoot).includes(laneId())) joinLane(taskRoot);
  requireRunner(taskRoot, item);
  return { ...item, goal: section(item.text, "Goal"), plan: section(item.text, "Plan") };
}
/** Marks the item taken by the task. Returns why not
 *  when the item changed after begin read it (skipped meanwhile): begin then removes its record and claim. */
function take(item, taskId, taskRoot) {
  let why = "";
  setFields(item, text => {
    if ((field(text, "status") || "queued") === "queued") return { status: "taken", task: taskId, session: sessionId() };
    why = field(text, "status") + (field(text, "skipped_because") ? ": " + field(text, "skipped_because") : "");
    return null;
  });
  writePage(taskRoot);
  return why;
}

/** finish: refuses a missing or unknown verdict for a queue item, or a results file that is not there.
 *  A verdict on a task with no item, on a board with a queue, is refused too: the item it ran would
 *  stay queued (Study 3b: a Haiku worker began with a title instead of --from, and its item never
 *  closed). --item <id> ties the task to its item at finish. */
function checkVerdict(a, record, taskRoot, taskId, pendingCheck = false) {
  const linked = field(record, "item");
  if (linked && a.item && linked.toLowerCase() !== a.item.toLowerCase()) die("Task " + taskId + " holds item " + linked + ". Nothing was changed.");
  const itemId = linked || a.item || "";
  if (!itemId && !a.verdict) return null;
  if (a.item && !find(taskRoot, a.item)) die("no item " + a.item + " in the queue. Run task.js queue to see the items. Nothing was changed.");
  // A task closes only the item it holds, or an unclaimed one; a done item of its own is a retried
  // finish (the first attempt stopped after writing the row), which recordResult does not repeat.
  const item = itemId ? find(taskRoot, itemId) : null;
  if (item && !linked && (item.model || item.lane)) die("Claim routed item " + item.id + " with begin --from before closing it.");
  if (pendingCheck && (item?.status !== "taken" || item.task !== taskId || field(item.text, "cancelled"))) die("This coding check needs an active, uncancelled claim on " + itemId + ".");
  if (item && item.task && item.task !== taskId) die("item " + item.id + " belongs to task " + item.task + ", not task " + taskId + ". Nothing was changed.");
  if (item && !item.task && !["queued", "taken"].includes(item.status)) die("item " + item.id + " is " + item.status + ", so no task can close it. Nothing was changed.");
  const all = items(taskRoot);
  // --item ties a task begun without --from to an item, so it passes the check begin --from makes (the
  // audit closed an item the owner was holding this way, and its dependent started).
  const why = item && !item.task && !linked && claimOf(taskRoot, item.id)?.task !== taskId ? blocker(item, all) : "";
  if (why) die("item " + item.id + " cannot be closed by this task: " + why + ". Nothing was changed.");
  if (!itemId && all.length) {
    const title = field(record, "title"), named = all.find(i => i.status !== "done" && (new RegExp("\\b" + i.id + "\\b", "i").test(title) || title.toLowerCase().includes(i.title.toLowerCase())));
    die("This task has no queue item, so --verdict would close none" + (named ? " (its title names " + named.id + ")" : "") + ". Add --item <id> for the item it ran, or leave --verdict out if it ran none.");
  }
  if (!VERDICTS.includes(a.verdict)) die("finish needs --verdict " + VERDICTS.join(", ") + (itemId ? " for queue item " + itemId : "") + ". failed and inconclusive are allowed; never write numbers you did not measure.");
  // A verifier adopted an error of 9 against a limit of 2, once without running its check and once with an empty script.
  if (item?.check && a.verdict === "adopted" && a.run?.join(" ") !== item.check.replace(/["']/g, "")) die("item " + item.id + " is adopted only by its own check. End finish with --run " + item.check + ". Nothing was changed.");
  // A verdict that reports a measurement names the file holding it; one that reports no measurement
  // says why. The audit adopted an item with neither, and its dependent started.
  if (!["failed", "inconclusive"].includes(a.verdict) && !a.result) die("--verdict " + a.verdict + " needs --result <the results file the run wrote>: an item that builds on this one reads it. A run with no results file finishes failed or inconclusive, with the cause in --summary. To close a coding item on its test, end the command with --run <program> [args] in place of --checked. Nothing was changed.");
  if (["failed", "inconclusive"].includes(a.verdict) && !a.summary) die("--verdict " + a.verdict + ' needs --summary "<what went wrong, in two or three plain sentences>". Nothing was changed.');
  if (a.result && !pendingCheck && !fs.existsSync(path.resolve(a.result))) die("--result " + a.result + " does not exist. Point it at the file the run wrote, or leave it out for a failed run.");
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
    const blob = blobFor(root, file, Boolean(a.verified));
    if (!blob || a.verified) data = null;
    if (a.verified && !blob) throw new Error("Git could not verify the coding receipt. The item stays open.");
    result = { path: path.relative(root, file).replace(/\\/g, "/"), sha256: sha256(bytes), blob, data, ...(a.verified ? { verified: a.verified } : {}) };
  }
  // The commit the work ran on. The row is written before the work is committed and results.jsonl is
  // in that commit, so no row can name the commit holding its own results: result.blob ties the two.
  let ranAt = "";
  try { ranAt = require(GITREAD).headFiles(root).sha; } catch { /* no commit yet */ }
  const item = itemId ? find(taskRoot, itemId) : null;
  if (item?.status === "queued" && claimOf(taskRoot, item.id)?.task !== taskId) {
    whileRunning(taskRoot, () => claim(taskRoot, item, taskId));
  }
  // One row per task: a retried finish keeps the row its first attempt wrote.
  const earlier = rows(taskRoot).find(r => r.task === taskId && r.item === (itemId || ""));
  const cancelled = item ? field(item.text, "cancelled") : "";
  const row = earlier || { item: itemId || "", task: taskId, title, verdict: a.verdict, adoptIf: item?.adoptIf || "", summary: a.summary || "", left: a.left || "",
    ...(item?.model ? { requestedModel: item.model } : {}), ...(item?.lane ? { assignedLane: item.lane } : {}),
    ...(cancelled ? { cancelled } : {}), result, ran_at: ranAt, finished: new Date().toISOString(), metrics };
  return {
    line: "- verdict: " + row.verdict + (row.adoptIf ? " (adopt if: " + row.adoptIf + ")" : "") + (row.result ? "; result " + row.result.path + " sha256 " + row.result.sha256.slice(0, 12) : "; no results file") + "; row in " + boardName(taskRoot) + "/results.jsonl"
      + (row.result?.blob ? ". Commit " + row.result.path + " with the work: an item that needs this result starts once it is committed" : ""),
    files: [path.join(taskRoot, "results.jsonl"), ...(item ? [item.path] : []), ...(items(taskRoot).length ? [pageFile(taskRoot)] : [])],
    publish(record) {
      if (!earlier) withBoardLock(taskRoot, "results", () => {
        const known = rows(taskRoot);
        if (known.some(r => r.task === taskId && r.item === row.item)) return;
        const captured = result && known.find(r => r.captured && r.result?.path === result.path && r.result.sha256 === result.sha256);
        if (captured) row.previouslyCapturedAt = captured.finished;
        fs.appendFileSync(path.join(taskRoot, "results.jsonl"), JSON.stringify(row) + "\n");
      });
      if (item) setFields(item, { status: "done", verdict: row.verdict, task: taskId }, null, null, record);
      writePage(taskRoot);
    },
  };
}

const USAGE = [
  'usage:  task.js queue            (list the items)',
  '        task.js queue --help     (show the commands)',
  '        node "$HOME/.claude/task-system/add-flow.js" <list.json>   (run from the project folder)',
  'Use a JSON array with id, title, model and optional after. Retry the same list to resume. Use fresh IDs for a new run.',
  '        task.js queue add "<title>" --id <id> [--rank <n>] [--goal <goal>] [--english <explanation>] [--plan <steps>]',
  '            [--model <label>] [--lane <worker>] [--waits-on "a,b,owner: <reason>"] [--adopt-if "<rule>"] [--check "<command>"] [--proposed]',
  '        task.js next [<id>] [--model <label>] [--brief [--compact]]',
  '        task.js queue skip <id> "<why>"',
  '        task.js queue rank <id> <n> [--remove-wait "<one complete wait entry>"] [--steer "<owner words>"]',
  '        task.js queue steer "<the owner\'s words>" --change "<what you changed>"',
  '        task.js queue lane [--replace <ended lane>] [--owner-confirmed] [--mode interactive|unattended]',
  '        task.js queue leave    (this session stops running the queue)',
  '        task.js queue pause [reason]',
  '        task.js queue release',
  '        task.js queue page',
  '        task.js queue status [--full]',
  '        task.js queue goal --goal <project> --target <run> --done <success>',
  '        task.js queue note <stage> [<update>] [--replace <old text> | --append]',
  '        task.js queue return <id> "<why>"   (give back an item this session claimed)',
  '        task.js queue note <stage> --archive',
  '',
  "Use one task for one change. Queue three or more results, priorities, dependencies or work while the owner is away. Say which you chose.",
  "Set all three goals. Pause before adding items if the owner wants to review the order. Save standing rules in queue/RULES.md.",
  "Use the owner's order and IDs. Give each result a plan and a decision rule. Omit --adopt-if for measurements. Name the command that decides adoption with --check.",
  "Use A for any finish. A:result needs saved evidence. Failed and inconclusive verdicts block it. Use A:adopted for acceptance.",
  "Show the queue. Start when the owner has authorized the run. Release a pause only on their word.",
  "",
  "Run task.js next. Rank or skip proposals first. For a stuck queue, skip or correct each item it names and try next again.",
  "If nothing is ready and no proposal waits, send the report or quote that line if it prints none, and stop.",
  "Use task.js begin --from <id> --files <paths>. Add --owner-confirmed to join when the owner says you run the queue.",
  "Match --model on begin. Only the provider receipt proves which model ran. Use --lane to name a worker.",
  "Give helpers separate briefs. Each waits for its own `begin --from` before writing. Use files add <path> --task <number> to widen a claim.",
  "On refusal, correct it and retry once. Report a second refusal and stop that item. Return work you cannot do.",
  "",
  "Follow the finish command from begin. Never write numbers you did not measure. Explain failures and uncertainty in --summary.",
  "For coding checks put --run last in place of --checked and --result. Failure keeps the claim open.",
  "Add named files only, then git commit -m <message> -- <files>. Commit rules or proposals separately. Work that needs a tracked result starts only once the file is committed. The queue checks ignored files on disk.",
  "",
  "On changes use --steer \"<owner's words>\" with add, rank or skip. For questions, answer in a few lines, then carry on.",
  "Unattended, decide open questions yourself and record the safer choice in --left. Leave owner decisions inconclusive.",
  "On cancellation, skip the item. Stop the job, then finish it `inconclusive` with the reason or report what you measured.",
  "Only after the owner confirms a session ended, replace its lane and run task.js adopt <number> --ended <session> --owner-confirmed.",
  "Advice and proposals give no right to claim. As a proposer, check status and results before adding new ideas with --proposed.",
  "Do not run experiments, take items or commit.",
].join("\n");

function run(cmd, a, board) {
  if (cmd === "next") return next(a, board);
  if ((a.model !== undefined || a.lane !== undefined) && a._[0] !== "add") die("--model and --lane apply to queue add.");
  if (a["remove-wait"] !== undefined && (a._[0] !== "rank" || !a["remove-wait"].trim())) die('--remove-wait needs one complete wait entry and applies to queue rank.');
  if (a._[0] === "rank" && a["waits-on"] !== undefined) die('To remove a prerequisite, use queue rank with --remove-wait "<one complete wait entry>".');
  if (["pause", "release"].includes(a._[0])) {
    const paused = a._[0] === "pause";
    if (!paused && a._.length > 1) die("usage: task.js queue release");
    const result = setHold(board.taskRoot, paused, a._.slice(1).join(" "));
    writePage(board.taskRoot);
    return say(result);
  }
  if (a._[0] === "status") return say(pageStore.status(board.taskRoot, sessionId(), a.full, inputs => refreshPage(board.taskRoot, inputs)));
  if (a._[0] === "goal") { savePlan(board.taskRoot, a); return say("Goal saved on the session page."); }
  if (a._[0] === "note") {
    const [, name, text] = a._;
    if (a.archive) {
      if (!name || text !== undefined || a.replace) die("Use task.js queue note <stage> --archive.");
      if (!pageStore.archiveStage(board.taskRoot, name)) die("Unknown stage: " + name);
      writePage(board.taskRoot);
      return say("Stage archived: " + name);
    }
    if (name && text === undefined) {
      const stage = pageStore.readNote(board.taskRoot, name);
      if (!stage) die("Unknown stage: " + name);
      return say(stage.text);
    }
    const lost = pageStore.note(board.taskRoot, name, text, a.replace, sessionId() || "unknown", a.append);
    writePage(board.taskRoot);
    return say("Stage saved: " + name + (lost ? ". It replaced: " + lost.replace(/\s+/g, " ").slice(0, 200) + ". To keep both, use --append." : ""));
  }
  if (a._[0] === "add") return add(a, board);
  if (a._[0] === "skip") return skip(a, board);
  if (a._[0] === "rank") return rank(a, board);
  if (a._[0] === "steer") return steer(a, board);
  if (a._[0] === "lane") return lane(a, board);
  if (a._[0] === "leave") return leave(board);
  if (a._[0] === "page") return say("Wrote " + (writePage(board.taskRoot) || "nothing (the queue is empty)"));
  if (a._.length) die(USAGE);
  return list(board);
}

/** queue lane [--replace <lane>]: this session's lane runs the queue from now on, when the owner says
 *  so; --replace takes the place of a lane whose session ended. Other lanes, and their claims, stay. */
function lane(a, { taskRoot }) {
  if (!laneId()) die("this shell has no session id and no HARNESS_LANE, so there is no lane to add. Nothing was changed.");
  if (a.mode && (!sessionId() || !["interactive", "unattended"].includes(a.mode))) die("--mode interactive or unattended needs a named session.");
  if (a.replace && !lanes(taskRoot).includes(a.replace)) die("no lane " + a.replace + " in " + boardName(taskRoot) + "/queue/LANE (" + (lanes(taskRoot).join(", ") || "empty") + "). Nothing was changed.");
  const runners = lanes(taskRoot);
  if ((a.replace || (runners.length && !runners.includes(laneId()))) && !a["owner-confirmed"]) {
    die("Only join or replace another runner with the owner's agreement. Use queue lane --owner-confirmed after confirmation.");
  }
  joinLane(taskRoot, laneId(), a.replace || "", a.mode);
  say("This session (lane " + laneId() + ") runs the queue." + (lanes(taskRoot).length > 1 ? "\nLanes: " + describeLanes(taskRoot) + "." : ""));
  if (a.mode) say("Question mode: " + a.mode + ".");
}
/** queue leave: this session stops running the queue (the owner says it leaves). Only its own lane goes. */
function leave({ taskRoot }) {
  const me = laneId();
  if (!me || !lanes(taskRoot).includes(me)) return say("This session (lane " + (me || "none") + ") is not in " + boardName(taskRoot) + "/queue/LANE. Nothing was changed.");
  joinLane(taskRoot, "", me, "unattended");
  const held = openIn(taskRoot, sessionId()).filter(t => field(t.text, "item"));
  say("This session no longer runs the queue.\nLanes: " + describeLanes(taskRoot) + "."
    + (held.length ? " It still holds task " + held.map(t => t.id).join(", ") + ": finish it, or a later session adopts it once the owner says this one has ended." : ""));
}

/** queue return: a claimed item waits in the queue again, with its id and rank. */
function giveBack(taskRoot, item, taskId, why) {
  withLock(taskRoot, item.id, () => fs.writeFileSync(item.path, replaceSection(readText(item.path), "Returned", why)));
  setFields(item, { status: "queued", task: "", session: "" });
  release(taskRoot, item, taskId);
  writePage(taskRoot);
}

/** adopt: the item a task holds moves to the adopting session. The lanes stay as they are: closing an
 *  ended session's records does not make this session run the queue (Study 6: 8 of 8 closes changed LANE). */
function reassign(taskRoot, itemId, session) {
  const item = find(taskRoot, itemId);
  if (item) setFields(item, { session });
}

module.exports = { TASK, finished, run, startup, items, rows, blocker, itemDirections, steerLines, latestChange, claim, release, itemToTake, take, giveBack, reassign, checkVerdict, recordResult, claimed, nextReady, forgetCommits: () => heads.clear(), writePage, stateLine, inQueue, cancelNote, AWAY, VERDICTS, USAGE };
