'use strict';
const cp = require('node:child_process');
const path = require('node:path');

// spawnSync can kill only its immediate child. Keep a supervisor responsive to
// the deadline while the existing synchronous checks wait for a result.
function runBounded(exe, args, { timeout = 10000, ...options } = {}) {
  const result = cp.spawnSync(process.execPath, [__filename, String(timeout), exe, ...args], {
    encoding: 'utf8', windowsHide: true, timeout: timeout + 5000, killSignal: 'SIGKILL', ...options,
  });
  const code = { 124: 'ETIMEDOUT', 125: 'CLEANUP_FAILED', 126: 'ENOENT' }[result.status];
  if (code) result.error = Object.assign(new Error(exe + ': ' + code), { code });
  return result;
}

if (require.main === module) {
  const [, , limit, exe, ...args] = process.argv;
  const windows = process.platform === 'win32';
  // Windows AppContainer can stall creating pipes before the deadline timer starts.
  // Its launcher already captures both streams in separate files.
  const fs = require('node:fs');
  const files = windows && fs.fstatSync(1).isFile() && fs.fstatSync(2).isFile();
  const child = cp.spawn(exe, args, {
    windowsHide: true, detached: !windows, stdio: files ? 'inherit' : [0, 'pipe', 'pipe'],
  });
  if (!files) {
    child.stdout.pipe(process.stdout);
    child.stderr.pipe(process.stderr);
  }
  const timer = setTimeout(() => {
    process.exitCode = 124;
    if (windows) {
      const kill = path.join(process.env.SystemRoot, 'System32', 'taskkill.exe');
      const result = cp.spawnSync(kill, ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, timeout: 3000 });
      if (result.status !== 0) {
        child.kill('SIGKILL');
        process.exitCode = 125;
      }
    } else {
      try { process.kill(-child.pid, 'SIGKILL'); }
      catch (error) { if (error.code !== 'ESRCH') process.exitCode = 125; }
    }
  }, Number(limit));
  child.on('error', () => { process.exitCode = 126; });
  child.on('close', status => {
    clearTimeout(timer);
    process.exitCode ??= status ?? 1;
  });
}

module.exports = { runBounded };
