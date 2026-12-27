'use strict';
// Records everything the comparison with dev depends on, and shows later whether any of it changed. No model.
// Usage: node tools/redesign/gate/freeze.cjs write <new commit> <freeze.json>
//        node tools/redesign/gate/freeze.cjs verify <freeze.json>
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');

const TOP = path.resolve(__dirname, '../../..');
// Prompts, runners, graders, limits and inputs. The private ones are recorded by hash only.
const PARTS = ['tools/redesign/gate', 'tools/redesign/9-style', 'tools/redesign/1-change-or-luck/compare.cjs', 'tools/discern', 'harness/checks/complexity.cjs', 'harness/checks/duplicates.cjs',
  'private/discern/index.json', 'private/discern/bench', 'private/discern/coding/inputs'];
const STUDY = 'refs/archive/2026-11-27/study6-contained-retest';

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
// Text files are compared without line endings, because Git changes those on Windows.
const hashFile = file => { const bytes = fs.readFileSync(file); return sha(/\.(cjs|py|json|md|yaml)$/.test(file) ? bytes.toString('latin1').replace(/\r\n/g, '\n') : bytes); };
/** One hash for a file, or for a folder's names and contents. */
function hashPart(at) {
  if (fs.statSync(at).isFile()) return hashFile(at);
  const files = fs.readdirSync(at, { recursive: true, withFileTypes: true }).filter(f => f.isFile() && !f.parentPath.includes('__pycache__')).map(f => path.join(f.parentPath, f.name)).sort();
  return sha(files.map(file => path.relative(at, file).replaceAll('\\', '/') + ' ' + hashFile(file)).join('\n'));
}
const version = (command, ...args) => { const p = spawnSync(command, args, { encoding: 'utf8', windowsHide: true }); return p.status === 0 ? p.stdout.trim() : 'missing'; };
function commitOf(name) {
  const found = [TOP, path.join(TOP, 'private/redesign-build')].map(cwd => spawnSync('git', ['rev-parse', '--verify', '--quiet', name + '^{commit}'], { cwd, encoding: 'utf8' }).stdout.trim()).find(Boolean);
  if (!found) throw Error('Unknown commit ' + name);
  return found;
}

function state(commit) {
  const worker = require('../../discern/worker.cjs'), codex = require('../../discern/codex.cjs'), client = 'C:/tmp/h6/bin/claude.exe';
  return {
    dev: commitOf(require('./rules.json').dev), new: commitOf(commit), study: commitOf(STUDY),
    parts: Object.fromEntries(PARTS.map(part => [part, hashPart(path.join(TOP, part))])),
    client: { claude: sha(fs.readFileSync(client)), codex: version(codex.binary(), '--version') },
    runtime: { node: process.version, python: version(worker.PYTHON, '--version'), git: version('git', '--version'), windows: os.release(), processors: os.cpus().length, memoryGiB: Math.round(os.totalmem() / 2 ** 30) },
    run: { model: require('./rules.json').model, effort: 'high', secondsPerAnalysis: worker.LIMIT.seconds, dollarsPerAnalysis: worker.LIMIT.usd, workers: 4, freeMemoryGiB: 3.5 },
  };
}

/** Every recorded value that is different now, by name. */
function changes(then, now, at = '') {
  if (typeof then !== 'object' || then === null) return then === now ? [] : [`${at}: was ${then}, now ${now}`];
  return [...new Set([...Object.keys(then), ...Object.keys(now || {})])].flatMap(key => changes(then[key], now?.[key], at ? at + '.' + key : key));
}

function main([mode, ...rest]) {
  if (mode === 'write' && rest.length === 2) {
    fs.writeFileSync(rest[1], JSON.stringify({ written: new Date().toISOString(), ...state(rest[0]) }, null, 1) + '\n', { flag: 'wx' });
    return console.log('Frozen in ' + rest[1]);
  }
  if (mode !== 'verify' || rest.length !== 1) throw Error('Usage: freeze.cjs write <new commit> <freeze.json> | verify <freeze.json>');
  const { written, ...then } = JSON.parse(fs.readFileSync(rest[0], 'utf8')), found = changes(then, state(then.new));
  console.log(found.length ? 'CHANGED since ' + written + '\n' + found.map(text => '- ' + text).join('\n') : 'Unchanged since ' + written);
  process.exitCode = found.length ? 1 : 0;
}
if (require.main === module) { try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 2; } }
module.exports = { changes, hashPart };
