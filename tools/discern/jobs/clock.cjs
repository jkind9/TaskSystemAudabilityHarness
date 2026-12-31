'use strict';
// Loaded before a program under test. It ends the program once it has used the processor for JOB_CPU_MS. A busy PC makes a
// program wait, and waiting does not count here. A thread of its own does it, because a program at work lets no timer run.
const { Worker, isMainThread } = require('node:worker_threads');

const SPENT = 'OUT-OF-TIME: this program used the processor for as long as it may';

if (isMainThread && process.env.JOB_CPU_MS) {
  const watch = `const fs = require('node:fs');
setInterval(() => {
  const { user, system } = process.cpuUsage();
  if ((user + system) / 1000 < ${Number(process.env.JOB_CPU_MS)}) return;
  fs.writeSync(2, ${JSON.stringify('\n' + SPENT + '\n')});
  process.kill(process.pid, 'SIGKILL');
}, 100);`;
  new Worker(watch, { eval: true, execArgv: [], env: {} }).unref();
}

module.exports = { SPENT };
