'use strict';
// The Python 3 program the checks run, looked up once per process. macOS and Linux usually have only
// python3; Windows usually has python, and its python3 can be a Microsoft Store stub that prints a
// message instead of running. When none starts, the first name is returned and the caller's own
// "python could not start" fallback applies, as it does inside Codex's sandbox.
const { runBounded } = require('./bounded.cjs');

const NAMES = process.platform === 'win32' ? ['python', 'python3', 'py'] : ['python3', 'python'];
let found;
function findPython(names = NAMES) {
  if (found !== undefined && names === NAMES) return found;
  const runs = name => {
    const result = runBounded(name, ['-c', 'import sys; print(sys.version_info[0])']);
    if (result.error?.code === 'CLEANUP_FAILED') throw result.error;
    return result.status === 0 && result.stdout?.trim() === '3';
  };
  const result = names.find(runs) || names[0];
  if (names === NAMES) found = result;
  return result;
}

module.exports = { findPython };
