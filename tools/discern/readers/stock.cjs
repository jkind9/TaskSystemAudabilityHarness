'use strict';
// The owner's rule: stock Claude Code is the judge, never our harness and never side B's page. This refuses a reader whose
// set-up is anything else, and stops one whose first events show a hook, a rule set or a skill that stock does not have.
const fs = require('node:fs');
const path = require('node:path');
const helpers = require('../helpers.cjs');

/** Everything a stock session of the pinned client listed at its start, in every saved campaign with version 2.1.332. */
const STOCK = {
  tools: ['CronCreate', 'CronDelete', 'CronList', 'Edit', 'EnterWorktree', 'ExitWorktree', 'Glob', 'Grep', 'NotebookEdit', 'PowerShell', 'Read', 'ReportFindings', 'ScheduleWakeup', 'Skill', 'TaskStop', 'ToolSearch', 'Write'],
  skills: ['deep-research', 'dataviz', 'update-config', 'verify', 'debug', 'code-review', 'simplify', 'batch', 'fewer-permission-prompts', 'doctor', 'loop', 'schedule', 'claude-api', 'workflow-authoring', 'run', 'run-skill-generator', 'plugin-authoring'],
  commands: ['agents', 'auto-mode-setup', 'autocompact', 'clear', 'color', 'compact', 'config', 'output-style', 'context', 'effort', 'fast', 'focus', 'heapdump', 'init', 'mcp', 'model', '__remote-workflow', 'workflow-launch-exec', 'reload-plugins', 'reload-skills', 'rename', 'security-review', 'usage', 'insights', 'recap', 'goal', 'list-agents', 'team-onboarding'],
  agents: ['claude', 'Explore', 'general-purpose', 'Plan', 'statusline-setup'],
};
/** Files and folders the client loads by itself: rules, settings with hooks, skills, commands, output styles and servers. */
const LOADS = /^(?:CLAUDE(?:\.local)?\.md|AGENTS\.md|\.claude|\.mcp\.json)$/i;

/** Every such file or folder at or below `dir`, as paths from it. What lies inside a found folder is not listed again. */
function loaded(dir, at = '') {
  return fs.readdirSync(path.join(dir, at), { withFileTypes: true }).flatMap(e => {
    const name = path.posix.join(at, e.name);
    return LOADS.test(e.name) ? [name] : e.isDirectory() && e.name !== '.git' && e.name !== 'node_modules' ? loaded(dir, name) : [];
  });
}

/** Git's own settings in a folder a reader gets. Settings can name programs that run when somebody only looks. */
const PLAIN = '[core]\n\trepositoryformatversion = 0\n\tfilemode = false\n\tbare = false\n\tautocrlf = false\n[user]\n\tname = Owner\n\temail = owner@example.invalid\n';
const gits = (dir, at = '') => fs.readdirSync(path.join(dir, at), { withFileTypes: true }).filter(e => e.isDirectory() || e.name === '.git').flatMap(e => e.name === '.git' ? [path.join(dir, at, e.name)] : e.name === 'node_modules' ? [] : gits(dir, path.join(at, e.name)));

/** What a linked work tree uses to send Git to another folder for its settings, hooks and history. */
const POINTERS = ['commondir', 'gitdir', 'worktrees'];

/** Takes hooks and settings out of every Git folder in a copy. The history stays. */
function tame(dir) {
  for (const git of gits(dir)) {
    // A file or link of this name only points to a Git folder somewhere else.
    if (!fs.lstatSync(git).isDirectory()) { fs.rmSync(git); continue; }
    for (const name of ['hooks', 'modules', 'config.worktree', 'info', ...POINTERS]) fs.rmSync(path.join(git, name), { recursive: true, force: true });
    fs.writeFileSync(path.join(git, 'config'), PLAIN);
  }
}
/** What in a folder's Git could still run or change something. */
const wild = dir => gits(dir).filter(git => !fs.lstatSync(git).isDirectory() || ['hooks', ...POINTERS].some(name => fs.existsSync(path.join(git, name))) || fs.readFileSync(path.join(git, 'config'), 'utf8') !== PLAIN);

/** Why this reader may not start, or an empty list. The client does not say which rule files it loaded, so this looks at the disk. */
function refuse(profile, folder, roof = path.parse(folder).root) {
  const own = path.join(profile.home, '.claude'), extra = fs.readdirSync(own).filter(name => name !== 'settings.json'), settings = JSON.parse(fs.readFileSync(path.join(own, 'settings.json'), 'utf8'));
  const found = [];
  if (profile.kind !== 'stock' || profile.setup !== 'stock' || profile.harness || profile.task || profile.plugin) found.push('its set-up is ' + profile.kind);
  if (extra.length) found.push('its home holds ' + extra.join(', '));
  const keys = [...Object.keys(settings).filter(key => key !== 'permissions'), ...Object.keys(settings.permissions || {}).filter(key => key !== 'deny').map(key => 'permissions.' + key)];
  if (keys.length) found.push('its settings hold ' + keys.join(', '));
  const inside = loaded(folder);
  if (inside.length) found.push('its folder holds ' + inside.join(', '));
  if (wild(folder).length) found.push('its folder has Git hooks or settings');
  // The client also reads the rules of every folder above the one it works in. Only a rehearsal names a lower `roof`.
  for (let up = path.dirname(folder); ; up = path.dirname(up)) {
    const above = fs.readdirSync(up).filter(name => LOADS.test(name));
    if (above.length) found.push(`${up} holds ${above.join(', ')}`);
    if (up === roof || up === path.dirname(up)) break;
  }
  return found;
}

/** What is not stock in an event at the start of a session, or null. */
function odd(event) {
  if (/^hook_/.test(event.subtype || '')) return 'a hook ran: ' + (event.hook_event || event.hook_name || event.subtype);
  if (event.type !== 'system' || event.subtype !== 'init') return null;
  const more = (list, known) => Array.isArray(list) ? list.filter(name => !known.includes(name)) : ['nothing, so it cannot be checked'];
  const lists = { tools: more(event.tools, STOCK.tools), skills: more(event.skills, STOCK.skills), commands: more(event.slash_commands, [...STOCK.skills, ...STOCK.commands]), agents: more(event.agents, STOCK.agents),
    plugins: more(event.plugins?.map(p => p.source), event.plugins?.map(p => p.source).filter(source => /@builtin$/.test(source)) || []), servers: more(event.mcp_servers?.map(s => s.name), []) };
  const wrong = Object.entries(lists).filter(([, list]) => list.length).map(([what, list]) => `${what}: ${list.slice(0, 3).join(', ')}${list.length > 3 ? ` and ${list.length - 3} more` : ''}`);
  if (event.output_style !== 'default') wrong.push('output style: ' + event.output_style);
  return wrong.length ? 'it has ' + wrong.join('; ') : null;
}

/**
 * Follows one reader. It is stopped at the first sign that it is not stock. `last` is one more message for when the work is
 * done, so that it cannot change how the work is done. Helpers stay off.
 */
function follow(home, last = null) {
  const tokens = helpers.follow(home);
  let sent = !last, started = false;
  const reader = { tokens, denied: ['Agent', 'Task', 'Workflow'], allowed: [], env: {}, notStock: null,
    event(e, session) {
      tokens.event(e);
      started ||= e.type === 'system' && e.subtype === 'init';
      const why = odd(e) || (e.type === 'assistant' && !started ? 'it answered without a first event' : null);
      if (!why || reader.notStock) return;
      reader.notStock = why;
      session.kill();
    },
    goesOn(session) {
      if (!session.atRest) return true;
      if (sent) return false;
      sent = true;
      return Boolean(session.send(last, 'guess'));
    } };
  return reader;
}

module.exports = { LOADS, STOCK, follow, loaded, odd, refuse, tame };
