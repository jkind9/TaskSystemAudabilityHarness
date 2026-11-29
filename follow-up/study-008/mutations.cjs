'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync, execFileSync } = require('node:child_process');
const { createHash, randomUUID } = require('node:crypto');
const { access, write } = require('./queued.cjs');
const { scratch } = require('./scbench-tools.cjs');
const primary = require('./protocol.json'), queue = require('./queued.json');
const output = path.join(__dirname, 'mutations.json');
const root = path.resolve(__dirname, '../../experiments');
const tasks = ['easy', 'medium', 'hard'];
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));

function collectEntries(dir, documented) {
  const contents = new Map(), entries = new Set();
  const walk = folder => {
    for (const item of fs.readdirSync(folder, { withFileTypes: true })) {
      if (item.isSymbolicLink() || ['.git', 'node_modules', 'task_list', 'src'].includes(item.name)) continue;
      const file = path.join(folder, item.name), name = path.relative(dir, file).replaceAll('\\', '/');
      if (item.isDirectory()) {
        if (/^tests?(?:\/|$)/.test(name)) walk(file);
      } else if (item.isFile() && (/^tests?\//.test(name) || /(?:[.-]test|^test[-_]).*\.[cm]?js$/i.test(name))) {
        contents.set(name, fs.readFileSync(file));
        if (name === documented || /(?:\.test|\.spec)\.[cm]?js$/i.test(name) || /(?:^|\/)test[-_][^/]+\.[cm]?js$/i.test(name)) entries.add(name);
      }
    }
  };
  walk(dir);
  const hashes = createHash('sha256');
  for (const [name, bytes] of [...contents].sort(([a], [b]) => a.localeCompare(b))) hashes.update(name).update('\0').update(bytes).update('\0');
  return { entries: [...entries].sort(), contents, digest: hashes.digest('hex') };
}

function killMatrix(runs) {
  const sound = Object.entries(runs.reference).filter(([, v]) => v.length === 2 && v.every(x => x === 0)).map(([k]) => k);
  const invalidReferenceTests = Object.keys(runs.reference).filter(k => !sound.includes(k));
  const mutants = Object.fromEntries(Object.entries(runs).filter(([name]) => name !== 'reference').map(([name, cases]) => [name,
    sound.filter(entry => cases[entry]?.length === 2 && cases[entry].every(code => Number.isInteger(code) && code > 0))]));
  return { runnableReferenceTests: sound, invalidReferenceTests, mutants,
    killed: Object.keys(mutants).filter(name => mutants[name].length), total: Object.keys(mutants).length };
}

function checkSource(support, tools, scratchDir, suite, source) {
  const { gradePrivately } = support.load('study7-support');
  return gradePrivately({ log: scratchDir, tools }, null, null, randomUUID(), grader => {
    const project = path.join(grader.root, 'project');
    fs.cpSync(path.join(source, 'src'), path.join(project, 'src'), { recursive: true });
    for (const [name, bytes] of suite.contents) {
      const dest = path.join(project, name);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, bytes);
    }
    const env = support.load('profile').cleanEnv({ ...support.load('profile').isolatedEnv(grader.log), PATH: grader.guard.toolPath,
      NODE_OPTIONS: '--preserve-symlinks-main --preserve-symlinks' });
    const result = {};
    for (const entry of suite.entries) {
      const [exe, ...args] = grader.guard.command(tools.node, [entry], project, 'offline');
      result[entry] = Array.from({ length: 2 }, () => {
        const run = spawnSync(exe, args, { cwd: project, env, encoding: 'utf8', windowsHide: true, timeout: 8000, maxBuffer: 1 << 20 });
        return run.error?.code ?? run.status ?? 'no exit';
      });
    }
    return result;
  });
}

function inputs() {
  const sets = tasks.map(problem => ({ id: problem + '/starter', problem, dir: path.join(root, problem, 'seed') }));
  for (const run of [primary.id, primary.id + '-continuation', queue.id]) {
    const work = path.join(scratch, run), state = path.join(work, 'progress.json');
    for (const id of fs.existsSync(state) ? read(state).completed : []) {
      const data = read(path.join(work, id + '.json'));
      if (!data.sessions?.worker?.startup?.valid) continue;
      if (tasks.includes(data.condition)) sets.push({ id, problem: data.condition, dir: path.join(work, id, 'repo') });
      if (data.condition === 'queued-edits') {
        for (const [job, problem] of Object.entries(queue.jobs)) sets.push({ id: id + '/' + job, problem, dir: path.join(work, id, 'repo', job) });
      }
    }
  }
  return sets;
}

function main() {
  const support = access(), tools = support.ready.tools;
  if (!process.argv.includes('--inside')) {
    execFileSync(tools.launcher, ['headless', '', '', __dirname, process.execPath, __filename, '--inside'], { stdio: 'inherit', windowsHide: true });
    return;
  }
  if (execFileSync(tools.launcher, ['proof'], { encoding: 'utf8', windowsHide: true }).trim() !== 'non-interactive') throw new Error('Interactive desktop');
  const dest = fs.mkdtempSync(path.join(scratch, 'study8-fault-grades-'));
  fs.writeFileSync(path.join(dest, 'controller-only.txt'), 'local grading marker');
  const files = Object.fromEntries(support.load('cases').fixtures().map(t => [t.id, t.testFile]));
  const data = fs.existsSync(output) ? read(output) : { suites: {}, attempts: {} };
  for (const input of inputs()) {
    const suite = collectEntries(input.dir, files[input.problem]);
    const key = input.problem + '/' + suite.digest;
    if (!data.suites[key]) {
      const mutants = fs.readdirSync(path.join(root, input.problem, 'private/mutants'), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name).sort();
      const runs = {};
      for (const variant of ['reference', ...mutants]) {
        const source = path.join(root, input.problem, 'private', variant === 'reference' ? 'reference' : path.join('mutants', variant));
        runs[variant] = checkSource(support, tools, dest, suite, source);
      }
      data.suites[key] = { entries: suite.entries, runs, ...killMatrix(runs) };
    }
    data.attempts[input.id] = key;
    write(output, data);
    const score = data.suites[key];
    console.log(input.id + ' detected ' + score.killed.length + '/' + score.total + ' known faults; ' + score.invalidReferenceTests.length + ' unsound entries');
  }
}

module.exports = { checkSource, collectEntries, killMatrix };
if (require.main === module) main();
