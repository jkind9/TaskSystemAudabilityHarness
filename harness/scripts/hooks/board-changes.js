// Give owner changes priority over task guidance. Advance each cursor only after writing the note.
const { guidance } = require('../../task-system/task-context.js');
const { boardOf } = require('../../task-system/lean-board.js');
const context = require('../../task-system/board-context.js');

let d = '';
process.stdin.on('data', c => d += c);
process.stdin.on('end', () => {
  if (!context.enabled) return;
  try {
    const inp = JSON.parse(d || '{}'), board = boardOf(inp.cwd || process.cwd());
    if (!board) return;
    const note = context.changes(board, inp.session_id || '');
    const extra = inp.tool_name && guidance(board, inp.session_id, {
      cwd: inp.cwd || process.cwd(), file: inp.tool_input?.file_path,
      limit: Math.min(512, 4095 - Buffer.byteLength(note.text)),
    });
    const text = [note.text, extra?.text].filter(Boolean).join('\n');
    if (text) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: inp.hook_event_name || 'PreToolUse', additionalContext: text } }), error => {
      if (!error) {
        note.commit();
        if (extra) extra.commit();
      }
    });
  } catch { /* no note */ }
});
