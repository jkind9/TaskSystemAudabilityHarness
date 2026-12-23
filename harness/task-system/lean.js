"use strict";
// Lean task flow: a task record written twice, each with one command (FINDINGS.md item 1).
//   begin "<title>" --files a,b [--goal "<text>"] [--plan "<text>"]
//       writes task_list/open/<id>_<slug>.md from core/task-template.md as the in_progress task,
//       and prints what the last finished task left over.
//   finish --checked "<command> -> <result>" [--left "<text>"] [--task <id>]
//       runs checks/run.cjs once, writes Files, Checked and Left over, sets status: done and moves
//       the file to task_list/done/. Refuses (task stays open) only for a new duplicate block or a
//       code file over 800 lines.
//   files add <path>[,<path>...] [--task <id>]
//       adds each path not yet listed to the open task's files: list, so widening scope is one call.
//   adopt <id>
//       moves an open task to this session, for when the session that began it has ended.
//   report [--days <n>] [--history] [--json]
//       what the harness cost and caught in this repository (report.js); for the owner, not the model.
//   next [--brief], queue [add|skip|rank|steer|page], begin --from <item>, finish --verdict <v> [--result <file>] [--summary <text>] [--item <id>]
//       a queue of work items in task_list/queue/ (queue.js); finish then appends task_list/results.jsonl.
// A session can hold one ordinary task and one record for each queue item it takes. When several
// records are open, finish and files add require an explicit choice.
// Called from task.js, which passes the board it located (never above the repository; locate.js).
const fs = require("fs");
const path = require("path");
const HARNESS = path.resolve(__dirname, "..");
const TEMPLATE = path.join(HARNESS, "core", "task-template.md");
const { runChecks } = require(path.join(HARNESS, "checks", "run.cjs"));
const baseline = require(path.join(HARNESS, "checks", "baseline.cjs"));
const { readText, section, replaceSection, title: titleOf, FILES_BLOCK, filesOf, sessionId, field, ownerOf, owns, journal, journalText, sessionActivity, tasks, readRecord, openTasks, openIn, othersIn, lastDoneIn, globMatch, claimedElsewhere } = require("./lean-board.js");
const usage = require("./usage.js");
const { receiptFile, saveReceipt } = require("./usage-total.js");
const { structureLine, FIELDS } = require(path.join(HARNESS, "checks", "structure.cjs"));
const { BLOCK, describeBlock } = require(path.join(HARNESS, "checks", "duplicates.cjs"));
const plain = require("./plain-english.js");
const queue = require("./queue.js");
const context = require("./board-context.js");
const { withBoardLock } = require("./queue-claim.js");
const { whileRunning } = require("./queue-hold.js");
const saveWork = require("./finish-commit.js");
const secondCheck = require("./second-check.js");
const FLAGS = { begin: ["--english", "--files", "--goal", "--plan", "--from", "--model"], finish: ["--compare", "--unchecked", "--commit", "--next", "--files", "--model", "--checked", "--left", "--verdict", "--result", "--summary", "--item", "--task"], files: ["--task"], adopt: ["--ended", "--owner-confirmed"], next: ["--brief", "--compact", "--model"],
  queue: ["--owner-confirmed", "--english", "--id", "--waits-on", "--remove-wait", "--adopt-if", "--goal", "--plan", "--rank", "--proposed", "--change", "--full", "--target", "--done", "--replace", "--steer", "--archive", "--mode", "--model", "--lane", "--append", "--compares"] };
const SWITCHES = ["--owner-confirmed", "--brief", "--compact", "--proposed", "--full", "--archive", "--append", "--next"];  // flags that take no value

function die(msg) { process.stderr.write(String(msg).replace(/\n?$/, "\n")); process.exit(1); }
function say(msg) { if (msg) process.stdout.write(String(msg).replace(/\n?$/, "\n")); }

function parse(cmd, argv) {
  const a = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (cmd === "finish" && arg === "--run") {
      a.run = argv.slice(i + 1);
      // A test program usually ignores these, so the record would close without the worker's words.
      const late = a.run.find(value => ["--summary", "--left", "--verdict", "--commit"].includes(value));
      if (late) die(late + " came after --run, so it would go to the check program. Put it before --run. Nothing was changed.");
      break;
    }
    if (FLAGS[cmd].includes(arg)) {
      const value = SWITCHES.includes(arg) || argv[++i];
      if (value === undefined || String(value).startsWith("--")) die(arg + " needs a value.");
      const key = arg.slice(2);
      if (key === "checked" && !value.trim()) die(arg + " needs a value.");
      if (key === "waits-on" && key in a && (!a[key].trim() || !value.trim())) die(arg + " needs a value.");
      if (!(key in a)) a[key] = value;
      else if (key === "checked") a[key] += "; " + value;
      else if (key === "waits-on" || key === "files") a[key] += ", " + value;
      else if (a[key] !== value) die("Conflicting values for " + arg + ". Nothing was changed.");
    } else if (arg.startsWith("--")) die("unknown flag " + arg + " for " + cmd + " — nothing was changed.");
    else a._.push(arg);
  }
  if ([a.plan, a.summary, a.left].some(value => /^## In plain English\s*$/m.test(value))) die("Use --english for the explanation.");
  return a;
}

function begin(a, { root, taskRoot }) {
  if (a.model && !a.from) die("--model belongs to a queue claim. Supply --from <item>.");
  const item = a.from ? queue.itemToTake(taskRoot, a.from, a.model) : null;
  const title = a._[0] || item?.title;
  if (!title) die('begin needs a title:  task.js begin "<title>" --files a,b --goal "<one line>" --plan "<steps>"');
  const { goal, english } = plain.opening(a, title, item);
  const files = String(a.files || "").split(",").map(s => s.trim()).filter(Boolean);
  if (!files.length) die("begin needs --files: the paths (or globs) this task will change, comma-separated.");
  const session = sessionId();
  const start = () => {
    const held = !item && openIn(taskRoot, session).find(t => !field(t.text, "item"));
    if (held) die("Task " + held.id + " is still open" + (session ? " in this session" : "") + ". Finish it first:  task.js finish --task " + held.id + " --checked \"<command> -> <result>\" --left \"<what is left>\"");
    const id = claimId(taskRoot);
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 50) || "task";
    const fields = {
      ID: id, TITLE: title, CREATED: new Date().toISOString().slice(0, 10), SESSION: session,
      FILES: files.map(f => "  - " + f).join("\n"), ENGLISH: english,
      GOAL: goal + (item?.adoptIf ? "\n\nAdopt if: " + item.adoptIf : ""), PLAN: a.plan || item?.plan || "1. " + title,
    };
    const text = readText(TEMPLATE).replace(/{{([A-Z]+)}}/g, (marker, key) => fields[key] ?? marker);
    const dest = path.join(taskRoot, "open", id + "_" + slug + ".md");
    const writeRecord = () => {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, item ? text.replace(/^files:/m, "item: " + item.id + "\nfiles:") : text, { flag: "wx" });
    };
    if (item) queue.claim(taskRoot, item, id, writeRecord);
    else writeRecord();
    return { id, dest };
  };
  const { id, dest, gone } = item ? whileRunning(taskRoot, () => {
    const record = start();
    return { ...record, gone: queue.take(item, record.id, taskRoot) };
  }) : withBoardLock(taskRoot, "begin", start);
  if (gone) {
    fs.unlinkSync(dest);
    queue.release(taskRoot, item, id);
    die("item " + item.id + " was " + gone + " while this begin ran, so it was not taken. Nothing was changed. Run task.js next for another item.");
  }
  journal(taskRoot, "begin " + id + " open/" + path.basename(dest) + (session ? " session " + session : "") + (item ? " item " + item.id : ""));
  try { baseline.capture(root, id); }
  catch (e) {
    journal(taskRoot, "baseline-failed " + id + " " + e.message.replace(/\s+/g, " "));
    die("Task " + id + " claimed but not ready. Cannot save baseline: " + e.message + ". Stop before editing.");
  }
  say("Task " + id + " begun: " + path.relative(process.cwd(), dest).replace(/\\/g, "/") + " (files: " + files.join(", ") + ")" + (item ? "; queue item " + item.id + " taken" : ""));
  if (item) say(queue.claimed(taskRoot, item));
  warnShared(taskRoot, id, session, files);
  const last = !item && lastDoneIn(taskRoot);
  const previous = last && readRecord(last)?.text;
  const left = previous && ownerOf(previous) === session && section(previous, "Left over");
  if (left && !/^none\.?$/i.test(left)) say("Left over from task " + last.id + ": " + left);
  return Boolean(item);
}

// Two sessions can begin at the same moment and both see the same highest id. Creating a folder
// succeeds for only one caller, so each begin gets its own number.
function claimId(taskRoot) {
  const numbers = tasks(taskRoot).map(t => parseInt(t.id, 10)).filter(n => !isNaN(n));
  fs.mkdirSync(path.join(taskRoot, ".ids"), { recursive: true });
  for (let n = numbers.length ? Math.max(...numbers) + 1 : 0; ; n++) {
    const id = String(n).padStart(2, "0");
    try { fs.mkdirSync(path.join(taskRoot, ".ids", id)); return id; }
    catch (e) { if (e.code !== "EEXIST") throw e; }
  }
}

// Surface overlapping file scopes before either task writes to them.
function warnShared(taskRoot, id, session, files) {
  const activity = sessionActivity(taskRoot);
  for (const other of openTasks(taskRoot).filter(t => t.id !== id)) {
    const listed = filesOf(other.text);
    const shared = files.filter(f => listed.some(g => globMatch(g, f) || globMatch(f, g)));
    if (!shared.length) continue;
    const owner = ownerOf(other.text), same = owns(session, owner);
    const seen = activity.get(owner);
    say("Note: open task " + other.id + (same ? " in this session" : " in another session") + " also lists " + shared.join(", ") + ". "
      + (same ? "Agree which task edits the shared files first." : "Session " + owner + " (" + (seen ? "last recorded activity: " + seen : "no recorded activity")
        + "). Confirm who owns the edits before writing, or use a worktree."));
  }
}

function selectedTask(a, active, canSelectItem = false) {
  if (a.task) {
    if (!/^\d+$/.test(a.task)) die("--task needs a numeric task id. Nothing was changed.");
    const t = active.find(o => Number(o.id) === Number(a.task));
    if (!t) die("no open task " + a.task + " in this session. Nothing was changed.");
    return t;
  }
  if (canSelectItem && a.item) {
    const t = active.find(o => field(o.text, "item").toLowerCase() === a.item.toLowerCase());
    if (t) return t;
  }
  if (active.length > 1) {
    const ids = active.map(t => t.id + (field(t.text, "item") ? " (item " + field(t.text, "item") + ")" : ""));
    die("Open tasks in this session: " + ids.join(", ") + ". Choose --task <id>" + (canSelectItem ? " or --item <id> for a queue item" : "") + ". Nothing was changed.");
  }
  return active[0];
}

/** A peer's work can still be in the checkout after the peer finishes. */
function otherTaskFiles(taskRoot, id) {
  const open = openTasks(taskRoot);
  const log = journalText(taskRoot).split("\n");
  const began = log.findIndex(line => line.includes(" begin " + id + " open/"));
  const ended = new Set(began < 0 ? [] : log.slice(began + 1).map(line => line.match(/^\S+ \S+ finish (\S+) /)?.[1]).filter(Boolean));
  const done = ended.size ? tasks(taskRoot).filter(t => t.folder === "done" && ended.has(t.id)).map(readRecord).filter(Boolean) : [];
  return [...open, ...done].filter(t => t.id !== id).flatMap(t => filesOf(t.text));
}

const share = value => (value === null || value === undefined ? "n/a (no functions)" : String(Math.round(value * 100) / 100));
function checkedLines(checked, c) {
  if (!c.git) return ["- " + checked, "- other checks not run: " + c.reason];
  const dead = c.deadCode.count === null ? "not checked (" + c.deadCode.note + ")" : c.deadCode.count + (c.deadCode.examples?.length ? " (" + c.deadCode.examples.join("; ") + ")" : "");
  const hits = c.prose.hits.map(h => h.pattern + ' "' + h.text.slice(0, 40) + '"');
  const tests = c.tests.length > 8 ? [...c.tests.slice(0, 8), "and " + (c.tests.length - 8) + " more"] : c.tests;
  return [
    "- " + checked,
    "- tests the diff adds: " + (tests.join(", ") || "none"),
    "- new duplicate blocks: " + c.duplicates.count,
    ...(c.duplicates.testOnly ? ["- test-only duplicate blocks: " + c.duplicates.testOnly + " (" + c.duplicates.testExamples.map(describeBlock).join("; ") + ")"] : []),
    "- complexity share (functions over 10): " + share(c.complexity.after) + " (was " + share(c.complexity.before) + ")" + (c.complexity.note ? "; " + c.complexity.note : ""),
    "- dead code on added lines: " + dead + (c.deadCode.count !== null && c.deadCode.note ? " (" + c.deadCode.note + ")" : ""),
    "- prose patterns: " + c.prose.hits.length + " in " + c.prose.words + " words" + (hits.length ? ": " + hits.slice(0, 5).join(", ") : ""),
    ...(c.unreadable.length ? ["- folders that could not be read, skipped: " + c.unreadable.join(", ")] : []),
    ...(c.overLimit.length ? ["- over 800 lines, not grown: " + c.overLimit.map(f => f.path + " (" + f.lines + ", was " + f.was + ")").join(", ")] : []),
    ...(c.structure ? ["- " + structureLine(c.structure.before, c.structure.after, c.since)] : []),
    ...(c.structure?.after.repeatedLines > c.structure?.before.repeatedLines && !c.duplicates.count
      ? ["- repo repetition counts matching lines across the checkout. The duplicate check needs " + BLOCK + " meaningful added lines in one run."] : []),
  ];
}
function finish(a, { root, taskRoot }) {
  const session = sessionId();
  const t = selectedTask(a, openIn(taskRoot, session), true);
  if (!t) die("no open task to finish in this session (begin one with: task.js begin \"<title>\" --files a,b)." + elsewhereNote(taskRoot, session));
  if (a.files && !a.next) die("finish takes --files only with --next, for the item it claims next. Nothing was changed.");
  // With --result, --run checks a finished measurement. Without it, the check is itself the evidence for a coding fix.
  const itemOf = field(t.text, "item") || a.item, second = Boolean(itemOf && a.result);
  if (second) {
    queue.checkVerdict(a, t.text, taskRoot, t.id);
    const wanting = secondCheck.missing(a, itemOf);
    if (wanting) die(wanting);
    const item = queue.items(taskRoot).find(i => i.id.toLowerCase() === itemOf.toLowerCase()), names = field(item?.text || "", "compares").split(",").map(s => s.trim()).filter(Boolean);
    if (names.length) a.comparison = require("./comparison.js").receipt(a, item.id, names, root);
    else if (a.compare) die("--compare applies to an item added with --compares <first>,<second>.");
    if (a.run) {
      a.second = secondCheck.run(a.run, a.result, require("./verified-check.js").display);
      a.checked = [a.checked, a.second.command + " -> exit 0: " + a.second.output.replace(/\s+/g, " ").slice(-300)].filter(Boolean).join("; ");
    } else if (a.unchecked) a.checked = [a.checked, "no test exists: " + a.unchecked].filter(Boolean).join("; ");
  }
  const verifier = a.run && !second && require("./verified-check.js");
  if (verifier) Object.assign(a, verifier.describe(a, t, taskRoot));
  if (!a.checked) die('finish needs --checked "<command you ran> -> <its result>", for example --checked "python -m pytest -q -> 42 passed".');
  const named = namesACheck(a.checked);
  const unchecked = "finish-unchecked " + t.id;
  if (!named && !journaled(taskRoot, unchecked)) {
    journal(taskRoot, unchecked);
    die("Task " + t.id + " not finished: --checked names no check that ran. Run one and say what it showed, for example\n" +
      '  node "$HOME/.claude/task-system/task.js" finish --checked "<command you ran> -> <result>" --left "<what is left, or none>"\n' +
      'or, if this change has nothing to test:  --checked "no test exists: <why>"');
  }
  const shown = "`" + a.checked + "`" + (named ? "" : " (no check named; accepted after one refusal)");
  let text = t.text;
  const earlier = verifier && queue.rows(taskRoot).find(r => r.task === t.id && r.item === field(t.text, "item"));
  const itemId = queue.checkVerdict(a, text, taskRoot, t.id, Boolean(verifier && !earlier));
  const snapshot = baseline.load(root, t.id);
  const certify = verifier || a.verdict === "adopted";
  if (certify && !snapshot && !earlier?.result?.verified) die("Cannot certify without the begin baseline. Task stays open.");
  if (itemId && !/^item:/m.test(text)) text = text.replace(/^files:/m, "item: " + itemId + "\nfiles:");
  const scope = filesOf(text);
  if (a.result) scope.push(path.relative(root, path.resolve(a.result)));
  const skip = claimedElsewhere(otherTaskFiles(taskRoot, t.id), scope);
  const c = runChecks({ root, taskText: text, skip, baseline: snapshot });
  if (certify && (!c.git || c.unreadable.length)) die("Required checks incomplete. Task stays open. " + (c.reason || c.unreadable.join(", ")));
  // Journaled so `task.js report` can count what finish caught before the work was accepted.
  if (c.refusals.length) journal(taskRoot, "finish-refused " + t.id + " " + c.refusals.join(" | ").replace(/\s+/g, " "));
  if (c.refusals.length) die("Task " + t.id + " not finished:\n  " + c.refusals.join("\n  ") + "\nFix these, then run finish again.");
  const saveCheck = verifier && verifier.runCheck(root, t, a.run, process.cwd(), earlier?.result, a.left);
  const files = c.git ? c.files.map(f => "- " + f.path + " (+" + f.added + " -" + f.removed + ", " + f.lines + " lines)").join("\n") || "- none changed" : "- not listed: " + c.reason;
  const checkedBody = checkedLines(shown, c);
  const spent = cost(taskRoot, t.id);
  checkedBody.splice(1, 0, spent.line);
  return withBoardLock(taskRoot, "finish-" + t.id, () => publishFinish(a, { root, taskRoot }, t, text, itemId, c, spent, files, checkedBody, saveCheck, earlier));
}
function publishFinish(a, { root, taskRoot }, t, text, itemId, c, spent, files, checkedBody, saveCheck, earlier) {
  if (!fs.existsSync(t.path)) die("Task " + t.id + " already closed.");
  if (saveCheck) {
    queue.checkVerdict(a, t.text, taskRoot, t.id, !earlier);
    if (!earlier && queue.rows(taskRoot).some(r => r.task === t.id)) die("A concurrent finish recorded this task. Retry to recover its evidence.");
    a.verified = saveCheck(a.result);
    if (itemId === null) {
      const evidence = path.relative(root, a.result).replace(/\\/g, '/');
      const sha = require('node:crypto').createHash('sha256').update(readText(a.result)).digest('hex');
      checkedBody.push('- Evidence: ' + evidence + ' sha256 ' + sha);
    }
  }
  const dest = path.join(taskRoot, "done", t.file);
  // A crash after publishing the row can leave both records. Keep the meter that produced that row.
  const recovering = itemId !== null && fs.statSync(dest, { throwIfNoEntry: false })?.isFile()
    && (earlier || queue.rows(taskRoot).some(r => r.task === t.id && r.item === itemId));
  const saved = recovering ? readText(dest) : "";
  const savedCost = section(saved, "Checked").split("\n").find(line => line.startsWith("- cost: "));
  if (savedCost) checkedBody[1] = savedCost;
  const usageReceipt = savedCost ? field(saved, "usage_receipt") : saveReceipt(taskRoot, spent.requests, spent.observedAt);
  if (usageReceipt) text = text.replace(/^status:/m, "usage_receipt: " + usageReceipt + "\nstatus:");
  const metrics = itemId !== null && measures(taskRoot, t.id, spent, c);
  if (metrics && usageReceipt) metrics.usageReceipt = usageReceipt;
  const result = itemId !== null ? queue.recordResult(a, { root, taskRoot }, t.id, titleOf(text), itemId, metrics) : null;
  if (result) checkedBody.splice(1, 0, result.line);
  text = plain.close(text, earlier || a);
  text = replaceSection(text, "Files", files);
  text = replaceSection(text, "Checked", checkedBody.join("\n"));
  text = replaceSection(text, "Left over", a.left || "None.");
  text = text.replace(/^status:.*$/m, "status: done").replace(/\n+$/, "\n");
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, text);
  if (result) result.publish(text);
  // A concurrent finish must see the peer either open or logged as complete.
  const entry = "finish " + t.id + " done/" + t.file;
  if (!journaled(taskRoot, entry)) journal(taskRoot, entry);
  fs.unlinkSync(t.path);
  baseline.drop(root, t.id);
  const rel = p => path.relative(process.cwd(), p).replace(/\\/g, "/");
  say("Task " + t.id + " done: " + rel(dest));
  const meterFiles = [receiptFile(taskRoot, usageReceipt)].filter(Boolean);
  if (result) {
    const board = saveWork.boardChanges(root, taskRoot, [dest, t.path, ...result.files, ...meterFiles, ...(saveCheck ? [a.result] : [])]);
    if (a.commit) say(saveWork.commit(root, a.commit, c.git ? c.files.map(f => f.path) : [], filesOf(text), [...board.mine, ...(a.result ? [path.resolve(a.result)] : [])]));
    else if (board.mine.length) say("Commit these task board files with the work: " + board.mine.map(rel).join(", ")
      + (a.result ? ". Commit " + rel(path.resolve(a.result)) + " too: an item that needs this result starts once it is committed" : ""));
    const hidden = saveWork.ignored(root, [...board.mine, ...(a.result ? [path.resolve(a.result)] : [])]);
    if (hidden.length) say("Git ignores " + hidden.map(rel).join(", ") + ". To save a file that others must check, commit it with git add -f.");
    if (board.reserved.length) say("Board files reserved by " + rel(path.join(taskRoot, "queue", "RULES.md")) + ": " + board.reserved.map(rel).join(", "));
    if (board.others.length) say("Also changed on the board, not by this finish (another task's work, or a rule or proposal change to commit on its own): " + board.others.map(rel).join(", "));
  } else if (meterFiles.length) say("Token receipt: " + rel(meterFiles[0]));
  for (const line of a.comparison?.notes || []) say(line);
  if (result) say(require("./closing-report.js").dense(a.summary));
  say(result ? noteworthy(c) : checkedBody.slice(1).join("\n"));
  return Boolean(itemId);
}

/** What finish found that the worker may want to act on. The record holds every figure. */
function noteworthy(c) {
  if (!c.git) return "Checks not run: " + c.reason;
  const found = [c.duplicates.count && c.duplicates.count + " duplicate blocks", c.deadCode.count && c.deadCode.count + " unused definitions",
    c.prose.hits.length && c.prose.hits.length + " prose patterns", c.unreadable.length && "folders that could not be read: " + c.unreadable.join(", ")].filter(Boolean);
  return found.length ? "Found: " + found.join("; ") + ". Details are in the record." : "";
}

/** finish --next: claims the next ready item when its files are given, and shows it either way. */
function goOn(a, board) {
  queue.forgetCommits();  // --commit has just added one
  const item = a.files && queue.nextReady(board.taskRoot, a.model);
  if (item) begin({ _: [], from: item.id, files: a.files, model: a.model }, board);
  else queue.run("next", { _: [], model: a.model }, board);
}

/** queue return <id> "<why>": this session gives back an item it claimed. Its record closes as returned. */
function returnItem(a, { root, taskRoot }) {
  const [, id, ...words] = a._, why = words.join(" ").trim();
  if (!id || !why) die('usage:  task.js queue return <id> "<why>"');
  const t = openIn(taskRoot, sessionId()).find(o => field(o.text, "item").toLowerCase() === id.toLowerCase());
  if (!t) die("This session holds no open claim on " + id + ". Nothing was changed.");
  const cancelled = queue.cancelNote(taskRoot, t.text);
  if (cancelled) die(cancelled);
  const item = queue.items(taskRoot).find(i => i.id.toLowerCase() === id.toLowerCase()), dest = path.join(taskRoot, "done", t.file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, replaceSection(t.text, "Left over", "Returned to the queue: " + why).replace(/^status:.*$/m, "status: returned"));
  queue.giveBack(taskRoot, item, t.id, why);
  fs.unlinkSync(t.path);
  baseline.drop(root, t.id);
  journal(taskRoot, "return " + t.id + " item " + item.id);
  say(item.id + " is back in the queue at rank " + item.rank + ". Its files were left as they are.");
}

// Minutes from begin to now and the Claude tokens used in that time (usage.js), measured here so
// the model takes no extra step: each step re-sends the whole conversation (Study 2), so asking the
// model to measure would cost far more than this one line. Codex keeps no transcript Node can read.
// Only the sessions that owned the task are counted (usage.forTask). Returns the record's line and
// the numbers behind it (null when not measured), which a queue item's results row also keeps.
function cost(taskRoot, id) {
  const windows = usage.taskWindows(journalText(taskRoot), id);
  const minutes = windows.length ? Math.round(windows.reduce((sum, w) => sum + (w.to - w.from), 0) / 60000) : null;
  const time = minutes !== null ? minutes + " min from begin to finish" : "time not measured (no begin in the journal)";
  let tokens, priced = null, sessions = null, requests = null;
  try {
    const r = usage.forTask(taskRoot, id, true);
    const all = r.total;
    if (all.messages) { priced = usage.priced(all); sessions = r.sessions.length; requests = r.requests; }
    tokens = all.messages
      ? "Claude tokens " + usage.pricedText(all) + "; " + r.sessions.length + " session" + (r.sessions.length === 1 ? "" : "s")
      : "Claude tokens: none found (Codex sessions are not read)";
  } catch (e) {
    if (!["EPERM", "EACCES", "ENOENT"].includes(e.code)) throw e;
    tokens = "Claude tokens not measured: " + e.code + " reading the transcripts";
  }
  return { line: "- cost: " + time + "; " + tokens, minutes, priced, sessions, requests, observedAt: Date.now() };
}
/** The measures task.js report and the session page read for a queue item: what it cost, what finish
 *  refused before accepting it, what the checks found, and how it changed the repository's structure. */
function measures(taskRoot, id, spent, c) {
  const refused = journalText(taskRoot).split(/\r?\n/).filter(l => new RegExp(" finish-(refused|unchecked) " + id + "(\\s|$)").test(l)).length;
  const { before, after } = c.structure || {};
  const structure = before && after ? Object.fromEntries(FIELDS.map(([k]) => [k, after[k] - before[k]])) : null;
  return { minutes: spent.minutes, priced: spent.priced, sessions: spent.sessions, finishRefusals: refused,
    files: c.files.length, added: c.files.reduce((s, f) => s + f.added, 0), removed: c.files.reduce((s, f) => s + f.removed, 0),
    duplicates: c.duplicates?.count ?? null, complexityShare: c.complexity?.after ?? null, prosePatterns: c.prose?.hits.length ?? null, structure };
}

// --checked must name a check that ran ("<command> -> <result>", any ;-separated part) or say
// "no test exists". Study 2 lean records accepted "tests not run" as the only check.
const NOT_A_COMMAND = /^(none|n\/?a|nothing|-+)$/i;
const NOT_RUN = /\b(not run|(did|was|were|could) not (run|start)|(didn|wasn|weren|couldn)['’]t (run|start)|skipped|not executed)\b/i;
function namesACheck(checked) {
  if (/^\s*no tests? exists?\b/i.test(checked)) return true;
  return checked.split(";").some(part => {
    const m = part.match(/^(.*?)(?:->|→)(.*)$/);
    if (!m) return false;
    const command = m[1].replace(/`/g, "").trim(), result = m[2].trim();
    return Boolean(command && result) && !NOT_A_COMMAND.test(command) && !NOT_RUN.test(command) && !NOT_RUN.test(result);
  });
}
const journaled = (taskRoot, line) => {
  try { return fs.readFileSync(path.join(taskRoot, ".journal.log"), "utf8").split(/\r?\n/).some(l => l.endsWith(" " + line)); }
  catch (e) { if (e.code === "ENOENT") return false; throw e; }
};

function filesAdd(a, { taskRoot }) {
  const [action, ...words] = a._;
  if (action !== "add") die('usage:  task.js files add <path>[,<path>...]');
  const paths = words.flatMap(w => w.split(",")).map(s => s.trim()).filter(Boolean);
  if (!paths.length) die('files add needs a path:  task.js files add tests/test_a.py');
  const session = sessionId();
  const t = selectedTask(a, openIn(taskRoot, session));
  if (!t) die("no open task in this session. Start one with:  task.js begin \"<title>\" --files " + paths.join(",") + " --goal \"<one line>\" --plan \"<steps>\"" + elsewhereNote(taskRoot, session));
  const text = t.text;
  const block = text.match(FILES_BLOCK);
  if (!block) die("task " + t.id + " has no files: list to add to (" + t.file + ").");
  const listed = filesOf(text);
  const added = [...new Set(paths)].filter(p => !listed.includes(p));
  fs.writeFileSync(t.path, text.replace(block[0], () => block[0] + added.map(p => "  - " + p + "\n").join("")));
  journal(taskRoot, "files add " + t.id + " " + (added.join(",") || "(none new)"));
  say("Task " + t.id + " files: " + [...listed, ...added].join(", "));
  warnShared(taskRoot, t.id, session, added);
}

// One task, one session at a time: a task may pass to a later session (the first one ended, or its
// context filled up), but adopting it takes it from the old session, which can no longer write under it.
function adopt(a, { taskRoot }) {
  const id = a._[0];
  if (!id) die("usage:  task.js adopt <id>   (moves an open task to this session once the session that held it has ended)");
  if (!/^\d+$/.test(id)) die("adopt needs a numeric task id. Nothing was changed.");
  const session = sessionId();
  if (!session) die("this shell has no session id (CLAUDE_CODE_SESSION_ID, CODEX_SESSION_ID or CODEX_THREAD_ID), so task " + id + " has no session to move to. Nothing was changed.");
  const t = openTasks(taskRoot).find(x => Number(x.id) === Number(id));
  if (!t) die("no open task " + id + " on this board. Nothing was changed.");
  const text = t.text, was = ownerOf(text), item = field(text, "item");
  if (was === session) {
    say("Task " + t.id + " already belongs to this session.");
    return Boolean(item);
  }
  if (item && was && (a.ended !== was || !a["owner-confirmed"])) die("Only after the owner confirms this session ended, use adopt " + t.id + " --ended " + was + " --owner-confirmed. Nothing was changed.");
  const held = openIn(taskRoot, session).find(o => o.id !== t.id && field(o.text, "item").toLowerCase() === item.toLowerCase());
  if (held) die("Task " + held.id + " is open in this session. Finish it first. Nothing was changed.");
  const stamped = was || /^session:/m.test(text) ? text.replace(/^session:.*$/m, "session: " + session) : text.replace(/^status:.*$/m, "$&\nsession: " + session);
  fs.writeFileSync(t.path, stamped);
  if (item) queue.reassign(taskRoot, item, session);
  journal(taskRoot, "adopt " + t.id + " session " + session + " (was " + (was || "none") + ")");
  say("Task " + t.id + " now belongs to this session" + (was ? " (was " + was + ")" : "") + ". Its files: " + filesOf(stamped).join(", ")
    + (item ? ". The queue's lanes are unchanged; if the owner says this session runs the queue, run task.js queue lane" : ""));
  return Boolean(item);
}

// The open tasks held by other sessions, named so the caller does not finish or change them.
function elsewhereNote(taskRoot, session) {
  const ids = othersIn(taskRoot, session).map(t => t.id);
  return ids.length ? "\nOpen in other sessions: " + ids.join(", ") + ". Leave those to their sessions; if the user says one has ended, run task.js adopt <id>." : "";
}

/** Entry from task.js: cmd is "begin", "finish", "files", "adopt" or "report", argv the words after it, board from locate(). */
function run(cmd, argv, board) {
  if (cmd === "report") return require("./report.js").run(argv, board);
  if (cmd === "queue" && argv[0] === "flow") {
    if (argv.length !== 1) die("usage: task.js queue flow");
    return say(require("./queue-flow.js").write(board));
  }
  if (cmd === "finish" && argv.length === 2 && argv[0] === "--verify") return say(require("./verified-check.js").verifyTask(board, argv[1]));
  if (cmd === "finish" && argv.length === 1 && argv[0] === "--help") return say('task.js finish --checked "<command> -> <result>" [--left <text>]\nOrdinary proof: task.js finish --run node check.cjs (print a nonempty JSON array of claim, actual and expected). After committing, task.js finish --verify <id> checks delivery.\nCoding item: task.js finish --item <id> --verdict adopted --run <program> [args]\nResearch item: task.js finish --item <id> --checked "<command> -> <result>" --verdict <verdict> --result <file> --summary <outcome>');
  if (cmd === "queue" && (argv[0] === "--help" || argv[0] === "help")) return say(queue.USAGE);
  const a = parse(cmd, argv), session = sessionId();
  if (!context.enabled) return command(cmd, a, board);
  // What this session changes it already knows; the owner's changes from another chat stay to be told.
  const before = fs.existsSync(path.join(board.taskRoot, "queue")) ? context.facts(board.taskRoot) : null;
  command(cmd, a, board);
  if (before) context.own(board.taskRoot, session, before);
  if (cmd === "queue" && a._[0] === "lane") {
    const note = context.attach(board.taskRoot, session);
    if (note.text) { say(note.text); note.commit(); }
    if (!openIn(board.taskRoot, session).length) queue.run("next", { _: [] }, board);
  }
}
function command(cmd, a, board) {
  if (cmd === "queue" && a._[0] === "return") return returnItem(a, board);
  if (cmd === "next" || cmd === "queue") return queue.run(cmd, a, board);
  if (cmd === "files") return filesAdd(a, board);
  const queued = { adopt, begin, finish }[cmd](a, board);
  if (cmd === "finish" && a.next) goOn(a, board);
  if (queued) return;
  // The record is already saved, so a page that cannot be written must not read as a failed command.
  try { require("./board-page.js").update(board.taskRoot); }
  catch (e) { say("Board page not rewritten: " + e.message); }
}
module.exports = { run };
