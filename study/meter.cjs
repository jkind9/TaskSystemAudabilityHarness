'use strict';

const empty = () => ({ read: 0, fresh: 0, write: 0, output: 0 });
const keys = Object.keys(empty());

// The independent request count detects a recorder that lost the final segment entirely.
function reconcile(segments, expected) {
  const total = empty(), roles = new Map(), seen = new Map();
  let window, duplicates = 0;
  for (const { reset, units, events, end } of segments) {
    if (units !== 'exclusive' || typeof reset !== 'boolean') return null;
    if (reset) window = empty();
    if (!window || !end) return null;
    for (const event of events) {
      const { id, role } = event;
      if (id == null || !role || keys.some(k => !Number.isSafeInteger(event[k]) || event[k] < 0)) return null;
      const prior = seen.get(id);
      if (prior) {
        if (role !== prior.role || keys.some(k => event[k] !== prior[k])) return null;
        duplicates++;
        continue;
      }
      seen.set(id, event);
      roles.set(role, (roles.get(role) || 0) + 1);
      for (const key of keys) {
        window[key] += event[key];
        total[key] += event[key];
      }
    }
    if (keys.some(key => end[key] !== window[key])) return null;
  }
  if (!seen.size || seen.size !== expected) return null;
  return { total, duplicates, byRole: Object.fromEntries(roles) };
}

module.exports = { reconcile };
