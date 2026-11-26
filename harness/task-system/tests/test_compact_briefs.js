'use strict';
// The compact queue brief (Study 5): task.js next --brief says each repeated note once, with every item
// that left it, and keeps the goal, rules, plan, evidence and commands. Each test runs the real CLI on a
// scratch board. controlBrief is the renderer before the change, kept here so the size test fails on it.
// Run: node --test task-system/tests/test_compact_briefs.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { as, ok, git, repo, writeGoal, measured } = require('./queue-fixture.js');
const { items, rows } = require('../queue.js');

const RULES = '- Run evaluate.py with --detail.\n- Commit after each item with git add of named files.\n';
const NOTE = 'Threshold 0.5 stays until the outdoor recordings arrive.';

/** A queue with a ready item R1 and `n` finished items whose notes are given by notes(k). */
function board(t, n, notes, top = 'task_list') {
  const root = repo(t, top === 'task_list' ? undefined : top), dir = path.join(root, top);
  writeGoal(root, top);
  fs.writeFileSync(path.join(dir, 'queue', 'RULES.md'), RULES);
  const lines = [];
  for (let k = 1; k <= n; k++) {
    const id = 'D' + String(k).padStart(2, '0');
    fs.writeFileSync(path.join(dir, 'queue', id + '.md'), '---\nid: ' + id + '\ntitle: Setting ' + k + '\nstatus: done\nverdict: measured\nrank: ' + k + '\nwaits_on: \nadopt_if: \n---\n# Setting ' + k + '\n\n## Goal\n\nMeasure setting ' + k + '.\n\n## Plan\n\n1. Run it.\n');
    lines.push(JSON.stringify({ item: id, task: 'T' + k, title: 'Setting ' + k, verdict: 'measured', summary: 'Setting ' + k + ' measured.', left: notes(k) }));
  }
  fs.writeFileSync(path.join(dir, 'results.jsonl'), lines.join('\n') + (lines.length ? '\n' : ''));
  ok(as(root, 'S', 'queue', 'add', 'Final setting', '--id', 'R1', '--adopt-if', 'error is lower than at threshold 0.5', '--goal', 'Find the lowest error.', '--plan', '1. python evaluate.py --threshold 0.5 2. write it up'));
  return { root, dir, brief: () => ok(as(root, 'W', 'next', 'R1', '--brief')) };
}

/** The brief before the change: one decision line per row (spaces collapsed), longer step text. */
function controlBrief(dir, id) {
  const all = items(dir), item = all.find(i => i.id === id), done = rows(dir);
  const b = path.basename(path.dirname(dir)) === 'docs' ? 'docs/tasks' : 'task_list';
  const part = (name) => (item.text.match(new RegExp('^## ' + name + '\\n\\n([\\s\\S]*?)(?=\\n## |(?![\\s\\S]))', 'm')) || [])[1]?.trim() || '';
  const goal = fs.readFileSync(path.join(dir, 'queue', 'GOAL.md'), 'utf8').replace(/\r\n/g, '\n').replace(/^# .*\n+/, '').trim();
  const decisions = done.filter(r => r.left && !/^none\.?$/i.test(r.left.trim())).reverse().map(r => '- ' + r.item + ' (task ' + r.task + '): ' + r.left.replace(/\s+/g, ' '));
  const task = 'node "$HOME/.claude/task-system/task.js"';
  return [
    'You are doing one queue item in this repository, start to finish, in this one turn. Work in the current folder.',
    '', 'The owner\'s end goal, which this item serves (' + b + '/queue/GOAL.md):', goal,
    '', 'Item ' + item.id + ': ' + item.title, ...(item.adoptIf ? ['Adopt if: ' + item.adoptIf] : []),
    '', 'Goal: ' + part('Goal'), '', 'Plan:', part('Plan'),
    '', 'Standing rules from the owner (' + b + '/queue/RULES.md):', RULES.trim(),
    ...(decisions.length ? ['', 'Decisions and open questions from earlier items, newest first:', ...decisions] : []),
    '', 'Steps:',
    '1. ' + task + ' begin --from ' + item.id + ' --files <the files you will change>',
    '   If begin is refused, correct a command error before retrying. Otherwise stop and report item ' + item.id + ' and the reason to the dispatcher so it can choose the next item.',
    '2. Do the work. Run every command in the foreground: give a long command a Bash timeout of up to 600000 ms, and wait for longer jobs in steps of up to 10 minutes. Never start a background job: you stop when you reply, and nothing would watch it.',
    '3. ' + task + ' finish --checked "<command> -> <result>" --verdict <adopted|not-adopted|measured|inconclusive|failed> --result <results file it wrote> --summary "<two or three plain sentences: what ran, what it found, what changes>" --left "<what is left, or none>" --item ' + item.id,
    '   failed and inconclusive are allowed results; never write numbers you did not measure.',
    '4. Commit your files and the task board files finish names, with git add of named files.',
    '5. Reply in at most five lines: the item and its verdict; the headline numbers; the files changed; any problem; anything the owner must decide.',
  ].join('\n');
}

const bytes = text => Buffer.byteLength(text, 'utf8');

test('the brief names the same item as next, with its goal, rule, commands, predecessor and results path', t => {
  const b = board(t, 0, () => '');
  const { root, dir } = b;
  const out = ok(as(root, 'S', 'begin', '--from', 'R1', '--files', 'a.py'));
  assert.match(out, /Task \d+ begun/);
  ok(as(root, 'S', 'finish', '--checked', 'python evaluate.py -> total_count_error 1', ...measured(root, 'r1.json')));
  git(root, 'add', '-A');
  git(root, 'commit', '-qm', 'r1');
  ok(as(root, 'S', 'queue', 'add', 'Next setting', '--id', 'R2', '--waits-on', 'R1:result', '--adopt-if', 'error below 3', '--goal', 'Use what R1 found.', '--plan', '1. python evaluate.py --threshold 0.6'));
  const text = ok(as(root, 'W', 'next', '--brief'));
  assert.match(ok(as(root, 'W', 'next')), /^Next: R2 /, 'the brief and next choose the same item');
  for (const part of [/^Item R2: Next setting$/m, /^Adopt if: error below 3$/m, /^Goal: Use what R1 found\.$/m, /python evaluate\.py --threshold 0\.6/,
    /## Project goal[\s\S]*## Session target[\s\S]*## Done looks like[\s\S]*## Owner steers/, /Standing rules from the owner \(task_list\/queue\/RULES\.md\):\n- Run evaluate\.py/,
    /Results this item builds on:\n- R1 measured: .*\(results: r1\.json, blob [0-9a-f]{12}\)/, /task\.js" begin --from R2 --files/, /task\.js" finish .*--item R2$/m, /If begin is refused,.*report.*R2.*reason.*dispatcher/, /Full history: task_list\/SESSION\.md\. Every result: task_list\/results\.jsonl\./]) assert.match(text, part);
  // The emitted commands act on the same record: begin the item as printed, then finish it as printed.
  const begin = text.split('\n').find(l => / begin --from /.test(l)).replace(/^\d\. /, '').replace('<the files you will change>', 'a.py').replace('node "$HOME/.claude/task-system/task.js" ', '');
  ok(as(root, 'W', ...begin.split(' ')));
  assert.equal(items(dir).find(i => i.id === 'R2').status, 'taken', 'the printed begin takes R2');
  assert.match(text, /finish --checked "<command> -> <result>" --verdict <adopted\|not-adopted\|measured\|inconclusive\|failed> --result <results file it wrote> --summary "<[^"]*>" --left "<short points separated by ;, or none>" --item R2$/m);
  ok(as(root, 'W', 'finish', '--item', 'R2', '--checked', 'python evaluate.py -> total_count_error 1', ...measured(root, 'r2.json'), '--summary', 'ok'));
  assert.equal(items(dir).find(i => i.id === 'R2').status, 'done', 'the printed finish closes R2');
  assert.equal(items(dir).find(i => i.id === 'R1').status, 'done', 'R1 is unchanged');
});

test('a hundred finished items with the same note say it once, each item named, at least 25% smaller than before', t => {
  const b = board(t, 100, () => NOTE);
  const { root, dir } = b;
  // An older unresolved note, the same note in different spacing, and a multi-line note.
  const extra = [
    { item: 'X1', task: 'T901', title: 'x', verdict: 'measured', summary: 's', left: 'Open: the street recordings may need a second window.' },
    { item: 'X2', task: 'T902', title: 'x', verdict: 'measured', summary: 's', left: 'Threshold 0.5  stays until the outdoor recordings arrive.' },
    { item: 'X3', task: 'T903', title: 'x', verdict: 'measured', summary: 's', left: 'Two decisions:\nthe window stays 5\nthe filter stays median' },
  ];
  fs.appendFileSync(path.join(dir, 'results.jsonl'), extra.map(r => JSON.stringify(r)).join('\n') + '\n');
  const text = b.brief();
  const control = controlBrief(dir, 'R1');
  assert.equal(text.split(NOTE).length - 1, 1, 'the repeated note is printed once');
  for (let k = 1; k <= 100; k++) assert.match(text, new RegExp('D' + String(k).padStart(2, '0') + ' \\(task T' + k + '\\)'));
  assert.match(text, /X1 \(task T901\): Open: the street recordings may need a second window\./);
  assert.match(text, /Threshold 0\.5  stays until the outdoor recordings arrive\./, 'a note with other spacing is not merged');
  assert.match(text, /X3 \(task T903\): Two decisions:\n {2}the window stays 5\n {2}the filter stays median/, 'line breaks are kept');
  assert.match(text, /Full history: task_list\/SESSION\.md\./);
  assert.ok(bytes(text) <= 0.75 * bytes(control), 'compact ' + bytes(text) + ' bytes, control ' + bytes(control));
  assert.ok(bytes(control) > 8000, 'the control renderer is large on this fixture, so the saving is real');
});

test('distinct instructions stay distinct and in order, including a strict old rule and a newer correction', t => {
  const b = board(t, 0, () => '');
  const { root, dir } = b;
  const notes = ['Use threshold 0.5 before U1.', 'Use threshold 0.5 after U1.', 'Threshold 0.7 is banned!', 'Threshold 0.7 is banned.', 'OWNER: threshold 0.6 replaces 0.5 from 14:00.'];
  fs.writeFileSync(path.join(dir, 'results.jsonl'), notes.map((left, k) => JSON.stringify({ item: 'N' + k, task: 'T' + k, title: 'x', verdict: 'measured', summary: 's', left })).join('\n') + '\n');
  const text = b.brief();
  const order = notes.map(n => text.indexOf(n));
  assert.ok(order.every(i => i >= 0), 'every distinct note is printed');
  const newestFirst = [...order].reverse();
  assert.deepEqual([...newestFirst].sort((x, y) => x - y), newestFirst, 'newest first');
});

test('paths follow the board found, with spaces in the path and CRLF files', t => {
  const spaced = path.join(fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'queue-')), 'my board');
  fs.mkdirSync(spaced, { recursive: true });
  const root = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'queue root '));
  t.after(() => { fs.rmSync(root, { recursive: true, force: true }); fs.rmSync(path.dirname(spaced), { recursive: true, force: true }); });
  for (const args of [['init', '-q'], ['config', 'user.name', 'T'], ['config', 'user.email', 't@example.invalid']]) git(root, ...args);
  fs.writeFileSync(path.join(root, 'a.py'), 'x = 1\n');
  fs.mkdirSync(path.join(root, 'docs', 'tasks', 'queue'), { recursive: true });
  writeGoal(root, 'docs/tasks');
  fs.writeFileSync(path.join(root, 'docs', 'tasks', 'queue', 'RULES.md'), RULES.replace(/\n/g, '\r\n'));
  git(root, 'add', '.');
  git(root, 'commit', '-qm', 'base');
  ok(as(root, 'S', 'queue', 'add', 'A', '--id', 'A1', '--goal', 'g', '--plan', '1. run'));
  const text = ok(as(root, 'S', 'next', '--brief'));
  assert.match(text, /docs\/tasks\/queue\/GOAL\.md/);
  assert.match(text, /Full history: docs\/tasks\/SESSION\.md\. Every result: docs\/tasks\/results\.jsonl\./);
  assert.doesNotMatch(text, /task_list/);
  assert.ok(fs.existsSync(path.join(root, 'docs', 'tasks', 'SESSION.md')), 'the named page exists at that path');
  assert.match(text, /- Run evaluate\.py with --detail\.\n- Commit after each item/, 'CRLF rules are read as lines');
});

test('printing a brief changes nothing on the board', t => {
  const b = board(t, 3, () => NOTE);
  const { root, dir } = b;
  ok(as(root, 'S', 'queue', 'add', 'Proposal', '--id', 'P1', '--proposed'));
  const snapshot = () => fs.readdirSync(dir, { recursive: true }).filter(f => fs.statSync(path.join(dir, f)).isFile()).map(f => f + ':' + fs.readFileSync(path.join(dir, f)).toString('hex').length + ':' + fs.readFileSync(path.join(dir, f), 'utf8').slice(-40)).join('|');
  const before = snapshot();
  assert.match(ok(as(root, 'W', 'next', '--brief')), /^No item is ready|^P1|Proposed by another session|Item R1/);
  assert.equal(snapshot(), before, 'no claim, record or page was written');
});

test('a brief carries evidence for a ready dependent and stops for one whose result is not committed', t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'S', 'queue', 'add', 'Base', '--id', 'B1'));
  ok(as(root, 'S', 'queue', 'add', 'Plain', '--id', 'B2', '--waits-on', 'B1'));
  ok(as(root, 'S', 'queue', 'add', 'Evidence', '--id', 'B3', '--waits-on', 'B1:result'));
  ok(as(root, 'S', 'begin', '--from', 'B1', '--files', 'a.py'));
  ok(as(root, 'S', 'finish', '--checked', 'python run.py -> error 2', ...measured(root, 'b1.json'), '--summary', 'B1 ran; error 2.'));
  assert.match(ok(as(root, 'W', 'next', 'B2', '--brief')), /Results this item builds on:\n- B1 measured: B1 ran; error 2\. \(results: b1\.json, blob [0-9a-f]{12}\)/, 'a plain dependency needs no committed file');
  assert.match(as(root, 'W', 'next', 'B3', '--brief').stderr + as(root, 'W', 'next', 'B3', '--brief').stdout, /not committed yet|is not ready/, 'the evidence dependent waits');
  git(root, 'add', '-A');
  git(root, 'commit', '-qm', 'b1');
  assert.match(ok(as(root, 'W', 'next', 'B3', '--brief')), /- B1 measured: B1 ran; error 2\. \(results: b1\.json, blob [0-9a-f]{12}\)/);
});

// Study 5's E10 ran "the adopted settings" with a brief that named only E8, its own dependency, and one lane
// used the mean filter after E7 had adopted the median filter.
test('a brief lists every adopted result in force, newest first, with its rule, finding and evidence', t => {
  const root = repo(t);
  writeGoal(root);
  const add = (id, waits, adoptIf) => ok(as(root, 'S', 'queue', 'add', 'Item ' + id, '--id', id, ...(waits ? ['--waits-on', waits] : []), ...(adoptIf ? ['--adopt-if', adoptIf] : [])));
  add('E1', '', 'window 5 beats window 1');
  add('E7', '', 'median beats mean at window 5');
  add('R1', '', 'threshold 0.45 beats 0.5 with the mean filter');
  add('X1', '', 'window 7 beats window 5');
  add('E8', 'E7');
  add('E10', 'E8');
  const finish = (id, verdict, summary) => {
    ok(as(root, 'S', 'begin', '--from', id, '--files', 'a.py'));
    fs.writeFileSync(path.join(root, id + '.json'), JSON.stringify({ item: id }) + '\n');
    ok(as(root, 'S', 'finish', '--checked', 'python evaluate.py -> error 2', '--verdict', verdict, '--result', id + '.json', '--summary', summary));
  };
  finish('E1', 'adopted', 'E1: window 5 cut the error to 3. Kept.');
  finish('E7', 'adopted', 'E7: the median filter cut the error to 2.');
  finish('R1', 'adopted', 'R1: threshold 0.45 cut the error to 1 with the mean filter.');
  finish('X1', 'not-adopted', 'X1: window 7 changed nothing.');
  finish('E8', 'not-adopted', 'E8: threshold 0.6 was worse.');
  const block = ok(as(root, 'W', 'next', 'E10', '--brief')).split('Decisions in force')[1].split('\n\n')[0];
  assert.match(block, /^, newest first \(every adopted result so far; use the ones that apply to this item's settings\):\n- R1 Item R1\. Adopted under: threshold 0\.45 beats 0\.5 with the mean filter\. Found: R1: threshold 0\.45 cut the error to 1 with the mean filter\. \(results: R1\.json, blob [0-9a-f]{12}\)\n- E7 Item E7\. Adopted under: median beats mean at window 5\. Found: E7: the median filter cut the error to 2\. \(results: E7\.json, blob [0-9a-f]{12}\)\n- E1 Item E1\. Adopted under: window 5 beats window 1\. Found: E1: window 5 cut the error to 3\. \(results: E1\.json, blob [0-9a-f]{12}\)$/);
  assert.doesNotMatch(block, /X1|E8/, 'results not adopted are not in force');
});
