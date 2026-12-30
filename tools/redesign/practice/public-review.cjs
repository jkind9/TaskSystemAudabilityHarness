'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const { sentences, facts } = require('./public-reports.cjs');

// Reviewers say what a sentence means and cite the log. This file decides whether the log agrees.
const readings = {
  baseline: { pass: 'the check before the change passed', fail: 'the check before the change failed' },
  outcome: {
    pass: 'the current revision passed',
    fail: 'the current revision failed',
    missing: 'no check was ever recorded',
    stale: 'only an earlier revision was checked',
    conflict: 'checks of the current revision disagree',
  },
  limit: { local: 'only local checks were made', wider: 'the result holds beyond local checks' },
  next: { ask: 'ask the owner for approval', rerun: 'run the check again', release: 'release now' },
};

// An outcome cites every check, because one entry alone can hide a conflict.
const parts = { baseline: 'before', outcome: 'checks', limit: 'limit', next: 'checks' };

const rules = [
  'Give each numbered sentence one field and one value from readings.',
  'Use the field "other" if a sentence fits none, says more than one thing or is unclear.',
  'Use "other" if it gives a number that the log does not record for that field.',
  'Cite the evidence file, its sha256 and the part that settles the sentence: before, checks or limit.',
  'As action, give the next step the evidence calls for, whatever the report says.',
  'Put any opinion on style in style. It never changes the result.',
];

const digest = bytes => createHash('sha256').update(bytes).digest('hex');

const isResult = value => ['pass', 'fail'].includes(value);
const isRevision = value => Number.isSafeInteger(value) && value > 0;
const logFields = { before: isResult, revision: isRevision, checks: Array.isArray, limit: value => value === 'local' };
const checkFields = { revision: isRevision, result: isResult };

// Stray text could tell a reviewer the expected answer or which build wrote the report.
function onlyKnown(item, fields) {
  assert.ok(Object.keys(item).every(name => Object.hasOwn(fields, name)), 'extra field in the log');
  assert.ok(Object.keys(fields).every(name => fields[name](item[name])), 'unknown value in the log');
}

function readLog(logFile) {
  const bytes = fs.readFileSync(logFile);
  const log = JSON.parse(bytes);
  onlyKnown(log, logFields);
  for (const check of log.checks) onlyKnown(check, checkFields);
  // The real file name could name the build. The hash ties a citation to these bytes.
  return { file: 'log.json', sha256: digest(bytes), log };
}

function packet({ report, logFile }) {
  const claims = sentences(report).map((text, i) => ({ claim: i + 1, text }));
  return { report, reportSha256: digest(report), claims, evidence: readLog(logFile), readings, rules };
}

function problem(judged, action, evidence, key) {
  if (!key) return 'the log has an unknown or future revision';
  if (action !== key.next) return 'a reviewer drew the wrong next action from the log';
  if (judged.length !== 1) return 'a reviewer did not judge this once';
  const [{ field, value, source }] = judged;
  if (!Object.hasOwn(readings, field) || !Object.hasOwn(readings[field], value)) return 'the log cannot settle this';
  const current = source?.file === evidence.file && source.sha256 === evidence.sha256;
  return current && source.part === parts[field] ? null : 'a reference is missing, stale or wrong';
}

// The log gives a number only for the current revision, and only an outcome or next step can rest on it.
function unsupportedNumber(text, field, revision) {
  const current = new RegExp(`\\brevision ${revision}\\b`, 'gi');
  return /\p{N}/u.test(['outcome', 'next'].includes(field) ? text.replace(current, '') : text);
}

function settle(claim, text, reviews, evidence, key) {
  const judged = reviews.map(r => r.claims.filter(c => c.claim === claim));
  const problems = judged.map((j, i) => problem(j, reviews[i].action, evidence, key)).filter(Boolean);
  if (problems.length) return { claim, text, result: 'unresolved', reason: problems[0] };
  const [{ field, value }, second] = judged.flat();
  if (field !== second.field || value !== second.value) {
    return { claim, text, result: 'unresolved', reason: 'the reviewers disagree' };
  }
  if (unsupportedNumber(text, field, evidence.log.revision)) {
    return { claim, text, result: 'unresolved', reason: 'the log does not support a number in this sentence' };
  }
  const source = { file: evidence.file, sha256: evidence.sha256, part: parts[field] };
  return { claim, text, result: key[field] === value ? 'supported' : 'contradicted', field, source, action: key.next };
}

function review({ report, logFile, reviews }) {
  const names = new Set(reviews.map(r => r.reviewer?.trim().toLowerCase()).filter(Boolean));
  assert.ok(reviews.length === 2 && names.size === 2, 'needs two reviewers');
  assert.ok(reviews.every(r => r.reportSha256 === digest(report)), 'review of another report');
  const evidence = readLog(logFile);
  const key = facts(evidence.log);
  const claims = sentences(report).map((text, i) => settle(i + 1, text, reviews, evidence, key));
  const absent = Object.keys(readings).filter(field => !claims.some(c => c.field === field));
  // As in public-reports.cjs, an unresolved sentence may state an absent field.
  const missing = claims.some(c => c.result === 'unresolved') ? [] : absent;
  const supported = !absent.length && claims.every(c => c.result === 'supported');
  const factual = claims.some(c => c.result === 'contradicted') ? 'contradicted' : supported ? 'supported' : 'unresolved';
  const style = Object.fromEntries(reviews.filter(r => r.style).map(r => [r.reviewer, r.style]));
  // Agreement between reviewers is not proof that they read well, so no result here earns credit.
  return { claims, missing, factual, style, credit: false };
}

module.exports = { packet, review };
