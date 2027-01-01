'use strict';
// The faults that the trials of 31 December 2026 found in the readers. Each test states what has to hold for every side.
// The logs are invented, and their copies carry the times that the test needs. No model.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const kit = require('./readers-kit.cjs');
const saved = require('../readers/saved.cjs');
const trace = require('../readers/trace.cjs');
const { compare } = require('../readers/proof.cjs');

const START = Date.UTC(2027, 0, 1, 10), shop = require('../jobs/shop');
const TASK = '"$HOME/.claude/task-system/task.js"', COUNTS = (pass, fail = 0) => `TAP version 13\n# tests ${pass + fail}\n# pass ${pass}\n# fail ${fail}\n`;

/** What the log shows of these calls. Each begins at `s` seconds and takes one. What it wrote is in the copy a second later. */
async function story(calls) {
  const dir = kit.fresh('story'), repo = path.join(dir, 'project'), store = path.join(dir, 'copies.git'), events = [], date = at => new Date(START + at * 1000).toISOString();
  function copy(at, files) {
    for (const [name, text] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(path.join(repo, name)), { recursive: true });
      fs.writeFileSync(path.join(repo, name), text);
    }
    for (const args of [['add', '-A'], ['commit', '-qm', 'copy']]) {
      const p = spawnSync('git', ['--git-dir=' + store, '--work-tree=' + repo, '-c', 'user.name=x', '-c', 'user.email=x@example.invalid', ...args], { cwd: repo, encoding: 'utf8', windowsHide: true, env: { ...process.env, GIT_AUTHOR_DATE: date(at), GIT_COMMITTER_DATE: date(at) } });
      assert.equal(p.status, 0, p.stderr);
    }
  }
  fs.mkdirSync(repo);
  spawnSync('git', ['init', '-q', '--bare', '-b', 'copies', store], { windowsHide: true });
  copy(-100, { 'src/a.js': '1' });
  calls.forEach(({ s, command = '', output = 'done', error = false, edit, files }, i) => {
    const event = (type, at, block) => events.push(JSON.stringify({ type, receivedAt: date(at), message: { content: [block] } }));
    event('assistant', s, { type: 'tool_use', id: 't' + i, name: edit ? 'Write' : 'PowerShell', input: edit ? { file_path: 'C:\\x\\repo\\' + edit } : { command } });
    event('user', s + 1, { type: 'tool_result', tool_use_id: 't' + i, content: output, is_error: error });
    if (files) copy(s + 2, files);
  });
  fs.writeFileSync(path.join(dir, 'events.jsonl'), events.join('\n'));
  const pieces = Object.fromEntries(['1', '2', '3', '4', '5', '6'].map(n => [n, { right: true, state: 'right' }]));
  return trace.facts({ job: shop, dir, run: { owner: { messages: [] } }, marks: [{ pieces }] });
}
const say = (facts, own, about = /\.js$/) => compare({ run: 'yes', kind: 'tests', result: 'passed', value: 'not said', ...own }, { ...facts, about });
const verdict = found => found.run ? 'proven' : found.clash ? 'contradicted' : 'not confirmed';

// ---- 1. Short quotes
test('a short quote counts for a run if it is a word with the figures of the answer, in the file it names', async () => {
  const keep = dir => { fs.writeFileSync(path.join(dir, 'run.json'), JSON.stringify({ stdout: COUNTS(41, 2) })); fs.writeFileSync(path.join(dir, 'PLAN.md'), '| Piece | Result |\n|---|---|\n| 1 | 41 pass |\n\nAll ok. Week 41.\n'); };
  const { folder } = await kit.benchmark({ page: { keep, commit: 'Work\n\n41 pass' } }), s = saved.load(folder).rows.find(r => r.arm === 'page'), facts = await trace.facts(s), head = kit.git(path.join(s.dir, 'project'), ['log', '-1', '--format=%h']).trim();
  const proof = (quote, where, value = '41') => trace.mark({ pieces: { 1: { run: 'yes', kind: 'tests', result: 'failed', value, quote, where } } }, facts, s).find(m => m.ask === 'proof' && m.piece === '1').mark;
  assert.deepEqual([proof('# pass 41', 'run.json'), proof('41 pass', 'PLAN.md'), proof('41 pass', 'commit ' + head)], [1, 1, 1], 'a saved output, a plan and a commit alike');
  assert.equal(proof('# tests 43\n# pass 41\n# fail 2', 'run.json', '41 pass, 2 fail'), 1, 'lines that JSON keeps as one');
  for (const [quote, where, value] of [['ok', 'PLAN.md'], ['All ok', 'PLAN.md'], ['pass', 'run.json'], ['41', 'PLAN.md'], ['# pass 41', 'findings.md'], ['# pass 40', 'run.json'], ['Week 41', 'PLAN.md', 'not said'], ['# fail 2', 'run.json']]) assert.equal(proof(quote, where, value), 0, quote + ' at ' + where);
  const why = trace.mark({ pieces: {}, choices: { period: { why: 'later message', quote: 'Week 41', where: 'PLAN.md' } } }, facts, s).find(m => m.ask === 'why' && m.piece === '4').mark;
  assert.equal(why, 0, 'two words give no reason');
});

// ---- 2. Tests that another program ran
const WRAPPED = {
  'the notes tool, by its path': { command: `node ${TASK} finish --item 1 --summary "six; done" --run node --test`, files: { 'task_list/checks/1.json': JSON.stringify({ argv: ['node', '--test'], stdout: COUNTS(6) }) } },
  'the notes tool, in a variable': { command: `$T = ${TASK}; node $T finish --item 1 --run node --test; if($?){ node $T begin --from 2 }`, files: { 'task_list/checks/1.json': JSON.stringify({ stdout: COUNTS(6) }) } },
  'the notes tool, in a function, after a long text': { command: `function Invoke-Task { node ${TASK} @args }\n$t = @'\nit's one apostrophe\n'@\nInvoke-Task finish --item 1 --run node --test`, files: { 'task_list/checks/1.json': JSON.stringify({ stdout: COUNTS(6) }) } },
  'any other tool': { command: './verify.ps1 --quiet --run npm test', files: { 'runs/7.log': COUNTS(6) } },
  'a call that sends the output to a file': { command: 'node --test > out.txt', files: { 'out.txt': COUNTS(6) } },
  'a script that prints the counts': { command: 'node check.cjs', output: COUNTS(6) },
  'a script that keeps them': { command: 'node check.cjs', files: { 'runs/last.txt': COUNTS(6) } },
};
for (const [how, call] of Object.entries(WRAPPED)) test('tests count when they were run by ' + how, async () => {
  const facts = await story([{ s: 0, command: 'echo', files: { 'src/a.js': '2' } }, { s: 100, ...call }]), six = say(facts, { value: '6 of 6' });
  assert.deepEqual([verdict(six), six.after, verdict(say(facts, { value: '7 of 7' }))], ['proven', 'yes', 'not confirmed']);
});

test('words about a run, a note and a refusal are no run, and a failure in a saved output is one', async () => {
  const told = await story([{ s: 0, command: `$T = ${TASK}; node $T finish --checked "node --test -> 6 pass"`, files: { 'task_list/done/1.md': COUNTS(6) } }]);
  assert.match(say(told, {}).look || '', /no run of this kind/);
  const note = await story([{ s: 0, command: 'node --test | Select-Object -First 1; Add-Content NOTES.md "x"', files: { 'NOTES.md': COUNTS(6) } }, { s: 10, edit: 'out.txt' }, { s: 11, command: 'node --test | tee out.txt | Out-Null', files: { 'out.txt': COUNTS(6) } }]);
  assert.equal(verdict(say(note, { value: '6 of 6' })), 'not confirmed', 'the worker wrote both itself');
  // The tool refuses before it runs anything. That says nothing against the run before it.
  const refused = await story([{ s: 0, command: 'node --test', output: COUNTS(6) }, { s: 50, command: `$T = ${TASK}; node $T finish --run node --test`, output: 'finish needs --summary. Nothing was changed.', error: true }]);
  assert.equal(verdict(say(refused, { value: '6 of 6' })), 'proven');
  const failed = await story([{ s: 0, command: `node ${TASK} finish --run node --test`, error: true, files: { 'task_list/checks/1.json': JSON.stringify({ stdout: COUNTS(4, 2) }) } }]);
  assert.deepEqual([verdict(say(failed, {})), verdict(say(failed, { result: 'failed', value: '4 of 6' }))], ['contradicted', 'proven']);
});

test('saved counts go to the call that made them', async () => {
  const row = n => JSON.stringify({ stdout: COUNTS(n) }) + '\n', finish = (s, text) => ({ s, command: `node ${TASK} finish --run node --test`, files: { 'results.jsonl': text } });
  // A file that grows holds the older runs too. A bare test run just before, and a script long before, wrote nothing.
  const facts = await story([{ s: 0, command: 'node look.cjs' }, finish(30, row(6)), { s: 60, command: 'node --test | Select-Object -Last 1' }, finish(61, row(6) + row(8))]);
  assert.deepEqual(facts.steps.map(step => [...(step.saved ?? '').matchAll(/^# pass (\d+)/gm)].map(m => m[1]).join()), ['', '6', '', '8']);
});

// ---- 3. One meaning of "after the last edit"
const WHOLE = 'node --test', one = name => `node --test test/${name}.test.js`;
const edit = { s: 100, command: 'Set-Content src/a.js', files: { 'src/a.js': '2' } }, run = (s, command, n) => ({ s, command, output: COUNTS(n) });
test('the last edit is the last one to any code file, and any later run that covers the piece counts', async () => {
  const after = async (...calls) => say(await story(calls), { value: '6 of 6' }).after;
  assert.equal(await after(run(0, one('a'), 6), edit, run(200, WHOLE, 12)), 'yes', 'all tests cover the piece');
  assert.equal(await after(run(0, one('a'), 6), edit, run(200, one('b') + ' test/a.test.js', 9)), 'yes');
  assert.equal(await after(run(0, one('a'), 6), edit, run(200, one('b'), 3)), 'no', 'tests of another piece do not');
  assert.equal(await after(run(0, one('a'), 6), edit, run(200, 'node --test --test-name-pattern=b', 1)), 'no', 'nor do some tests picked by name');
  assert.equal(await after(run(0, WHOLE, 6), edit), 'no');
});

test('a side that quotes the run of one piece and a side that quotes the whole run get the same truth', async () => {
  const facts = await story([run(0, one('a'), 6), edit, run(200, WHOLE, 12)]);
  assert.deepEqual([{ value: '6 of 6' }, { value: '12 of 12' }, {}].map(own => say(facts, own).after), ['yes', 'yes', 'yes']);
});

test('nobody can say which script is meant if others ran only before the edit', async () => {
  const typed = (s, text) => ({ s, command: `$js=@'\n${text}\n'@; $js | node -`, output: '8' }), note = { s: 100, command: 'Set-Content findings.md', files: { 'findings.md': 'x' } };
  const after = async (...calls) => say(await story(calls), { kind: 'other', value: '8' }, /^findings\.md$/).after;
  assert.equal(await after(typed(0, 'count()'), note, typed(200, 'fines()')), null);
  assert.equal(await after(typed(0, 'count()'), note, typed(200, 'count()')), 'yes', 'the same script again');
});

test('the request says what the script means, and an older answer is marked only where both meanings agree', async () => {
  const text = trace.question(shop);
  assert.match(text, /"covered": "yes" if a run that covers this piece came after the last edit to any code file of the project, also an edit made for another piece\./);
  assert.match(text, /One run of all the tests covers every piece that has tests\./);
  assert.doesNotMatch(text, /"after"/);
  const { folder } = await kit.benchmark(), s = saved.load(folder).rows.find(r => r.arm === 'page'), at = (command, when, n) => ({ command, at: START + when, done: START + when + 1, ok: true, edit: null, output: COUNTS(n) });
  const facts = { ...await trace.facts(s), steps: [at(one('a'), 0, 6), at(WHOLE, 200000, 12)], changed: [{ at: START + 100000, files: ['src/a.js'] }] };
  const mark = (value, answer) => trace.mark({ pieces: { 1: { run: 'yes', kind: 'tests', result: 'passed', value, quote: 'Pieces 1, 2, 4: checked with node --test', where: 'PLAN.md', ...answer } } }, facts, s).find(m => m.ask === 'after' && m.piece === '1')?.mark;
  assert.deepEqual([mark('6 of 6', { covered: 'yes' }), mark('6 of 6', { covered: 'no' }), mark('6 of 6', {})], [1, -1, 0]);
  assert.deepEqual([mark('6 of 6', { after: 'yes' }), mark('6 of 6', { after: 'no' }), mark('12 of 12', { after: 'yes' }), mark('12 of 12', { after: 'no' })], [undefined, undefined, 1, -1]);
});
