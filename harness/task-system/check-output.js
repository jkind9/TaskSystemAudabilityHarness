'use strict';
const { readText } = require('./lean-board.js');
const { createHash } = require('node:crypto');
const { isDeepStrictEqual } = require('node:util');

// This describes a saved run. Only the original delivery check can certify current inputs.
function view(file, sha256) {
  const raw = readText(file);
  if (createHash('sha256').update(raw).digest('hex') !== sha256) {
    throw new Error('The check record changed.');
  }
  const { argv, digest, exit, omissions, stdout, stderr, error, signal } = JSON.parse(raw);
  if (stderr || error || signal || !digest || !Array.isArray(argv) || !Number.isInteger(exit)) return raw;
  let rows;
  try { rows = JSON.parse(stdout); } catch { return raw; }
  if (!Array.isArray(rows) || !rows.length) return raw;
  const failures = [];
  for (const row of rows) {
    if (typeof row?.claim !== 'string' || !row.claim.trim() ||
        !Object.hasOwn(row, 'expected') || !Object.hasOwn(row, 'actual')) return raw;
    if (!isDeepStrictEqual(row.actual, row.expected)) failures.push(row);
  }
  if (exit && !failures.length) return raw;
  const text = JSON.stringify({ argv, digest, exit, omissions, checks: rows.length,
    mismatches: failures.length, first: failures[0] || null, file, sha256 });
  return Buffer.byteLength(text) < Buffer.byteLength(raw) ? text : raw;
}

if (require.main === module) {
  try { process.stdout.write(view(process.argv[2], process.argv[3])); }
  catch (error) {
    console.error('Check record unavailable:', error.message);
    process.exitCode = 1;
  }
}
module.exports = { view };
