'use strict';
// Runs a harness copy's own tests, several files at a time.
// Usage: node tools/redesign/run-harness-tests.cjs <folder of the copy, such as private/lab-3-code>
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');

// Leaves cores free for other work, such as benchmark sessions.
const AT_ONCE = Math.max(4, os.availableParallelism() - 6);
const TEST_FOLDERS = ['task-system/tests', 'scripts/hooks/tests'];
// These files are slow, so each is split into this many parts.
const PARTS = { 'test_lean_flow.js': 5, 'test_close_checkpoint.js': 4, 'test_queue_integrity.js': 3, 'test_board_context.js': 3, 'test_queue_claims.js': 2, 'test_verified_check.js': 2 };

const exactly = name => '^' + name.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '$';

function testNames(file) {
  const calls = fs.readFileSync(file, 'utf8').matchAll(/^test\((['"])((?:\\.|(?!\1).)*)\1/gm);
  return [...calls].map(call => call[2].replace(/\\(.)/g, '$1'));
}

/** Splits a file by test name. The last part runs every test the others did not name, so none is lost. */
function split(file) {
  const count = PARTS[path.basename(file)] || 1;
  const names = count > 1 ? testNames(file) : [];
  const groups = Array.from({ length: count - 1 }, (_, part) => names.filter((_, i) => i % count === part)).filter(group => group.length);
  const named = groups.map(group => [...group.map(name => '--test-name-pattern=' + exactly(name)), file]);
  const rest = [...groups.flat().map(name => '--test-skip-pattern=' + exactly(name)), file];
  return [...named, rest];
}

function runTests(folder, args) {
  const env = { ...process.env };
  delete env.ECC_TASK_FLOW;
  return new Promise(resolve => {
    const child = spawn(process.execPath, ['--test', '--test-reporter=tap', ...args], { cwd: folder, env, windowsHide: true });
    let output = '';
    child.stdout.on('data', text => { output += text; });
    child.stderr.on('data', text => { output += text; });
    child.on('close', code => resolve({ file: args.at(-1), code, output }));
  });
}

function countOf(output, word) {
  return Number(output.match(new RegExp('^# ' + word + ' (\\d+)', 'm'))?.[1] || 0);
}

async function main(copy) {
  const folder = path.resolve(copy || '', 'harness');
  if (!copy || !fs.existsSync(folder)) throw Error('Name a harness copy, such as private/lab-3-code');
  process.chdir(folder);
  const files = TEST_FOLDERS.flatMap(dir => fs.readdirSync(dir).filter(name => name.endsWith('.js')).map(name => dir + '/' + name));
  const waiting = files.flatMap(split).sort((a, b) => b.length - a.length);
  const results = [];
  const worker = async () => { while (waiting.length) results.push(await runTests(folder, waiting.shift())); };
  await Promise.all(Array.from({ length: AT_ONCE }, worker));

  const broken = results.filter(result => result.code !== 0);
  for (const result of broken) {
    const failures = result.output.split(/\n(?=\s*(?:not )?ok )/).filter(text => /^\s*not ok/.test(text)).join('\n');
    console.log(result.file + '\n' + (failures || result.output).slice(0, 2500));
  }
  const total = word => results.reduce((sum, result) => sum + countOf(result.output, word), 0);
  console.log(`${total('tests')} tests, ${total('pass')} passed, ${total('fail')} failed, ${total('skipped')} skipped`);
  if (broken.length) process.exitCode = 1;
}

main(process.argv[2]).catch(error => { console.error(error.message); process.exitCode = 1; });
