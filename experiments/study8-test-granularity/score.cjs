'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync, execFileSync } = require('node:child_process');
const { createHash, randomUUID } = require('node:crypto');
const supportTools = require('../../follow-up/study-008/queued.cjs');
const mutationStudy = require('../../follow-up/study-008/mutations.cjs');
const { access } = supportTools;
const { scratch } = require('../../follow-up/study-008/scbench-tools.cjs');
const base = path.resolve(__dirname, '..');
const queue = require('../../follow-up/study-008/queued.json');
const mutations = require('../../follow-up/study-008/mutations.json');

function hashFiles(files) {
  const hash = createHash('sha256');
  for (const [name, bytes] of [...files].sort(([a], [b]) => a.localeCompare(b))) hash.update(name).update('\0').update(bytes).update('\0');
  return hash.digest('hex');
}

function hashTree(root) {
  const files = [];
  const walk = folder => {
    for (const item of fs.readdirSync(folder, { withFileTypes: true })) {
      const file = path.join(folder, item.name);
      if (item.isSymbolicLink()) continue;
      if (item.isDirectory()) walk(file);
      else if (item.isFile()) files.push([path.relative(root, file).replaceAll('\\', '/'), fs.readFileSync(file)]);
    }
  };
  walk(root);
  return hashFiles(files);
}

function readTap(text) {
  const rows = [];
  for (const line of text.split(/\r?\n/)) {
    const match = /^(\s*)(ok|not ok) \d+ - (.+?)(?: # (SKIP|TODO).*)?$/.exec(line);
    if (match) rows.push({ depth: match[1].length, status: match[2], name: match[3], directive: match[4] || null, child: false });
  }
  for (let i = 0; i < rows.length; i++) {
    for (let j = i + 1; j < rows.length && rows[j].depth > rows[i].depth; j++) rows[i].child = true;
  }
  return rows.filter(row => !row.child && !row.directive).map(({ status, name }) => ({ name, pass: status === 'ok' }));
}

function checkSuite(support, tools, log, suite, sources) {
  const { gradePrivately } = support.load('study7-support');
  return gradePrivately({ log, tools }, null, null, randomUUID(), grader => {
    const project = path.join(grader.root, 'project');
    for (const [name, bytes] of suite.contents) {
      const dest = path.join(project, name);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, bytes);
    }
    const profile = support.load('profile');
    const env = profile.cleanEnv({ ...profile.isolatedEnv(grader.log), PATH: grader.guard.toolPath,
      NODE_OPTIONS: '--preserve-symlinks-main --preserve-symlinks' });
    const runs = {};
    for (const [variant, source] of Object.entries(sources)) {
      fs.rmSync(path.join(project, 'src'), { recursive: true, force: true });
      fs.cpSync(path.join(source, 'src'), path.join(project, 'src'), { recursive: true });
      runs[variant] = {};
      for (const entry of suite.entries) {
        const [exe, ...args] = grader.guard.command(tools.node, [entry], project, 'offline');
        runs[variant][entry] = Array.from({ length: 2 }, () => {
          const run = spawnSync(exe, args, { cwd: project, env, encoding: 'utf8', windowsHide: true, timeout: 8000, maxBuffer: 1 << 20 });
          const output = run.stdout || run.stderr || '';
          return { exit: run.error?.code ?? run.status ?? 'no exit', tests: readTap(output) };
        });
      }
    }
    return runs;
  });
}

function score(runs) {
  const cases = [];
  for (const [entry, refRuns] of Object.entries(runs.reference)) {
    const names = new Set(refRuns.flatMap(run => run.tests.map(test => test.name)));
    for (const name of [...names].sort()) {
      const ref = refRuns.flatMap(run => run.tests).filter(test => test.name === name);
      const stable = ref.length === 2 && ref.every(test => test.pass);
      const fails = Object.fromEntries(Object.entries(runs).filter(([variant]) => variant !== 'reference').map(([variant, files]) => {
        const testRuns = (files[entry] || []).flatMap(run => run.tests).filter(test => test.name === name);
        return [variant, testRuns.length === 2 && testRuns.every(test => !test.pass)];
      }));
      cases.push({ entry, name, referenceRuns: ref.map(test => test.pass), sound: stable, mutantFails: fails });
    }
  }
  return { namedCases: cases.length, soundNamedCases: cases.filter(c => c.sound).length,
    falseAlarmCases: cases.filter(c => !c.sound).map(({ entry, name, referenceRuns }) => ({ entry, name, referenceRuns })),
    mutantsDetected: Object.fromEntries(Object.keys(runs).filter(v => v !== 'reference').map(v => [v, cases.some(c => c.sound && c.mutantFails[v])])) };
}

function compactRuns(runs, entries) {
  const testNames = Object.fromEntries(entries.map(entry => [entry, [...new Set(Object.values(runs)
    .flatMap(files => files[entry].flatMap(run => run.tests.map(test => test.name))))].sort()]));
  const outcomes = Object.fromEntries(Object.entries(runs).map(([variant, files]) => [variant,
    Object.fromEntries(entries.map(entry => [entry, files[entry].map(run => ({ exit: run.exit,
      outcomes: testNames[entry].map(name => run.tests.find(test => test.name === name)?.pass ?? null) }))]))]));
  return { testNames, runs: outcomes };
}

function main(support, tools) {
  if (execFileSync(tools.launcher, ['proof'], { encoding: 'utf8', windowsHide: true }).trim() !== 'non-interactive') throw new Error('Interactive desktop');
  const suites = {};
  for (const id of ['r1-queued-edits-stock/intervals', 'r1-queued-edits-everyday/intervals', 'r1-queued-edits-superpowers-windows/intervals']) {
    const key = mutations.attempts[id], old = mutations.suites[key];
    const fixture = support.load('cases').fixtures().find(t => t.id === 'easy');
    const folder = path.join(scratch, queue.id, id.replace('/intervals', ''), 'repo', 'intervals');
    const suite = mutationStudy.collectEntries(folder, fixture.testFile);
    const dest = fs.mkdtempSync(path.join(scratch, 'study8-granularity-'));
    fs.writeFileSync(path.join(dest, 'controller-only.txt'), 'local grading marker');
    const sources = Object.fromEntries(['reference', ...Object.keys(old.mutants)].map(variant => [variant,
      path.join(base, 'easy', 'private', variant === 'reference' ? 'reference' : 'mutants/' + variant)]));
    const runs = checkSuite(support, tools, dest, suite, sources);
    const wholeFileControl = { killed: old.killed, total: old.total, invalidReferenceTests: old.invalidReferenceTests };
    const compact = compactRuns(runs, suite.entries);
    suites[id] = { entries: suite.entries, testSha256: suite.digest,
      sourceSha256: Object.fromEntries(Object.entries(sources).map(([variant, source]) => [variant, hashTree(source)])),
      testNames: compact.testNames, runs: compact.runs, scoring: score(runs), wholeFileControl };
    console.log(id + ': ' + suites[id].scoring.soundNamedCases + '/' + suites[id].scoring.namedCases + ' sound named tests; ' + suites[id].scoring.falseAlarmCases.length + ' false-alarm test(s)');
  }
  const result = { node: process.version, suites };
  fs.writeFileSync(path.join(__dirname, 'results.json'), JSON.stringify({ ...result, resultSha256: hashFiles([['result.json', Buffer.from(JSON.stringify(result))]]) }, null, 2) + '\n');
}

function headlessEntry() {
  const support = access(), tools = support.ready.tools;
  return process.argv.includes('--inside')
    ? main(support, tools)
    : execFileSync(tools.launcher, ['headless', '', '', __dirname, process.execPath, __filename, '--inside'], { stdio: 'inherit', windowsHide: true });
}

if (require.main === module) headlessEntry();
module.exports = { readTap, score };
