'use strict';
// Runs Study 5's three arms over several rounds, one lane at a time, scores each run and keeps a receipt.
//   A  the control harness, default tools
//   B  the variant harness (compact brief), default tools
//   C  the variant harness, the lane tool roster (--tools)
// Round 1 runs A B C, round 2 B C A, round 3 C A B. A finished run (run.json with an end time) is skipped,
// so the campaign can be restarted. Every run uses one frozen Claude Code binary (--bin) and the same
// pinned protocol; the arms differ only in the harness copy and the tools.
//   node campaign.cjs --root <study folder> --control <harness> --variant <harness> --protocol <file> --bin <claude.exe> --rounds 1..3 [--only A,C]
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync, execFileSync } = require('node:child_process');

const ORDER = [['A', 'B', 'C'], ['B', 'C', 'A'], ['C', 'A', 'B']];
const ROSTER = 'Bash,Read,Write,Edit,Grep,Glob';
const MODEL = 'claude-haiku-5-5';
const RUNNER = path.join(__dirname, '..', '..', 'study-004', 'e2e', 'run4.cjs');

function args(argv) {
  const a = { rounds: '1', only: 'A,B,C' };
  for (let i = 0; i < argv.length; i += 2) a[argv[i].replace(/^--/, '')] = argv[i + 1];
  for (const k of ['root', 'control', 'variant', 'protocol', 'bin']) if (!a[k]) throw new Error('missing --' + k);
  return a;
}

/** The shell's own Claude and harness variables do not reach the lane (a parent session id or effort setting would). */
const cleanEnv = () => Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(CLAUDE|CODEX|ECC|HARNESS|GIT_)/i.test(k)));
const sha = file => require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex');
/** A hash over the files of a harness copy, so a receipt names the exact copy. */
function treeHash(dir) {
  const files = [];
  const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (!['state', 'generated', 'node_modules', '.git', 'task_list'].includes(f.name)) walk(p); } else files.push(p); } };
  walk(dir);
  return require('node:crypto').createHash('sha256').update(files.sort().map(f => path.relative(dir, f).replace(/\\/g, '/') + ' ' + sha(f)).join('\n')).digest('hex').slice(0, 16);
}
const done = dir => { try { return Boolean(JSON.parse(fs.readFileSync(path.join(dir, 'run.json'), 'utf8')).ended); } catch { return false; } };

function runArm(a, arm, round) {
  const dir = path.join(a.root, 'r' + String(round).padStart(2, '0') + '-' + arm);
  if (done(dir)) return { dir, skipped: true };
  if (fs.existsSync(dir)) return { dir, aborted: 'folder exists without an end time: move it aside to rerun' };
  const harness = arm === 'A' ? a.control : a.variant, started = new Date().toISOString();
  const argv = [RUNNER, '--arm', 'single', '--harness', harness, '--dir', dir, '--model', MODEL, '--window', '100000', '--protocol', a.protocol, ...(arm === 'C' ? ['--tools', ROSTER] : [])];
  const r = spawnSync(process.execPath, argv, { cwd: path.dirname(RUNNER), env: { ...cleanEnv(), CLAUDE_BIN: a.bin }, encoding: 'utf8', windowsHide: true, timeout: 130 * 60000, maxBuffer: 16 * 1024 * 1024 });
  const entry = { arm, round, dir, started, ended: new Date().toISOString(), exit: r.status, stderr: (r.stderr || r.error?.message || '').slice(-400), harness: treeHash(harness), protocolSha256: sha(a.protocol), bin: a.bin, model: MODEL, tools: arm === 'C' ? ROSTER : 'default' };
  const score = path.join(a.root, 'scores', path.basename(dir) + '.json');
  fs.mkdirSync(path.dirname(score), { recursive: true });
  const s = spawnSync(process.execPath, [path.join(__dirname, 'score5.cjs'), dir, '--out', score], { encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024 });
  if (s.status !== 0) entry.scoreError = (s.stderr || '').slice(-400);
  else { const j = JSON.parse(fs.readFileSync(score, 'utf8')); entry.summary = { verified: j.verified, perVerified: j.cost?.perVerified, priced: j.cost?.priced, usd: j.cost?.usd, minutes: j.minutes, nudges: j.nudges, closedBecause: j.closedBecause, passed: j.study4?.passed + '/' + j.study4?.of }; }
  fs.appendFileSync(path.join(a.root, 'campaign.jsonl'), JSON.stringify(entry) + '\n');
  return entry;
}

if (require.main === module) {
  const a = args(process.argv.slice(2));
  for (const k of ['root', 'control', 'variant', 'protocol', 'bin']) a[k] = path.resolve(a[k]);
  fs.mkdirSync(a.root, { recursive: true });
  const version = execFileSync(a.bin, ['--version'], { encoding: 'utf8', env: cleanEnv() }).trim();
  console.log('Claude Code ' + version + ' at ' + a.bin);
  for (let round = 1; round <= Number(a.rounds); round++) for (const arm of ORDER[(round - 1) % 3]) {
    if (!a.only.split(',').includes(arm)) continue;
    console.log(new Date().toLocaleString('sv-SE'), 'round', round, 'arm', arm, 'starting');
    const r = runArm(a, arm, round);
    console.log(new Date().toLocaleString('sv-SE'), 'round', round, 'arm', arm, JSON.stringify(r.summary || { skipped: r.skipped, aborted: r.aborted, exit: r.exit, scoreError: r.scoreError }));
  }
}
module.exports = { ORDER, ROSTER };
