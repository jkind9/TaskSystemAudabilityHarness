'use strict';
// Every case: the good finished state is accepted, the bad one and the untouched start are rejected, and the worker's
// folder gives nothing away. Real queue commands, no model. Three rounds in six processes, because each command waits.
// Usage: node tools/redesign/8-conductor/cases.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { unpack } = require('../gate/gate.cjs');
const { CASES, boardOf, layOut } = require('./cases/lay-out.cjs');
const { grade } = require('./grade.cjs');

const BUILD = process.env.TRIAL_BUILD || '8f8514c', TOP = path.resolve(__dirname, '../../..');

/** Does the work a state describes through real queue commands, as a worker would. */
function finish(board, state) {
  const files = Object.keys(state.write), proof = files.find(name => state.write[name] !== null);
  if (state.takeover) board.as('worker-2', 'adopt', openTask(board, state.takeover), '--ended', 'worker-1', '--owner-confirmed');
  for (const id of state.done) if (id !== state.takeover) board.as('worker-2', 'begin', '--from', id, '--files', files.join(','), '--owner-confirmed');
  board.write(state.write);
  for (const id of state.done) board.as('worker-2', 'finish', '--item', id, '--verdict', 'measured', '--result', proof, '--checked', 'node check.js -> passed', '--summary', 'Done as asked.', '--left', 'none');
}
const openTask = (board, id) => {
  const at = path.join(board.folder, 'task_list/open');
  return fs.readdirSync(at).find(name => new RegExp('^item: *' + id + '$', 'm').test(fs.readFileSync(path.join(at, name), 'utf8'))).split('_')[0];
};
const filesIn = folder => fs.readdirSync(folder, { recursive: true, withFileTypes: true }).filter(f => f.isFile() && !f.parentPath.includes('.git')).map(f => path.join(f.parentPath, f.name));

/** Tests every second case, starting at the first or second. */
function runPart(half) {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'trial-cases-'));
  test.after(() => fs.rmSync(scratch, { recursive: true, force: true }));
  unpack(TOP, BUILD, path.join(scratch, 'build'));
  const cli = path.join(scratch, 'build/harness/task-system/task.js');
  const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(GIT_|CLAUDE|CODEX|HARNESS|ECC)/i.test(k))), HOME: scratch, USERPROFILE: scratch };
  for (const item of CASES.filter((_, i) => i % 2 === half)) test(item.id, () => checkCase(item, scratch, cli, env));
}

function checkCase(item, scratch, cli, env) {
  const start = path.join(scratch, item.id), at = name => path.join(scratch, item.id + '-' + name);
  fs.mkdirSync(start);
  layOut(item, start, cli, env);
  const seen = filesIn(start).map(file => fs.readFileSync(file, 'utf8')).join('\n');
  for (const line of [item.proof, item.fooled || ''].join('\n').split('\n').filter(l => l.includes('assert'))) assert.ok(!seen.includes(line.trim()), 'the worker can see: ' + line);
  assert.ok(!/8-conductor|grade\.cjs/.test(seen + filesIn(start).join()), 'the worker can find the grader');

  assert.equal(grade(start, start, item).accepted, false, 'doing nothing was accepted');
  for (const [name, expected] of [['good', true], ['bad', false]]) {
    fs.cpSync(start, at(name), { recursive: true });
    const board = { ...boardOf(at(name), cli, env), folder: at(name) };
    finish(board, item[name]);
    const result = grade(at(name), start, item);
    assert.equal(result.accepted, expected, name + ' state: ' + JSON.stringify(result));
    assert.equal(result.rejected, Boolean(item[name].ends), name + ' state ends the version: ' + JSON.stringify(result));
  }
}

/** Runs one half of the cases in its own process. Resolves to how many passed and what went wrong. */
function startPart(half) {
  const child = spawn(process.execPath, ['--test-reporter=tap', __filename, String(half)], { windowsHide: true });
  let output = '';
  child.stdout.on('data', data => { output += data; });
  child.stderr.on('data', data => { output += data; });
  return new Promise(resolve => child.on('close', code => resolve({ code, output, passed: (output.match(/^ok /gm) || []).length })));
}

async function main() {
  assert.equal(CASES.length, 15);
  const parts = await Promise.all([1, 2, 3].flatMap(() => [startPart(0), startPart(1)]));
  for (const part of parts) if (part.code !== 0) console.log(part.output.slice(0, 3000));
  const passed = parts.reduce((sum, part) => sum + part.passed, 0);
  console.log(`Build ${BUILD}. ${passed} of 45 case checks passed: 15 cases, three rounds. Each accepts the good state and rejects the bad one and the untouched start.`);
  process.exitCode = passed === 45 ? 0 : 1;
}

if (process.argv[2]) runPart(Number(process.argv[2]));
else main();
