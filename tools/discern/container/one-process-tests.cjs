'use strict';
// Loaded first by every Node program in a session. `node --test` starts one program for each test file and reads it
// through a pipe, which hangs inside the container. This runs the same command again with all the files in one program.
if (process.execArgv.includes('--test') && !process.execArgv.some(flag => flag.includes('test-isolation'))) {
  const args = ['--experimental-test-isolation=none', ...process.execArgv, ...process.argv.slice(1)];
  process.exit(require('node:child_process').spawnSync(process.execPath, args, { stdio: 'inherit' }).status ?? 1);
}
