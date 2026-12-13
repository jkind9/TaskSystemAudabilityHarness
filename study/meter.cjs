'use strict';
const zero = () => ({read:0, input:0, write:0, output:0});
const fields = Object.keys(zero());
const matches = (a,b) => fields.every(key => a[key] === b?.[key]);

// Each stream belongs to one session. Only an explicit process boundary can reset its counter.
function reconcile(streams) {
  const seen = new Map(), requests = {}, totals = zero(), issues = [];
  let window = zero(), duplicates = 0;
  for (const {role, reset, messages, end} of streams) {
    if (typeof reset !== 'boolean') issues.push(role + ' unknown boundary');
    if (reset) window = zero();
    for (const message of messages) {
      if (!message.id || fields.some(k => !Number.isSafeInteger(message[k]) || message[k] < 0)) {
        issues.push(role + ' incomplete message');
        continue;
      }
      if (seen.has(message.id)) {
        if (!matches(message, seen.get(message.id))) issues.push(role + ' conflicting repeat');
        duplicates++;
        continue;
      }
      seen.set(message.id, message);
      requests[role] = (requests[role] || 0) + 1;
      for (const k of fields) {
        window[k] += message[k];
        totals[k] += message[k];
      }
    }
    if (!matches(window, end)) issues.push(role + ' missing or inconsistent witness');
  }
  return {totals, requests, duplicates, issues, complete: seen.size > 0 && !issues.length};
}
module.exports = {reconcile};
