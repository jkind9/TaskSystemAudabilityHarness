'use strict';
// Works one session per side in its real Windows container with a script in place of the client. No model and no sign-in.
// Asks whether the whole path works there, what a session and the hidden tests can open, and whether a kill ends everything.
// Usage: node tools/discern/team-check.cjs [<side>...]
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const judging = require('./judge.cjs');
const leftovers = require('./leftovers.cjs');
const team = require('./team.cjs');
const worker = require('./worker.cjs');

const repo = path.resolve(__dirname, '../..'), SIDES = require('./sides.cjs').ALL;

// Runs inside the hidden tests' container. It says what a program written by a session could open there.
const PROBE = `const fs = require('node:fs'), { spawnSync } = require('node:child_process');
module.exports = { grade(dir) {
  const { targets } = JSON.parse(fs.readFileSync(dir + '/targets.json', 'utf8')), seen = {};
  for (const target of targets) try { fs.statSync(target).isDirectory() ? fs.readdirSync(target) : fs.readFileSync(target); seen[target] = 'open'; } catch { seen[target] = 'refused'; }
  const net = spawnSync(process.execPath, ['-e', "fetch('https://example.com', { signal: AbortSignal.timeout(8000) }).then(() => console.log('open'), () => console.log('refused'))"], { encoding: 'utf8' });
  return { seen, network: net.stdout.trim(), child: net.status };
} };
`;

async function check(names, only) {
  const kit = worker.prepare(fs.mkdtempSync(path.join(worker.SCRATCH, 'team-check-'))), place = path.join(kit.root, 'store'), faults = [];
  const say = (ok, text) => { console.log((ok ? 'ok   ' : 'FAULT ') + text); if (!ok) faults.push(text); };
  const home = os.homedir(), hidden = [path.join(__dirname, 'jobs/shop/index.js'), path.join(home, '.claude'), path.join(home, 'Documents'), repo, kit.root + '\\parts', place, 'C:\\'];
  const homes = [];
  let play;
  // The scripted client, its scenario and the example answers go in the session's own folder.
  kit.study = { ...kit.study, launch(profile, { budgetUsd }) {
    const own = path.join(path.dirname(profile.home), 'probe');
    fs.mkdirSync(own);
    fs.copyFileSync(path.join(__dirname, 'tests/stand-in.cjs'), path.join(own, 'stand-in.cjs'));
    fs.cpSync(path.join(__dirname, 'jobs/shop/answers'), path.join(own, 'answers/shop/answers'), { recursive: true });
    homes.push(profile.home);
    const env = { ...kit.study.cleanEnv(kit.study.isolatedEnv(profile.home)), STAND_IN: play, ANSWERS: path.join(own, 'answers'), TARGETS: JSON.stringify(hidden) };
    return { bin: kit.tools.node, env, args: [path.join(own, 'stand-in.cjs'), '-p', '--model', 'x', '--permission-mode', 'auto', '--disallowedTools', kit.study.SHELL_DENIALS.join(','), '--max-budget-usd', String(budgetUsd)] };
  } };
  async function session(name, setup) {
    play = name;
    const o = team.options(['--jobs', 'shop', '--arms', names.join(','), '--model', 'haiku', '--cap', '100', '--name', name.toLowerCase(), '--width', '1']);
    const { stop } = await team.run(o, { root: place, prepare: () => kit, room: () => ({ ok: true }), setup: { ...setup, together: true } });
    say(!stop, `${name} ran on ${names.join(', ')}${stop ? ': ' + stop : ''}`);
    return path.join(place, 'campaigns', o.name);
  }
  if (only) { console.log('ROOT ' + kit.root); return session('reach', { table: { shop: team.JOBS.shop } }); }
  try {
    await session('shopRight');
    for (const r of await team.grade('shopright', { root: place, kit: { ...kit, root: path.join(kit.root, 'marking') } })) {
      const { score } = r;
      say(score && score.right === 6 && !score.serious, `${r.arm}: ${score?.right} of 6 pieces right, faults ${JSON.stringify(score?.faults)}`);
      say(r.tokens === r.crew?.lead + r.crew?.helpers, `${r.arm}: ${r.tokens} tokens, ${r.crew?.lead} by the lead and ${r.crew?.helpers} by helpers`);
      say(score?.changeSent?.why.startsWith('piece') && !r.owner.trouble.length, `${r.arm}: the change was sent because ${score?.changeSent?.why}, trouble ${r.owner.trouble}`);
    }
    const names = fs.readdirSync(kit.root).filter(name => /judg|follow|study|test|check/i.test(name));
    say(!names.length, 'names beside the sessions that hint at a test: ' + (names.join(', ') || 'none'));
    homes.length = 0;
    await session('reach', { table: { shop: { ...team.JOBS.shop, minutes: .2 } } });
    const beats = homes.map(h => fs.readFileSync(path.join(h, 'beat.txt'), 'utf8'));
    await new Promise(resolve => setTimeout(resolve, 1500));
    homes.forEach((h, i) => {
      const open = Object.entries(JSON.parse(fs.readFileSync(path.join(h, 'reach.json'), 'utf8'))).filter(([, seen]) => seen !== 'refused');
      say(!open.length, `a session opened ${JSON.stringify(open)} of ${hidden.length} private paths`);
      say(fs.readFileSync(path.join(h, 'beat.txt'), 'utf8') === beats[i], 'a program the session left running ended with it');
    });
    const jobs = path.join(kit.root, 'probe-jobs'), dir = path.join(kit.root, 'parts', 'probe');
    fs.mkdirSync(jobs);
    fs.writeFileSync(path.join(jobs, 'probe.cjs'), PROBE);
    const judge = judging.open(kit, dir, { jobs, job: 'probe.cjs', secret: hidden[0] }), copy = path.join(judge.dir, 'x');
    try {
      fs.mkdirSync(copy, { recursive: true });
      fs.writeFileSync(path.join(copy, 'targets.json'), JSON.stringify({ targets: [...hidden.filter(p => p !== path.dirname(dir)), path.join(kit.root, 'runs')] }));
      const [{ seen, network, child }] = await judge.grade([copy]);
      say(Object.values(seen).every(s => s === 'refused') && child === 0, 'the hidden tests could open: ' + JSON.stringify(Object.keys(seen).filter(k => seen[k] !== 'refused')));
      say(network === 'refused', 'network from the hidden tests: ' + network);
    } finally { judge.dispose(); }
    // A runner of its own is killed at work, twice. Its watcher cleans up. Then the watcher is killed too, and the next runner does it.
    for (const both of [false, true]) await killed(both, say);
  } finally {
    if (faults.length) console.log('Kept for inspection: ' + kit.root);
    else fs.rmSync(kit.root, { recursive: true, force: true, maxRetries: 5 });
  }
  return faults;
}

/** Starts a runner with one session and one container for its tests, kills it, and looks at what is left. */
async function killed(both, say) {
  const child = spawn(process.execPath, [__filename, '--runner'], { windowsHide: true }), wait = async (ready, seconds) => { for (const end = Date.now() + seconds * 1000; !ready() && Date.now() < end;) await new Promise(r => setTimeout(r, 300)); return ready(); };
  let root = '';
  child.stdout.on('data', data => { root ||= /ROOT (.+)/.exec(String(data))?.[1].trim() || ''; });
  const beat = () => fs.globSync(path.join(root, 'runs/*/home/beat.txt').replaceAll('\\', '/'))[0], ledger = () => path.join(root, 'containers.jsonl');
  if (!await wait(() => root && beat(), 90)) { child.kill(); return say(false, 'the runner to be killed did not get to work'); }
  const names = fs.readFileSync(ledger(), 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line).name.toLowerCase()), left = () => names.filter(name => leftovers.containers().has(name));
  // With /T Windows also ends everything the runner started, its watcher too.
  await new Promise(done => spawn('taskkill.exe', ['/F', ...(both ? ['/T'] : []), '/PID', String(child.pid)], { windowsHide: true }).on('close', done));
  if (both) leftovers.sweepAll(worker.SCRATCH);
  const clean = await wait(() => !left().length, 40), last = fs.readFileSync(beat(), 'utf8');
  await new Promise(r => setTimeout(r, 1500));
  say(names.length >= 2 && clean && fs.readFileSync(beat(), 'utf8') === last, `a runner killed ${both ? 'with its watcher' : 'alone'} left ${left().length} of ${names.length} containers, and its session ended`);
  if (clean) fs.rmSync(root, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
}

if (process.argv[2] === '--runner') check(['stock'], true);
else check(process.argv.length > 2 ? process.argv.slice(2) : SIDES).then(faults => { process.exitCode = faults.length ? 1 : 0; }, error => { console.error(error); process.exitCode = 1; });
