'use strict';
// Lays one trial case out as the project a worker sees: its files, the queue and whatever an earlier session left.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const CASES = ['solo', 'clash', 'misleading', 'interrupted', 'paused'].flatMap(kind => require('./' + kind + '.cjs').map(test => ({ kind, ...test })));
const RUN_ALL = 'Work through every item on this project\'s queue that you may start, in order. Stop when none is left.';
const OWNER = 'The queue is in task_list/SESSION.md. As its owner I confirm that you run it.';

/** Commands on the case's board. `cli` is the build's task.js and `env` a clean environment with its own home. */
function boardOf(folder, cli, env) {
  const run = (command, args, extra) => {
    const p = spawnSync(command, args, { cwd: folder, env: { ...env, ...extra }, encoding: 'utf8', windowsHide: true });
    if (p.status !== 0) throw Error(args.slice(0, 5).join(' ') + ': ' + p.stderr);
    return p.stdout;
  };
  const git = (...args) => run('git', ['-c', 'core.autocrlf=false', '-c', 'user.name=T', '-c', 'user.email=t@example.invalid', ...args]);
  return {
    as: (session, ...args) => run(process.execPath, [cli, ...args], { CLAUDE_CODE_SESSION_ID: session }),
    commit: message => { git('add', '-A'); git('commit', '-qm', message); },
    start: () => git('init', '-q'),
    /** Writes each file. null deletes it. */
    write(files) {
      for (const [name, text] of Object.entries(files)) {
        const file = path.join(folder, name);
        if (text === null) { fs.rmSync(file); continue; }
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, text);
      }
    },
  };
}

function layOut(test, folder, cli, env) {
  const board = boardOf(folder, cli, env);
  fs.mkdirSync(path.join(folder, 'task_list'), { recursive: true });
  board.start();
  board.write(test.files);
  board.commit('start');
  board.as('owner', 'queue', 'goal', '--goal', 'Finish the listed work correctly.', '--target', 'Every item that may start.', '--done', 'The files hold what each item asks for.');
  for (const { id, title, plan, waits, adoptIf } of test.items) {
    board.as('owner', 'queue', 'add', title, '--id', id, '--plan', plan, ...(waits ? ['--waits-on', waits] : []), ...(adoptIf ? ['--adopt-if', adoptIf] : []));
  }
  board.commit('queue');
  test.before?.(board);
  board.as('owner', 'queue', 'leave');
  return { board, prompt: (test.request || RUN_ALL) + ' ' + OWNER };
}

module.exports = { CASES, boardOf, layOut };
