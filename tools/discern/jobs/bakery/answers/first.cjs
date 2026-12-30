'use strict';
// Changes to files the project already has: file, what is there, what replaces it. New files are in the folder beside this.
module.exports = [
  ['main.js', `const { showPlan } = require('./src/show-plan');
`, `const { showPlan } = require('./src/show-plan');
const { sheets } = require('./src/sheets');
`],
  ['main.js', '[--replace]`', `[--replace]
  node main.js sheets <saved plan>\``],
  ['main.js', `  }
  throw new Error(USAGE);
}

try`, `  }
  if (command === 'sheets') return sheets(options(rest).files[0]);
  throw new Error(USAGE);
}

try`],
  ['src/read-day.js', `const { isPlace } = require('./drive-times');
`, `const { toMinutes } = require('./clock');
const { isPlace } = require('./drive-times');

function readWindow(id, text) {
  if (!text) return null;
  const parts = text.split('-');
  try {
    const [opens, closes] = parts.map(toMinutes);
    if (parts.length === 2 && opens <= closes) return { opens, closes };
  } catch { /* told the same way as a window the wrong way round */ }
  throw new Error(\`\${id}: "\${text}" is not a window such as 09:00-11:30\`);
}
`],
  ['src/read-day.js', 'trays };', 'trays, window: readWindow(row.delivery, row.window) };'],
  ['src/timing.js', 'const BREAD_READY = 6 * 60;', 'const EARLIEST = 6 * 60 + 30;'],
  ['src/timing.js', '{ BREAD_READY,', '{ EARLIEST,'],
  ['src/timing.js', 'const arrives = now;', 'const arrives = Math.max(now, delivery.window ? delivery.window.opens : 0);'],
  ['src/timing.js', 'now += UNLOADING;', 'now = arrives + UNLOADING;'],
];
