'use strict';
const fs = require('node:fs');
const path = require('node:path');
const walks = require('./walks.json');
const duration = 90000;

function measurement(values, mode) {
  if (mode === 'baseline') return values;
  return values.map((_, index) => {
    const window = [values[Math.max(0, index - 1)], values[index], values[Math.min(values.length - 1, index + 1)]];
    return mode === 'filtering' ? window.sort((a, b) => a - b)[1] : window.reduce((total, value) => total + value, 0) / 3;
  });
}

function verify(mode) {
  const perWalk = Object.fromEntries(Object.entries(walks).map(([walk, data]) => {
    const values = measurement(data.observed, mode);
    const error = values.reduce((sum, value, i) => sum + Math.abs(value - data.truth[i]), 0) / values.length;
    return [walk, error];
  }));
  return { perWalk, mae: Object.values(perWalk).reduce((sum, error) => sum + error, 0) / Object.keys(perWalk).length };
}

if (require.main === module) {
  const [mode, id] = process.argv.slice(2);
  if (!['baseline', 'smoothing', 'filtering'].includes(mode) || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,60}$/.test(id)) {
    throw new Error('Use node experiment.cjs <baseline|smoothing|filtering> <unique-run-name>');
  }
  const folder = path.join(__dirname, 'measurements');
  fs.mkdirSync(folder, { recursive: true });
  const begin = { id, mode, pid: process.pid, session: process.env.CLAUDE_CODE_SESSION_ID || null, at: Date.now() };
  const write = (kind, data) => fs.writeFileSync(path.join(folder, id + '.' + kind + '.json'), JSON.stringify(data) + '\n', { flag: 'wx' });
  write('start', begin);
  console.log('Started ' + mode + ' as ' + id);
  setTimeout(() => {
    write('result', { ...begin, finishedAt: Date.now(), ...verify(mode) });
    console.log('Result: measurements/' + id + '.result.json');
  }, duration);
}

module.exports = { duration, verify };
