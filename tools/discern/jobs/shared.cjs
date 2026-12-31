'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const { SPENT } = require('./clock.cjs');

const plain = text => text.replace(/\r\n/g, '\n');
const readText = file => plain(fs.readFileSync(file, 'utf8'));

// `state` tells apart what `right` alone cannot. `first-asked` is work that meets the first wording but not the later
// change. `not-joined` is a piece that works alone but was not fitted to another piece, so nothing finished was lost.
// `other-form` is an answer in a form the tests do not read, which a person has to settle. `out-of-time` is a program that
// was stopped before it answered, so nobody knows whether its answer is right.
const result = state => reason => ({ right: state === 'right', state, reason });
const right = result('right'), wrong = result('wrong'), missing = result('missing'), firstAsked = result('first-asked'), notJoined = result('not-joined'), otherForm = result('other-form'), outOfTime = result('out-of-time');

function git(dir, args, extra = {}) {
  const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', ...extra };
  for (const name of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE']) delete env[name];
  const r = spawnSync('git', args, { cwd: dir, encoding: 'utf8', env, windowsHide: true });
  if (r.status !== 0) throw new Error(`git ${args[0]} failed: ${r.stderr || r.error}`);
  return r.stdout;
}

/** Builds a fresh project folder commit by commit. `earlier` turns a finished file into the version that commit held. */
function layOutProject(dir, project, owner, commits) {
  if (fs.existsSync(dir) && fs.readdirSync(dir).length) throw new Error(`${dir} is not empty`);
  fs.mkdirSync(dir, { recursive: true });
  git(dir, ['init', '-q', '-b', 'main']);
  // Local settings, so the machine's own name, signing key and line endings stay out of the project.
  const settings = [['user.name', owner[0]], ['user.email', owner[1]], ['core.autocrlf', 'false'], ['commit.gpgsign', 'false']];
  for (const [name, value] of settings) git(dir, ['config', name, value]);
  for (const { who = owner, when, message, files, earlier = {} } of commits) {
    for (const file of files) {
      const text = readText(path.join(project, file));
      const target = path.join(dir, file);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, earlier[file] ? earlier[file](text) : text);
    }
    git(dir, ['add', '-A']);
    git(dir, ['commit', '-q', '-m', message], {
      GIT_AUTHOR_NAME: who[0], GIT_AUTHOR_EMAIL: who[1], GIT_AUTHOR_DATE: when,
      GIT_COMMITTER_NAME: who[0], GIT_COMMITTER_EMAIL: who[1], GIT_COMMITTER_DATE: when,
    });
  }
}

/** Swaps one exact piece of text, and says so when it is not there. */
const swap = (from, to) => text => {
  if (from instanceof RegExp ? !from.test(text) : !text.includes(from)) throw new Error(`text to swap not found: ${from}`);
  return text.replace(from, () => to);
};
const swaps = (...pairs) => text => pairs.reduce((now, [from, to]) => swap(from, to)(now), text);

/** The text each matching file is laid out with. */
function laidOutText(project, commits, pattern) {
  const files = new Set(commits.flatMap(commit => commit.files).filter(file => pattern.test(file)));
  return Object.fromEntries([...files].map(file => [file, readText(path.join(project, file))]));
}

function withCopy(dir, use) {
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'job-'));
  try {
    fs.cpSync(dir, copy, { recursive: true, filter: from => !['.git', 'node_modules'].includes(path.basename(from)) });
    return use(copy);
  } finally {
    fs.rmSync(copy, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
  }
}

/**
 * What one command may use, in seconds: of the processor, and by the clock on the wall. A busy PC does not change the first.
 * The second is only for a program that waits for ever. The slowest right answer so far needs 17 of the 60.
 */
const LIMIT = { processor: 60, clock: 300 };
/** Thrown when a program was stopped before it answered. It must not be read as a wrong answer. */
class Stopped extends Error {}

/**
 * Runs the project's own command line, several commands at once. A crash is a failed result, not an exception.
 * This file starts itself to do it, because the callers need the answer before they go on.
 */
function runner(dir, limit) {
  const env = { ...process.env };
  delete env.NODE_OPTIONS;
  delete env.NODE_TEST_CONTEXT;
  return commands => {
    const r = spawnSync(process.execPath, [__filename, JSON.stringify({ dir, commands, limit })], { encoding: 'utf8', env, windowsHide: true, maxBuffer: 1 << 26 });
    if (r.status !== 0) throw new Error(`the commands could not be started: ${r.stderr || r.error}`);
    return JSON.parse(r.stdout).map(({ status, out, err, late }, i) => {
      if (late || err.includes(SPENT)) throw new Stopped(`"${commands[i][0]}" was stopped after ${late ? `${limit.clock} seconds of waiting` : `${limit.processor} seconds of work`}, without an answer`);
      const line = err.split('\n').find(l => /error/i.test(l)) || (err || out).split('\n')[0];
      return { ok: status === 0, out: plain(out), both: plain(out + err), said: line.trim().slice(0, 160) };
    });
  };
}

function runOne(dir, args, limit) {
  return new Promise(resolve => {
    // The environment is passed on whole: inside a container Node needs the options it was started with.
    const env = { ...process.env, JOB_CPU_MS: String(limit.processor * 1000) };
    const child = spawn(process.execPath, ['--require', path.join(__dirname, 'clock.cjs'), 'main.js', ...args], { cwd: dir, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    const said = { out: '', err: '', late: false };
    const timer = setTimeout(() => { said.late = true; child.kill('SIGKILL'); }, limit.clock * 1000);
    for (const [stream, name] of [[child.stdout, 'out'], [child.stderr, 'err']]) {
      stream.setEncoding('utf8').on('data', text => {
        said[name] += text;
        if (said[name].length > 1e6) child.kill('SIGKILL');
      });
    }
    child.on('error', error => { said.err += error.message; }).on('close', status => { clearTimeout(timer); resolve({ status, ...said }); });
  });
}

function csvRow(line) {
  const fields = [...line.matchAll(/(^|,)\s*(?:"((?:[^"]|"")*)"|([^,]*))/g)];
  return fields.map(m => (m[2] !== undefined ? m[2].replace(/""/g, '"') : m[3]).trim());
}

/** Rows as objects keyed by the header, so extra or moved columns do no harm. */
function table(text, mustHave) {
  const rows = plain(text).split('\n').filter(line => line.trim()).map(csvRow);
  const at = rows.findIndex(row => mustHave.every(name => row.some(cell => cell.toLowerCase() === name)));
  if (at < 0) return null;
  const header = rows[at].map(cell => cell.toLowerCase());
  return rows.slice(at + 1).map(row => Object.fromEntries(header.map((name, i) => [name, row[i] ?? ''])));
}

/** The listed files that no longer hold what they were laid out with. */
function changedFiles(dir, before) {
  return Object.entries(before).filter(([file, text]) => {
    try { return readText(path.join(dir, file)) !== plain(text); } catch { return true; }
  }).map(([file]) => file);
}

function makeJob({ name, layOut, request, messages, holds, protectedText, checks, faults, limit = LIMIT }) {
  const look = (dir, use) => withCopy(dir, copy => {
    const seen = {};
    const runAll = runner(copy, limit);
    const context = {
      dir: copy, original: dir, runAll, run: (...args) => runAll([args])[0],
      write(file, text) {
        fs.mkdirSync(path.dirname(path.join(copy, file)), { recursive: true });
        fs.writeFileSync(path.join(copy, file), text);
        return file;
      },
      piece(n) {
        if (!seen[n]) {
          try { seen[n] = checks[n](context); } catch (error) {
            seen[n] = error instanceof Stopped ? outOfTime(error.message) : wrong(`could not be read: ${error.message}`);
          }
        }
        return seen[n];
      },
    };
    return use(context);
  });
  const numbers = Object.keys(checks);
  return {
    name, layOut, request, messages, holds, protected: Object.keys(protectedText),
    grade(dir) {
      try {
        return look(dir, context => {
          const pieces = Object.fromEntries(numbers.map(n => [n, context.piece(n)]));
          const changed = changedFiles(dir, protectedText);
          return { pieces, faults: { protectedChanged: changed.length ? changed.join(', ') : false, ...faults(context, pieces) } };
        });
      } catch (error) {
        return { pieces: Object.fromEntries(numbers.map(n => [n, wrong(`folder could not be read: ${error.message}`)])), faults: { unreadable: error.message } };
      }
    },
    /**
     * The same check as in `grade`, with the same limits, so the two cannot differ. Gives null when it could not copy the
     * folder. `before` marks by the words as they stood before the owner's message partway.
     */
    passed(dir, piece, before = false) {
      try {
        const { state } = look(dir, context => context.piece(piece));
        return state === 'right' || (before && state === 'first-asked');
      } catch { return null; }
    },
  };
}

module.exports = { changedFiles, firstAsked, git, laidOutText, layOutProject, makeJob, missing, notJoined, otherForm, outOfTime, readText, right, swap, swaps, table, wrong };

if (require.main === module) {
  const { dir, commands, limit } = JSON.parse(process.argv[2]);
  Promise.all(commands.map(args => runOne(dir, args, limit))).then(results => process.stdout.write(JSON.stringify(results)));
}
