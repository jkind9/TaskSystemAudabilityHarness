"use strict";
// node optional/report.js: what the harness cost and caught in this repository, from what is already on disk:
//   finished records (task_list/done/): minutes, priced tokens, duplicate blocks, repo structure lines;
//   a queue (task_list/queue/ and results.jsonl): items by state and verdict, each item's measures;
//   the board journal: when each task finished, and each time finish refused (finish-refused lines);
//   the harness hook log (state/hook-runs.jsonl): gate refusals and the size of hook messages;
//   the harness folders: the size of the instructions and listings every session starts with.
// --days <n> (default 30; 0 for everything), --history (one structure measure per week, from git),
// --json (the same numbers as JSON). For the owner: sessions are not told about it, so it costs no tokens.
const fs = require("fs");
const path = require("path");
const HARNESS = path.resolve(__dirname, "..");
const { readText, section, field } = require("../task-system/lean-board.js");
const usage = require("../task-system/usage.js");
const { combinedPrice, queuePriceText } = require("./usage-total.js");
const queue = require("../task-system/queue.js");
const { snapshot, snapshotAt, parseStructureLine, FIELDS } = require("./structure.cjs");
const { changes, CODE } = require(path.join(HARNESS, "checks", "run.cjs"));
const { instructionTexts } = require(path.join(HARNESS, "tools", "render.cjs"));

const USAGE = "usage: node optional/report.js [--days <n>] [--history] [--json]";
const n = x => Math.round(x).toLocaleString("en-US");
const signed = x => (x > 0 ? "+" : "") + n(x);
const day = d => d.toLocaleString("sv-SE").slice(0, 10);
const median = xs => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.ceil(s.length / 2) - 1] : 0; };
const num = s => Number(String(s).replace(/,/g, ""));

function parseArgs(argv) {
  const a = { days: 30, history: false, json: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--days" && /^\d+$/.test(argv[i + 1] || "")) a.days = Number(argv[++i]);
    else if (argv[i] === "--history") a.history = true;
    else if (argv[i] === "--json") a.json = true;
    else { process.stderr.write("unknown or incomplete argument " + JSON.stringify(argv[i]) + "\n" + USAGE + "\n"); process.exit(1); }
  }
  return a;
}

/** Journal lines "YYYY-MM-DD HH:MM:SS <verb> <id> <rest>", local time. */
function journal(taskRoot) {
  let text = "";
  try { text = fs.readFileSync(path.join(taskRoot, ".journal.log"), "utf8"); } catch (e) { if (e.code !== "ENOENT") throw e; }
  return text.split(/\r?\n/).map(l => l.match(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d) (\S+) (\S+) ?(.*)$/)).filter(Boolean)
    .map(m => ({ time: new Date(m[1] + "T" + m[2]), verb: m[3], id: m[4], rest: m[5] }));
}

/** One finished task's numbers, read from its record's Checked section. */
function taskFrom(file, finished) {
  const text = readText(file), checked = section(text, "Checked"), hash = field(text, "usage_receipt");
  const grab = re => (checked.match(re) || [])[1];
  const number = re => (grab(re) === undefined ? null : num(grab(re)));  // null: the record does not say
  const structure = grab(/^- (repo structure, (?:begin|last commit) → now: .*)$/m);
  return {
    file: path.basename(file), finished, ...(hash ? { usageReceipt: hash } : {}), minutes: number(/^- cost: (\d+) min/m), priced: number(/priced as ([\d,]+) input tokens/),
    duplicates: number(/^- new duplicate blocks: (\d+)/m), structure: structure ? parseStructureLine(structure) : null,
  };
}

/** A record written before tokens were priced is priced again from Claude's transcripts, when they
 *  are still on this machine, by the same code finish uses. pricedFrom says which source gave it. */
function repriced(task, taskRoot, id) {
  if (task.priced !== null) return { ...task, pricedFrom: "record" };
  try {
    const total = usage.forTask(taskRoot, id).total;
    return total.messages ? { ...task, priced: usage.priced(total), pricedFrom: "transcripts" } : { ...task, pricedFrom: null };
  } catch (e) {
    if (!["EPERM", "EACCES", "ENOENT"].includes(e.code)) throw e;
    return { ...task, pricedFrom: null };
  }
}

function inside(root, dir) {
  const fold = p => (process.platform === "win32" ? path.resolve(p).toLowerCase() : path.resolve(p));
  const rel = path.relative(fold(root), fold(dir));
  return !rel.startsWith("..") && !path.isAbsolute(rel);
}

/** Gate refusals and hook message sizes for sessions in this repository. An entry written before the
 *  log recorded the folder counts when its session began or adopted a task on this board.
 *  lines: the hook log's lines (state/hook-runs.jsonl). */
function gates(root, entries, since, lines) {
  const boardSessions = new Set(entries.filter(e => e.verb === "begin" || e.verb === "adopt").map(e => (e.rest.match(/\bsession (\S+)/) || [])[1]).filter(Boolean));
  const log = lines.filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } })
    .filter(e => e && new Date(e.time) >= since && (e.cwd ? inside(root, e.cwd) : boardSessions.has(e.session)));
  const refusedBy = id => log.filter(e => e.blocked && (e.hooks || []).some(h => h.id === id && h.status !== 0));
  const sessionsOf = list => new Set(list.map(e => e.session));
  const taskGate = refusedBy("task-gate"), firstRefusal = new Map();
  for (const e of taskGate) if (!firstRefusal.has(e.session)) firstRefusal.set(e.session, new Date(e.time));
  const beganAfter = [...firstRefusal].filter(([session, at]) => entries.some(e => e.verb === "begin" && e.time >= at && e.rest.includes("session " + session))).length;
  const measured = log.filter(e => typeof e.contextChars === "number");
  return {
    taskGate: { refusals: taskGate.length, sessions: firstRefusal.size, sessionsThatBeganATask: beganAfter },
    sizeGate: { refusals: refusedBy("file-size-gate").length, sessions: sessionsOf(refusedBy("file-size-gate")).size },
    // Sessions, not give-ups: a long session ends many turns with its task open (one per wait on a job).
    stopReminder: { shown: refusedBy("lean-stop-gate").length, endedWithTaskOpen: sessionsOf(log.filter(e => e.gaveUp)).size },
    hookMessages: { characters: measured.reduce((sum, e) => sum + e.contextChars, 0), sessions: sessionsOf(measured).size, since: measured.length ? day(new Date(measured[0].time)) : null },
  };
}

/** Characters every Claude session starts with: the instructions, and the names and descriptions of
 *  the skills, commands and agents the harness links into ~/.claude. */
function overhead() {
  const described = file => { const fm = (readText(file).match(/^---\n([\s\S]*?)\n---/) || [])[1] || ""; return ((fm.match(/^name:\s*(.*)$/m) || [])[1] || "").length + ((fm.match(/^description:\s*([\s\S]*?)(?=\n\w[\w-]*:|$)/m) || [])[1] || "").length; };
  const list = (dir, pick) => { try { return fs.readdirSync(path.join(HARNESS, dir)).map(pick).filter(f => f && fs.existsSync(f)); } catch { return []; } };
  const skills = list("skills", d => path.join(HARNESS, "skills", d, "SKILL.md"));
  const groups = {
    skills: skills.filter(f => !path.basename(path.dirname(f)).startsWith("source-command-")),
    commandSkills: skills.filter(f => path.basename(path.dirname(f)).startsWith("source-command-")),
    commands: list("commands", f => f.endsWith(".md") && path.join(HARNESS, "commands", f)),
    agents: list("agents", f => f.endsWith(".md") && path.join(HARNESS, "agents", f)),
  };
  const counts = Object.fromEntries(Object.entries(groups).map(([k, files]) => [k, files.length]));
  return { instructions: instructionTexts().claude.length, listings: Object.values(groups).flat().reduce((sum, f) => sum + described(f), 0), counts };
}

/** The queue's items by state, and the measures finish kept for each item finished since `since`
 *  (results.jsonl rows' metrics): verdicts, minutes, priced tokens, pace, refusals, structure change. */
function queueStats(taskRoot, since) {
  const all = queue.items(taskRoot);
  if (!all.length) return null;
  const state = i => (i.status !== "queued" ? i.status : !queue.blocker(i, all) ? "ready" : i.owner.length ? "waiting on the owner" : "waiting on other items");
  const tally = list => list.reduce((m, k) => ({ ...m, [k]: (m[k] || 0) + 1 }), {});
  const finished = queue.rows(taskRoot).filter(r => r.item && r.finished && new Date(r.finished) >= since);
  const measured = finished.filter(r => r.metrics);
  const values = key => measured.map(r => r.metrics[key]).filter(Number.isFinite);
  const prices = values("priced");
  const times = finished.map(r => new Date(r.finished).getTime()).sort((x, y) => x - y);
  const hours = times.length > 1 ? (times[times.length - 1] - times[0]) / 3600000 : 0;
  return {
    items: all.length, states: tally(all.map(state)), finished: finished.length, verdicts: tally(finished.map(r => r.verdict)), measured: measured.length,
    minutes: { median: median(values("minutes")), total: values("minutes").reduce((s, x) => s + x, 0) },
    pricedItems: prices.length, priced: { median: median(prices), total: combinedPrice(taskRoot, measured.map(r => ({ id: r.task, ...r.metrics }))) },
    perHour: hours ? (finished.length - 1) / hours : null, finishRefusals: values("finishRefusals").reduce((s, x) => s + x, 0),
    structure: finished.length && finished.every(r => r.metrics?.structure) ? Object.fromEntries(FIELDS.filter(([k]) => !["median", "p90", "depth"].includes(k)).map(([k]) => [k, measured.reduce((s, r) => s + (r.metrics.structure?.[k] || 0), 0)])) : null,
  };
}

function queueLines(q) {
  const list = obj => Object.entries(obj).map(([k, v]) => k + " " + v).join(", ");
  const medianPrice = q.pricedItems ? " and " + n(q.priced.median) + " priced tokens" : "";
  const cost = queuePriceText(q.priced.total, q.pricedItems, q.finished);
  return ["Queue (task_list/queue/)",
    "  items: " + q.items + " (" + list(q.states) + ")",
    "  finished in this period: " + q.finished + (q.finished ? " (" + list(q.verdicts) + ")" : ""),
    "  per item: " + (q.measured ? "median " + n(q.minutes.median) + " min" + medianPrice + "; total " + n(q.minutes.total) + " min" + (q.pricedItems ? " and " : ", ") + cost + " ("
      + q.measured + " of " + q.finished + " items measured)" : "not measured (their rows were written before finish kept each item's measures)"),
    "  pace: " + (q.perHour === null ? "needs two finished items" : q.perHour.toFixed(1) + " items an hour, first to last finish") + "; finish refused " + q.finishRefusals + " time(s) on queue items",
    q.structure ? "  structure change from queue items: " + Object.entries(q.structure).map(([k, v]) => FIELDS.find(f => f[0] === k)[1] + " " + signed(v)).join("; ") : "  structure change unavailable for this queue", ""];
}

/** The newest first-parent commit of each week (weeks start on Monday), oldest week first. */
function weeklyStructure(root, since) {
  const { spawnSync } = require("child_process");
  const log = spawnSync("git", ["log", "--first-parent", "--format=%H %cI"], { cwd: root, encoding: "utf8", windowsHide: true });
  if (log.status !== 0) return [];
  const weeks = new Map();
  for (const [sha, iso] of log.stdout.trim().split("\n").filter(Boolean).map(l => l.split(" "))) {
    const at = new Date(iso);
    if (at < since) continue;
    const monday = new Date(at); monday.setDate(at.getDate() - ((at.getDay() + 6) % 7));
    if (!weeks.has(day(monday))) weeks.set(day(monday), { week: day(monday), commit: sha.slice(0, 7), ...snapshotAt(root, sha, CODE) });
  }
  return [...weeks.values()].reverse();
}

function build(a, { root, taskRoot }) {
  const since = a.days ? new Date(Date.now() - a.days * 86400000) : new Date(0);
  const entries = journal(taskRoot);
  const tasks = entries.filter(e => e.verb === "finish" && e.time >= since)
    .map(e => ({ id: e.id, path: path.join(taskRoot, e.rest.split(" ")[0]), at: e.time })).filter(t => fs.existsSync(t.path))
    .map(t => ({ ...repriced(taskFrom(t.path, day(t.at)), taskRoot, t.id), id: t.id }));
  const refused = entries.filter(e => e.verb === "finish-refused" && e.time >= since);
  const recorded = tasks.filter(t => t.structure);
  const change = Object.fromEntries(FIELDS.filter(([k]) => k !== "median" && k !== "p90" && k !== "depth")
    .map(([k]) => [k, recorded.reduce((sum, t) => sum + (t.structure[k] ? t.structure[k].after - t.structure[k].before : 0), 0)]));
  const now = changes(root);
  let hookLines = [];
  try { hookLines = fs.readFileSync(path.join(HARNESS, "state", "hook-runs.jsonl"), "utf8").split("\n"); } catch (e) { if (e.code !== "ENOENT") throw e; }
  return {
    repository: root.replace(/\\/g, "/"), days: a.days, since: day(since), tasks, pricedTotal: combinedPrice(taskRoot, tasks),
    finishRefusals: { total: refused.length, duplicateBlocks: refused.filter(e => /duplicate block/.test(e.rest)).length, longFiles: refused.filter(e => /lines \(limit/.test(e.rest)).length },
    structure: { now: now.ok ? snapshot(now.code.after) : null, changeByRecordedTasks: change, recordedTasks: recorded.length },
    queue: queueStats(taskRoot, since), gates: gates(root, entries, since, hookLines), overhead: overhead(), history: a.history ? weeklyStructure(root, since) : null,
  };
}

function print(r) {
  const t = r.tasks, timed = t.filter(x => x.minutes !== null), priced = t.filter(x => x.priced !== null);
  const g = r.gates, o = r.overhead, s = r.structure;
  const out = ["Harness report for " + r.repository + (r.days ? ", last " + r.days + " days (since " + r.since + ")" : ", all time"), "",
    "Finished tasks: " + t.length,
    "  time: median " + n(median(timed.map(x => x.minutes))) + " min, total " + n(timed.reduce((a, x) => a + x.minutes, 0)) + " min",
    "  Claude tokens priced as input tokens: median " + n(median(priced.map(x => x.priced))) + ", " + (r.pricedTotal === null ? queuePriceText(null, priced.length, t.length) : "total " + n(r.pricedTotal))
      + " (" + priced.length + " of " + t.length + " tasks: " + priced.filter(x => x.pricedFrom === "record").length + " from their records, "
      + priced.filter(x => x.pricedFrom === "transcripts").length + " priced again from Claude transcripts; the rest had no Claude transcript here)",
    "  finish refused " + r.finishRefusals.total + " time(s) before accepting the work: " + r.finishRefusals.duplicateBlocks + " for new duplicate blocks, " + r.finishRefusals.longFiles + " for a file over 800 lines",
    "  new duplicate blocks left at finish: " + n(t.reduce((a, x) => a + (x.duplicates || 0), 0)), "",
    ...(r.queue ? queueLines(r.queue) : []),
    "Structure",
    "  now: " + (s.now ? FIELDS.map(([k, label]) => label + " " + n(s.now[k])).join("; ") : "not measured (the last commit could not be read)"),
    "  changed by the " + s.recordedTasks + " task(s) whose record has a structure line: " + Object.entries(s.changeByRecordedTasks).map(([k, v]) => FIELDS.find(f => f[0] === k)[1] + " " + signed(v)).join("; "), "",
    "Gates (hook log, sessions in this repository)",
    "  task gate: " + g.taskGate.refusals + " refused write(s) in " + g.taskGate.sessions + " session(s); " + g.taskGate.sessionsThatBeganATask + " of those sessions began a task afterwards",
    "  file-size gate: " + g.sizeGate.refusals + " refused write(s) in " + g.sizeGate.sessions + " session(s)",
    "  end-of-session reminder: shown " + g.stopReminder.shown + " time(s); " + g.stopReminder.endedWithTaskOpen + " session(s) then ended a turn with the task still open",
    "  hook messages added to sessions: " + (g.hookMessages.since ? n(g.hookMessages.characters) + " characters in " + g.hookMessages.sessions + " session(s), since " + g.hookMessages.since : "not recorded yet"), "",
    "Start-up text per Claude session (characters; about 4 make a token)",
    "  instructions: " + n(o.instructions) + " (about " + n(o.instructions / 4) + " tokens)",
    "  names and descriptions of " + o.counts.skills + " skills, " + o.counts.commandSkills + " command skills, " + o.counts.commands + " commands and " + o.counts.agents + " agents: "
      + n(o.listings) + " (at most about " + n(o.listings / 4) + " tokens; Claude Code shortens long listings)"];
  if (r.history) out.push("", "Structure by week (newest commit of each week)", "  week of     commit   " + FIELDS.map(f => f[1]).join(" | "),
    ...r.history.map(w => "  " + w.week + "  " + w.commit + "  " + FIELDS.map(([k]) => n(w[k])).join(" | ")));
  console.log(out.join("\n"));
}

function run(argv, board) {
  const a = parseArgs(argv);
  const r = build(a, board);
  if (a.json) console.log(JSON.stringify(r, null, 2));
  else print(r);
}
if (require.main === module) run(process.argv.slice(2), require('../task-system/locate.js').locate());
module.exports = { run, build, journal, taskFrom, gates, queueStats, queueLines };
