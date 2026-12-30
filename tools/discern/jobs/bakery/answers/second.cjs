'use strict';
// Changes to files the project already has: file, what is there, what replaces it. New files are in the folder beside this.
module.exports = [
  ['main.js', `const { showPlan } = require('./src/show-plan');
`, `const { showPlan } = require('./src/show-plan');
const { sheets } = require('./src/run-sheet');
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
  ['src/read-day.js', '  return { id: row.delivery, customer: row.customer, place: row.place, trays };', `  const [, from, to] = /^([01]\\d:[0-5]\\d|2[0-3]:[0-5]\\d)-([01]\\d:[0-5]\\d|2[0-3]:[0-5]\\d)$/.exec(row.window) ?? [];
  // Times written as 09:00 sort the same way as text and as times.
  if (row.window && !(from && from <= to)) throw new Error(\`\${row.delivery}: the window "\${row.window}" does not make sense\`);
  return { id: row.delivery, customer: row.customer, place: row.place, trays, from, to };`],
];
