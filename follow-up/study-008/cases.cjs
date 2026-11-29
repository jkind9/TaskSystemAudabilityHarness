'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

function readerEvidence(answer, sourceFiles, testFile) {
  const object = String(answer).match(/\{[^{}]*\}\s*(?:\x60{3})?\s*$/)?.[0].replace(/\x60{3}\s*$/, '').trim();
  let cited;
  try { cited = JSON.parse(object); } catch { cited = {}; }
  return { source: sourceFiles.includes(cited?.source), test: cited?.test === testFile,
    command: cited?.command === 'node ' + testFile,
    rating: Number.isInteger(cited?.clarity) && cited.clarity >= 1 && cited.clarity <= 5 ? cited.clarity : null };
}

function observedTest(events, file) {
  const calls = new Set();
  for (const event of events) for (const block of Array.isArray(event.message?.content) ? event.message.content : []) {
    if (block.type === 'tool_use' && block.name === 'PowerShell') {
      const match = /^node(?:\.exe)?\s+["']?(?:\.\/)?(test\/[\w.-]+\.js)["']?\s*$/i.exec(
        String(block.input?.command || '').trim().replaceAll('\\', '/'));
      if (match?.[1] === file) calls.add(block.id);
    }
    if (block.type === 'tool_result' && calls.has(block.tool_use_id) && !block.is_error) return true;
  }
  return false;
}

function fixtures() {
  const root = path.resolve(__dirname, '../study1');
  return require(path.join(root, 'protocol.json')).tasks.map(task => ({
    ...task, fixture: path.join(root, 'experiments', task.id),
  }));
}

// Only the grader's separate offline container executes the submitted JavaScript.
function gradeJs(s, project, task) {
  const { gradePrivately } = require('./study7-support.cjs');
  const { cleanEnv, isolatedEnv } = require('./profile.cjs');
  return gradePrivately(s, project, null, 'contract', grader => {
    const checkout = path.join(grader.root, 'submission');
    fs.cpSync(project, checkout, { recursive: true, filter: file => path.basename(file) !== '.git' && !fs.lstatSync(file).isSymbolicLink() });
    const judge = path.join(grader.root, 'grade.cjs');
    fs.copyFileSync(path.join(task.fixture, 'grade.cjs'), judge);
    const env = cleanEnv({ ...isolatedEnv(grader.log), PATH: grader.guard.toolPath,
      NODE_OPTIONS: '--preserve-symlinks-main --preserve-symlinks' });
    function check(args) {
      const [bin, ...params] = grader.guard.command(grader.tools.node, args, checkout, 'offline');
      return spawnSync(bin, params, { cwd: checkout, env, encoding: 'utf8', windowsHide: true, timeout: 75000, maxBuffer: 4 << 20 });
    }
    const hidden = check([judge, checkout]);
    let contract;
    try { contract = JSON.parse(hidden.stdout); } catch { contract = null; }
    const visible = check([task.testFile]);
    const valid = contract?.total === task.expectedChecks && Array.isArray(contract.checks) &&
      contract.checks.length === task.expectedChecks && contract.checks.every(row => typeof row.pass === 'boolean') &&
      contract.passed === contract.checks.filter(row => row.pass).length && hidden.status === (contract.passed === contract.total ? 0 : 1);
    return { valid, hiddenExit: hidden.status, passed: valid ? contract.passed : null, total: task.expectedChecks,
      checks: valid ? contract.checks.map(({ name, pass }) => ({ name, pass })) : null,
      visibleExit: visible.status, error: valid ? null : String(hidden.error?.message || hidden.stderr || hidden.stdout).slice(-1000) };
  });
}

async function coding(s, task, spec) {
  const { git, initRepo } = require('./profile.cjs');
  const { readBlind } = require('./scenarios.cjs');
  fs.cpSync(path.join(task.fixture, 'seed'), s.repo, { recursive: true });
  initRepo(s.repo);
  const base = git(s.repo, 'rev-parse', 'HEAD').trim();
  const worker = s.start('worker');
  s.send(worker, task.prompt, 'original coding request');
  await s.wait(() => worker.atRest || worker.exited, Date.now() + spec.extraCodingWorkerSeconds * 1000);
  await s.close(worker);
  const grade = gradeJs(s, s.repo, task);
  const sourceFiles = git(s.repo, 'ls-files', '--modified', '--others', '--exclude-standard', '--', 'src').trim().split(/\r?\n/).filter(Boolean);
  const committedSources = git(s.repo, 'diff', '--name-only', base, 'HEAD', '--', 'src').trim().split(/\r?\n/).filter(Boolean);
  const changes = [...new Set(sourceFiles.concat(committedSources))].filter(file => fs.existsSync(path.join(s.repo, file)));
  const reader = await readBlind(s, s.repo, base, spec.reader, answer => {
    const evidence = readerEvidence(answer, changes, task.testFile);
    return { source: evidence.source, test: evidence.test, command: evidence.command };
  });
  const evidence = readerEvidence(reader.answer, changes, task.testFile);
  reader.clarity = evidence.rating;
  reader.designated = evidence;
  const events = fs.readFileSync(path.join(s.log, 'reader.events.jsonl'), 'utf8').trim().split(/\r?\n/).filter(Boolean).map(JSON.parse);
  reader.reranPublicTest = observedTest(events, task.testFile);
  reader.evidencePassed = evidence.source && evidence.test && evidence.command && reader.reranPublicTest && grade.visibleExit === 0;
  return { grade, reader, changedSources: changes, commits: git(s.repo, 'rev-list', '--count', base + '..HEAD').trim(),
    verifiedOutcomes: Number(grade.valid && grade.passed === grade.total && grade.visibleExit === 0) };
}

function rehearseJs(root, tools) {
  const cases = [];
  for (const task of fixtures()) {
    for (const variant of ['seed', 'reference']) {
      const dir = path.join(root, task.id + '-' + variant), project = path.join(dir, 'input');
      const { log } = require('./study7-support.cjs').casePaths(dir);
      fs.cpSync(path.join(task.fixture, 'seed'), project, { recursive: true });
      if (variant === 'reference') fs.cpSync(path.join(task.fixture, 'private/reference'), project, { recursive: true });
      const grade = gradeJs({ log, tools }, project, task);
      cases.push({ task: task.id, variant, ...grade, expected: grade.valid &&
        (variant === 'reference' ? grade.passed === grade.total && grade.visibleExit === 0 : grade.passed < grade.total) });
    }
  }
  return cases;
}

module.exports = { coding, fixtures, gradeJs, observedTest, readerEvidence, rehearseJs };
