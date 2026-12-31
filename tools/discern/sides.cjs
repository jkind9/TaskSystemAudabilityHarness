'use strict';
// The four sides of the real-use comparison and what each session is given. Everything not named here is the same for all.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const worker = require('./worker.cjs');

const PAGE = path.resolve(__dirname, '../../docs/harness-investigation/build/real-use-instructions.md');
const FROZEN = 'a6404a743039185b02840926fb4f307f40c638c8384479a3063920fabc2fc038';

// The two builds of this comparison. Every default and every check uses these names.
const DEV = '90e0bd3', CANDIDATE = 'e20cb62', ALL = ['stock', 'page', DEV, CANDIDATE];

/** Side B's page: everything below the line in the frozen file. Any change to that file refuses. */
function page(file = PAGE) {
  // Git may write the file with Windows line endings. The hash is of the committed text.
  const text = fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n'), found = createHash('sha256').update(text).digest('hex');
  if (found !== FROZEN) throw Error("Side B's page is not the frozen one. Its SHA-256 is " + found);
  return text.slice(text.indexOf('\n---\n') + 5).trimStart();
}

/** `stock`, `page` or a build. The page's id carries its hash, so a saved campaign says which one it used. */
function resolve(name) {
  if (name !== 'page') return worker.resolve(name);
  page();
  return 'page-' + FROZEN;
}

/** A home folder for one session. The page goes where our builds put their own rules. */
function install(kit, dir, id) {
  if (!id.startsWith('page-')) return worker.installBuild(kit, dir, id);
  const profile = worker.installBuild(kit, dir, 'stock');
  fs.writeFileSync(path.join(profile.home, '.claude', 'CLAUDE.md'), page());
  return { ...profile, kind: 'page' };
}

// Workflow starts many helpers from a script. No side is told about it, and it stays off for all. SendMessage is how a
// lead gives a helper a new brief. Nothing outside the container can hear it.
const DENIED = ['Workflow'], ALLOWED = ['SendMessage'];
// The client gives a to-do list only to older models unless asked. It has two kinds. The newer one saves files behind a
// lock that a container cannot make, so every call would fail. Compaction is on unless a setting or variable turns it off.
const ENV = { CLAUDE_CODE_ENABLE_TODO_TOOLS: '1', CLAUDE_CODE_ENABLE_TASKS: '0' };

// What client 2.1.332 offers with these settings, seen on every side by client-check.cjs.
const TOOLS = ['CronCreate', 'CronDelete', 'CronList', 'Edit', 'EnterWorktree', 'ExitWorktree', 'Glob', 'Grep', 'NotebookEdit', 'PowerShell', 'Read', 'ReportFindings', 'ScheduleWakeup', 'SendMessage', 'Skill', 'Task', 'TaskStop', 'TodoWrite', 'ToolSearch', 'Write'];

/** Why a session should stop at its very first line, or null. `init` is that line. */
function unexpected(init, model) {
  const given = init.tools || [], missing = TOOLS.filter(name => !given.includes(name)), added = given.filter(name => !TOOLS.includes(name));
  if (missing.includes('Task')) return 'the session was offered no helpers';
  if (missing.length || added.length) return ['the session was not offered the expected tools', missing.length && 'missing ' + missing.join(', '), added.length && 'added ' + added.join(', ')].filter(Boolean).join('. ');
  if (!init.agents?.includes('general-purpose')) return 'the session was offered no general helper';
  return String(init.model).startsWith(model) ? null : 'the session runs on ' + init.model;
}

/**
 * Watches the first start of a helper. Returns why it did not start, once, or null. Only what the client did counts: it says
 * when a helper starts, whatever the words of an answer. The client marks a call that the lead got wrong, and then the lead
 * may try again, twice.
 */
function helperStart() {
  const asked = new Set();
  let settled = false, slips = 0;
  return e => {
    if (settled) return null;
    if (e.subtype === 'task_started' && e.task_type === 'local_agent') settled = true;
    for (const b of Array.isArray(e.message?.content) ? e.message.content : []) {
      if (b.type === 'tool_use' && ['Agent', 'Task'].includes(b.name)) asked.add(b.id);
      if (settled || b.type !== 'tool_result' || !asked.has(b.tool_use_id)) continue;
      const text = JSON.stringify(b.content) || '';
      if (/<tool_use_error>|PreToolUse:\w+ hook error/.test(text) && ++slips < 3) continue;
      settled = true;
      return 'the first helper did not start: ' + text.slice(0, 200);
    }
    return null;
  };
}

/** What would make this side's sessions differ from the others by accident. An empty list is a pass. */
function uneven(profile) {
  const file = path.join(profile.home, '.claude', 'settings.json'), { env = {}, autoCompactEnabled, permissions = {}, disallowedTools } = JSON.parse(fs.readFileSync(file, 'utf8'));
  const names = Object.keys(env).filter(name => /COMPACT|SUBAGENT|TODO|ENABLE_TASKS|BG_WAIT|MODEL|EFFORT|THINKING/i.test(name));
  const denied = (permissions.deny || []).filter(rule => !/^(Read|Edit|Write)\(/.test(rule));
  return [...names.map(name => 'its settings set ' + name), ...denied.map(rule => 'its settings deny ' + rule),
    ...(autoCompactEnabled === false ? ['its settings turn compaction off'] : []), ...(disallowedTools ? ['its settings disallow tools'] : [])];
}

/** The tools, helper kinds and model a session says it has, from the first line of its log. */
function given(events) {
  const line = events.split('\n').find(l => l.includes('"subtype":"init"'));
  if (!line) return null;
  const { tools = [], agents = [], model, permissionMode } = JSON.parse(line);
  const has = pattern => tools.some(name => pattern.test(name));
  return { tools: [...tools].sort(), agents: [...agents].sort(), model, permissionMode, helpers: has(/^(Agent|Task)$/), todo: has(/^(TodoWrite|TaskCreate)$/) };
}

/** Compares what every session was given. Each line names a difference. */
function differences(sessions) {
  const known = sessions.filter(s => s.given), first = known[0], lines = [];
  for (const s of known) {
    if (!s.given.helpers) lines.push(s.id + ' had no helper tool');
    if (!s.given.todo) lines.push(s.id + ' had no to-do tool');
    for (const key of ['tools', 'agents', 'model', 'permissionMode']) {
      if (JSON.stringify(s.given[key]) !== JSON.stringify(first.given[key])) lines.push(`${s.id} and ${first.id} differ in ${key}`);
    }
  }
  return lines;
}

module.exports = { DEV, CANDIDATE, ALL, TOOLS, unexpected, helperStart, page, resolve, install, uneven, given, differences, DENIED, ALLOWED, ENV, FROZEN };
