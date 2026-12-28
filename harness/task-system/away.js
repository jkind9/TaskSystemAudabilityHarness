"use strict";
// The away notice (docs/release-1-plan.md Release 1B): one WhatsApp message and one email to the owner when every
// session has stopped and the owner has typed nothing for a while. No model is used.
//   node away.js on [--phone +44...] [--email you@gmail.com]   turn it on; paste the two secrets by hand
//   node away.js off | test | status
//   node away.js check [--once]   the checker; the Stop hook away-stop.js starts it, detached
// It sends when all hold: every running Claude session (task-system/live.js) is idle and has been for
// idleMinutes (5), or is waiting for an answer; every observed Codex turn has stopped and no Codex hook
// event for idleMinutes; no prompt from the owner for quietMinutes (15). A busy or unreadable session file ends
// the checker, since that session's next stop starts another. After a message it sends again only on
// news: a prompt, or a task begun or finished. The checker runs at most 30 minutes, one at a time.
// Config: ~/.agents/away-notice.json, outside every repository. HARNESS_AWAY=off disables processes that inherit it.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { now } = require("./clock.js");
const live = require("./live.js");
const { channels } = require("./away-send.js");
const { readText, section, title, tasks, ownerOf, boardOf } = require("./lean-board.js");

const MINUTE = 60000;
const configFile = () => path.join(os.homedir(), ".agents", "away-notice.json");
const stateDir = () => process.env.HARNESS_STATE || path.join(__dirname, "..", "state");
const logFile = () => path.join(stateDir(), "away-log.jsonl");
const lockFile = () => path.join(stateDir(), "away-check.lock");
const plural = (n, word) => n + " " + word + (n === 1 ? "" : "s");

function readConfig() {
  try { return JSON.parse(fs.readFileSync(configFile(), "utf8")); } catch (e) { if (e.code === "ENOENT") return null; throw e; }
}
const enabled = () => process.env.HARNESS_AWAY !== "off" && Boolean((readConfig() || { enabled: false }).enabled);

function log(entry) {
  fs.mkdirSync(stateDir(), { recursive: true });
  fs.appendFileSync(logFile(), JSON.stringify({ time: now().toISOString(), pid: process.pid, ...entry }) + "\n");
}
const readLines = file => { try { return fs.readFileSync(file, "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l)); } catch (e) { if (e.code === "ENOENT") return []; throw e; } };

const lockHolder = () => { try { return Number(fs.readFileSync(lockFile(), "utf8")); } catch { return 0; } };
const checkerRunning = () => { const pid = lockHolder(); return Boolean(pid) && pid !== process.pid && live.running(pid); };
function lock() {
  fs.mkdirSync(stateDir(), { recursive: true });
  for (let attempt = 0; attempt < 2; attempt++) {
    try { fs.writeFileSync(lockFile(), String(process.pid), { flag: "wx" }); return true; }
    catch (e) { if (e.code !== "EEXIST" || checkerRunning()) return false; fs.rmSync(lockFile(), { force: true }); }  // a stale lock
  }
  return false;
}
const unlock = () => { if (lockHolder() === process.pid) fs.rmSync(lockFile(), { force: true }); };

/** The last 4 MB of the dispatcher's hook log: enough for the last few hours across all projects. */
function hookLog() {
  let fd;
  try { fd = fs.openSync(path.join(stateDir(), "hook-runs.jsonl"), "r"); } catch (e) { if (e.code === "ENOENT") return []; throw e; }
  try {
    const size = fs.fstatSync(fd).size, start = Math.max(0, size - (4 << 20)), buf = Buffer.alloc(size - start);
    fs.readSync(fd, buf, 0, buf.length, start);
    const lines = buf.toString("utf8").split("\n");
    if (start > 0) lines.shift();
    return lines.flatMap(l => { try { return [JSON.parse(l)]; } catch { return []; } }).map(e => ({ ...e, at: Date.parse(e.time) }));
  } finally { fs.closeSync(fd); }
}

const journalTime = line => { const m = line.match(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d) /); return m ? new Date(m[1] + "T" + m[2]).getTime() : NaN; };

/** For one board: tasks finished since `since`, open tasks with whether their session is listed, and
 *  whether any task was begun or finished since then. */
function boardNews(taskRoot, since, listed) {
  let journal = [];
  try { journal = fs.readFileSync(path.join(taskRoot, ".journal.log"), "utf8").split(/\r?\n/); } catch (e) { if (e.code !== "ENOENT") throw e; }
  const recent = journal.filter(l => journalTime(l) > since && / (begin|finish) \S+ /.test(l));
  const repo = path.basename(path.dirname(taskRoot));
  const finished = recent.map(l => l.match(/ finish (\S+) done\/(\S+)/)).filter(Boolean).flatMap(([, id, file]) => {
    try { const text = readText(path.join(taskRoot, "done", file)); return [{ repo, id, title: title(text), left: section(text, "Left over") }]; } catch { return []; }
  });
  const open = tasks(taskRoot).filter(t => t.folder === "open" && /^status:\s*in_progress/m.test(readText(t.path))).map(t => {
    const text = readText(t.path), owner = ownerOf(text), session = listed.find(s => s.sessionId === owner);
    return { repo, id: t.id, title: title(text), owner, listedAs: session ? session.name || session.sessionId : "" };
  });
  return { repo, taskRoot, finished, open, news: recent.length > 0 };
}

const clip = (text, n) => (text.length > n ? text.slice(0, n - 1) + "…" : text);
function compose(running, boards) {
  const waiting = running.filter(s => s.status === "waiting");
  const first = (running.length ? "All " + plural(running.length, "session") + " stopped" : "All sessions stopped")
    + (waiting.length ? "; " + waiting.length + " waiting for your answer: " + waiting.map(s => s.name || s.sessionId).join(", ") : "") + ".";
  const finished = boards.flatMap(b => b.finished), open = boards.flatMap(b => b.open);
  const where = t => (t.listedAs ? "its session is still listed" : t.owner ? "its session has closed" : "no session recorded");
  const parts = [first];
  if (finished.length) parts.push("Finished " + finished.length + ": " + finished.map(t => clip(t.title, 40)).join("; ") + ".");
  if (open.length) parts.push("Open " + open.length + ": " + open.map(t => t.repo + " " + t.id + " (" + where(t) + ")").join("; ") + ".");
  const left = finished.map(t => t.left.replace(/\s+/g, " ")).find(l => l && !/^none\.?$/i.test(l));
  if (left) parts.push("Left: " + left);
  const body = [first, ""];
  for (const b of boards.filter(b => b.finished.length || b.open.length)) {
    body.push(b.repo + " (" + path.dirname(b.taskRoot) + ")");
    if (b.finished.length) body.push("Finished since the last message:", ...b.finished.map(t => "- " + t.id + " " + t.title + ". Left over: " + (t.left.replace(/\s+/g, " ") || "none")));
    if (b.open.length) body.push("Open:", ...b.open.map(t => "- " + t.id + " " + t.title + ": " + (t.listedAs ? "its session is still listed as " + t.listedAs : t.owner ? "its session is not listed, so it has probably closed" : "no session recorded")));
    body.push("");
  }
  body.push("Sessions:", ...(running.length ? running.map(s => "- " + (s.name || s.sessionId) + " (" + s.status + (s.waitingFor ? ": " + s.waitingFor : "") + ") in " + s.cwd) : ["- none listed"]), "");
  body.push('Turn this notice off: node "$HOME/.claude/task-system/away.js" off');
  return { short: clip(parts.join(" "), 300), subject: first, body: body.join("\n") };
}

/** One look at the machine: { action: "send", message } | { action: "wait" | "stop", reason }. */
function evaluate(config = readConfig() || {}) {
  if (!channels(config, stateDir()).length) return { action: "stop", reason: "no channel is ready" };
  const t = now().getTime(), idle = (config.idleMinutes || 5) * MINUTE, quiet = (config.quietMinutes || 15) * MINUTE;
  const files = live.sessions();
  const broken = files.filter(s => s.error);
  if (broken.length) return { action: "stop", reason: "unreadable session file, counted as busy: " + broken.map(s => path.basename(s.file) + " (" + s.error + ")").join(", ") };
  const running = files.filter(s => s.running);
  const busy = running.filter(s => !["idle", "waiting"].includes(s.status));
  if (busy.length) return { action: "stop", reason: "busy: " + busy.map(s => s.name || s.sessionId).join(", ") };
  const fresh = running.filter(s => s.status === "idle" && t - s.statusUpdatedAt < idle);
  if (fresh.length) return { action: "wait", reason: "idle for under " + (idle / MINUTE) + " minutes: " + fresh.map(s => s.name || s.sessionId).join(", ") };
  const events = hookLog();
  const codexEvents = events.filter(e => e.provider === "codex" && /^[0-9a-f]{8}-[0-9a-f]{4}-/.test(e.session || ""));
  const lastCodex = new Map(codexEvents.map(e => [e.session || "unknown", e]));
  const working = [...lastCodex].filter(([, e]) => e.event !== "SessionStart" && (e.event !== "Stop" || e.blocked));
  const codex = codexEvents.filter(e => t - e.at < idle);
  if (codex.length) return { action: "wait", reason: "a Codex hook event " + Math.floor((t - codex[codex.length - 1].at) / MINUTE) + " minutes ago" };
  if (working.length) return { action: "stop", reason: "Codex turn has not stopped: " + working.map(([session]) => session).join(", ") };
  const prompts = events.filter(e => e.event === "UserPromptSubmit");
  const lastPrompt = prompts.length ? prompts[prompts.length - 1].at : -Infinity;
  if (t - lastPrompt < quiet) return { action: "wait", reason: "a prompt " + Math.floor((t - lastPrompt) / MINUTE) + " minutes ago" };
  const notices = readLines(logFile()).filter(e => e.type === "notice");
  const since = notices.length ? Date.parse(notices[notices.length - 1].time) : t - 24 * 60 * MINUTE;
  const cwds = [...running.map(s => s.cwd), ...events.filter(e => e.cwd && e.at > since).map(e => e.cwd)];
  const roots = [...new Map(cwds.map(c => { try { return boardOf(c); } catch { return null; } }).filter(Boolean).map(b => [b.toLowerCase(), b])).values()];
  const boards = roots.map(b => boardNews(b, since, running));
  if (lastPrompt <= since && !boards.some(b => b.news)) return { action: "stop", reason: "no news since the last message" };
  return { action: "send", message: compose(running, boards) };
}

async function deliver(config, message, type) {
  const results = [];
  for (const channel of channels(config, stateDir())) {
    try { await channel.send(message); results.push({ name: channel.name, ok: true }); }
    catch (e) { results.push({ name: channel.name, ok: false, error: e.message }); }
  }
  log({ type, channels: results, text: message.short });
  return results;
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
async function check(once) {
  if (!enabled()) return;
  if (!lock()) return log({ type: "exit", reason: "another checker is running" });
  try {
    log({ type: "started" });
    const tick = Number(process.env.HARNESS_AWAY_TICK_MS) || MINUTE, max = Number(process.env.HARNESS_AWAY_MAX_MS) || 30 * MINUTE, start = Date.now();
    if (!once) await sleep(tick);  // the stop that started this checker has not yet marked its session idle
    for (;;) {
      if (!enabled()) return log({ type: "exit", reason: "notice turned off" });
      const r = evaluate();
      if (r.action === "send") { await deliver(readConfig(), r.message, "notice"); return log({ type: "exit", reason: "sent" }); }
      if (r.action === "stop" || once || Date.now() - start + tick > max) return log({ type: "exit", reason: r.reason });
      await sleep(tick);
    }
  } finally { unlock(); }
}

/** The one line the next session-start note shows after a failed send, once. */
function failureNote() {
  const notices = readLines(logFile()).filter(e => e.type === "notice");
  const last = notices[notices.length - 1], failed = last && last.channels.filter(c => !c.ok);
  if (!failed || !failed.length) return "";
  const shown = path.join(stateDir(), "away-failure-shown");
  if (fs.existsSync(shown) && fs.readFileSync(shown, "utf8") === last.time) return "";
  fs.writeFileSync(shown, last.time);
  return "Away notice failed at " + new Date(last.time).toTimeString().slice(0, 5) + ": " + failed.map(c => c.name + ": " + c.error).join("; ") + ".";
}

function onOff(args, on) {
  const config = readConfig() || { whatsapp: { phone: "", apikey: "" }, email: { address: "", appPassword: "" }, idleMinutes: 5, quietMinutes: 15 };
  if (!on) {
    if (readConfig()) fs.writeFileSync(configFile(), JSON.stringify({ ...config, enabled: false }, null, 2) + "\n");
    return console.log("Away notice off.");
  }
  const value = flag => { const i = args.indexOf(flag); return i >= 0 ? String(args[i + 1] || "") : null; };
  const phone = value("--phone"), address = value("--email");
  if (phone !== null && !/^\+\d{8,15}$/.test(phone)) throw new Error("--phone needs the number in international form, such as +447700900123. Nothing was changed.");
  if (address !== null && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(address)) throw new Error("--email needs an address. Nothing was changed.");
  config.whatsapp = { ...config.whatsapp, ...(phone !== null && { phone }) };
  config.email = { ...config.email, ...(address !== null && { address }) };
  fs.mkdirSync(path.dirname(configFile()), { recursive: true });
  fs.writeFileSync(configFile(), JSON.stringify({ ...config, enabled: true }, null, 2) + "\n", { mode: 0o600 });
  const missing = [!config.whatsapp.apikey && "whatsapp.apikey (CallMeBot API key)", !config.email.appPassword && "email.appPassword (Gmail app password)"].filter(Boolean);
  console.log("Away notice on. Config: " + configFile() + (missing.length ? "\nPaste by hand into that file: " + missing.join(", ") + ". Then run: away.js test" : ""));
}

function status() {
  const config = readConfig();
  console.log("Away notice: " + (process.env.HARNESS_AWAY === "off" ? "off (HARNESS_AWAY=off)" : !config ? "off (no " + configFile() + ")" : config.enabled ? "on" : "off"));
  if (config) console.log("Channels ready: " + (channels(config, stateDir()).map(c => c.name).join(", ") || "none (a secret is missing)"));
  console.log("Checker: " + (checkerRunning() ? "running, process " + lockHolder() : "not running"));
  for (const n of readLines(logFile()).filter(e => e.type === "notice").slice(-5)) console.log("- " + n.time + " " + n.channels.map(c => c.name + (c.ok ? " ok" : " failed: " + c.error)).join(", "));
}

async function main([command, ...args]) {
  if (command === "on" || command === "off") return onOff(args, command === "on");
  if (command === "status") return status();
  if (command === "check") return check(args.includes("--once"));
  if (command === "test") {
    const config = readConfig();
    if (!config) throw new Error("No config: run away.js on first.");
    const results = await deliver(config, { short: "Away notice test: this channel works.", subject: "Away notice test", body: "This channel works." }, "test");
    if (!results.length) console.log("No channel is ready: a secret is missing from " + configFile());
    for (const r of results) console.log(r.name + ": " + (r.ok ? "sent" : "failed: " + r.error));
    if (!results.length || results.some(r => !r.ok)) process.exitCode = 1;
    return;
  }
  throw new Error("usage: away.js on [--phone +44...] [--email you@gmail.com] | off | test | status | check [--once]");
}

module.exports = { enabled, checkerRunning, evaluate, compose, failureNote, log };
if (require.main === module) main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exitCode = 1; });
