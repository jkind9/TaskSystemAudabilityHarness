'use strict';
const os = require('node:os');

// cmd.exe does not expand $HOME. Only expand the harness command, never local notes.
function taskCommand(text, home = os.homedir()) {
  return text.replaceAll('$HOME/.claude/task-system/task.js', () => home.replace(/\\/g, '/') + '/.claude/task-system/task.js');
}
const command = 'node "$HOME/.claude/task-system/task.js"';
module.exports = { taskCommand, TASK: process.env.CODEX_SESSION_ID || process.env.CODEX_THREAD_ID ? taskCommand(command) : command };
