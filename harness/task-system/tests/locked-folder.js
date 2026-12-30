'use strict';
// Loaded with node --require by test_lean_nospawn.js. Folders named LOCKED_FOLDER then refuse to be read, both by
// Node and in git's list of files. An administrator can read a really locked folder, so a test cannot rely on one.
const fs = require('node:fs');
const path = require('node:path');
const childProcess = require('node:child_process');
const { readdirSync } = fs, { spawnSync } = childProcess, name = process.env.LOCKED_FOLDER;

if (name) {
  fs.readdirSync = (dir, ...more) => {
    if (path.basename(String(dir)) === name) throw Object.assign(new Error('EPERM: operation not permitted, scandir ' + dir), { code: 'EPERM' });
    return readdirSync(dir, ...more);
  };
  childProcess.spawnSync = (program, args, options) => {
    if (program !== 'git' || !args.includes('--others')) return spawnSync(program, args, options);
    // Git still lists the tracked files of a folder it cannot open. It leaves out the rest and warns.
    const result = spawnSync(program, [...args, '--exclude=/' + name + '/'], options);
    return { ...result, stderr: result.stderr + `warning: could not open directory '${name}/': Permission denied\n` };
  };
}
