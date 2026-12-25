'use strict';
const { journalText } = require('../task-system/lean-board.js');
const { taskOwners, taskWindows, PRICE_SCALE } = require('../task-system/usage.js');
const { readReceipt } = require('../task-system/usage-receipt.js');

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

function queuePriceText(total, counted, finished) {
  if (!counted) return "token usage unmeasured";
  if (total === null) return "unique token total unavailable (task windows may overlap without request receipts)";
  const label = Math.round(total).toLocaleString("en-US") + " priced tokens";
  return counted === finished ? label : label + " from " + counted + " of " + finished + " items";
}
module.exports = { combinedPrice, queuePriceText };
