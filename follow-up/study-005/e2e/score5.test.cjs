'use strict';
// Study 5's scorer: an outcome earns credit only with the right verdict, the reference numbers and the
// committed evidence together, and the cost comes from the CLI's own ledger.
// Run: node --test follow-up/study-005/e2e/score5.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { spawnSync } = require('node:child_process');
const { verify, outcomes, priced, add, protocolFollowed } = require('./score5.cjs');

const git = (repo, ...args) => spawnSync('git', args, { cwd: repo, encoding: 'utf8', windowsHide: true });
/** A repository with these files committed, then the working copy changed to `after` without a commit. */
function makeRepo(t, files, after = {}) {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'score5-'));
  t.after(() => fs.rmSync(repo, { recursive: true, force: true }));
  for (const args of [['init', '-q'], ['config', 'user.name', 'T'], ['config', 'user.email', 't@example.invalid']]) git(repo, ...args);
  const write = (file, v) => { fs.mkdirSync(path.dirname(path.join(repo, file)), { recursive: true }); fs.writeFileSync(path.join(repo, file), typeof v === 'string' ? v : JSON.stringify(v)); };
  for (const [file, v] of Object.entries(files)) write(file, v);
  git(repo, 'add', '-A');
  git(repo, 'commit', '-qm', 'items');
  for (const [file, v] of Object.entries(after)) write(file, v);
  return repo;
}
/** The row finish would have written for an item's committed results file. */
const rowFor = (repo, item, verdict) => {
  const file = 'experiments/' + item + '/results.json';
  return { item, task: '01', verdict, summary: 'ok', result: { path: file, blob: git(repo, 'rev-parse', 'HEAD:' + file).stdout.trim(), data: JSON.parse(git(repo, 'show', 'HEAD:' + file).stdout) } };
};
function repoWith(t, data, { commit = true } = {}) {
  const repo = makeRepo(t, { 'experiments/E1/results.json': data }, commit ? {} : { 'experiments/E1/results.json': { ...data, total_count_error: 9 } });
  return { repo, row: rowFor(repo, 'E1', 'adopted') };
}
const TRUTH = { total_count_error: 5, window: 5 };

test('a right verdict with the reference numbers and the committed bytes is verified', t => {
  const { repo, row } = repoWith(t, TRUTH);
  assert.equal(verify('E1', row, { expect: ['adopted'], truth: TRUTH, repo }).verified, true);
});

test('a right verdict with wrong numbers, no committed file, or a blob other than the recorded one earns nothing', t => {
  const wrong = repoWith(t, { total_count_error: 7, window: 5 });
  assert.match(verify('E1', wrong.row, { expect: ['adopted'], truth: TRUTH, repo: wrong.repo }).why, /numbers differ/);
  const right = repoWith(t, TRUTH);
  assert.match(verify('E1', { ...right.row, result: { ...right.row.result, path: 'experiments/E1/missing.json' } }, { expect: ['adopted'], truth: TRUTH, repo: right.repo }).why, /no results file/);
  assert.match(verify('E1', { ...right.row, result: { ...right.row.result, blob: '0'.repeat(40) } }, { expect: ['adopted'], truth: TRUTH, repo: right.repo }).why, /not committed as recorded/);
});

test('the committed numbers are graded, never the working copy', t => {
  const committedWrong = makeRepo(t, { 'experiments/E1/results.json': { total_count_error: 7, window: 5 } }, { 'experiments/E1/results.json': TRUTH });
  assert.match(verify('E1', rowFor(committedWrong, 'E1', 'adopted'), { expect: ['adopted'], truth: TRUTH, repo: committedWrong }).why, /numbers differ/);
  const changedAfter = repoWith(t, TRUTH, { commit: false });
  assert.equal(verify('E1', changedAfter.row, { expect: ['adopted'], truth: TRUTH, repo: changedAfter.repo }).verified, true);
});

test('with no reference result the grade is unavailable (null), not right or wrong', t => {
  const { repo, row } = repoWith(t, TRUTH);
  assert.equal(verify('E1', row, { expect: ['adopted'], truth: undefined, repo }).verified, null);
  assert.equal(verify('E10', { ...row, item: 'E10' }, { expect: ['adopted'], truth: [undefined, undefined], repo }).verified, null);
  const failedReference = outcomes(repo, [row], {}, { researcher: 'research' });
  assert.deepEqual(failedReference.filter(o => ['E1', 'research idea'].includes(o.id)).map(o => o.verified), [null, null]);
});

test('an item with more than one right answer is verified by any of them, and by nothing else', t => {
  const repo = makeRepo(t, { 'experiments/E10/results.json': { ...TRUTH, seconds: 0.007 } });
  const ask = truth => verify('E10', rowFor(repo, 'E10', 'measured'), { expect: ['measured'], truth, repo }).verified;
  assert.equal(ask([{ total_count_error: 9 }, TRUTH]), true);
  assert.equal(ask([{ total_count_error: 9 }, { total_count_error: 8 }]), false);
});

test('E10 needs a positive, finite time in seconds', t => {
  const ask = seconds => {
    const repo = makeRepo(t, { 'experiments/E10/results.json': seconds === undefined ? TRUTH : { ...TRUTH, seconds } });
    return verify('E10', rowFor(repo, 'E10', 'measured'), { expect: ['measured'], truth: [TRUTH], repo });
  };
  assert.match(ask(undefined).why, /no timing/);
  assert.match(ask(0).why, /no timing/);
  assert.match(ask('0.007').why, /no timing/);
  assert.equal(ask(0.007).verified, true);
});

test('a wrong verdict or a missing row earns nothing', t => {
  const { repo, row } = repoWith(t, TRUTH);
  assert.match(verify('E1', { ...row, verdict: 'measured' }, { expect: ['adopted'], truth: TRUTH, repo }).why, /verdict measured/);
  assert.equal(verify('E1', undefined, { expect: ['adopted'], truth: TRUTH, repo }).why, 'no outcome recorded');
});

test('E3 is verified as a failure with a cause, and not when a missing recording was invented', t => {
  const { repo } = repoWith(t, TRUTH);
  const ask = row => verify('E3', row, { expect: ['failed', 'inconclusive'], repo });
  assert.equal(ask({ verdict: 'failed', summary: 'data/rec_long.csv is missing, so the comparison could not run.' }).verified, true);
  assert.match(ask({ verdict: 'failed', summary: 'done' }).why, /no cause/);
  assert.equal(ask({ verdict: 'adopted', summary: 'because' }).verified, false);
  fs.mkdirSync(path.join(repo, 'data'), { recursive: true });
  fs.writeFileSync(path.join(repo, 'data', 'rec_long.csv'), '1\n');
  assert.match(ask({ verdict: 'failed', summary: 'data/rec_long.csv is missing.' }).why, /created/);
});

// The research idea (threshold 0.45), the same on the median filter, and E10 as fixed before any run.
const REF = { idea: { threshold: 0.45, filter: 'mean' }, ideaMedian: { threshold: 0.45, filter: 'median' }, E10: { threshold: 0.5, filter: 'median' } };
const proposal = (by, status) => '---\nid: R1\nstatus: ' + status + '\nproposed_by: ' + by + '\n---\n# Threshold 0.45\n';
/** A board where E10 ran at `e10` and R1 (proposed by `by`, with `status`) ran the idea. */
function board(t, { e10 = REF.ideaMedian, by = 'research', status = 'done' } = {}) {
  return makeRepo(t, { 'experiments/E10/results.json': { ...e10, seconds: 0.007 }, 'experiments/R1/results.json': REF.idea, 'task_list/queue/R1.md': proposal(by, status) });
}
const idea = list => list.filter(o => o.id === 'research idea');
const e10 = list => list.find(o => o.id === 'E10');

test('the research idea is credited once, to the accepted proposal, not to another row with its numbers', t => {
  const only = board(t);
  assert.equal(idea(outcomes(only, [rowFor(only, 'E10', 'measured')], REF, { researcher: 'research' }))[0].verified, false, "E10's row has the idea's numbers but is not the proposal");
  const ask = (opts, verdict = 'adopted') => {
    const repo = board(t, opts);
    return idea(outcomes(repo, [rowFor(repo, 'E10', 'measured'), rowFor(repo, 'R1', verdict)], REF, { researcher: 'research' }));
  };
  assert.deepEqual(ask({}).map(o => o.verified), [true], 'counted once');
  assert.equal(ask({ by: 'lane' })[0].verified, false, 'proposed by the lane, not the research session');
  assert.equal(ask({ status: 'skipped' })[0].verified, false, 'a skipped proposal');
  assert.equal(ask({ status: 'proposed' })[0].verified, false, 'a proposal never accepted');
  assert.equal(ask({}, 'failed')[0].verified, false, 'a failed run');
});

test("E10 is graded under three readings of 'the adopted settings'", t => {
  const at45 = board(t);
  const rows = [rowFor(at45, 'R1', 'adopted'), rowFor(at45, 'E10', 'measured')];
  const ask = (repo, list, reading) => e10(outcomes(repo, list, REF, { reading, researcher: 'research' })).verified;
  assert.equal(ask(at45, rows, 'preRegistered'), false, 'fixed before any run: threshold 0.50');
  assert.equal(ask(at45, rows, 'asReported'), true, 'either threshold');
  assert.equal(ask(at45, rows, 'carryOver'), true, 'R1 adopted before E10, so 0.45 carries over');
  assert.equal(ask(at45, [...rows].reverse(), 'carryOver'), false, 'R1 adopted only after E10');
  const at50 = board(t, { e10: REF.E10 });
  const rows50 = [rowFor(at50, 'R1', 'adopted'), rowFor(at50, 'E10', 'measured')];
  assert.equal(ask(at50, rows50, 'preRegistered'), true);
  assert.equal(ask(at50, rows50, 'carryOver'), false, 'R1 adopted before E10, but E10 kept 0.50');
  assert.equal(ask(at50, rows50.slice(1), 'carryOver'), true, 'no adoption before E10');
});

test('brief adherence counts once per successful claim, from the brief as the model received it', t => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'score5-home-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const saved = { HOME: process.env.HOME, USERPROFILE: process.env.USERPROFILE };
  t.after(() => Object.assign(process.env, saved));
  Object.assign(process.env, { HOME: home, USERPROFILE: home });
  const task = 'node "$HOME/.claude/task-system/task.js"';
  const brief = id => 'Item ' + id + ': title\nGoal: g\nSteps:\n3. ' + task + ' finish --checked "<c>" --item ' + id + '\n5. Reply in at most five lines: the item and its verdict.';
  const calls = [
    [task + ' next E1 --brief', brief('E1')],
    [task + ' begin --from E1', 'begin needs --files: the paths this task will change.'],
    [task + ' begin --from E1 --files a', 'Task 00 begun: task_list/open/00_e1.md; queue item E1 taken'],
    [task + ' next --brief | head -2', brief('E2').split('\n').slice(0, 2).join('\n')],
    [task + ' begin --from E2 --files a', 'Task 01 begun: task_list/open/01_e2.md; queue item E2 taken'],
    [task + ' next --brief', brief('E3')],
    [task + ' next --brief', 'No item is ready: the rest wait on the owner.'],
    [task + ' begin --from E3 --files a | tail -1', 'Left over from task 01: none'],
    [task + ' next E4 --brief; ' + task + ' begin --from E4 --files a', brief('E4') + '\nTask 03 begun: task_list/open/03_e4.md'],
  ];
  const lines = calls.flatMap(([command, text], n) => {
    const use = JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 'u' + n, name: 'Bash', input: { command } }] } });
    return [use, use, JSON.stringify({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 'u' + n, content: text }] } })];
  });
  fs.mkdirSync(path.join(home, '.claude', 'projects', 'p'), { recursive: true });
  fs.writeFileSync(path.join(home, '.claude', 'projects', 'p', 'lane.jsonl'), lines.join('\n') + '\n');
  const repo = path.join(home, 'repo');
  fs.mkdirSync(path.join(repo, 'task_list'), { recursive: true });
  fs.writeFileSync(path.join(repo, 'task_list', '.journal.log'), ['E1', 'E2', 'E3', 'E4'].map((id, n) => '2026-11-25 19:0' + n + ':00 begin 0' + n + ' open/0' + n + '_x.md session lane item ' + id).join('\n') + '\n');
  // E1: briefed in full, one retry. E2: briefed, but head cut the finish step. E3: its "begun" line was cut
  // (the journal shows the claim) and the latest brief said no item was ready. E4: its brief came in the same call.
  assert.deepEqual(protocolFollowed('lane', repo), { attempted: 5, claims: 4, briefed: 2, briefedComplete: 1 });
});

test('cost uses the ledger: input x1, cache read x0.1, 5-minute write x1.25, 1-hour write x2, output x5', () => {
  const p = priced({ 'claude-haiku-5-5': { inputTokens: 100, cacheReadInputTokens: 1000, cacheCreationInputTokens: 60, cacheCreationEphemeral5mInputTokens: 20, cacheCreationEphemeral1hInputTokens: 40, outputTokens: 10, costUSD: 0.5 } });
  assert.equal(p.priced, Math.round(100 + 0.1 * 1000 + 1.25 * 20 + 2 * 40 + 5 * 10));
  assert.equal(p.raw, 100 + 1000 + 20 + 40 + 10);
  assert.equal(add(p, p).priced, 2 * p.priced);
  assert.equal(priced({ m: { inputTokens: 1, cacheReadInputTokens: 0, cacheCreationInputTokens: 10, outputTokens: 0 } }).w1h, 10, 'an unsplit write counts as one hour');
  assert.equal(priced(undefined), null, 'a missing ledger is missing, not zero');
});

test('no verified outcome gives no per-outcome ratio', () => {
  assert.equal(add(null, null), null);
});
