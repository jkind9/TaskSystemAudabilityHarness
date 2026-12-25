'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { writeAtomic } = require('./session-page.js');
const { PRICE_SCALE } = require('./usage.js');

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

module.exports = { receiptFile, saveReceipt, readReceipt };
