'use strict';
const fs = require('node:fs'), path = require('node:path');
const { execFileSync } = require('node:child_process');
const { access, write } = require('../study-008/queued.cjs');
const { collectEntries, checkSource, killMatrix } = require('../study-008/mutations.cjs');
const { scratch } = require('../study-008/scbench-tools.cjs');
const queue = require('../study-008/queued.json');

function suites(work, study) {
  const out = [];
  for (const id of study.completed) {
    const result = JSON.parse(fs.readFileSync(path.join(work, id + '.json')));
    if (!result.sessions?.worker?.startup?.valid) continue;
    const repo = path.join(work, id, 'repo');
    if (result.condition === 'medium') out.push({ id, task: 'medium', dir: repo });
    if (result.condition === 'queued-edits') for (const [job, task] of Object.entries(queue.jobs)) out.push({ id: id + '/' + job, task, dir: path.join(repo, job) });
  }
  return out;
}

function priorSuites(file, runId) {
  if (!fs.existsSync(file)) return {};
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  return data.run === runId ? data.suites : {};
}

function run(work) {
  const support = access(), tools = support.ready.tools;
  if (process.argv[3] !== '--inside') {
    execFileSync(tools.launcher, ['headless', '', '', __dirname, process.execPath, __filename, work, '--inside'], { stdio: 'inherit', windowsHide: true });
    return;
  }
  if (execFileSync(tools.launcher, ['proof'], { encoding: 'utf8', windowsHide: true }).trim() !== 'non-interactive') throw new Error('Expected offline grader desktop');
  const manifest = JSON.parse(fs.readFileSync(path.join(work, 'progress.json')));
  const dest = fs.mkdtempSync(path.join(scratch, 's9-fault-checks-'));
  fs.writeFileSync(path.join(dest, 'controller-only.txt'), 'private grading marker');
  const tasks = Object.fromEntries(support.load('cases').fixtures().map(f => [f.id, f.testFile]));
  const file = path.join(__dirname, 'test-strength.json');
  const output = { run: manifest.id, suites: priorSuites(file, manifest.id), attempts: {} };
  for (const input of suites(work, manifest)) {
    const suite = collectEntries(input.dir, tasks[input.task]);
    const key = input.task + '/' + suite.digest;
    if (!output.suites[key]) {
      const source = path.resolve(__dirname, '../../experiments', input.task, 'private');
      const variants = fs.readdirSync(path.join(source, 'mutants'), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name).sort();
      const runs = { reference: checkSource(support, tools, dest, suite, path.join(source, 'reference')) };
      for (const v of variants) runs[v] = checkSource(support, tools, dest, suite, path.join(source, 'mutants', v));
      output.suites[key] = { ...killMatrix(runs), runs, entries: suite.entries };
    }
    output.attempts[input.id] = key;
    write(file, output);
  }
  console.log(Object.keys(output.attempts).length + ' submitted suites compared with clean references and seeded defects');
}
module.exports = { priorSuites, suites };
if (require.main === module) run(path.resolve(process.argv[2]));
