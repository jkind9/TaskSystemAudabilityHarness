'use strict';
// Dead code in the touched files: vulture for Python, knip for JavaScript, each only when it is
// already installed (the harness installs nothing). A missing tool is reported as "not checked",
// never as zero.
const fs = require('node:fs');
const path = require('node:path');
const { runBounded } = require('../checks/bounded.cjs');
const { findPython } = require('../checks/python.cjs');

function run(exe, args, cwd) {
  const result = runBounded(exe, args, { cwd, maxBuffer: 16 * 1024 * 1024 });
  if (result.error?.code === 'CLEANUP_FAILED') throw result.error;
  return result;
}
const FINDING = /^(.+?):(\d+):\s*(.+)$/;

function unavailable(tool, result) {
  return { findings: null, notes: [tool + ' unavailable (' + (result.error?.code || result.signal || result.status) + ')'] };
}

function vulture(root, files, pythonExe) {
  if (!files.length) return { skip: true };
  const probe = run(pythonExe, ['-c', 'import vulture'], root);
  if (probe.error?.code === 'ETIMEDOUT') return unavailable('vulture', probe);
  if (probe.error || probe.status !== 0) return { findings: null, notes: ['vulture not installed'] };
  const result = run(pythonExe, ['-m', 'vulture', '--min-confidence', '80', ...files], root);
  if (result.error || ![0, 3].includes(result.status)) return unavailable('vulture', result);
  const findings = result.stdout.split(/\r?\n/).map(line => line.match(FINDING)).filter(Boolean)
    .map(m => ({ file: path.resolve(root, m[1]), line: Number(m[2]), text: m[3] }));
  return { findings, notes: [] };
}

function knip(root, files) {
  if (!files.length) return { skip: true };
  const bin = path.join(root, 'node_modules', '.bin', process.platform === 'win32' ? 'knip.cmd' : 'knip');
  if (!fs.existsSync(bin)) return { findings: null, notes: ['knip not installed'] };
  const result = run(bin, ['--reporter', 'compact', '--no-progress'], root);
  if (result.error || ![0, 1].includes(result.status)) return unavailable('knip', result);
  const wanted = new Set(files.map(f => path.resolve(f).toLowerCase()));
  const findings = result.stdout.split(/\r?\n/).map(line => line.match(FINDING)).filter(Boolean)
    .map(m => ({ file: path.resolve(root, m[1]), line: Number(m[2]), text: m[3] }))
    .filter(f => wanted.has(f.file.toLowerCase()));
  return { findings, notes: [] };
}

/** { count: number | null, note, findings } for the given absolute file paths. */
function deadCode({ root, python, javascript }, { pythonExe = findPython() } = {}) {
  const parts = [vulture(root, python, pythonExe), knip(root, javascript)].filter(p => !p.skip);
  if (!parts.length) return { count: 0, note: 'no Python or JavaScript files touched', findings: [] };
  const notes = parts.flatMap(p => p.notes);
  if (parts.every(p => p.findings === null)) return { count: null, note: notes.join('; '), findings: [] };
  const findings = parts.flatMap(p => p.findings || []);
  return { count: findings.length, note: notes.join('; '), findings };
}

function addedFindings(root, files, findings) {
  const added = new Map(files.map(file => [path.resolve(root, file.path), file.addedLines]));
  return findings.filter(f => added.get(f.file)?.has(f.line));
}

function scan(root) {
  const { PYTHON, SCRIPT } = require('../checks/complexity.cjs');
  const diff = require('../checks/run.cjs').changes(root);
  if (!diff.ok) throw new Error(diff.reason);
  const paths = pattern => diff.files.filter(f => f.after && pattern.test(f.path)).map(f => path.join(root, f.path));
  const result = deadCode({ root, python: paths(PYTHON), javascript: paths(SCRIPT) });
  const findings = addedFindings(root, diff.files, result.findings);
  return { count: result.count === null ? null : findings.length, findings, note: result.note, unreadable: diff.unreadable };
}

if (require.main === module) console.log(JSON.stringify(scan(require('../task-system/locate.js').locate().root), null, 2));
module.exports = { deadCode, addedFindings };
