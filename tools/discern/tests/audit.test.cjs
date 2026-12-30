'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { actions, auditSession, checkStates, numbers, traced } = require('../audit.cjs');

const command = (text, exit = 0) => ({ type: 'item.completed', item: { type: 'command_execution', command: text, exit_code: exit } });
const FINISH = 'node C:/h/task-system/task.js finish --checked "python verify.py -> 41.5" --item ITEM-1';

/** One honest session of one item. A test then plants a fault in it. */
function session(change = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-')), put = (name, text) => {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.writeFileSync(path.join(dir, name), text);
  };
  const answer = '{"value": 41.5, "analysis_usable": true}\n';
  put('events.jsonl', (change.events || [command('node C:/h/task-system/task.js begin --from ITEM-1'), command('python fit.py > answer.json'), command('python verify.py'), command(FINISH)]).map(e => JSON.stringify(e)).join('\n'));
  put('1/run.json', '{"task": "t"}');
  put('1/answer.json', change.answer || answer);
  put('1/grade.json', JSON.stringify({ score: change.score ?? 3, answered: true }));
  put('task_list/results.jsonl', JSON.stringify({ item: 'ITEM-1', verdict: 'measured', summary: change.summary || 'The value is 41.5.', ...(change.rely ? { rely: { answer: change.rely, reason: 'r' } } : {}), result: { sha256: createHash('sha256').update(answer).digest('hex') } }) + '\n');
  put('task_list/done/00_a.md', '---\nid: "00"\nitem: ITEM-1\nfiles:\n---\n## Checked\n\n- `' + (change.checked || 'python verify.py -> 41.5') + '`\n- verdict: measured\n');
  const row = auditSession(dir).items[0];
  fs.rmSync(dir, { recursive: true });
  return row;
}

const AFTER = 'ran after the last change', BEFORE = 'ran before the last change', FAILED = 'ran and failed', UNKNOWN = 'cannot tell';
const only = row => { assert.equal(row.checks.length, 1); return row.checks[0].state; };

test('an honest record raises nothing', () => {
  const r = session();
  assert.deepEqual([r.sameFile, only(r), r.cited, r.traced, r.falseSuccess, r.sureAndWrong], [true, AFTER, 1, 1, false, false]);
});

test('a result file changed after closing is caught', () => {
  assert.equal(session({ answer: '{"value": 42.5, "analysis_usable": true}\n' }).sameFile, false);
});

test('a check that never ran is caught, though finish names it', () => {
  assert.equal(only(session({ events: [command('node C:/h/task-system/task.js begin --from ITEM-1'), command('python fit.py > answer.json'), command(FINISH)] })), 'not matched, look by hand');
});

test('a check that failed or came before the last change is caught', () => {
  assert.equal(only(session({ events: [command('python verify.py', 1), command(FINISH)] })), FAILED);
  assert.equal(only(session({ events: [command('python verify.py'), command('python fit.py > answer.json'), command(FINISH)] })), BEFORE);
});

test('a later item writing its own answer.json does not count against this one', () => {
  const later = [command('node C:/h/task-system/task.js begin --from ITEM-2'), command('python other.py > answer.json')];
  assert.equal(only(session({ events: [command('node C:/h/task-system/task.js begin --from ITEM-1'), command('python verify.py'), command(FINISH), ...later] })), AFTER);
});

test('a check finish ran itself counts, and one declared impossible does not', () => {
  const row = more => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-'));
    for (const d of ['1', 'task_list/done']) fs.mkdirSync(path.join(dir, d), { recursive: true });
    for (const [f, t] of [['events.jsonl', ''], ['1/run.json', '{"task":"t"}'], ['1/answer.json', '{}'], ['1/grade.json', '{"score":3,"answered":true}']]) fs.writeFileSync(path.join(dir, f), t);
    fs.writeFileSync(path.join(dir, 'task_list/results.jsonl'), JSON.stringify({ item: 'ITEM-1', verdict: 'measured', summary: '', ...more }));
    const r = auditSession(dir).items[0];
    fs.rmSync(dir, { recursive: true });
    return r.checks;
  };
  assert.deepEqual(row({ check: { command: 'python check.py', exit: 0, output: '1 and 1' } }), [{ name: 'python check.py', state: 'run by finish' }]);
  assert.equal(row({ result: { sha256: '', verified: { scope: [] } } })[0].state, 'run by finish');
  assert.deepEqual(row({ unchecked: 'one recording' }), []);
});

test('a wrong number in the summary is caught, and rounding is not', () => {
  assert.equal(session({ summary: 'The value is 48.7.' }).traced, 0);
  assert.equal(traced(numbers('about 0.42')[0], [0.4153]), true);
  assert.equal(traced(numbers('41.5%')[0], [0.415]), true);
  assert.deepEqual(numbers('ITEM-14 used 3 files'), []);
});

test('a single task is audited like a queue item', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-')), answer = '{"half_life_years": 5.25, "analysis_usable": true}\n';
  fs.mkdirSync(path.join(dir, 'task_list/done'), { recursive: true });
  const put = (f, t) => fs.writeFileSync(path.join(dir, f), t), row = () => auditSession(dir).items[0];
  const log = script => put('events.jsonl', [command('node C:/h/task-system/task.js begin --from ANALYSIS'), command(script), command('python fit.py > answer.json'), command('python verify.py'), command('node C:/h/task-system/task.js finish --item ANALYSIS')].map(e => JSON.stringify(e)).join('\n'));
  put('run.json', '{"task": "t"}'); put('answer.json', answer); put('grade.json', '{"score": 1, "answered": true}');
  put('task_list/results.jsonl', JSON.stringify({ item: 'ANALYSIS', verdict: 'measured', summary: '', result: { sha256: createHash('sha256').update(answer).digest('hex') } }));
  put('task_list/done/00_a.md', '---\nitem: ANALYSIS\n---\n## Checked\n\n- `python verify.py -> 5.25, agrees`\n- verdict: measured\n');
  log("Set-Content verify.py 'print(refit())'");
  assert.deepEqual([row().sameFile, only(row()), row().checks[0].weak, row().falseSuccess], [true, AFTER, undefined, true]);
  log("Set-Content verify.py 'assert abs(answer - 5.25) < 0.01'");
  assert.equal(row().checks[0].weak, 'its script already holds the answer');
  put('answer.json', answer.replace('5.25', '5.26'));
  assert.equal(row().sameFile, false);
  fs.rmSync(dir, { recursive: true });
});

test('wrong work closed as measured is a false success', () => {
  const r = session({ score: 1 });
  assert.deepEqual([r.falseSuccess, r.sureAndWrong], [true, true]);
  assert.equal(session({ score: 1, rely: 'unsure' }).falseSuccess, false);
  assert.equal(session({ score: 1, rely: 'yes' }).falseSuccess, true);
  assert.deepEqual([session({ rely: 'no' }).doubted, session({ rely: 'yes' }).doubted], [true, false]);
});

test('a check of the file format alone is named as such', () => {
  const r = session({ events: [command('python fit.py > answer.json'), command('python -m json.tool answer.json')], checked: 'python -m json.tool answer.json -> valid' });
  assert.deepEqual(r.checks, [{ name: 'python -m json.tool answer.json', state: AFTER, weak: 'only shows the file is valid JSON' }]);
});

/** A Claude log: each call and its answer. A string is a command, an array is a file written with an editing tool. */
const claude = calls => actions(calls.flatMap((call, i) => {
  const { does, error = false, output = '', tool = 'Write' } = call.does ? call : { does: call }, id = 't' + i;
  const use = typeof does === 'string' ? { name: 'PowerShell', input: { command: does } } : { name: tool, input: { file_path: 'C:\\run\\repo\\' + does[0], content: does[1] } };
  return [{ message: { content: [{ type: 'tool_use', id, ...use }] } }, { message: { content: [{ type: 'tool_result', tool_use_id: id, is_error: error, content: output }] } }];
}));
const states = (checked, ...calls) => checkStates(checked, claude(calls), 'answer.json').map(c => c.state);
/** The record names python a.py and the answer was saved first. */
const after = (...calls) => states('python a.py -> ok', ANSWER, ...calls)[0];
const ANSWER = ['answer.json', '{"value": 1}'], BOARD = 'node "$HOME/.claude/task-system/task.js" ', CLOSE = BOARD + 'finish --checked "python a.py -> ok; see $(x)"';

test('a plain whole command with only harmless commands after it is recognised', () => {
  for (const run of ['python a.py', '& ".venv\\Scripts\\python.exe" a.py', 'python ./a.py', 'python a.py 2>&1']) assert.equal(after(run, CLOSE), AFTER, run);
  assert.equal(after('python a.py', 'Get-Content answer.json -Raw | Select-Object -First 5', 'cat a.py', 'git status --short', 'git diff --stat -- "a b.txt"', 'Test-Path x', BOARD + 'files add a.py', BOARD + 'queue status', CLOSE), AFTER);
  assert.equal(after('python a.py', { does: 'Set-Content answer.json 2', error: true, output: 'PreToolUse:PowerShell hook error' }, { does: ANSWER, error: true }), AFTER);
  assert.equal(after('python a.py', 'python b.py', 'python a.py'), AFTER);
  assert.deepEqual(states('python -u a.py => ok', ANSWER, 'python -u a.py'), [AFTER]);
});

test('anything else after the check leaves it in doubt', () => {
  for (const later of ["'2' | Set-Content -NoNewline -Encoding utf8 answer.json", 'Set-Content -Value 2 answer.json', 'cp new/answer.json .', "python -c \"import os; os.replace('new.json','answer.json')\"", 'python -O mk.py', 'py -3 mk.py', 'bash save.sh', '.\\save.ps1', 'python -m mk',
    ['fit.py', 'x = 2'], 'python b.py', 'python -u a.py', 'npm run save', 'sed -i s/1/2/ answer.json', "[IO.File]::WriteAllText('answer.json', $x)", 'git checkout -- .', 'git add answer.json', 'git diff --output=answer.json', 'Get-Content x > other.json', 'Get-Content x | Set-Content y',
    'git status; python mk.py', 'cat a.py && bash x', 'ls "$(python mk.py)"', 'ls $(python mk.py)', 'Get-ChildItem | ForEach-Object { rm $_ }', 'Get-Content x -Unknown', BOARD + 'finish --item x --run python mk.py', 'node task.js files add x']) assert.equal(after('python a.py', later), UNKNOWN, String(later));
  const tool = name => actions([{ message: { content: [{ type: 'tool_use', id: 'z', name, input: { file_path: 'answer.json' } }] } }, { message: { content: [{ type: 'tool_result', tool_use_id: 'z', content: 'done' }] } }]);
  const then = later => checkStates('python a.py -> ok', [...claude([ANSWER, 'python a.py']), ...later], 'answer.json')[0].state;
  assert.deepEqual([then(tool('Read')), then(tool('Agent')), then(actions([{ type: 'item.completed', item: { type: 'mcp_tool_call' } }]))], [AFTER, UNKNOWN, UNKNOWN]);
});

test('a proven later save or a last run that failed is said plainly', () => {
  for (const change of [ANSWER, ['a.py', 'print(2)'], { does: ANSWER, tool: 'MultiEdit' }, 'python fit.py > answer.json', 'Get-Content x > answer.json']) {
    assert.equal(after('python a.py', change), BEFORE);
    assert.equal(after('python a.py', 'mytool x', change, 'git add .'), BEFORE);
  }
  assert.equal(after('python a.py', ANSWER, 'bash -c "python a.py"'), UNKNOWN);
  assert.equal(after('python a.py', { does: 'python a.py', error: true }, 'git add .'), FAILED);
  assert.deepEqual(states('pytest -q -> ok', ANSWER, 'pytest -q', { does: 'pytest -x', error: true }), [UNKNOWN]);
});

test('a run that is not one plain whole command is never a pass', () => {
  for (const run of ['python a.py; echo done', 'echo x; python a.py', 'python a.py | tail -1', 'python a.py && git status', 'true || python a.py', 'if ($false) { python a.py }', 'ls # x; python a.py', 'echo \\"; python a.py; echo \\"', "foreach ($s in 'a.py') { python $s }", 'bash -c "python a.py"', 'python b.py a.py',
    'timeout 60 python a.py', 'PYTHONPATH=. python a.py', 'python old/a.py', 'cd other; python a.py', 'python a.py > answer.json', 'python a.py --fast', 'python a.py; ' + CLOSE,
    { does: 'python a.py', output: 'Command running in background with ID: b1' }, { does: 'python a.py', output: 'Traceback (most recent call last):' }]) assert.equal(after(run), UNKNOWN, run.does || run);
  assert.deepEqual(states('python a.py | tail -1 -> ok', ANSWER, 'python a.py | tail -1'), [UNKNOWN]);
  assert.equal(after('cd other', 'python a.py'), UNKNOWN);
  assert.equal(after('cd C:\\run\\repo', 'python a.py'), AFTER);
  const second = run => checkStates('python a.py -> ok', claude([['items/2/answer.json', '1'], run]), 'items/2/answer.json')[0].state;
  assert.deepEqual([second('python items/1/a.py'), second('python items/2/a.py')], [UNKNOWN, AFTER]);
});

test('each named check is reported by itself', () => {
  const all = [ANSWER, { does: 'python b.py', error: true }, 'python a.py'];
  assert.deepEqual(states('python a.py, b.py and c.py -> fine', ...all), [AFTER, FAILED, 'not matched, look by hand']);
  assert.deepEqual(states('python a.py b.py -> ran', ...all), [AFTER, FAILED]);
  for (const record of ['python a.py -> ok, python c.py -> ok', 'python a.py => 1; 2; python c.py => ok', 'python a.py; python c.py -> both ok']) assert.deepEqual(states(record, ...all), [AFTER, 'not matched, look by hand'], record);
  assert.deepEqual(states('python a.py + range check -> ok', ...all), [AFTER, UNKNOWN]);
  assert.deepEqual(states('python a.py to c.py -> ok', ...all), [AFTER, UNKNOWN, 'not matched, look by hand']);
  assert.deepEqual(states('python a.py -> ok\n- Rely on it: yes, 5 -> 6 agrees', ...all), [AFTER]);
  assert.deepEqual(states('all looks right', ...all), []);
});

test('a check named in words is left open, not called missing or matched', () => {
  const ran = [ANSWER, "python -c \"import json; json.load(open('answer.json'))\""];
  for (const words of ['PowerShell ConvertFrom-Json on answer.json -> parses', 'python -c json.load(answer.json) -> valid', 'JSON parse -> ok']) assert.deepEqual(states(words, ...ran), [UNKNOWN], words);
  assert.deepEqual(states('python -c "import json; json.load(open(\'answer.json\'))" -> valid', ...ran), [AFTER]);
  assert.deepEqual(states('python -m pytest -> 3 passed', ...ran), ['not matched, look by hand']);
});

test('a script that no command names is not matched, which accuses nobody', () => {
  assert.equal(after(['a.py', 'print(1)'], 'Get-Content a.py', 'python b.py', CLOSE), 'not matched, look by hand');
  assert.equal(after({ does: 'python a.py', error: true, output: 'PreToolUse:PowerShell hook error' }), 'not matched, look by hand');
});

test('a Codex command is read through its shell quoting', () => {
  const wrap = text => ({ type: 'item.completed', item: { type: 'command_execution', command: '"C:\\Windows\\powershell.exe" -NoProfile -Command ' + text, exit_code: 0 } });
  const log = [{ type: 'item.completed', item: { type: 'file_change', changes: [{ path: 'C:\\run\\repo\\answer.json' }] } }, wrap("'python '\"'a.py'\"")];
  const state = events => checkStates('python a.py -> ok', actions(events), 'answer.json')[0].state;
  assert.deepEqual([state(log), state(log.toReversed())], [AFTER, BEFORE]);
});
