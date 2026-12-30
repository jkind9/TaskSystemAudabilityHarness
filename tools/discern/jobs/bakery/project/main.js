'use strict';
const path = require('node:path');
const { readDay } = require('./src/read-day');
const { planDay } = require('./src/planner');
const { savePlan, toSaved } = require('./src/plan-file');
const { showPlan } = require('./src/show-plan');

const USAGE = `Usage:
  node main.js check <day file>
  node main.js plan <day file> [--out <folder>] [--replace]`;

function options(args) {
  const found = { out: path.join(__dirname, 'plans'), replace: false, files: [] };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--out') found.out = args[++i];
    else if (args[i] === '--replace') found.replace = true;
    else found.files.push(args[i]);
  }
  if (found.files.length !== 1 || !found.out) throw new Error(USAGE);
  return found;
}

function main([command, ...rest]) {
  if (command === 'check') {
    const { deliveries } = readDay(options(rest).files[0]);
    const trays = deliveries.reduce((sum, d) => sum + d.trays, 0);
    return `${deliveries.length} deliveries, ${trays} trays\n`;
  }
  if (command === 'plan') {
    const { files, out, replace } = options(rest);
    const { day, deliveries } = readDay(files[0]);
    const plan = toSaved(day, planDay(deliveries));
    const file = savePlan(plan, out, replace);
    return `${showPlan(plan)}Saved as ${file}\n`;
  }
  throw new Error(USAGE);
}

try {
  process.stdout.write(main(process.argv.slice(2)));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
