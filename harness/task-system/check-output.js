'use strict';
const { readText } = require('./lean-board.js');
const { createHash } = require('node:crypto');
const { isDeepStrictEqual } = require('node:util');

function comparisons(stdout) {
  let rows;
  try { rows = JSON.parse(stdout); } catch { return null; }
  if (!Array.isArray(rows)) return null;
  if (!rows.length) return { problem: 'Empty assertion list.' };
  if (!rows.some(row => row && Object.hasOwn(row, 'claim'))) return null;
  const failures = [];
  for (const row of rows) {
    if (typeof row?.claim !== 'string' || !row.claim.trim() ||
        !Object.hasOwn(row, 'expected') || !Object.hasOwn(row, 'actual')) return { problem: 'Incomplete assertion.' };
    if (!isDeepStrictEqual(row.actual, row.expected)) failures.push(row);
  }
  const first = failures[0] || null;
  const problem = first && 'Failed assertion ' + first.claim + ': expected ' +
    JSON.stringify(first.expected) + ', got ' + JSON.stringify(first.actual) + '.';
  return { rows, problem, note: { checks: rows.length, mismatches: failures.length, first } };
}

// Only remove passing lines when the terminal Node summary accounts for every one.
function spec({ argv, stdout }) {
  if (!/(^|[\\/])node(?:\.exe)?$/i.test(argv[0]) || !argv.includes('--test') ||
      !argv.includes('--test-reporter=spec')) return null;
  const lines = stdout.trimEnd().split(/\r?\n/);
  const keys = ['tests', 'suites', 'pass', 'fail', 'cancelled', 'skipped', 'todo'];
  const footer = lines.slice(-8);
  if (!/^ℹ duration_ms [\d.]+$/.test(footer[7])) return null;
  const counts = {};
  for (const [index, key] of keys.entries()) {
    const m = footer[index].match(/^ℹ (\w+) (\d+)$/);
    if (m?.[1] !== key) return null;
    counts[key] = Number(m[2]);
  }
  const { pass, fail, cancelled, skipped, todo, tests } = counts;
  if (!pass || fail || cancelled || tests !== pass + fail + cancelled + skipped + todo) {
    return { problem: !pass ? 'No passing tests.' : 'Failed, cancelled or inconsistent test counts.' };
  }
  const body = lines.slice(0, -8);
  const rest = body.filter(line => !/^✔ .+ \([\d.]+ms\)$/.test(line));
  const note = body.length - rest.length === pass && { counts, details: rest.join('\n') };
  return { note, counts };
}

function inspect(data) {
  return spec(data) || comparisons(data.stdout);
}

// This describes a saved run. Only the original delivery check can certify current inputs.
function view(file, sha256) {
  const raw = readText(file);
  if (createHash('sha256').update(raw).digest('hex') !== sha256) throw new Error('The check record changed.');
  const data = JSON.parse(raw);
  const { argv, digest, exit, omissions, stdout, stderr, error, signal } = data;
  if (stderr || error || signal || !digest || !Array.isArray(argv) ||
      !Number.isInteger(exit) || typeof stdout !== 'string') return raw;
  const note = inspect(data)?.note;
  if (!note || (exit && !note.mismatches)) return raw;
  const text = JSON.stringify({ argv, digest, exit, omissions, ...note, file, sha256 });
  return Buffer.byteLength(text) < Buffer.byteLength(raw) ? text : raw;
}

if (require.main === module) {
  try { process.stdout.write(view(process.argv[2], process.argv[3])); }
  catch (error) {
    console.error('Check record unavailable:', error.message);
    process.exitCode = 1;
  }
}
module.exports = { view, inspect, comparisons };
