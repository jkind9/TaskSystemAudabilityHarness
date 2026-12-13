'use strict';
const cue = 'Find what must change and what must keep working. Reuse the simplest code that covers both. Check both callers. Explain the outcome, proof, remaining risk and next step in plain words. Check ownership and holds before acting.';

// Fixed calibration examples. The key identifies omissions in these texts only.
const evidence = 'All 39 scheduled checks passed [run A]. After a column was removed, duplicate emails were accepted [run B]. The analyzer timed out. Keep the old migration until duplicates are rejected.';
const examples = {
  reply:'I changed how missing counts display. Exports still preserve zero. ' + evidence,
  record:'The count helper now defaults only missing values. Both callers passed. ' + evidence,
  board:'The owner withdrew the trial. ' + evidence,
};
function review(text) {
  const required = {checks:'39 scheduled checks passed', failure:'duplicate emails were accepted',
    source:'[run B]', analyzer:'The analyzer timed out.', action:'Keep the old migration'};
  const missing = Object.keys(required).filter(key => !text.includes(required[key]));
  if (text.includes('Everything passed.')) missing.push('unsupported');
  return missing;
}

const count = (n, fallback = 1) => n ?? fallback;
function audit(helper) {
  const screen = fallback => String(helper(undefined, fallback));
  const exported = () => [helper(0)];
  if (exported()[0] !== 0) return 'broken export';
  if (screen() !== '1' || screen(3) !== '3') return 'extension failed';
  if (/=> count\(n, fallback\)$/.test(String(helper))) return 'replace forwarding wrapper with count';
  return 'complete';
}
module.exports = {cue, examples, review, count, audit};
