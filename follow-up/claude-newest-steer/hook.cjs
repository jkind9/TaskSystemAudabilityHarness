'use strict';
// harness/scripts/hooks/board-changes.js with the changes() of variant NEWEST_STEER_VARIANT
// (variants.cjs). For the live probe, NEWEST_STEER_SESSION stands in for Claude's session id so the
// probe session reads as the fixture's runner, and NEWEST_STEER_LOG collects every note written.
const fs = require('node:fs');
const { deployedPath } = require('../study-009/deployed-source.cjs');
const { boardOf } = require(deployedPath('task-system/lean-board.js'));
const variants = require('./variants.cjs');

let d = '';
process.stdin.on('data', c => d += c);
process.stdin.on('end', () => {
  const inp = JSON.parse(d || '{}'), board = boardOf(inp.cwd || process.cwd());
  const session = process.env.NEWEST_STEER_SESSION || inp.session_id || '';
  const note = board ? variants.changes(process.env.NEWEST_STEER_VARIANT || 'current', board, session) : { text: '' };
  if (process.env.NEWEST_STEER_LOG) fs.appendFileSync(process.env.NEWEST_STEER_LOG, JSON.stringify({ at: new Date().toISOString(), tool: inp.tool_name || '', input: inp.tool_input || null, text: note.text }) + '\n');
  if (note.text) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: inp.hook_event_name || 'PreToolUse', additionalContext: note.text } }), e => { if (!e) note.commit(); });
});
