#!/usr/bin/env node
// Token and model totals for one task, read from Claude transcripts.
//
// A task's time windows come from its board journal: "start <id>" (v1) or "begin <id>" (v2) opens a
// window; the next "move <id> ..." or "finish <id>", or a "start" of another task, closes it. Each Claude session with messages
// inside a window is listed on its own line, because concurrent sessions in one checkout cannot
// be told apart by time alone; pass --session to count only the one that did the work.
// Each assistant message is counted once (its last streamed record). Subagent transcripts are
// included under their parent session. Codex sessions are not read.
//
// Usage: node usage.js <task-id> [--board <task_list dir>] [--projects <dir>] [--session <id>] [--json]
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");
const { createHash } = require("crypto");
const { now } = require("./clock.js");

function parseArgs(argv) {
  const args = { id: null, board: path.join(process.cwd(), "task_list"), projects: path.join(os.homedir(), ".claude", "projects"), session: null, json: false };
  for (let i = 0; i < argv.length; i++) {
    const tok = argv[i];
    if (tok === "--board") args.board = argv[++i];
    else if (tok === "--projects") args.projects = argv[++i];
    else if (tok === "--session") args.session = argv[++i];
    else if (tok === "--json") args.json = true;
    else if (tok.startsWith("--")) { process.stderr.write("unknown flag " + tok + "\n"); process.exit(1); }
    else args.id = tok;
  }
  if (!args.id) { process.stderr.write("usage: node usage.js <task-id> [--board dir] [--projects dir] [--session id] [--json]\n"); process.exit(1); }
  return args;
}

// Journal stamps are local "YYYY-MM-DD HH:MM:SS"; returns [{from, to}] as Dates for the task.
function taskWindows(journalText, id) {
  const windows = [];
  let openedAt = null;
  for (const line of journalText.split(/\r?\n/)) {
    const m = line.match(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d) (\S+) (\S+)/);
    if (!m) continue;
    const when = new Date(m[1] + "T" + m[2]);
    const [verb, taskId] = [m[3], m[4]];
    const closesThisTask = ((verb === "move" || verb === "finish") && taskId === id) || (verb === "start" && taskId !== id);
    if ((verb === "start" || verb === "begin") && taskId === id && !openedAt) openedAt = when;
    else if (closesThisTask && openedAt) { windows.push({ from: openedAt, to: when }); openedAt = null; }
  }
  if (openedAt) windows.push({ from: openedAt, to: now() });
  return windows;
}

// Every transcript file under projectsDir: {file, session, isSubagent}.
function transcriptFiles(projectsDir) {
  const out = [];
  let projects = [];
  try { projects = fs.readdirSync(projectsDir, { withFileTypes: true }).filter(e => e.isDirectory()); } catch { return out; }
  for (const project of projects) {
    const dir = path.join(projectsDir, project.name);
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isFile() && entry.name.endsWith(".jsonl")) out.push({ file: path.join(dir, entry.name), session: entry.name.slice(0, -6), isSubagent: false, project: dir });
      const subagents = path.join(dir, entry.name, "subagents");
      if (entry.isDirectory() && fs.existsSync(subagents)) {
        for (const name of fs.readdirSync(subagents).filter(n => n.endsWith(".jsonl"))) out.push({ file: path.join(subagents, name), session: entry.name, isSubagent: true, project: dir });
      }
    }
  }
  return out;
}

// Last usage record per assistant message in one transcript.
function assistantMessages(file) {
  const byId = new Map();
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    if (!line.trim()) continue;
    let record;
    try { record = JSON.parse(line); } catch { continue; }
    const msg = record.message;
    if (!msg || msg.role !== "assistant" || !msg.usage || msg.model === "<synthetic>" || !record.timestamp) continue;
    byId.set(msg.id || record.uuid, { id: msg.id, time: new Date(record.timestamp), model: msg.model, usage: msg.usage });
  }
  return [...byId.values()];
}

// What each kind of token costs, relative to one uncached input token: Anthropic's published ratios,
// the same for Opus, Sonnet and Haiku (a cache read costs a tenth of an input token; output costs five).
// Raw counts mislead: a long session is mostly cache reads, the cheapest kind. Records print these
// weights beside the counts, so a reader can redo the sum if prices change.
const PRICE = { input: 1, cacheWrite5m: 1.25, cacheWrite1h: 2, cacheRead: 0.1, output: 5 };
const COUNTED = ["messages", "subagentMessages", "freshInput", "input", "cacheWrite5m", "cacheWrite1h", "cacheRead", "output"];
function emptyTotals(session) {
  return { session, ...Object.fromEntries(COUNTED.map(k => [k, 0])), models: {} };
}
function addMessage(totals, message, isSubagent) {
  const u = message.usage;
  totals.messages += 1;
  if (isSubagent) totals.subagentMessages += 1;
  // Older transcripts give only the write total; those writes are priced as 5-minute ones.
  const writes = u.cache_creation_input_tokens || 0, hour = u.cache_creation?.ephemeral_1h_input_tokens || 0;
  const counts = { input: u.input_tokens || 0, cacheWrite1h: hour, cacheWrite5m: writes - hour,
    cacheRead: u.cache_read_input_tokens || 0, output: u.output_tokens || 0 };
  for (const [key, value] of Object.entries(counts)) totals[key] += value;
  totals.freshInput += (u.input_tokens || 0) + writes;
  totals.models[message.model] = (totals.models[message.model] || 0) + 1;
  return counts;
}
// Twentieths represent every rate in PRICE exactly. Round once after combining requests.
const PRICE_SCALE = 20;
const priceUnits = t => Object.entries(PRICE).reduce((sum, [kind, weight]) => sum + (t[kind] || 0) * (weight * PRICE_SCALE), 0);
const priced = t => Math.round(priceUnits(t) / PRICE_SCALE);

// Unknown origins stay separate; time overlap alone does not attribute work.
function transcriptCwd(file) {
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    let record;
    try { record = JSON.parse(line); } catch (error) { if (error instanceof SyntaxError) continue; throw error; }
    if (typeof record.cwd === 'string' && path.isAbsolute(record.cwd)) return record.cwd;
  }
  return null;
}
function repositoryOf(directory) {
  const result = spawnSync('git', ['rev-parse', '--show-toplevel'], { cwd: directory, encoding: 'utf8', windowsHide: true });
  const resolved = path.resolve(result.status === 0 ? result.stdout.trim() : directory);
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
}
function boardRepository(board) {
  const absolute = path.resolve(board);
  const directory = path.basename(absolute) === 'tasks' && path.basename(path.dirname(absolute)) === 'docs'
    ? path.dirname(path.dirname(absolute)) : path.dirname(absolute);
  return repositoryOf(directory);
}

function report(args) {
  let journalText = "";
  try { journalText = fs.readFileSync(path.join(args.board, ".journal.log"), "utf8"); } catch { /* no journal: no windows */ }
  const windows = taskWindows(journalText, args.id);
  const inWindow = t => windows.some(w => t >= w.from && t <= w.to);
  const sessions = new Map(), unattributed = new Map();
  const messages = new Map(), unknownMessages = new Map();
  const target = boardRepository(args.board), origins = new Map(), repositories = new Map();
  // A transcript last written before the task's first window cannot hold its messages; skipping it
  // keeps this fast as the transcript folder grows.
  const earliest = windows.length ? Math.min(...windows.map(w => w.from.getTime())) : Infinity;
  const allowed = args.session && new Set([].concat(args.session));
  const transcripts = transcriptFiles(args.projects).filter(t => (!allowed || allowed.has(t.session)) && fs.statSync(t.file).mtimeMs >= earliest);
  for (const transcript of transcripts.filter(t => !t.isSubagent)) origins.set(transcript.project + '/' + transcript.session, transcriptCwd(transcript.file));
  for (const t of transcripts) {
    const origin = transcriptCwd(t.file) || origins.get(t.project + '/' + t.session);
    if (origin && !repositories.has(origin)) repositories.set(origin, repositoryOf(origin));
    if (origin && repositories.get(origin) !== target) continue;
    const selected = origin ? messages : unknownMessages;
    const identity = t.project + '/' + t.session;
    for (const message of assistantMessages(t.file).filter(m => inWindow(m.time))) {
      // Parent and subagent streams can use the same message ID for independent work.
      const key = message.id ? JSON.stringify([t.session, t.isSubagent ? path.basename(t.file) : null, message.id]) : Symbol();
      const prior = selected.get(key);
      if (!prior || message.time >= prior.message.time) selected.set(key, { message, identity, transcript: t });
    }
  }
  let requests = args.collectRequests ? [] : null;
  for (const [readings, totals] of [[messages, sessions], [unknownMessages, unattributed]]) {
    for (const [key, { message, identity, transcript }] of readings) {
      if (!totals.has(identity)) totals.set(identity, emptyTotals(transcript.session));
      const counts = addMessage(totals.get(identity), message, transcript.isSubagent);
      if (requests && totals === sessions) {
        if (message.id) requests.push([createHash("sha256").update(key).digest("base64url"), message.time.getTime(), priceUnits(counts)]);
        else requests = null;
      }
    }
  }
  const total = emptyTotals("all");
  for (const s of sessions.values()) {
    for (const key of COUNTED) total[key] += s[key];
    for (const [model, n] of Object.entries(s.models)) total.models[model] = (total.models[model] || 0) + n;
  }
  return { task: args.id, windows, sessions: [...sessions.values()], unattributed: [...unattributed.values()], total,
    ...(args.collectRequests ? { requests } : {}), coverage: "Claude transcripts only; Codex sessions are not read" };
}

function printText(r) {
  console.log("task " + r.task + ": " + r.windows.length + " window(s) from the journal");
  for (const w of r.windows) console.log("  " + w.from.toLocaleString("sv-SE") + " -> " + w.to.toLocaleString("sv-SE"));
  for (const s of [...r.sessions, r.total]) {
    console.log((s.session === "all" ? "TOTAL" : "session " + s.session) + ": " + s.messages + " messages (" + s.subagentMessages + " subagent), " + pricedText(s) + ", models " + JSON.stringify(s.models));
  }
  if (r.sessions.length > 1) console.log("note: " + r.sessions.length + " sessions overlap these windows; use --session <id> to count only the one that did this task's work.");
  if (r.unattributed.length) console.log("unattributed: " + r.unattributed.length + " session(s) without repository evidence; excluded from totals");
  console.log("coverage: " + r.coverage);
}

if (require.main === module) {
  const args = parseArgs(process.argv.slice(2));
  const r = report(args);
  if (args.json) console.log(JSON.stringify(r, null, 2));
  else printText(r);
}
function taskOwners(journalText, id) {
  return [...new Set(journalText.split(/\r?\n/).map(l => l.match(/ (?:begin|adopt) (\S+) .*?\bsession (\S+)/)).filter(m => m && m[1] === id).map(m => m[2]))];
}
/** A task without a recorded owner counts every matching repository session in its windows. */
function forTask(taskRoot, id, collectRequests = false) {
  let journalText = "";
  try { journalText = fs.readFileSync(path.join(taskRoot, ".journal.log"), "utf8"); } catch (e) { if (e.code !== "ENOENT") throw e; }
  const owners = taskOwners(journalText, id);
  return report({ id, board: taskRoot, projects: path.join(os.homedir(), ".claude", "projects"), session: owners.length ? owners : null, collectRequests });
}
/** "priced as N input tokens (input ×1: a; cache write ×1.25: b, ×2: c; cache read ×0.1: d; output ×5: e)". */
function pricedText(t) {
  const n = x => x.toLocaleString("en-US");
  return "priced as " + n(priced(t)) + " input tokens (input ×" + PRICE.input + ": " + n(t.input) + "; cache write ×" + PRICE.cacheWrite5m + ": " + n(t.cacheWrite5m)
    + ", ×" + PRICE.cacheWrite1h + ": " + n(t.cacheWrite1h) + "; cache read ×" + PRICE.cacheRead + ": " + n(t.cacheRead) + "; output ×" + PRICE.output + ": " + n(t.output) + ")";
}
function queuePriceText(total, counted, finished) {
  if (!counted) return "token usage unmeasured";
  if (total === null) return "unique token total unavailable (task windows may overlap without request receipts)";
  const label = Math.round(total).toLocaleString("en-US") + " priced tokens";
  return counted === finished ? label : label + " from " + counted + " of " + finished + " items";
}
module.exports = { taskWindows, taskOwners, assistantMessages, report, forTask, priced, pricedText, queuePriceText, PRICE, PRICE_SCALE };
