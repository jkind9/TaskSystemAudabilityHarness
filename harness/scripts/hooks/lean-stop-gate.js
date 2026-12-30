// Stop hook (lean profile). If this session has an open task, refuse once with one line naming
// the command that finishes it. The dispatcher allows the next stop and logs it (STOP_REFUSAL_LIMIT).
// Another session's open task is that session's to finish, so it never refuses this stop.
// In an unattended lane a turn that ends on a question stalls the
// queue: the refusal says so, and with no task open it refuses once while an item is ready. The
// reason names the item, so the dispatcher refuses once per item. An owner's cancellation of the
// open task's item leads the refusal.
// Quiet with no open task and outside a git repository. Fails open on an internal error.
const { openHere, boardOf } = require('../../task-system/lean-board.js');
const { items, blocker, inQueue, cancelNote, AWAY } = require('../../task-system/queue.js');
const { laneMode, laneId } = require('../../task-system/queue-claim.js');
const { mismatch } = require('../../task-system/queue-routing.js');

let d = '';
process.stdin.on('data', c => d += c);
process.stdin.on('end', () => {
  try {
    const inp = JSON.parse(d || '{}');
    const cwd = inp.cwd || process.cwd(), session = inp.session_id || '';
    const open = openHere(cwd, session);
    const board = boardOf(cwd), queued = Boolean(board) && inQueue(board, session);
    const away = queued && laneMode(board, session) === 'unattended';
    if (open.length > 1) {
      const cancelled = open.map(task => cancelNote(board, task.text)).filter(Boolean);
      console.error('[Hook] ' + [...cancelled, 'Tasks ' + open.map(task => task.id).join(', ') + ' are still open. Run task.js finish --task <id> --checked "<command> -> <result>" for the task you completed.', ...(away ? [AWAY] : [])].join(' '));
      process.exit(2);
    }
    const [task] = open;
    if (task) {
      const cancel = board ? cancelNote(board, task.text) : '';
      console.error('[Hook] ' + (cancel ? cancel + ' ' : '') + 'Task ' + task.id + ' is still open. Run: node "$HOME/.claude/task-system/task.js" finish --checked "<command> -> <result>" --left "<what is left, or none>". If the owner asks another session to continue, leave it open for task.js adopt ' + task.id + '.' + (away ? ' ' + AWAY : ''));
      process.exit(2);
    }
    const all = queued ? items(board) : [];
    const ready = all.find(i => !blocker(i, all) && !mismatch(i, undefined, laneId(session)));
    if (!ready) { console.log(d); process.exit(0); }
    console.error('[Hook] Item ' + ready.id + ' is ready. ' + (away ? AWAY + ' Then run: ' : 'Run: ') + 'node "$HOME/.claude/task-system/task.js" next. If the owner told you to stop, stop again.');
    process.exit(2);
  } catch { console.log(d); process.exit(0); }
});
