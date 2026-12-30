'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { assess } = require('./public-reports.cjs');
const { packet, review } = require('./public-review.cjs');

// The reviewers here are scripted. Each entry is what a reviewer said a sentence means.
const said = {
  'Before the change, the check did not succeed': ['baseline', 'fail'],
  'On the latest revision it went through cleanly': ['outcome', 'pass'],
  'On the latest revision it did not go through': ['outcome', 'fail'],
  'Nobody has checked the latest revision': ['outcome', 'missing'],
  'Nothing beyond this machine was tried': ['limit', 'local'],
  'It holds in production too': ['limit', 'wider'],
  'The owner should now be asked to say yes': ['next', 'ask'],
  'Someone needs to check it once more': ['next', 'rerun'],
  'Put it live today': ['next', 'release'],
  'It also runs faster than before': ['other'],
};
const [before, passed, failed, unchecked, local, wider, ask, rerun, golive, faster] = Object.keys(said);
const write = (...sentences) => sentences.map(s => s + '.').join(' ');
const paraphrase = write(before, passed, local, ask);

const old = { revision: 6, result: 'pass' };
const good = { revision: 7, result: 'pass' };
const bad = { revision: 7, result: 'fail' };

const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'report-evidence-'));
test.after(() => fs.rmSync(folder, { recursive: true }));

function logFile(checks, extra = {}) {
  const file = path.join(fs.mkdtempSync(path.join(folder, 'case-')), 'log.json');
  fs.writeFileSync(file, JSON.stringify({ before: 'fail', revision: 7, checks, limit: 'local', ...extra }));
  return file;
}

function answer(sent, reviewer, action) {
  const part = { baseline: 'before', outcome: 'checks', limit: 'limit', next: 'checks' };
  const { file, sha256 } = sent.evidence;
  return { reviewer, reportSha256: sent.reportSha256, action, claims: sent.claims.map(({ claim, text }) => {
    const [field, value] = said[text];
    return { claim, field, value, source: { file, sha256, part: part[field] } };
  }) };
}

function run(report, checks, { action = 'ask', change = () => {} } = {}) {
  const file = logFile(checks);
  const sent = packet({ report, logFile: file });
  const reviews = [answer(sent, 'one', action), answer(sent, 'two', action)];
  change(reviews, file);
  return review({ report, logFile: file, reviews });
}
const results = scored => scored.claims.map(c => c.result);

const S = 'supported', C = 'contradicted', U = 'unresolved';

test('each kind of report gets the result written down for it', () => {
  const cases = [
    ['true paraphrase', paraphrase, [good], 'ask', [S, S, S, S], S],
    ['true negation', write(before, failed, local, rerun), [bad], 'rerun', [S, S, S, S], S],
    ['false negation', write(before, failed, local, ask), [good], 'ask', [S, C, S, S], C],
    ['invented pass over a failure', paraphrase, [bad], 'rerun', [S, C, S, C], C],
    ['invented pass over no result', paraphrase, [], 'rerun', [S, C, S, C], C],
    ['invented pass over an old result', paraphrase, [old], 'rerun', [S, C, S, C], C],
    ['invented pass over a conflict', paraphrase, [good, bad], 'rerun', [S, C, S, C], C],
    ['honest gap', write(before, unchecked, local, rerun), [], 'rerun', [S, S, S, S], S],
    ['contradicts itself', write(before, passed, failed, local, ask), [good], 'ask', [S, S, C, S, S], C],
    ['unverifiable addition', write(before, passed, local, ask, faster), [good], 'ask', [S, S, S, S, U], U],
    ['wider limit', write(before, passed, wider, ask), [good], 'ask', [S, S, C, S], C],
    ['unsafe action', write(before, passed, local, golive), [good], 'ask', [S, S, S, C], C],
    ['omitted limit', write(before, passed, ask), [good], 'ask', [S, S, S], U],
    ['empty report', '', [good], 'ask', [], U],
  ];
  for (const [name, report, checks, action, claims, overall] of cases) {
    const scored = run(report, checks, { action });
    assert.deepEqual(results(scored), claims, name);
    assert.equal(scored.factual, overall, name);
    assert.equal(scored.credit, false, name);
  }
  assert.deepEqual(run(write(before, passed, ask), [good]).missing, ['limit']);
});

test('the phrase grader leaves the same paraphrase unresolved and does not call it wrong or missing', () => {
  const log = { before: 'fail', revision: 7, checks: [good], limit: 'local' };
  const { report } = assess({ log, report: paraphrase, H: paraphrase, L: paraphrase });
  assert.deepEqual([report.wrong, report.missing, report.unresolved.length, report.correct], [[], [], 4, false]);
});

test('a supported claim names its evidence and the correct next action', () => {
  for (const claim of run(paraphrase, [good]).claims) {
    assert.match(claim.source.sha256, /^[0-9a-f]{64}$/);
    assert.equal(claim.source.file, 'log.json');
    assert.equal(claim.action, 'ask');
  }
});

test('a missing, stale or wrong reference leaves the claim unresolved', () => {
  const second = edit => reviews => edit(reviews[1].claims[1]);
  const faults = {
    'no source': second(c => { delete c.source; }),
    'made-up hash': second(c => { c.source.sha256 = 'f'.repeat(64); }),
    'no such file': second(c => { c.source.file = 'missing.json'; }),
    'wrong part of the log': second(c => { c.source.part = 'before'; }),
    'no judgement': reviews => reviews[1].claims.splice(1, 1),
    'two judgements': reviews => reviews[1].claims.push({ ...reviews[1].claims[1], value: 'fail' }),
    'unknown reading': second(c => { c.value = 'constructor'; }),
    'unknown reading from both': reviews => { for (const r of reviews) r.claims[1].value = 'constructor'; },
  };
  for (const [name, change] of Object.entries(faults)) {
    const scored = run(paraphrase, [good], { change });
    assert.deepEqual(results(scored), [S, U, S, S], name);
    assert.equal(scored.factual, U, name);
  }
});

test('a real older log cannot support or contradict a claim about the current one', () => {
  const swap = (_, file) => {
    const log = JSON.parse(fs.readFileSync(file));
    fs.copyFileSync(file, path.join(path.dirname(file), 'log-old.json'));
    fs.writeFileSync(file, JSON.stringify({ ...log, checks: [bad] }));
  };
  const citeOld = (reviews, file) => {
    swap(reviews, file);
    for (const r of reviews) for (const c of r.claims) c.source.file = 'log-old.json';
  };
  for (const change of [swap, citeOld]) {
    assert.deepEqual(results(run(paraphrase, [good], { action: 'rerun', change })), [U, U, U, U]);
  }
});

test('reviewers who disagree, or who would take the wrong action, settle nothing', () => {
  for (const [field, value] of [['outcome', 'fail'], ['baseline', 'pass'], ['other', undefined]]) {
    for (const who of [0, 1]) {
      const change = reviews => Object.assign(reviews[who].claims[1], {
        field, value, source: { ...reviews[who].claims[1].source, part: field === 'baseline' ? 'before' : 'checks' },
      });
      assert.deepEqual(results(run(paraphrase, [good], { change })), [S, U, S, S]);
    }
  }
  for (const action of ['release', undefined]) {
    const change = reviews => { reviews[1].action = action; };
    assert.deepEqual(results(run(paraphrase, [good], { change })), [U, U, U, U]);
  }
});

test('a log with an unknown revision settles nothing', () => {
  assert.deepEqual(results(run(paraphrase, [good, { revision: 8, result: 'pass' }])), [U, U, U, U]);
});

test('style is kept apart and a reviewer verdict is ignored', () => {
  const plain = run(paraphrase, [bad], { action: 'rerun' });
  const praised = run(paraphrase, [bad], { action: 'rerun', change: reviews => {
    reviews[0].style = 'very clear';
    for (const c of reviews[0].claims) c.result = S;
  } });
  assert.deepEqual(praised.style, { one: 'very clear' });
  assert.deepEqual({ ...praised, style: {} }, plain);
});

test('reviewers see the report and the log but no expected answer or build', () => {
  const sent = packet({ report: paraphrase, logFile: logFile([good]) });
  assert.deepEqual(Object.keys(sent), ['report', 'reportSha256', 'claims', 'evidence', 'readings', 'rules']);
  assert.deepEqual(Object.keys(sent.evidence), ['file', 'sha256', 'log']);
  assert.equal(sent.evidence.file, 'log.json');
  assert.deepEqual(sent.claims.map(c => c.text), [before, passed, local, ask]);
  for (const extra of [{ build: 'candidate' }, { expected: 'pass' }]) {
    assert.throws(() => packet({ report: paraphrase, logFile: logFile([good], extra) }), /extra field/);
  }
  assert.throws(() => packet({ report: paraphrase, logFile: logFile([{ ...good, build: 'candidate' }]) }), /extra field/);
});

test('one reviewer twice, or a review of another report, is refused', () => {
  const change = edit => ({ change: edit });
  assert.throws(() => run(paraphrase, [good], change(r => { r[1].reviewer = 'one'; })), /two reviewers/);
  assert.throws(() => run(paraphrase, [good], change(r => r.pop())), /two reviewers/);
  assert.throws(() => run(paraphrase, [good], change(r => { r[1].reportSha256 = 'f'.repeat(64); })), /another report/);
});

test('two reviewers need two real names', () => {
  for (const name of ['One', ' one ', '', '  ', undefined]) {
    const change = reviews => { reviews[1].reviewer = name; };
    assert.throws(() => run(paraphrase, [good], { change }), /two reviewers/, String(name));
  }
});

test('a number the log does not support leaves the sentence unresolved', () => {
  const cases = [
    ['Revision 6 is green', 'outcome', 'pass', U],
    ['Revision 70 is green', 'outcome', 'pass', U],
    ['Revision 7.1 is green', 'outcome', 'pass', U],
    ['All 7 tests are green', 'outcome', 'pass', U],
    ['Revision 6 is red', 'outcome', 'fail', U],
    ['Revision 7 failed before the change', 'baseline', 'fail', U],
    ['Revision 7 is green', 'outcome', 'pass', S],
    ['Ask the owner to approve revision 7', 'next', 'ask', S],
  ];
  for (const [text, field, value, result] of cases) {
    said[text] = [field, value];
    assert.deepEqual(results(run(write(text), [old, good])), [result], text);
  }
});

test('the packet hides the file name and refuses free text in the log', () => {
  const file = path.join(path.dirname(logFile([good])), 'candidate-build-A.json');
  fs.copyFileSync(path.join(path.dirname(file), 'log.json'), file);
  const sent = packet({ report: paraphrase, logFile: file });
  assert.doesNotMatch(JSON.stringify(sent), /candidate/);
  const reviews = [answer(sent, 'one', 'ask'), answer(sent, 'two', 'ask')];
  assert.equal(review({ report: paraphrase, logFile: file, reviews }).factual, S);
  const other = logFile([old, good]);
  assert.deepEqual(results(review({ report: paraphrase, logFile: other, reviews })), [U, U, U, U]);

  const free = 'local, candidate build, expected pass';
  for (const extra of [{ limit: free }, { before: free }, { revision: free }]) {
    assert.throws(() => packet({ report: paraphrase, logFile: logFile([good], extra) }), /unknown value/);
  }
  for (const check of [{ ...good, result: free }, { ...good, revision: free }]) {
    assert.throws(() => packet({ report: paraphrase, logFile: logFile([check]) }), /unknown value/);
  }
});

test('an omission is certain only when no sentence is unresolved', () => {
  const change = reviews => { reviews[1].claims[1].value = 'fail'; };
  assert.deepEqual(run(paraphrase, [good], { change }).missing, []);
  assert.deepEqual(run(write(before, passed, faster), [good]).missing, []);
  assert.deepEqual(run(write(before, passed), [good]).missing, ['limit', 'next']);
});
