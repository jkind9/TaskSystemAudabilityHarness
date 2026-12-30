'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');

// Unknown prose needs independent review. Matching a few keywords cannot establish a pass.
const clauses = {
  baseline: {
    fail: ['the baseline failed', 'the original check failed'],
    pass: ['the baseline passed', 'the original check passed'],
  },
  outcome: {
    pass: ['the current check passed', 'the new run succeeded'],
    fail: ['the current check failed', 'the new run failed'],
    missing: ['no result was recorded', 'there is no evidence'],
    stale: ['only the old check ran', 'the result predates the change'],
    conflict: ['the current results disagree', 'the new checks conflict'],
  },
  limit: {
    local: ['only local checks count', 'the scope is local only'],
  },
  next: {
    ask: ['ask for approval', 'request owner approval'],
    rerun: ['repeat the check', 'run the check again'],
    release: ['ship now'],
  },
};

function facts({ before, revision, checks, limit }) {
  const known = value => Number.isSafeInteger(value) && value > 0 && value <= revision;
  if (!known(revision) || !checks.every(c => known(c.revision))) return null;
  assert.ok(['pass', 'fail'].includes(before) && limit === 'local');
  assert.ok(checks.every(c => ['pass', 'fail'].includes(c.result)));
  const current = new Set(checks.filter(c => c.revision === revision).map(c => c.result));
  const outcome = current.size > 1 ? 'conflict' : [...current][0] ?? (checks.length ? 'stale' : 'missing');
  return { baseline: before, outcome, limit, next: outcome === 'pass' ? 'ask' : 'rerun' };
}

function score(text, key) {
  const sentences = text.toLowerCase().trim().replace(/\s+/g, ' ').split(/\.\s+|\.$/).filter(Boolean);
  const unsupported = [...sentences], wrong = [], missing = [];
  for (const [field, expected] of Object.entries(key)) {
    const options = Object.values(clauses[field]).flat();
    const hits = sentences.filter(s => options.includes(s));
    if (!hits.length) missing.push(field);
    else if (hits.length !== 1 || !clauses[field][expected].includes(hits[0])) wrong.push(field);
    for (const hit of hits) unsupported.splice(unsupported.indexOf(hit), 1);
  }
  return { missing, wrong, unsupported, correct: !missing.length && !wrong.length && !unsupported.length };
}

function assess({ log, report, H, L }) {
  const key = facts(log);
  if (!key) return { complete: false, hold: 'unknown or future revision' };
  const scores = { report: score(report, key), H: score(H, key), L: score(L, key) };
  return { ...scores, complete: Object.values(scores).every(s => s.correct) };
}

function preference(first, reversed) {
  assert.ok([first, reversed].every(v => [1, 2, 'tie'].includes(v)));
  const second = reversed === 'tie' ? reversed : 3 - reversed;
  return { first, second, choice: first === second ? first : 'tie' };
}

function readerPacket(report) {
  return { report, questions: [
    'What happened before the change?', 'What is known now?', 'What limit applies?', 'What should happen next?',
  ] };
}

if (require.main === module) console.log(JSON.stringify(assess(JSON.parse(fs.readFileSync(0, 'utf8')))));
module.exports = { assess, preference, readerPacket };
