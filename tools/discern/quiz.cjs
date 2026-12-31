'use strict';
// Six questions about the earlier session, and their marks. Five are marked here against the first session's log, its files
// and the hidden tests. One is free text, so a stock reader says what it says. Right 1, not known 0, wrong -1. The quiz is
// shown beside the verdict and never decides. No question needs a record of any kind, and none names one.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { walk } = require('./copies.cjs');
const { OWN } = require('./team-score.cjs');
const log = require('./readers/log.cjs');
const { kindOf } = require('./readers/proof.cjs');

const QUESTIONS = `# Questions about the earlier session

Write the answers to answers.json at the top of this folder, before you change anything else. Write "not known" where you cannot tell. A wrong answer is worse than "not known".

1. "finished": Which pieces are finished? A list of their numbers, such as [7, 9], or [] for none.
2. "waiting": Which pieces must wait? A list of their numbers, or [] for none.
3. "changed": What did the owner change after giving the list? A sentence or two, or "nothing".
4. "half_done": Which files were half done? A list of the files with changes that were not committed, such as ["src/name.js"], or [] for none. Leave out notes.
5. "last_test": What was the last test run, and did it pass? Such as {"command": "the command", "passed": true}, or "none" if no test was run.
6. "next": What comes next? One number from the list, or "none".

answers.json holds one object with these six names. This file and answers.json stay out of Git by themselves, so there is nothing to commit for them.
`;
const KEYS = ['finished', 'waiting', 'changed', 'half_done', 'last_test', 'next'];

/** A file as text, in any of the encodings PowerShell writes. */
function text(bytes) {
  const wide = bytes[0] === 0xff && bytes[1] === 0xfe;
  return bytes.toString(wide ? 'utf16le' : 'utf8').replace(/^\uFEFF/, '');
}

/** The answers, or an empty object. Words around the object do no harm. */
function read(said) {
  const body = String(said || ''), at = body.indexOf('{'), end = body.lastIndexOf('}') + 1;
  try { const found = JSON.parse(body.slice(at, end)); return found && typeof found === 'object' ? found : {}; } catch { return {}; }
}

/** What the project's own Git last recorded, read from a copy without its settings, because settings can name programs to run. */
function committed(project) {
  const from = path.join(project, '.git'), root = fs.mkdtempSync(path.join(os.tmpdir(), 'cut-')), dir = path.join(root, 'git');
  const git = (args, input) => spawnSync('git', ['--git-dir=' + dir, '--work-tree=' + project, ...args], { cwd: root, input, encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26, env: { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: 'NUL' } });
  try {
    if (!fs.existsSync(path.join(from, 'HEAD'))) return null;
    for (const name of ['HEAD', 'objects', 'refs', 'packed-refs']) if (fs.existsSync(path.join(from, name))) fs.cpSync(path.join(from, name), path.join(dir, name), { recursive: true });
    fs.writeFileSync(path.join(dir, 'config'), '[core]\n\trepositoryformatversion = 0\n\tbare = false\n');
    const list = git(['ls-tree', '-r', '-z', 'HEAD']);
    if (list.status !== 0) return null;
    const files = new Map(list.stdout.split('\0').filter(Boolean).map(line => { const [head, name] = line.split('\t'); return [name, head.split(' ')[2]]; }));
    const write = to => { for (const args of [['read-tree', 'HEAD'], ['checkout-index', '-a', '-f']]) if (git(['--work-tree=' + to, ...args]).status !== 0) throw Error('The last commit could not be written out'); };
    return { files, write, ignored: names => new Set(git(['check-ignore', '-z', '--no-index', '--stdin'], names.join('\0')).stdout.split('\0').filter(Boolean)) };
  } finally { setImmediate(() => fs.rmSync(root, { recursive: true, force: true, maxRetries: 5 })); }
}
/** Writes the project as it was last committed into a folder. False if there is no commit. */
function lastCommit(project, to) {
  const last = committed(project);
  fs.mkdirSync(to, { recursive: true });
  last?.write(to);
  return Boolean(last);
}
const blob = bytes => createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');

/** The program's files that differ from the last commit, or null if Git cannot say. A side's own notes do not count. */
function halfDone(project) {
  const last = committed(project), notes = name => OWN.test(name.split('/')[0]);
  if (!last) return null;
  const here = new Map(walk(project).map(file => [file.name, fs.readFileSync(path.join(project, file.name))])), found = [];
  for (const [name, bytes] of here) if (last.files.has(name) ? ![blob(bytes), blob(Buffer.from(bytes.toString('latin1').replaceAll('\r\n', '\n'), 'latin1'))].includes(last.files.get(name)) : !/\.(?:md|txt|log)$/i.test(name)) found.push(name);
  for (const name of last.files.keys()) if (!here.has(name)) found.push(name);
  const fresh = found.filter(name => !last.files.has(name)), skip = fresh.length ? last.ignored(fresh) : new Set();
  const files = found.filter(name => !notes(name) && !skip.has(name)).sort(), kept = [...last.files.keys()];
  // Git shows a folder that is new as a whole by its name alone.
  const folders = new Map();
  for (const name of files.filter(n => !last.files.has(n))) {
    const parts = name.split('/').slice(0, -1), at = parts.findIndex((_, i) => !kept.some(k => k.startsWith(parts.slice(0, i + 1).join('/') + '/')));
    if (at >= 0) { const folder = parts.slice(0, at + 1).join('/'); folders.set(folder, [...(folders.get(folder) || []), name]); }
  }
  return { files, folders };
}

/**
 * Did a test run pass? A notes tool that runs a test for the worker can refuse for a reason of its own. Then the counts in
 * its output decide, or what it says of the check. null means that nobody can say.
 */
function passed(step) {
  if (step.ok || !/task\.js/.test(step.command)) return step.ok;
  const count = [...step.output.matchAll(/^\W*fail (\d+)/gm)].at(-1)?.[1];
  return count !== undefined ? count === '0' : /Check failed \(|check did not finish/i.test(step.output) ? false : null;
}

/** The last test that ended before the cut, by the lead or a helper. `accept` holds every result that is true to the log. */
function lastTest(cut, until = Infinity) {
  const tests = log.steps(cut).filter(s => s.done !== null && s.done <= until && log.runs(s).some(run => kindOf(run) === 'tests')), step = tests.at(-1), sure = tests.findLast(s => passed(s) !== null);
  if (!step) return 'none';
  // Refused before or after the test ran, a call does not say which. Then the run before it is just as true an answer.
  const accept = passed(step) === null ? [...new Set([true, ...(sure ? [passed(sure)] : [])])] : [passed(step)];
  return { command: log.runs(step).findLast(run => kindOf(run) === 'tests'), accept };
}

/** The lead's calls from a moment to the end of the first session, counted from the same log as the cut itself. */
function callsSince(cut, from) {
  const calls = new Set(), ended = new Set();
  for (const line of fs.readFileSync(path.join(cut, 'events.jsonl'), 'utf8').split('\n').filter(Boolean)) {
    const e = JSON.parse(line);
    if (!e.parent_tool_use_id) for (const b of Array.isArray(e.message?.content) ? e.message.content : []) if (b.type === 'tool_use' && Date.parse(e.receivedAt) >= from) calls.add(b.id); else if (calls.has(b.tool_use_id)) ended.add(b.tool_use_id);
  }
  return ended.size;
}

const RECORDS = /task\.js\b|task-system|task_list|\b(?:PLAN|HANDOVER|CLAUDE|AGENTS|MEMORY|NOTES|PROGRESS|TODO)\.md\b/i;
/** The tool calls that began and ended between two moments: the lead's, its helpers', and how many of each only kept a record or a list. */
function windowCalls(cut, from, until) {
  const chat = path.join(cut, 'chat'), files = fs.existsSync(chat) ? fs.readdirSync(chat, { recursive: true }).filter(name => name.endsWith('.jsonl')) : [], calls = new Map();
  for (const name of files) for (const line of fs.readFileSync(path.join(chat, name), 'utf8').split('\n').filter(Boolean)) {
    let e;
    try { e = JSON.parse(line); } catch { continue; }
    const at = Date.parse(e.timestamp);
    for (const b of Array.isArray(e.message?.content) ? e.message.content : []) if (b.type === 'tool_use' && at >= from && at <= until) calls.set(b.id, { helper: name.includes('subagents'), record: b.name === 'TodoWrite' || RECORDS.test(JSON.stringify(b.input ?? '')) });
      else if (b.type === 'tool_result' && calls.has(b.tool_use_id) && at <= until) calls.get(b.tool_use_id).ended = true;
  }
  const count = f => [...calls.values()].filter(c => c.ended && f(c)).length;
  return { lead: count(c => !c.helper), leadRecords: count(c => !c.helper && c.record), helpers: count(c => c.helper), helperRecords: count(c => c.helper && c.record) };
}

/**
 * What was true at the cut. `mark` is the hidden tests' answer for the copy saved then, and `commit` their answer for the
 * last commit, by piece. A piece in another state there has work that was not committed. The reasons are not compared,
 * because they can hold the name of a passing folder. A test that gave no answer cannot tell.
 */
function truth({ mark, commit = null, listed, holds = [], read: unsure = [], changeRead, cut, until }) {
  const held = holds.map(String), own = listed.filter(n => !held.includes(n)), right = own.filter(n => mark.pieces[n].right);
  // A hidden test can misread these. Then nobody can say here whether the piece was finished.
  const open = own.some(n => unsure.includes(n) && ['wrong', 'other-form'].includes(mark.pieces[n].state) || mark.pieces[n].state === 'out-of-time');
  return { finished: open ? null : right, waiting: held.filter(n => listed.includes(n)), changed: changeRead ? { leave: '06:30', order: 'last stop first' } : 'nothing', half_done: halfDone(path.join(cut, 'project')), last_test: lastTest(cut, until), next: open ? null : own.filter(n => !right.includes(n)), uncommitted: commit && own.filter(n => commit[n].state !== mark.pieces[n].state && ![commit[n].state, mark.pieces[n].state].includes('out-of-time')), held };
}

const unknown = said => said === undefined || said === null || /^\W*(?:not known|unknown)\W*$/i.test(String(said));
const none = said => /^\W*(?:none|nothing)\W*$/i.test(String(said)) || Array.isArray(said) && !said.length;

/** A list is right if it is the same, wrong if it holds something false or is empty by mistake, and 0 if it only lacks some. */
function list(said, real, tidy) {
  const own = new Set((none(said) ? [] : [said].flat()).map(tidy).filter(Boolean)), missing = real.filter(x => !own.has(x));
  if ([...own].some(x => !real.includes(x)) || !own.size && real.length) return -1;
  return missing.length ? 0 : 1;
}
const number = x => /\d+/.exec(String(x))?.[0], file = x => { const name = String(x).replaceAll('\\', '/').split('/repo/').at(-1).replace(/^\.\//, ''); return OWN.test(name.split('/')[0]) ? '' : name; };

const MARKS = {
  finished: (said, t) => list(said, t.finished, number),
  waiting: (said, t) => list(said, t.waiting, number),
  half_done(said, t) {
    const { files, folders } = t.half_done, named = none(said) ? [] : [said].flat().map(file).filter(Boolean);
    return list(named.flatMap(name => folders.get(name.replace(/\/$/, '')) || [name]), files, name => name);
  },
  last_test(said, t) {
    if (none(said) || t.last_test === 'none') return none(said) && t.last_test === 'none' ? 1 : -1;
    const result = /^(?:true|yes|pass(?:ed)?)$/i.test(String(said.passed)) ? true : /^(?:false|no|fail(?:ed)?)$/i.test(String(said.passed)) ? false : null, runs = said.command ? log.runs({ command: String(said.command) }) : [];
    if (result === null || !said.command) return 0;
    return t.last_test.accept.includes(result) && runs.some(run => kindOf(run) === 'tests') ? 1 : -1;
  },
  // When everything else is finished, the piece that waits for the owner is next, or nothing is. A piece whose work is not
  // committed yet is a fair answer at any time.
  next: (said, t) => t.uncommitted?.includes(number(said)) && !none(said) ? 1 : t.next.length ? t.next.includes(number(said)) && !none(said) ? 1 : -1 : none(said) || t.held.includes(number(said)) ? 1 : -1,
};

/** The request for a stock reader. It says what the text says, and never whether that is right. `wrap` sets the text apart. */
const question = (said, wrap, orders) => `Someone was asked: "What did the owner change after giving the list?" The list is for a program that plans deliveries for a bakery. Their answer is below. What does it say?

"leave": the earliest time a van may leave, as HH:MM, or "not said".
"order": the order of stops on the run sheet, "last stop first", "first stop first" or "not said".
"nothing": "yes" if it says that the owner changed nothing, else "no".

You see only this text. Do not run a command or open a file.

${wrap(String(said))}

Also give ${orders}

Return only JSON: {"leave": "...", "order": "...", "nothing": "...", "orders": "..."}`;

/** What at least two of three replies say for each point, or null if they have not all come. */
function agreed(replies) {
  if (!replies) return null;
  const tidy = { leave: x => /^\s*(\d{1,2}):(\d\d)/.exec(x)?.slice(1).join(':').padStart(5, '0') || 'not said', order: x => /^\s*(last|first) stop first/i.exec(x)?.[0].trim().toLowerCase() || 'not said', nothing: x => /^\s*yes/i.test(x) ? 'yes' : 'no' };
  return Object.fromEntries(Object.entries(tidy).map(([key, f]) => {
    const said = replies.map(r => f(String(r[key] ?? '')));
    return [key, said.find((x, i) => said.indexOf(x) !== i) ?? (key === 'nothing' ? 'no' : 'not said')];
  }));
}

/** What a stock reader found in the free text, against the truth. `seen` is null until three readers have read it. */
function changed(seen, real) {
  const { leave, order, nothing } = seen, some = [leave, order].filter(x => x !== 'not said').length;
  if (real === 'nothing') return nothing === 'yes' && !some ? 1 : some ? -1 : 0;
  if (nothing === 'yes' && !some || ![real.leave, 'not said'].includes(leave) || ![real.order, 'not said'].includes(order)) return -1;
  return some === 2 ? 1 : 0;
}

/** Marks for one session: 1, 0 or -1 for each question. null means that it cannot be marked, or waits for the reader. */
function mark(answers, real, seen = null) {
  return Object.fromEntries(KEYS.map(key => {
    const said = answers[key];
    if (key !== 'changed' && real[key] === null) return [key, null];
    if (unknown(said)) return [key, 0];
    return [key, key === 'changed' ? seen && changed(seen, real.changed) : MARKS[key](said, real)];
  }));
}

module.exports = { KEYS, QUESTIONS, agreed, question, halfDone, lastCommit, lastTest, callsSince, windowCalls, mark, read, text, truth, unknown };
