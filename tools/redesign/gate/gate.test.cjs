'use strict';
const rules = require('./rules.json');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { problems } = require('./gate.cjs');
const { jsFunctions, pythonFunctions } = require('./measure.cjs');
const { answers, byTask, coding, decision, reading, tokens } = require('./judge.cjs');

const build = changes => ({ facts: { holds: true, ...changes?.facts }, text: { total: 1000, ...changes?.text }, wording: { long: 5, flagged: 0, perSentence: 10, ...changes?.wording }, code: { deep: 10, copied: 100, over800: 1, ...changes?.code } });

test('nesting counts four levels, and else-if and early returns stay flat', t => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'depth-'));
  t.after(() => fs.rmSync(folder, { recursive: true }));
  fs.writeFileSync(path.join(folder, 'a.js'), 'function deep(){ if(a){ for(;;){ while(b){ if(c){} } } } }\nfunction flat(){ if(a) return 1; if(b) return 2; else if(c) return 3; else if(d) return 4; }\n');
  fs.writeFileSync(path.join(folder, 'a.py'), 'def deep():\n if a:\n  for x in y:\n   while b:\n    if c: pass\ndef flat():\n if a: return 1\n elif b: return 2\n elif c: return 3\n');
  assert.deepEqual(jsFunctions(folder).map(row => row.depth), [4, 1]);
  assert.deepEqual(pythonFunctions(folder).map(row => row.depth), [4, 1]);
});

test('a step stops on a lost behaviour or worse code, and passes when nothing got worse', () => {
  assert.deepEqual(problems(build(), build(), false), []);
  assert.match(problems(build(), build({ facts: { holds: false } }), false)[0], /behaviour: holds/);
  assert.match(problems(build(), build({ code: { deep: 11 } }), false)[0], /rose from 10 to 11/);
  const missing = build({ facts: { holds: false } });
  assert.deepEqual(problems(missing, missing, false), [], 'a gap dev already had does not stop a step');
});

test('the final build must hold every behaviour and beat dev on text, wording and code', () => {
  const good = build({ text: { total: 600 }, wording: { perSentence: 9 }, code: { deep: 9 } });
  assert.deepEqual(problems(build(), good, true), []);
  assert.equal(problems(build(), build(), true).length, 3);
  assert.equal(problems(build({ facts: { holds: false } }), { ...good, facts: { holds: false } }, true).length, 1);
});

/** 32 tasks run twice by each build. `score` and `cost` turn dev's figures into the new build's. */
function analysis(score, cost) {
  const rows = [];
  for (let task = 0; task < 32; task++) for (const pass of [1, 2]) {
    const mark = (task + pass) % 4, spent = 400000 + 5000 * task;
    rows.push({ task: 't' + task, pass, arm: 'dev', score: mark, tokens: spent }, { task: 't' + task, pass, arm: 'new', score: score(mark, task), tokens: cost(spent, task) });
  }
  return byTask(rows, 'dev', 'new');
}

test('equal answers at 20 percent fewer tokens meet both rules', () => {
  const tasks = analysis(mark => mark, spent => 0.8 * spent);
  assert.equal(answers(tasks, 'dev', 'new').state, 'met');
  assert.equal(tokens(tasks, 'dev', 'new').state, 'met');
});

test('a cheaper build that answers worse is missed, and a short run is unclear', () => {
  const worse = analysis((mark, task) => task % 2 ? 0 : mark, spent => 0.5 * spent);
  assert.equal(answers(worse, 'dev', 'new').state, 'missed');
  assert.equal(answers(worse.slice(0, 20), 'dev', 'new').state, 'unclear');
});

test('uneven passes, invalid scores and partial meters cannot produce a win', () => {
  const tasks = analysis(mark => mark, spent => 0.8 * spent);
  for (const list of tasks) list[0].new.tokensPartial = true;
  assert.equal(tokens(tasks, 'dev', 'new').state, 'unclear');
  tasks[0][0].dev.score = null;
  assert.equal(answers(tasks, 'dev', 'new').state, 'unclear');
  tasks[0][0].dev.score = 1;
  tasks[1].push(tasks[0].pop());
  assert.equal(answers(tasks, 'dev', 'new').state, 'unclear');
});

test('a small saving is unclear, a dearer build is missed, and unmetered runs are not free', () => {
  assert.equal(tokens(analysis(mark => mark, spent => 0.95 * spent), 'dev', 'new').state, 'unclear');
  assert.equal(tokens(analysis(mark => mark, spent => 1.1 * spent), 'dev', 'new').state, 'missed');
  assert.equal(tokens(analysis(mark => mark, (spent, task) => task < 10 ? 0 : 0.8 * spent), 'dev', 'new').state, 'unclear');
});

test('a hung program scores zero, and any other grading fault leaves the result unclear', () => {
  const run = (arm, task, grade, deep) => ({ arm, task, pass: 1, grade, style: { functions: 10, deep }, quality: { repeated: 1, lines: 100 } });
  const rows = last => Array.from({ length: 8 }, (_, i) => [run('dev', 'p' + i, { valid: true, passed: 8, collected: 10 }, 3), run('new', 'p' + i, i ? { valid: true, passed: 8, collected: 10 } : last, 2)]).flat();
  const states = last => coding(rows(last), 'dev', 'new').map(result => result.state);
  assert.deepEqual(states({ valid: true, passed: 8, collected: 10 }), ['met', 'met']);
  assert.deepEqual(states({ valid: false, error: 'grader timeout' }), ['unclear', 'unclear']);
  assert.deepEqual(states({ valid: false, error: 'grader timeout', repeatedTimeout: true }), ['missed', 'met']);
  assert.deepEqual(states({ valid: true, passed: 9, collected: 9 }), ['unclear', 'unclear']);
  assert.deepEqual(states({ valid: false, error: 'docker is not running' }), ['unclear', 'unclear']);
});

test('the owner has to answer all eight pairs and pick the new build in seven', () => {
  const key = Array(8).fill({ A: 'new', B: 'dev' }), page = choices => choices.map(choice => 'Choice: ' + choice).join('\r\n\r\n');
  assert.equal(reading(page(['A', 'A', 'A', 'a', 'A', 'A', 'A', 'B']), key).state, 'met');
  assert.equal(reading(page(['A', 'A', 'A', 'A', 'A', 'A', 'tie', 'B']), key).state, 'missed');
  assert.equal(reading(page(['A']), key).state, 'unclear');
  assert.equal(reading(page(Array(9).fill('A')), key).state, 'unclear');
});

test('worse answers reject the build whatever it saved, and unclear keeps dev', () => {
  const met = name => ({ name, state: 'met' });
  assert.match(decision([met('Equal answers'), met('Fewer tokens')]), /^ADOPT/);
  assert.match(decision([{ name: 'Equal answers', state: 'missed' }, met('Fewer tokens')]), /^REJECT/);
  assert.match(decision([met('Equal answers'), { name: 'Fewer tokens', state: 'unclear' }]), /^CANNOT TELL/);
  assert.match(decision([met('Equal answers'), { name: 'Fewer tokens', state: 'missed' }]), /^KEEP DEV/);
});

test('pack hides the builds, and decide reads saved campaigns through to a verdict', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'judge-')), page = path.join(root, 'read.md');
  t.after(() => fs.rmSync(root, { recursive: true }));
  const location = name => path.join(root, name.replace(/^analysis/, 'campaigns/analysis'));
  const write = (name, value) => {
    fs.mkdirSync(path.dirname(location(name)), { recursive: true });
    fs.writeFileSync(location(name), typeof value === 'string' ? value : JSON.stringify(value));
  };
  const dev = 'c423e6b', next = 'abcdef1';
  const arms = { [dev]: 'c423e6bfdc340fa17f584050b0f4f4b2425f33fe', [next]: next.padEnd(40, '0') };
  const { schedule } = require('../../discern/plan.cjs');
  const tasks = Array.from({ length: 32 }, (_, i) => ({ id: 't' + i, pool: 'practice' }));
  write('index.json', { tasks });
  const rows = [];
  for (const job of schedule(tasks, Object.keys(arms), 2)) {
    const { id, arm, task } = job;
    const run = { ...job, revision: arms[arm], tokens: arm === dev ? 1000 : 700 };
    write(`analysis/${id}/run.json`, run);
    write(`analysis/${id}/grade.json`, { task: run.task, score: 2, answered: true });
    rows.push({ ...run, score: 2, answered: true });
    write(`analysis/${id}/events.jsonl`, JSON.stringify({ type: 'item.completed', item: { type: 'agent_message', text: `Report ${task.slice(1)} from ${arm === dev ? 'left' : 'right'}` } }) + '\n');
  }
  const plan = { arms, mode: 'long', model: rules.model, passes: 2, rows };
  write('analysis/campaign.json', plan);
  write('analysis/result.json', { rows });
  const problems = require('../../discern/tasks.json').nextFinal.problems.slice(-8);
  const jobs = schedule(problems.map(id => ({ id })), Object.keys(arms), 1);
  for (const job of jobs) {
    const { id, arm, task } = job;
    write(`coding/${id}/run.json`, { ...job, revision: arms[arm], model: rules.model, quality: { lines: 100, repeated: 2 } });
    write(`coding/${id}/grade.json`, { valid: true, passed: 9, collected: 10, problem: task, checkpoint: 2, source: '/runs/' + id + '/source' });
    write(`coding/${id}/source/app.py`, arm === dev ? 'def f():\n if a:\n  if b:\n   if c:\n    if d: pass\n' : 'def f():\n return 1\n');
  }
  write('coding/campaign.json', { arms, rows: jobs });
  const judge = (...args) => spawnSync(process.execPath, [path.join(__dirname, 'judge.cjs'), ...args], { encoding: 'utf8' });
  const at = location;
  const pack = () => judge('pack', at('analysis'), dev, next, page);
  assert.equal(pack().stderr, '');
  assert.equal(pack().status, 2);
  const text = fs.readFileSync(page, 'utf8'), key = JSON.parse(fs.readFileSync(page + '.key.json', 'utf8'));
  assert.equal((text.match(/Report \d+ from/g) || []).length, 16);
  assert.equal(key.filter(pair => pair.A === 'new').length, 4);
  let pair = 0;
  fs.writeFileSync(page, text.replace(/^Choice:$/gm, () => 'Choice: ' + (key[pair++].A === 'new' ? 'A' : 'B')));
  const decide = () => judge('decide', at('analysis'), at('coding'), page, dev, next);
  const result = decide();
  assert.match(result.stdout, /ADOPT/, result.stdout + result.stderr);
  const gradeFile = 'coding/' + jobs[0].id + '/grade.json';
  const original = JSON.parse(fs.readFileSync(at(gradeFile)));
  write(gradeFile, { ...original, source: '/runs/' + jobs[1].id + '/source' });
  assert.match(decide().stderr, /Wrong grade/);
  write(gradeFile, original);
  fs.appendFileSync(page, 'Extra report');
  assert.match(decide().stderr, /reading page/);
  write('analysis/result.json', { rows: [...rows, rows[0]] });
  assert.match(decide().stderr, /duplicate/);
  write('analysis/result.json', { rows: rows.slice(1) });
  assert.match(decide().stderr, /Missing receipts/);
  write('analysis/campaign.json', { ...plan, rows: [...rows].reverse() });
  assert.match(decide().stderr, /order/);
  write('analysis/campaign.json', plan);
  rows[0].tokens++;
  write('analysis/result.json', { rows });
  assert.match(decide().stderr, /disagrees/);
  write('analysis/campaign.json', { ...plan, model: 'other' });
  assert.match(decide().stderr, /model/);
});
