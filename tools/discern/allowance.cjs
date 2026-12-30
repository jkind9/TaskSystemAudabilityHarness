'use strict';
// How much of the Claude account's allowance is used, read from what the client itself saved on this PC. Numbers only.
// Two places hold it. ~/.claude.json keeps the last reply to /usage in a terminal session; nothing else refreshes it.
// Each benchmark session's own log holds the service's figures from its start, so a first session refreshes the reading.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

// A reading older than this says little, because the owner's other sessions share the account.
const LIMITS = { minutes: 30, fiveHour: 50, week: 80, says: 'A campaign starts' };
// What a running campaign needs before its next session. One refused at 100% would hold the campaign for good.
// A coding session can run for 30 minutes, and its log holds the figures from its start.
const RUNNING = { minutes: 60, fiveHour: 85, week: 85, says: 'The next session starts' };
const DAY = 86400000;
const number = n => typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : null;

/** The client's saved reply to /usage, in percent, if it belongs to the account now signed in. */
function fromClient(home, model) {
  let saved;
  try { saved = JSON.parse(fs.readFileSync(path.join(home, '.claude.json'), 'utf8')); } catch { return null; }
  const { fetchedAtMs, accountUuid, utilization } = saved.cachedUsageUtilization || {}, limits = utilization?.limits;
  if (!number(fetchedAtMs) || !Array.isArray(limits) || !accountUuid || accountUuid !== saved.oauthAccount?.accountUuid) return null;
  const used = kind => number(limits.find(l => l.kind === kind)?.percent), week = used('weekly_all');
  // Some models have a weekly limit of their own. Another model's limit does not matter here.
  const own = limits.filter(l => l.kind === 'weekly_scoped' && l.scope?.model?.display_name?.toLowerCase().startsWith(model)).map(l => number(l.percent));
  return { source: "the client's saved /usage reply", at: fetchedAtMs, fiveHour: used('session'), week, own: own.includes(null) ? null : Math.max(0, ...own) };
}

/** The newest figures the service sent to a benchmark session. The log gives fractions. */
function fromSessions(folders, model) {
  let last = null;
  const files = folders.filter(f => fs.existsSync(f)).flatMap(folder => fs.readdirSync(folder, { recursive: true }).filter(f => path.basename(f) === 'events.jsonl').map(f => path.join(folder, f)));
  const changed = new Map(files.map(f => [f, fs.statSync(f).mtimeMs]));
  for (const file of files.sort((a, b) => changed.get(b) - changed.get(a))) {
    // A log cannot hold anything newer than its last change.
    if (changed.get(file) < last?.at) break;
    for (const line of fs.readFileSync(file, 'utf8').split('\n').filter(l => l.includes('"unifiedWindows"'))) {
      let e; try { e = JSON.parse(line); } catch { continue; }
      const at = Date.parse(e.receivedAt), windows = e.type === 'rate_limit_event' && e.rate_limit_info?.unifiedWindows;
      if (!windows || !(at > (last?.at ?? 0))) continue;
      const used = name => { const n = number(windows[name]?.utilization); return n === null ? null : 100 * n; };
      last = { source: "a benchmark session's log", at, fiveHour: used('five_hour'), week: used('seven_day'), own: used('seven_day_' + model) ?? 0, resets: number(windows.five_hour?.resetsAt) };
    }
  }
  return last;
}

/** Whether a session may start, and why. Anything missing, old or too high refuses. */
function judge(reading, limits, now) {
  const refresh = 'Open /usage in a Claude terminal session, then try again.';
  if (!reading) return { ok: false, text: 'No usage reading for this account on this PC. ' + refresh };
  const age = (now - reading.at) / 60000, { fiveHour, week, own } = reading;
  if ([fiveHour, week, own].includes(null)) return { ok: false, text: `The usage reading from ${reading.source} is incomplete. ` + refresh };
  const text = `Used: ${fiveHour.toFixed(0)}% of five hours and ${Math.max(week, own).toFixed(0)}% of the week, from ${reading.source}, ${age.toFixed(0)} minutes ago.`;
  if (age < 0 || age > limits.minutes) return { ok: false, text: text + ` That is not within the last ${limits.minutes} minutes. ` + refresh };
  // A five-hour window that has reset since the reading no longer holds a running campaign back.
  const five = limits === RUNNING && reading.resets && reading.resets * 1000 <= now ? 0 : fiveHour;
  if (five > limits.fiveHour || Math.max(week, own) > limits.week) return { ok: false, text: text + ` ${limits.says} only at ${limits.fiveHour}% and ${limits.week}% or less.` };
  return { ok: true, text };
}

/** Uses the newest reading, even if it refuses: an older one cannot overrule it. A model's own weekly limit is kept from /usage. */
function check(model, { home = os.homedir(), store = path.resolve(__dirname, '../../private/discern'), now = Date.now(), limits = LIMITS } = {}) {
  const client = fromClient(home, model), found = [client, fromSessions([path.join(store, 'campaigns'), path.join(store, 'coding/campaigns')], model)].filter(Boolean);
  const newest = found.sort((a, b) => b.at - a.at)[0];
  // Session logs may leave out a separate Sonnet limit, so only a recent /usage reply can show that there is none.
  if (model === 'sonnet' && newest && !(client && now - client.at <= DAY)) return { ok: false, text: 'Sonnet can have a weekly limit of its own, and no /usage reply from the last day shows it. Open /usage in a Claude terminal session, then try again.' };
  return judge(newest && client ? { ...newest, own: client.own === null || newest.own === null ? null : Math.max(client.own, newest.own) } : newest, limits, now);
}

/** Why a running campaign should not start its next session yet, or null. */
function high(model, options) {
  const { ok, text } = check(model, { ...options, limits: RUNNING });
  return ok ? null : text;
}

module.exports = { check, high, LIMITS };
