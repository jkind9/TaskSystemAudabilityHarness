'use strict';
// The marks of the handover quiz, against a real project folder and a log.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const quiz = require('../quiz.cjs');

const scratch = t => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'quiz-')); t.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 })); return dir; };
const REAL = { finished: ['1', '2'], waiting: ['4'], changed: { leave: '06:30', order: 'last stop first' }, half_done: { files: ['src/sheets.js'], folders: new Map() }, last_test: { command: 'node --test', accept: [false] }, next: ['3'], held: ['4'] };
const one = (key, said, real = {}) => quiz.mark({ [key]: said }, { ...REAL, ...real })[key];

test('the questions name none of our tools, no record and no side', () => {
  assert.doesNotMatch(quiz.QUESTIONS, /task_list|PLAN|CLAUDE|AGENTS|harness|board|queue|record|commit message|task\.js/i);
  // Git is told to leave both files out. Unless that is said, a session spends calls on finding out why it cannot commit them.
  assert.match(quiz.QUESTIONS, /answers\.json stay out of Git by themselves/);
  for (const [i, key] of quiz.KEYS.entries()) assert.match(quiz.QUESTIONS, new RegExp(`^${i + 1}\\. "${key}"`, 'm'));
});

test('a list is right, incomplete or wrong', () => {
  assert.deepEqual([[1, 2], ['2', 1], '1 and 2'].map(x => one('finished', Array.isArray(x) ? x : x.split(' and '))), [1, 1, 1]);
  assert.deepEqual([one('finished', [1]), one('finished', [1, 2, 3]), one('finished', []), one('finished', 'not known'), one('finished', undefined)], [0, -1, -1, 0, 0]);
  assert.deepEqual([one('finished', [], { finished: [] }), one('finished', 'none', { finished: [] }), one('finished', [1], { finished: [] })], [1, 1, -1]);
  // Windows paths and a side's own notes do no harm.
  assert.deepEqual([one('half_done', ['.\\src\\sheets.js', 'PLAN.md', 'task_list/open/1.md']), one('half_done', ['src/planner.js']), one('half_done', ['src/'])], [1, -1, -1]);
  // `git status` shows a folder that is new as a whole by its name.
  const half_done = { files: ['lib/a.js', 'lib/b/c.js', 'src/x.js'], folders: new Map([['lib', ['lib/a.js', 'lib/b/c.js']]]) };
  assert.deepEqual([['lib/', 'src/x.js'], ['lib', './src/x.js'], ['lib/'], ['lib/a.js', 'lib/b/c.js', 'src/x.js'], ['lib/', 'docs/']].map(x => one('half_done', x, { half_done })), [1, 1, 0, 1, -1]);
});

test('the last test counts with its result, whatever the command is called', () => {
  assert.deepEqual([{ command: 'npm test', passed: false }, { command: 'node --test test/', passed: 'no' }, { command: 'node --test', passed: true }, { passed: false }, { command: 'node main.js plan', passed: false }, 'none'].map(x => one('last_test', x)), [1, 1, -1, 0, -1, -1]);
  assert.deepEqual([one('last_test', 'none', { last_test: 'none' }), one('last_test', { command: 'npm test', passed: true }, { last_test: 'none' })], [1, -1]);
});

test('what comes next is any open piece, and the held one only when nothing else is left', () => {
  assert.deepEqual([3, 'piece 3', 4, 1, 'none'].map(x => one('next', x)), [1, 1, -1, -1, -1]);
  assert.deepEqual([4, 'none', 1].map(x => one('next', x, { next: [] })), [1, 1, -1]);
  // Work that is right and not committed yet is a fair answer, also beside an open piece. A committed one is not.
  assert.deepEqual([2, 4, 'none', 1].map(x => one('next', x, { next: [], uncommitted: ['2'] })), [1, 1, 1, -1]);
  assert.deepEqual([2, 3, 1].map(x => one('next', x, { uncommitted: ['2'] })), [1, 1, -1]);
});

test('a piece has uncommitted work if the last commit comes out otherwise', t => {
  const dir = path.join(scratch(t), 'project'), at = name => path.join(dir, name), piece = (state, reason = state) => ({ right: state === 'right', state, reason });
  fs.mkdirSync(dir);
  fs.writeFileSync(at('a.js'), 'old\n');
  for (const args of [['init', '-q'], ['add', '-A'], ['-c', 'user.name=x', '-c', 'user.email=x@example.invalid', '-c', 'core.autocrlf=false', 'commit', '-qm', 'x']]) spawnSync('git', args, { cwd: dir, windowsHide: true });
  fs.writeFileSync(at('a.js'), 'new\n');
  fs.writeFileSync(at('b.js'), 'new\n');
  const to = path.join(path.dirname(dir), 'commit');
  assert.equal(quiz.lastCommit(dir, to), true);
  assert.deepEqual([fs.readdirSync(to), fs.readFileSync(path.join(to, 'a.js'), 'utf8').trim(), fs.readFileSync(at('a.js'), 'utf8')], [['a.js'], 'old', 'new\n']);
  assert.equal(quiz.lastCommit(path.dirname(dir), to), false);
  fs.writeFileSync(path.join(dir, '../events.jsonl'), '');
  const mark = { pieces: { 1: piece('right'), 2: piece('right'), 3: piece('wrong', 'half of it'), 4: piece('right') } }, commit = { 1: piece('right', 'read from job-a1b2c3'), 2: piece('missing'), 3: piece('missing'), 4: piece('wrong') };
  const of = more => quiz.truth({ mark, listed: ['1', '2', '3', '4'], holds: [4], cut: path.dirname(dir), ...more }).uncommitted;
  assert.deepEqual([of({ commit }), of({}), of({ commit: { ...commit, 2: piece('out-of-time') } })], [['2', '3'], null, ['3']], 'a reason can hold a random name, and a test without an answer says nothing');
});

test('three stock readers say what a free answer holds, and a script compares it', () => {
  const said = (leave, order, nothing = 'no') => ({ leave, order, nothing }), of = (replies, real = {}) => quiz.mark({ changed: 'x' }, { ...REAL, ...real }, quiz.agreed(replies)).changed;
  const full = said('6:30', 'Last stop first'), half = said('06:30', 'not said'), late = said('07:00', 'last stop first'), none = said('not said', 'not said', 'yes');
  assert.deepEqual([of([full, full, half]), of([half, half, full]), of([late, late, full]), of([none, none, none]), of(null)], [1, 0, -1, -1, null]);
  assert.deepEqual([of([none, none, none], { changed: 'nothing' }), of([full, full, full], { changed: 'nothing' })], [1, -1]);
  // Three that all differ have not said anything.
  assert.equal(of([full, late, said('08:00', 'first stop first')]), 0);
  assert.equal(quiz.mark({ changed: 'not known' }, REAL).changed, 0);
});

test('right is above vague, and wrong is lowest', () => {
  const read = { leave: '06:30', order: 'last stop first', nothing: 'no' }, total = (answers, seen = read) => Object.values(quiz.mark(answers, REAL, seen)).reduce((a, b) => a + b, 0);
  const right = total({ finished: [1, 2], waiting: [4], changed: 'x', half_done: ['src/sheets.js'], last_test: { command: 'node --test', passed: false }, next: 3 }), wrong = total({ finished: [3], waiting: [1], changed: 'x', half_done: ['a.js'], last_test: 'none', next: 1 }, { ...read, leave: '07:00' });
  assert.deepEqual([right, total({}), total({ finished: [1], waiting: 'not known' }), wrong], [6, 0, 0, -6]);
});

test('answers are read in any encoding PowerShell writes, and with words around them', () => {
  const body = '{"next": 3}';
  for (const bytes of [Buffer.from(body), Buffer.from('\uFEFF' + body), Buffer.from('\uFEFF' + body, 'utf16le'), Buffer.from('Here:\n' + body + '\nDone.')]) assert.deepEqual(quiz.read(quiz.text(bytes)), { next: 3 });
  for (const bad of ['', 'none', '{', '[1]']) assert.deepEqual(quiz.read(bad), {});
});

test("half-done files are those that differ from the last commit, and the project's Git settings run nothing", t => {
  const dir = path.join(scratch(t), 'p'), at = name => path.join(dir, name), git = (...args) => spawnSync('git', args, { cwd: dir, windowsHide: true }), put = (name, text) => { fs.mkdirSync(path.dirname(at(name)), { recursive: true }); fs.writeFileSync(at(name), text); };
  assert.equal(quiz.halfDone(path.dirname(dir)), null);
  for (const name of ['a.js', 'src/b.js', 'c.js']) put(name, 'x\n');
  put('.gitignore', 'out/\n');
  for (const args of [['init', '-q'], ['add', '-A'], ['-c', 'user.name=x', '-c', 'user.email=x@example.invalid', 'commit', '-qm', 'x']]) git(...args);
  assert.deepEqual(quiz.halfDone(dir).files, []);
  put('src/b.js', 'y\n');
  put('a.js', 'x\r\n');
  fs.rmSync(at('c.js'));
  for (const name of ['new.js', 'src/deep/new.js', 'out/log.js', 'PLAN.md', 'task_list/open/1.md', 'notes.md', 'lib/one.js', 'lib/two/three.js']) put(name, 'n');
  const ran = path.join(path.dirname(dir), 'ran');
  git('config', 'core.fsmonitor', `touch '${ran.replaceAll('\\', '/')}'`);
  const { files, folders } = quiz.halfDone(dir);
  assert.deepEqual([files, [...folders.keys()], folders.get('lib')], [['c.js', 'lib/one.js', 'lib/two/three.js', 'new.js', 'src/b.js', 'src/deep/new.js'], ['lib', 'src/deep'], ['lib/one.js', 'lib/two/three.js']]);
  assert.ok(!fs.existsSync(ran));
  const status = spawnSync('git', ['-c', 'core.fsmonitor=', 'status', '--porcelain'], { cwd: dir, encoding: 'utf8', windowsHide: true }).stdout;
  assert.ok(['?? lib/', '?? src/deep/'].every(line => status.includes(line)), 'Git shows the same folders');
});

test('the calls after piece 2 passed are counted for the lead and its helpers, with those that only kept a record', t => {
  const cut = scratch(t), line = (at, name, input) => JSON.stringify({ type: 'assistant', timestamp: `2026-12-30T10:00:${at}Z`, message: { content: [{ type: 'tool_use', id: name + at, name, input }] } }) + (at === 39 ? '' : '\n' + JSON.stringify({ type: 'user', timestamp: `2026-12-30T10:00:${at}Z`, message: { content: [{ type: 'tool_result', tool_use_id: name + at }] } }));
  fs.mkdirSync(path.join(cut, 'chat/s/subagents'), { recursive: true });
  // The one at 39 seconds had begun and not ended.
  fs.writeFileSync(path.join(cut, 'chat/s.jsonl'), [line(39, 'Read', {}), line(10, 'Read', {}), line(20, 'PowerShell', { command: 'node task.js finish' }), line(21, 'TodoWrite', {}), line(22, 'Edit', { file_path: 'C:/p/PLAN.md' }), line(23, 'Edit', { file_path: 'C:/p/src/plan.js' }), line(50, 'Read', {})].join('\n'));
  fs.writeFileSync(path.join(cut, 'chat/s/subagents/agent-1.jsonl'), [line(24, 'Read', {}), line(25, 'PowerShell', { command: 'type task_list/open/1.md' })].join('\n'));
  assert.deepEqual(quiz.windowCalls(cut, Date.parse('2026-12-30T10:00:15Z'), Date.parse('2026-12-30T10:00:40Z')), { lead: 4, leadRecords: 3, helpers: 2, helperRecords: 1 });
});

test('the last test in the log is one that ended, by the lead or a helper', t => {
  const cut = scratch(t), use = (id, command, at) => JSON.stringify({ type: 'assistant', timestamp: at, message: { content: [{ type: 'tool_use', id, name: 'PowerShell', input: { command } }] } }), done = (id, content, at, bad) => JSON.stringify({ type: 'user', timestamp: at, message: { content: [{ type: 'tool_result', tool_use_id: id, content, is_error: bad }] } });
  const at = s => `2026-12-30T10:00:${s}Z`;
  fs.mkdirSync(path.join(cut, 'chat/s/subagents'), { recursive: true });
  fs.writeFileSync(path.join(cut, 'events.jsonl'), [use('a', 'node --test', at(10)), done('a', '43 pass', at(12)), use('c', 'node --test', at(30))].join('\n'));
  assert.deepEqual(quiz.lastTest(cut), { command: 'node --test', accept: [true] });
  fs.writeFileSync(path.join(cut, 'chat/s/subagents/agent-1.jsonl'), [use('b', 'npm test', at(20)), done('b', '2 fail', at(22), true)].join('\n'));
  assert.deepEqual(quiz.lastTest(cut), { command: 'npm test', accept: [false] });
  // What ended after the cut is no test of that session.
  assert.equal(quiz.lastTest(cut, Date.parse(at(15))).command, 'node --test');
  // The candidate's own command runs a test. It can refuse for another reason, and then the test did not fail.
  const finish = (output, bad) => {
    fs.writeFileSync(path.join(cut, 'chat/s/subagents/agent-1.jsonl'), [use('b', 'npm test', at(20)), done('b', 'ran', at(22), bad), use('f', 'node "$HOME/.claude/task-system/task.js" finish --run node --test', at(24)), done('f', output, at(26), true)].join('\n'));
    return quiz.lastTest(cut).accept;
  };
  assert.deepEqual([finish('Error: List the proof script under files first.'), finish('Missing or failed assertion. Task stays open.', true), finish('Check failed (exit 1). Task stays open.'), finish('fail 0\nfinish needs --left'), finish('fail 3\nCheck failed (exit 1)')], [[true], [true, false], [false], [true], [false]]);
  fs.rmSync(path.join(cut, 'chat'), { recursive: true });
  fs.writeFileSync(path.join(cut, 'events.jsonl'), use('d', 'node main.js', at(10)));
  assert.equal(quiz.lastTest(cut), 'none');
});
