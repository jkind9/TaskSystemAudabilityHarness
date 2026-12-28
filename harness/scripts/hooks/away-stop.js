// Stop hook: starts the away-notice checker (task-system/away.js check) as a detached process when the
// notice is on and no checker is running, then returns at once and prints nothing. It is listed before
// the stop gate, because the dispatcher returns as soon as the gate refuses or gives up, and a session
// whose task stays open must still start a checker. Off, or on any internal error, it does nothing.
const path = require('path');
const { spawn } = require('child_process');
const away = require('../../task-system/away.js');

process.stdin.resume();
process.stdin.on('data', () => {});
process.stdin.on('end', () => {
  try {
    if (!away.enabled() || away.checkerRunning()) return;
    const child = spawn(process.execPath, [path.join(__dirname, '..', '..', 'task-system', 'away.js'), 'check'], { detached: true, stdio: 'ignore', windowsHide: true });
    child.on('error', e => away.log({ type: 'spawn-failed', error: e.message }));
    child.unref();
  } catch (e) {
    try { away.log({ type: 'spawn-failed', error: e.message }); } catch { /* the notice must never stop a session ending */ }
  }
});
