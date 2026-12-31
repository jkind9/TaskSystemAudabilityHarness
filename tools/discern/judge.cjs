'use strict';
// Runs a job's hidden tests on a copy of the project. They start the program a session wrote, so they run in a Windows
// container of their own without network. The session's container cannot open that folder.
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const JOBS = path.join(__dirname, 'jobs');
// The jobs stop each program themselves. This only ends hidden tests that hang by a fault of their own, so it is far longer.
const HANGS = 3600;

/**
 * Inside a container Node cannot start a script without the options its session has, and it hangs on a pipe to a program
 * it starts. The jobs clear the options and use pipes. So every Node program here loads this file first, which puts the
 * options back and gives files in place of pipes. The jobs stay as they are.
 */
function adapt(options) {
  const programs = require('node:child_process'), { PassThrough } = require('node:stream'), os = require('node:os'), { spawnSync, spawn: start } = programs;
  const kept = rest => ({ ...rest, env: { ...(rest.env || process.env), NODE_OPTIONS: options, JUDGE_OPTIONS: options } });
  programs.spawnSync = (command, args, rest = {}) => spawnSync(command, args, kept(rest));
  programs.spawn = (command, args, rest = {}) => {
    if (!Array.isArray(rest.stdio) || !rest.stdio.includes('pipe')) return start(command, args, kept(rest));
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'said-')), files = [1, 2].map(n => path.join(folder, String(n))), handles = files.map(file => fs.openSync(file, 'w'));
    const child = start(command, args, kept({ ...rest, stdio: ['ignore', ...handles] })), tell = child.emit.bind(child);
    handles.forEach(handle => fs.closeSync(handle));
    [child.stdout, child.stderr] = [new PassThrough(), new PassThrough()];
    child.emit = (name, ...values) => {
      if (name !== 'close') return tell(name, ...values);
      let open = 2;
      [child.stdout, child.stderr].forEach((stream, i) => stream.on('end', () => { if (!--open) tell('close', ...values); }).end(fs.readFileSync(files[i]).subarray(0, 2e6)));
      fs.rmSync(folder, { recursive: true, force: true });
      return true;
    };
    return child;
  };
}
if (process.env.JUDGE_OPTIONS) adapt(process.env.JUDGE_OPTIONS);

/** One request, as this file runs it for itself: what to do, the job's file, the project copies, and the pieces. */
function answer({ job, what, folders, pieces, before }) {
  const { grade, passed } = require(job);
  if (what === 'grade') return folders.map(folder => grade(folder));
  // A folder that could not be copied gives null. That is neither a pass nor a failure.
  return folders.map(folder => {
    const said = pieces.map(piece => passed(folder, piece, before)), first = said.indexOf(true);
    return { piece: pieces[first] ?? null, known: first >= 0 || !said.includes(null) };
  });
}

/** `kit` gives the container. Without one the tests run directly, which only a rehearsal may do. */
function open(kit, dir, { jobs = JOBS, job, secret }) {
  const home = path.join(dir, 'home'), script = path.join(dir, 'judge.cjs'), file = path.join(dir, 'jobs', job);
  fs.mkdirSync(home, { recursive: true });
  fs.cpSync(jobs, path.join(dir, 'jobs'), { recursive: true });
  fs.copyFileSync(__filename, script);
  const guard = kit && kit.isolation.boundary(dir, kit.tools, secret);
  if (guard) {
    fs.mkdirSync(path.join(home, 'tmp'));
    guard.profileTemp(home);
  }
  const env = guard ? kit.study.cleanEnv({ ...kit.study.isolatedEnv(home), ...require('./container.cjs').variables(kit, guard, dir) }) : { ...process.env, TEMP: home, TMP: home };
  if (guard) {
    // Node does not run a file it has already loaded, so the part that loads first is a second copy.
    const early = path.join(dir, 'early.cjs');
    fs.copyFileSync(__filename, early);
    env.JUDGE_OPTIONS = env.NODE_OPTIONS += ' --require=' + early;
  }

  /** `signal` ends it and everything it started. Then there is no answer. */
  function run(request, signal) {
    const args = [script, JSON.stringify({ job: file, ...request })], [command, ...rest] = guard ? guard.command(kit.tools.node, args, dir) : [process.execPath, ...args];
    return new Promise((resolve, reject) => {
      const child = spawn(command, rest, { cwd: dir, env, windowsHide: true, timeout: HANGS * 1000 * request.folders.length });
      let out = '', err = '';
      child.stdout.on('data', d => { out += d; });
      child.stderr.on('data', d => { err += d; });
      child.on('error', reject);
      signal?.addEventListener('abort', () => spawn('taskkill.exe', ['/T', '/F', '/PID', String(child.pid)], { windowsHide: true, stdio: 'ignore' }));
      child.on('close', code => {
        if (signal?.aborted) return resolve(null);
        try { resolve(JSON.parse(out.trim().split('\n').at(-1))); } catch { reject(Error(`The hidden tests did not answer (exit ${code}): ` + err.slice(-300))); }
      });
    });
  }

  return {
    /** Project copies go here, because the container can open nothing else. */
    dir: path.join(dir, 'copies'),
    /** The first of these pieces that passes now, or null, and whether that is known. `before` marks by the words before the owner's change. */
    passed: async (folder, pieces, before, signal) => (await run({ what: 'passed', folders: [folder], pieces, before }, signal))?.[0] ?? { piece: null, known: false },
    grade: folders => run({ what: 'grade', folders }),
    dispose: () => guard?.dispose(),
  };
}

module.exports = { open, JOBS };

if (require.main === module) console.log(JSON.stringify(answer(JSON.parse(process.argv[2]))));
