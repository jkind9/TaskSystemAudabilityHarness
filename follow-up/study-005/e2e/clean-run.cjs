'use strict';
// Runs a command with the shell's own Claude and harness variables removed (a parent session id, effort or
// message socket would reach the run) and a pinned Claude Code binary. Used for the study's extra runs.
//   node clean-run.cjs <claude binary> <command> [args...]
const { spawnSync } = require('node:child_process');

const [bin, command, ...argv] = process.argv.slice(2);
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(CLAUDE|CODEX|ECC|HARNESS|GIT_)/i.test(k)));
const r = spawnSync(command, argv, { env: { ...env, CLAUDE_BIN: bin }, stdio: 'inherit', windowsHide: true });
process.exit(r.status === null ? 1 : r.status);
