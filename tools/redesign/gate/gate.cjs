'use strict';
// Compares two builds without a model. See README.md in this folder.
// Usage: node tools/redesign/gate/gate.cjs <old commit> <new commit> [--repo <folder holding the new commit>] [--final]
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { measure } = require('./measure.cjs');
const rules = require('./rules.json');

const TOP = path.resolve(__dirname, '../../..');

const PARTS = ['task-system', 'checks', 'scripts', 'tools', 'core', 'skills/experiment-queue'].map(part => 'harness/' + part);
const has = (repo, object) => spawnSync('git', ['cat-file', '-e', object], { cwd: repo }).status === 0;

/** Copies a commit's harness into `to`. LF endings, so Windows and Linux count the same characters. */
function unpack(repo, commit, to) {
  const from = [repo, TOP].find(folder => has(folder, commit + '^{commit}'));
  if (!from) throw Error('No commit ' + commit + ' in ' + repo);
  // Later steps remove parts, such as the queue guide.
  const present = PARTS.filter(part => has(from, commit + ':' + part));
  const archive = spawnSync('git', ['-c', 'core.autocrlf=false', 'archive', '--format=tar', commit, ...present], { cwd: from, maxBuffer: 1 << 28 });
  if (archive.status !== 0) throw Error('git archive: ' + archive.stderr);
  fs.mkdirSync(to, { recursive: true });
  const tar = process.platform === 'win32' ? path.join(process.env.SystemRoot, 'System32', 'tar.exe') : 'tar';
  const run = spawnSync(tar, ['-xf', '-', '-C', to], { input: archive.stdout });
  if (run.status !== 0) throw Error('tar: ' + run.stderr);
}

/** What stops the new build. A step may not make things worse. The final build must beat dev. */
function problems(old, next, final) {
  const lost = Object.keys(next.facts).filter(fact => !next.facts[fact] && (final || old.facts[fact]));
  const found = lost.map(fact => 'behaviour: ' + fact);
  const worse = (label, a, b) => { if (b > a) found.push(`${label} rose from ${a} to ${b}`); };
  worse('code: functions nested over three levels', old.code.deep, next.code.deep);
  worse('code: copied lines', old.code.copied, next.code.copied);
  worse('code: files over 800 lines', old.code.over800, next.code.over800);
  worse('wording: sentences over 25 words', old.wording.long, next.wording.long);
  worse('wording: flagged phrases', old.wording.flagged, next.wording.flagged);
  if (!final) return found;
  const share = next.text.total / old.text.total;
  if (share > rules.text.tokensAtMost) found.push(`cost: text to read is ${(100 * share).toFixed(0)}% of dev's, above ${100 * rules.text.tokensAtMost}%`);
  if (next.code.deep >= old.code.deep) found.push('code: nested functions are no fewer than in dev');
  if (next.wording.perSentence >= old.wording.perSentence) found.push('wording: sentences are no shorter than in dev');
  return found;
}

function table(old, next) {
  const row = (label, pick) => `| ${label} | ${pick(old)} | ${pick(next)} |`;
  const held = build => { const all = Object.values(build.facts); return all.filter(Boolean).length + ' of ' + all.length; };
  return ['| | Old | New |', '|---|---:|---:|',
    row('Promised behaviours that held', held),
    row('Text to read, about tokens', build => build.text.total), row('... working rules', build => build.text.rules), row('... queue guide', build => build.text.guide), row('... messages in the scenario', build => build.text.messages),
    row('Words per sentence', build => build.wording.perSentence.toFixed(1)), row('Sentences over 25 words', build => build.wording.long), row('Flagged phrases', build => build.wording.flagged),
    row('Words in the records and page', build => build.records.words),
    row('Code lines, without tests', build => build.code.lines), row('Functions nested over three levels', build => build.code.deep), row('Deepest nesting', build => build.code.deepest),
    row('Copied lines', build => build.code.copied), row('Files over 800 lines', build => build.code.over800)].join('\n');
}

function main(args) {
  const final = args.includes('--final'), at = args.indexOf('--repo'), repo = at < 0 ? TOP : path.resolve(args[at + 1]);
  const [oldCommit, newCommit] = args.filter((arg, i) => !arg.startsWith('--') && (at < 0 || i !== at + 1));
  if (!newCommit) throw Error('Usage: node tools/redesign/gate/gate.cjs <old commit> <new commit> [--repo <folder>] [--final]');
  if (final && oldCommit !== rules.dev) throw Error('--final compares with dev, commit ' + rules.dev);
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'builds-'));
  try {
    const folder = name => path.join(scratch, name);
    for (const [name, commit] of [['dev', rules.dev], ['old', oldCommit], ['new', newCommit]]) unpack(repo, commit, folder(name));
    const old = measure(folder('old'), folder('dev')), next = measure(folder('new'), folder('dev')), found = problems(old, next, final);
    console.log(`Old ${oldCommit}, new ${newCommit}${final ? ', final rule' : ', step rule'}\n\n${table(old, next)}\n`);
    const waiting = Object.keys(next.facts).filter(fact => !next.facts[fact] && !old.facts[fact]);
    if (!final && waiting.length) console.log('Missing in both builds, needed by the final build:\n' + waiting.map(fact => '- ' + fact).join('\n') + '\n');
    console.log(found.length ? 'STOP\n' + found.map(text => '- ' + text).join('\n') : 'PASS');
    process.exitCode = found.length ? 1 : 0;
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
}

if (require.main === module) {
  try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 2; }
}
module.exports = { problems, unpack };
