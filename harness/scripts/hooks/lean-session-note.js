// Refresh the queue page for a fresh session. An explicit resume can recover the session's tasks.
// On a board with no queue (whose rules say when to commit) the note also says when work is uncommitted (task-system/commit-note.js), and any
// session is told once about a failed away notice (task-system/away.js).
const fs = require('fs');
const path = require('path');
const { title, openHere, openElsewhere, boardOf } = require('../../task-system/lean-board.js');
const { startup, stateLine } = require('../../task-system/queue.js');
const context = require('../../task-system/board-context.js');
const { gitState, commitNote } = require('../../task-system/commit-note.js');
const { now } = require('../../task-system/clock.js');
const { failureNote } = require('../../task-system/away.js');

let d = '';
process.stdin.on('data', c => d += c);
process.stdin.on('end', () => {
  try {
    const inp = JSON.parse(d || '{}');
    const cwd = inp.cwd || process.cwd(), session = inp.session_id || '';
    const board = boardOf(cwd);
    const work = !(board && fs.existsSync(path.join(board, 'queue'))) && gitState(cwd);
    const failed = () => { try { return failureNote(); } catch { return ''; } };  // a damaged log must not hide the note
    const extra = () => [work && commitNote(work, now()), failed()].filter(Boolean);
    if (inp.source === 'startup' || inp.source === 'clear') {
      if (board) startup(board, session);
      const line = board && context.enabled && stateLine(board);
      const text = [line, ...extra()].filter(Boolean).join(' ');
      if (text) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } }));
      return;
    }
    const open = openHere(cwd, session);
    const notes = [];
    for (const task of open) notes.push('Open task ' + task.id + ' "' + title(task.text) + '" (' + task.folder + '/' + task.file + ').');
    if (open.length) notes.push(open.length === 1 ? 'Run task.js finish when it is done.' : 'Use task.js finish --task <id> for the task you completed.');
    const others = openElsewhere(cwd, session).map(t => t.id + ' "' + title(t.text) + '"');
    if (others.length) notes.push('Open in another session, so do not finish or change: ' + others.join(', ') + '. If the user says that session has ended, task.js adopt <id> moves the task to this session.');
    const state = board && context.enabled && context.isReader(board, session) ? context.attach(board, session) : { text: '', commit() {} };
    const queue = board && context.enabled && !state.text ? stateLine(board) : '';
    if (queue) notes.push(queue);
    notes.push(...extra());
    if (inp.source === 'compact' && open.length) notes.push('The conversation was just compacted. Read the record for the task you are working on.');
    const text = notes.join(' ') + (state.text ? (notes.length ? '\n\n' : '') + state.text : '');
    if (text) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } }), error => { if (!error) state.commit(); });
  } catch { /* no note */ }
  process.exitCode = 0;
});
