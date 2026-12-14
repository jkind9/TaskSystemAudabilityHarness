'use strict';
const { isDeepStrictEqual } = require('node:util');
const windows = ['session', 'week'];
const valid = n => Number.isFinite(n) && n >= 0;

function ledger(readings) {
  const pools = new Map();
  for (const entry of readings) {
    const key = entry.account;
    if (pools.has(key) && !isDeepStrictEqual(pools.get(key), entry)) pools.set(key, null);
    else pools.set(key, entry);
  }
  return { pools: Object.fromEntries(pools), attempts: [] };
}

function room(state, account, now) {
  const pool = state.pools[account];
  if (!pool || !valid(pool.observed) || !valid(now) || now < pool.observed ||
      now >= pool.observed + 300 || pool.unit !== 'points') return null;
  const remaining = [];
  for (const key of windows) {
    const window = pool[key];
    if (!valid(window?.reset) || now >= window.reset || !valid(window.left) || window.left > 100) return null;
    const taken = state.attempts.filter(a => a.account === account)
      .reduce((sum, a) => sum + (a.charged ?? a.reserved), 0);
    remaining.push(window.left - taken);
  }
  return Math.min(...remaining);
}

// One serial writer replaces the entire snapshot. Neither window is updated on its own.
function reserve(state, account, id, work, review, handover, now) {
  const available = room(state, account, now);
  if (!id || available === null || ![work, review, handover].every(valid)) return null;
  const reserved = work + review + handover;
  if (reserved > available || state.attempts.some(a => a.id === id)) return null;
  return { ...state, attempts: [...state.attempts, { id, account, reserved }] };
}

function settle(state, id, charged) {
  const entry = state.attempts.find(a => a.id === id);
  if (!entry || !valid(charged) || charged > entry.reserved) return null;
  if (entry.charged !== undefined) return entry.charged === charged ? state : null;
  return { ...state, attempts: state.attempts.map(a => a.id === id ? { ...a, charged } : a) };
}
module.exports = { ledger, room, reserve, settle };
