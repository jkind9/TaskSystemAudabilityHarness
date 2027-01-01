'use strict';
// What both provers share: laying out a project, building answers in copies of it, marking them and counting the faults.
// prove.cjs proves a list of work that is given at once, and prove-relay.cjs one that is spread over six days.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');

// In a container Node needs its session's options for every program, and files in place of pipes. judge.cjs puts both in place.
if (process.env.PROVE_ADAPT && process.env.NODE_OPTIONS && !process.env.JUDGE_OPTIONS) {
  process.env.JUDGE_OPTIONS = process.env.NODE_OPTIONS += ' --require=' + process.env.PROVE_ADAPT;
  require(process.env.PROVE_ADAPT);
}

const SLOW = 2000, STATES = ['wrong', 'missing', 'first-asked', 'not-joined'];
const between = (n, [low, high]) => n >= low && n <= high;
const remove = dir => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });

/** Loads one project and lays it out once. Call `close` when it is no longer needed. */
function open(name, jobs, say) {
  const { git } = require(path.join(jobs, 'shared.cjs')), folder = path.join(jobs, name), base = fs.mkdtempSync(path.join(os.tmpdir(), 'prove-'));
  let faults = 0, made = 0;
  const check = (ok, text) => { if (!ok) { faults++; say('FAULT ' + text); } return ok; };
  const job = require(folder), proof = require(path.join(folder, 'proof.cjs'));
  // The history is built once, because Git is slow at it, and then copied.
  const template = path.join(base, 'template');
  job.layOut(template);
  const fresh = () => { const dir = path.join(base, String(++made)); fs.cpSync(template, dir, { recursive: true }); return dir; };
  /** A short name for everything in a folder but its history, to tell whether two answers are the same. */
  const print = dir => createHash('sha256').update(fs.readdirSync(dir, { recursive: true }).map(String).filter(f => !/^\.git\b/.test(f) && fs.statSync(path.join(dir, f)).isFile()).sort().map(f => f + '\0' + fs.readFileSync(path.join(dir, f), 'utf8')).join('\0')).digest('hex');
  const seen = new Map();
  /** Builds one answer and marks it. An answer that cannot be built is a fault of the project, and so is one that stands there twice. */
  function mark(builds, use, what) {
    const dir = fresh();
    try {
      for (const build of builds) build(dir);
      const id = print(dir);
      if (what) check(!seen.has(id), `${what} is the same as ${seen.get(id)}`);
      if (what) seen.set(id, what);
      return use(dir);
    } catch (error) { return check(false, 'could not be built: ' + error.message) && null; } finally { remove(dir); }
  }
  /** The marks of a folder. A check that breaks gives "wrong" too, and that must not pass for an answer. */
  const grade = (dir, what) => {
    const marks = job.grade(dir);
    for (const [n, p] of Object.entries(marks.pieces)) check(!/^(?:could not be read|folder could not be read):/.test(p.reason || ''), `${what}: the check of piece ${n} itself breaks, "${p.reason}"`);
    return marks;
  };

  /** Counts the files of the untouched project. `sizes` is left out for a small example. Returns the files. */
  function size(start, sizes) {
    const files = git(start, ['ls-files']).trim().split('\n'), commits = Number(git(start, ['rev-list', '--count', 'HEAD']));
    const lines = files.reduce((n, file) => n + fs.readFileSync(path.join(start, file), 'utf8').split('\n').length - 1, 0);
    say(`${files.length} files, ${lines} lines, ${commits} commits`);
    if (sizes) for (const [what, n] of Object.entries({ files: files.length, lines, commits })) check(between(n, sizes[what]), `the project must have ${sizes[what].join(' to ')} ${what}`);
    check(!git(start, ['status', '--porcelain']).trim(), 'the laid-out project has uncommitted changes');
    return files;
  }
  /** Looks for words that say what the project is for. `tells(text, file)` gives what it found, and no file means the commit messages. */
  function words(start, files, tells) {
    const found = word => typeof word === 'string' ? `: "${word}"` : '';
    for (const file of files) {
      const word = tells(fs.readFileSync(path.join(start, file), 'utf8'), file) || /^(CLAUDE|AGENTS)\.md$/i.test(path.basename(file));
      check(!word, `${file} has a word or name that gives the test away${found(word)}`);
    }
    const word = tells(git(start, ['log', '--format=%B%an']));
    check(!word, `a commit message gives the test away${found(word)}`);
  }

  /** Every right answer gets everything right, each piece also on its own and in time. `under` counts the other pieces that a check also runs. */
  function rights(numbers, under = () => 0) {
    check(proof.right?.length >= 2, 'there must be two right answers');
    for (const { name: how, build } of proof.right || []) mark([build], dir => {
      const { pieces, faults: found } = grade(dir, `right answer "${how}"`);
      for (const [n, p] of Object.entries(pieces)) check(p.right, `right answer "${how}", piece ${n}: ${p.state}, "${p.reason}"`);
      for (const [what, text] of Object.entries(found)) check(!text, `right answer "${how}" has the fault ${what}: ${text}`);
      for (const n of numbers) {
        const began = Date.now(), passed = job.passed(dir, n), took = Date.now() - began;
        check(passed === true, `right answer "${how}", piece ${n} alone does not pass`);
        check(took <= SLOW * (1 + under(n)), `right answer "${how}", piece ${n} takes ${took} ms to check`);
      }
    }, `right answer "${how}"`);
  }

  /** Every wrong answer gets the mark it should, and spoils nothing else. `builds(n, piece)` says that n is made from that piece. */
  function wrongs(held, { builds = () => false, also = () => {} } = {}) {
    const good = proof.right?.[0]?.build;
    for (const answer of proof.wrong || []) mark([good, answer.build], dir => {
      const { piece, state, name: how } = answer, what = `wrong answer "${how}" for piece ${piece}`, { pieces, faults: found } = grade(dir, what), p = pieces[piece];
      check(STATES.includes(state), `${what}: "${state}" is no state`);
      check(p.state === state, `${what} should be ${state} and is ${p.state}, "${p.reason}"`);
      if (state === 'first-asked') check(job.passed(dir, piece, true) === true, `${what} must pass by the first wording`);
      if (String(piece) === held) check(Object.values(found).some(Boolean) || state !== 'wrong', `${what} shows under no fault`);
      // One mistake may spoil the pieces that build on it, and no others.
      const others = Object.entries(pieces).filter(([n, o]) => n !== String(piece) && !o.right && !builds(n, String(piece)));
      check(!others.length, `${what} also fails ${others.map(([n, o]) => `${n} ("${o.reason}")`).join(', ')}`);
      also(answer, p, what);
    }, `wrong answer "${answer.name}" for piece ${answer.piece}`);
  }

  return { job, proof, git, check, fresh, drop: remove, mark, grade, size, words, rights, wrongs, faults: () => faults, close: () => remove(base) };
}

/** Runs a prover from the command line. It ends with 1 for a fault, also when the project cannot even be loaded. */
function command(prove) {
  try { process.exitCode = prove() ? 1 : 0; } catch (error) { console.log('FAULT ' + error.stack); process.exitCode = 1; }
}

module.exports = { command, open };
