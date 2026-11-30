'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { journalText } = require('./lean-board.js');
const { writeAtomic } = require('./session-page.js');
const { taskOwners, taskWindows, PRICE_SCALE } = require('./usage.js');

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const receiptFile = (board, hash) => /^[0-9a-f]{64}$/.test(hash || '') ? path.join(board, 'usage', hash + '.json') : null;

function saveReceipt(board, requests, observedAt) {
  if (!requests?.length) return null;
  const bytes = JSON.stringify({ observedAt, requests }) + '\n';
  const hash = digest(bytes), file = receiptFile(board, hash);
  if (!fs.existsSync(file)) writeAtomic(file, bytes);
  return hash;
}

function readReceipt(board, hash, priced) {
  const file = receiptFile(board, hash);
  if (!file) return null;
  let bytes;
  try { bytes = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'); }
  catch (e) { if (e.code === 'ENOENT') return null; throw e; }
  if (digest(bytes) !== hash) return null;
  const data = JSON.parse(bytes);
  if (!Array.isArray(data.requests) || !Number.isFinite(data.observedAt)) return null;
  let units = 0;
  for (const entry of data.requests) {
    if (!Array.isArray(entry) || typeof entry[0] !== 'string' || !Number.isFinite(entry[1]) || !Number.isSafeInteger(entry[2]) || entry[2] < 0) return null;
    units += entry[2];
  }
  return Math.round(units / PRICE_SCALE) === priced ? data : null;
}

function mayShare(a, b) {
  if (a.owners.length && b.owners.length && !a.owners.some(s => b.owners.includes(s))) return false;
  if (!a.windows.length || !b.windows.length) return true;
  // The meter includes messages at both ends of each window.
  return a.windows.some(x => b.windows.some(y => x.from <= y.to && y.from <= x.to));
}

/** A sum over the selected tasks only. Legacy totals can be added when their metered windows are disjoint. */
function combinedPrice(board, samples) {
  const measured = samples.filter(s => Number.isFinite(s.priced));
  if (!measured.length) return null;
  if (measured.length === 1) return measured[0].priced;
  const known = new Map(), legacy = [];
  const meters = measured.map(sample => ({ sample, receipt: readReceipt(board, sample.usageReceipt, sample.priced) }));
  for (const meter of meters) {
    if (!meter.receipt) { legacy.push(meter); continue; }
    const { observedAt, requests } = meter.receipt;
    for (const [id, time, units] of requests) {
      const prior = known.get(id);
      if (!prior || time > prior.time || (time === prior.time && observedAt >= prior.observedAt)) {
        known.set(id, { time, observedAt, units });
      }
    }
  }
  if (legacy.some(m => m.sample.priced > 0)) {
    const history = journalText(board);
    for (const m of meters) {
      const id = String(m.sample.id ?? '');
      m.owners = taskOwners(history, id);
      m.windows = taskWindows(history, id);
    }
    if (legacy.some(a => a.sample.priced > 0 && meters.some(b => b !== a && b.sample.priced > 0 && mayShare(a, b)))) return null;
  }
  const units = Array.from(known.values()).reduce((sum, request) => sum + request.units, 0);
  return Math.round(units / PRICE_SCALE) + legacy.reduce((sum, m) => sum + m.sample.priced, 0);
}

module.exports = { combinedPrice, receiptFile, saveReceipt };
