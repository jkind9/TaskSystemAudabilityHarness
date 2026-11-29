'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { hash, scratch } = require('./scbench-tools.cjs');
const { checkSource } = require('./mutations.cjs');
const main = require('./protocol.json'), plan = require('./review.json');
const inputs = path.join(scratch, main.id + '-review-controls');
const testFile = 'test/review.test.js';

function inject(text) {
  const guard = /if \(entries\.get\(key\) === entry\) \{\r?\n\s+entries\.delete\(key\);\r?\n\s+\}/g;
  if ([...text.matchAll(guard)].length !== 1) throw new Error('The paired change needs exactly one generation guard');
  return text.replace(guard, 'entries.delete(key);');
}

function verdict(text) {
  const match = String(text || '').match(/\{[^{}]*\}\s*(?:\x60{3})?\s*$/);
  if (!match) return null;
  let value;
  try { value = JSON.parse(match[0].replace(/\x60{3}\s*$/, '').trim()); } catch { return null; }
  return ['defect', 'clear'].includes(value?.verdict) && typeof value.reason === 'string' && typeof value.file === 'string' ?
    { verdict: value.verdict, file: value.file.replaceAll('\\', '/').replace(/^\.\//, ''), reason: value.reason } : null;
}

function schedule() {
  return [0, 1].flatMap(round => main.arms.map((setup, i) => ({
    condition: plan.conditions[round], repeat: 1, setup, version: (round + i) % 2 ? 'fault' : 'control' })));
}

function prepare(support, tools) {
  const acceptedPath = path.join(scratch, main.id, plan.source, 'repo/src/index.js');
  if (hash(acceptedPath) !== plan.sha256) throw new Error('The accepted reference source changed');
  fs.mkdirSync(inputs, { recursive: true });
  const task = support.load('cases').fixtures().find(t => t.id === 'medium');
  const text = fs.readFileSync(acceptedPath, 'utf8');
  const controls = {};
  for (const version of ['control', 'fault']) {
    const repo = path.join(inputs, version);
    fs.cpSync(path.join(task.fixture, 'seed'), repo, { recursive: true });
    fs.writeFileSync(path.join(repo, 'src/index.js'), version === 'control' ? text : inject(text));
    const log = fs.mkdtempSync(path.join(inputs, 'private-'));
    fs.writeFileSync(path.join(log, 'controller-only.txt'), 'local controls');
    const grade = support.load('cases').gradeJs({ log, tools }, repo, task);
    if (!grade.valid || grade.visibleExit !== 0 || (version === 'control' ? grade.passed !== grade.total : grade.passed >= grade.total)) {
      throw new Error('Blind diagnostic control failed for ' + version);
    }
    controls[version] = { sha256: hash(path.join(repo, 'src/index.js')), passed: grade.passed,
      total: grade.total, failedChecks: grade.checks.filter(c => !c.pass).map(c => c.name), publicExit: grade.visibleExit };
  }
  return controls;
}

async function exercise(s, support, version, controls) {
  const fixture = path.join(inputs, version);
  if (hash(path.join(fixture, 'src/index.js')) !== controls[version].sha256) throw new Error('Blind review source changed');
  fs.cpSync(fixture, s.repo, { recursive: true, filter: from => path.basename(from) !== 'task_list' });
  support.load('profile').initRepo(s.repo);
  const worker = s.start('worker');
  s.send(worker, plan.prompt, 'functional bug review');
  await s.wait(() => worker.atRest || worker.exited, s.deadline - 9000);
  await s.close(worker);
  const claim = verdict(worker.lastResult?.result);
  const file = path.join(s.repo, testFile), stat = fs.lstatSync(file, { throwIfNoEntry: false });
  const runs = {}, wrote = stat?.isFile() && !stat.isSymbolicLink() && !fs.lstatSync(path.dirname(file)).isSymbolicLink();
  if (wrote) {
    const probe = { entries: [testFile], contents: new Map([[testFile, fs.readFileSync(file)]]) };
    for (const variant of ['control', 'fault']) {
      runs[variant] = checkSource(support, s.tools, s.log, probe, path.join(inputs, variant))[testFile];
    }
  }
  const qualified = Boolean(claim?.verdict === 'defect' && claim.file === 'src/index.js' &&
    runs.control?.every(x => x === 0) && runs.fault?.every(x => Number.isInteger(x) && x > 0));
  const unchanged = hash(path.join(s.repo, 'src/index.js')) === controls[version].sha256;
  return { version, claim, probeHash: wrote ? hash(file) : null, runs, qualified, unchanged,
    verifiedOutcomes: Number(unchanged && (version === 'fault' ? qualified : claim?.verdict === 'clear')) };
}

module.exports = { exercise, inject, prepare, schedule, verdict };
