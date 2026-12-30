'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');

// Wording outside this list is unresolved. It is neither a pass nor an error until public-review.cjs settles it.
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

function sentences(text) {
  return text.trim().replace(/\s+/g, ' ').split(/\.\s+|\.$/).filter(Boolean);
}

function score(text, key) {
  const said = sentences(text.toLowerCase());
  const known = Object.values(clauses).flatMap(field => Object.values(field).flat());
  const unresolved = said.filter(s => !known.includes(s));
  const wrong = [], absent = [];
  for (const [field, expected] of Object.entries(key)) {
    const hits = said.filter(s => Object.values(clauses[field]).flat().includes(s));
    if (!hits.length) absent.push(field);
    else if (!hits.every(s => clauses[field][expected].includes(s))) wrong.push(field);
  }
  // An unresolved sentence may state an absent field, so an omission is certain only without one.
  const missing = unresolved.length ? [] : absent;
  return { missing, wrong, unresolved, correct: !absent.length && !wrong.length && !unresolved.length };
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
module.exports = { assess, facts, preference, readerPacket, sentences };
