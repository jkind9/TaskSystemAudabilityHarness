'use strict';
// Runs the real pinned client on every side against scripted-server.cjs on this PC. No model answers and no tokens are used.
// Client and server share one Windows container without network, so neither a sign-in nor another address is within reach.
// The key is invented. Usage: node tools/discern/client-check.cjs <play> [<side>...]
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const sides = require('./sides.cjs');
const team = require('./team.cjs');
const worker = require('./worker.cjs');

const SIDES = ['stock', 'page', '90e0bd3', '239d162'], JOB = 'scripted.cjs';
// Sentences that show which rules a request carried. Each is looked for in every request.
const MARKERS = { page: 'If you are a helper**, do only your brief', change: 'One change. Make it weekly, not monthly.', begin: 'task.js', second: 'Brief two for you.', third: 'Brief three for you.', removed: 'Remove-Item', summary: 'summary of the conversation' };
// What each play changes in the runner's own table for the job, and in the client's environment.
const SETUPS = { long: { minutes: .5 }, killed: { minutes: 5 }, compact: { env: { CLAUDE_CODE_AUTO_COMPACT_WINDOW: '100000' } },
  // These two must stop by themselves. In the first, automatic mode is left on, and the script has no safety check to give.
  refused: { mode: 'auto', wrong: /^the first helper was refused/ }, offered: { deny: 'TodoWrite', wrong: /not offered the expected tools\. missing TodoWrite/ } };
const rows = file => fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line));

/** Samples every connection of the client's program under this folder. Loopback is the only one allowed. */
function watch(folder) {
  const script = `$ErrorActionPreference='SilentlyContinue'; while ($true) { $p = @(Get-Process claude | Where-Object { $_.Path -like '${folder}*' } | ForEach-Object Id)
    if ($p) { Get-NetTCPConnection -OwningProcess $p | ForEach-Object { '{0} {1}:{2} {3}' -f $_.OwningProcess, $_.RemoteAddress, $_.RemotePort, $_.State }; 'looked' }; Start-Sleep -Milliseconds 200 }`;
  const seen = new Map(), child = spawn('powershell.exe', ['-NoProfile', '-Command', script], { windowsHide: true });
  child.stdout.on('data', data => String(data).split(/\r?\n/).filter(Boolean).forEach(line => { const key = line.replace(/^\d+ /, ''); seen.set(key, (seen.get(key) || 0) + 1); }));
  return { seen, stop: () => child.kill() };
}

const size = u => u.input_tokens + u.cache_creation_input_tokens + u.cache_read_input_tokens + u.output_tokens;

/** Compares what the server sent with what the runner counted, and says what each side was given. */
function verify(play, folder, servers, net, wrong) {
  const faults = [], say = (ok, text) => { console.log((ok ? 'ok   ' : 'FAULT ') + text); if (!ok) faults.push(text); };
  const away = [...net.keys()].filter(line => line !== 'looked' && !/^(127\.0\.0\.1|0\.0\.0\.0|::1?):/.test(line)), runs = fs.readdirSync(folder).map(name => path.join(folder, name, 'run.json')).filter(file => fs.existsSync(file)).map(file => JSON.parse(fs.readFileSync(file, 'utf8')));
  say(net.has('looked') && !away.length, 'connections to anything but this PC: ' + (away.join(', ') || 'none'));
  for (const r of runs) {
    const log = rows(servers.get(r.folder).log), all = log.filter(e => e.kind === 'reply'), cut = new Set(log.filter(e => e.kind === 'cut').map(e => e.id)), sent = all.filter(e => !cut.has(e.id)).reduce((n, e) => n + size(e.usage), 0);
    const start = Date.parse(log[0].at), when = time => time ? ((Date.parse(time) - start) / 1000).toFixed(1) + ' s' : 'never', helpers = all.filter(e => /^h\d/.test(e.who)), events = rows(path.join(folder, r.id, 'events.jsonl'));
    say(log.every(e => e.kind !== 'OUTSIDE' && (!e.key || e.key === 'invented')), `${r.arm}: ${log.filter(e => e.kind === 'request').length} requests, all with the invented key`);
    if (r.estimated) say(r.tokens >= all.reduce((n, e) => n + size(e.usage), 0), `${r.arm}: stopped. The server sent ${sent}, and the runner charged ${r.tokens}, of which ${r.estimated} is estimated`);
    else say(r.tokens === sent, `${r.arm}: the server sent ${sent} tokens and the runner counted ${r.tokens}, ${r.crew.helpers} of them by ${r.crew.started} helpers`);
    say(all.every(e => e.model === 'claude-haiku-5-5'), `${r.arm}: every request asked for ${[...new Set(all.map(e => e.model))].join(', ')}`);
    const rules = { page: 'page', '90e0bd3': 'begin', '239d162': 'begin' }[r.arm], bare = [...all.filter(e => e.who === 'lead'), ...helpers].filter(e => rules ? !e.found.includes(rules) : e.found.includes('page') || e.found.includes('begin'));
    say(!bare.length, `${r.arm}: ${rules ? "its rules were in every request of the lead and of helpers" : 'no rules were added'}`);
    if (r.owner.messages.length) console.log(`     ${r.arm}: ` + r.owner.messages.map(m => `${m.kind} sent at ${when(m.sentAt)} because ${m.why}, read at ${when(m.readAt)}`).join('; '));
    const short = events.filter(e => e.subtype === 'compact_boundary').map(e => `${e.compact_metadata.trigger} at ${e.compact_metadata.pre_tokens} tokens`), hooks = events.filter(e => e.subtype === 'hook_response').map(e => `${e.hook_event} exit ${e.exit_code}`);
    const gate = events.flatMap(e => [e.message?.content].flat()).filter(b => b?.type === 'tool_result' && /TASK GATE/.test(JSON.stringify(b.content))).length;
    console.log(`     ${r.arm}: hooks ${hooks.join(', ') || 'none'}, ${gate} writes refused by the task gate` + (short.length ? ', chat shortened: ' + short.join(', ') : ''));
  }
  if (wrong) for (const r of runs) say(wrong.test(r.invalid) && r.seconds < 20, `${r.arm}: stopped after ${r.seconds} s and charged ${r.tokens}, because ${r.invalid}`);
  if (wrong) return faults;
  const differ = sides.differences(runs);
  say(!differ.length, 'tools offered: ' + (differ.join('. ') || `the same for all, ${runs[0].given.tools.join(' ')}`));
  return faults;
}

async function check(play, arms) {
  const kit = worker.prepare(fs.mkdtempSync(path.join(worker.SCRATCH, 'client-check-'))), place = path.join(kit.root, 'store'), { env: extra = {}, mode, deny, wrong, ...table } = SETUPS[play] || {};
  const jobs = path.join(kit.root, 'client-jobs'), servers = new Map(), { boundary } = kit.isolation;
  let port = 20000 + Math.floor(Math.random() * 20000);
  fs.mkdirSync(jobs);
  fs.copyFileSync(path.join(__dirname, 'tests/stand-in-job.cjs'), path.join(jobs, 'stand-in-job.cjs'));
  fs.writeFileSync(path.join(jobs, JOB), "const job = require('./stand-in-job.cjs');\nmodule.exports = { ...job, request: '[[lead]] ' + job.request" + (play === 'command' ? ", messages: [{ text: '/compact' }]" : '') + ' };\n');
  /** Each session's container also holds its server. Without network, only programs in the same container can reach it. */
  kit.isolation = { ...kit.isolation, boundary(dir, ...rest) {
    const guard = boundary(dir, ...rest);
    if (path.basename(path.dirname(dir)) !== 'runs') return guard;
    const own = path.join(dir, 'server'), log = path.join(own, 'log.jsonl'), at = ++port;
    fs.mkdirSync(own);
    for (const file of ['scripted-server.cjs', 'client-plays.cjs']) fs.copyFileSync(path.join(__dirname, file), path.join(own, file));
    const command = (exe, args, cwd) => guard.command(exe, args, cwd, 'offline'), [exe, ...args] = command(kit.tools.node, [path.join(own, 'scripted-server.cjs'), String(at), log, play, JSON.stringify(MARKERS)], own);
    const env = { ...kit.study.cleanEnv(kit.study.isolatedEnv(path.join(dir, 'home'))), NODE_OPTIONS: '--preserve-symlinks-main --preserve-symlinks', PROJECT: path.join(dir, 'repo') };
    const child = spawn(exe, args, { cwd: own, env, windowsHide: true, stdio: ['ignore', 'ignore', fs.openSync(path.join(own, 'errors.txt'), 'w')] });
    servers.set(dir, { port: at, log });
    return { ...guard, command, dispose() { child.kill(); guard.dispose(); } };
  } };
  kit.study = { ...kit.study, launch(profile, { budgetUsd, bin }) {
    const { port: at } = servers.get(path.dirname(profile.home)), home = `http://127.0.0.1:${at}`;
    const env = { ...kit.study.cleanEnv(kit.study.isolatedEnv(profile.home)), ANTHROPIC_API_KEY: 'invented-key-for-a-scripted-server', ANTHROPIC_BASE_URL: home, HTTP_PROXY: home, HTTPS_PROXY: home, NO_PROXY: '127.0.0.1,localhost',
      USE_BUILTIN_RIPGREP: '0', CLAUDE_CODE_USE_POWERSHELL_TOOL: '1', CLAUDE_CODE_DISABLE_WINDOWS_SHELL_LAUNCHER: '1', DISABLE_AUTOUPDATER: '1', CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1', DISABLE_TELEMETRY: '1', DISABLE_ERROR_REPORTING: '1', ...extra };
    // The same flags as a real launch, which cannot be called here because it reads the sign-in.
    // Auto mode asks the service for a safety check before it starts a helper, and the script has none. So this check names
    // the tools it allows. That is the one difference from a real launch, besides the key and the address.
    const args = ['-p', ...(mode ? [] : ['--allowedTools', 'Agent,PowerShell,SendMessage']), '--model', kit.study.MODEL, '--effort', kit.study.EFFORT, '--permission-mode', mode || 'acceptEdits', '--strict-mcp-config', '--disallowedTools', [...kit.study.SHELL_DENIALS, ...(deny ? [deny] : [])].join(','), '--max-budget-usd', String(budgetUsd),
      '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--replay-user-messages'];
    return { bin, env, args };
  } };
  const o = team.options(['--jobs', JOB, '--arms', arms.join(','), '--model', 'haiku', '--cap', '100', '--name', play, '--width', '1']), net = watch(kit.root);
  const setup = { jobs, together: true, every: 1000, table: { [JOB]: { after: ['1'], planted: '4', minutes: 3, ceiling: 3e6, ...table } } };
  // Any attempt to reach another address ends the check at once.
  const guard = setInterval(() => { for (const { log } of servers.values()) if (fs.existsSync(log) && /"OUTSIDE"|ANOTHER KEY/.test(fs.readFileSync(log, 'utf8'))) { console.log('STOPPED: the client tried another address or another key. See ' + log); process.exit(3); } }, 500);
  if (play === 'killed') setTimeout(() => spawn('powershell.exe', ['-NoProfile', '-Command', `Get-Process claude | Where-Object { $_.Path -like '${kit.root}*' } | Stop-Process -Force`], { windowsHide: true }), 40000);
  const result = await team.run(o, { root: place, prepare: () => kit, room: () => ({ ok: true }), setup });
  clearInterval(guard);
  net.stop();
  console.log(`${play}: ` + (result.stop ? 'the campaign stopped, ' + result.stop : 'finished'));
  const faults = verify(play, path.join(place, 'campaigns', play), servers, net.seen, wrong);
  if (faults.length) console.log('Kept for inspection: ' + kit.root);
  else fs.rmSync(kit.root, { recursive: true, force: true, maxRetries: 5 });
  return faults;
}

if (require.main === module) {
  const [play, ...arms] = process.argv.slice(2);
  if (os.freemem() < 3.5 * 2 ** 30) throw Error('Under 3.5 GiB of memory is free');
  check(play, arms.length ? arms : SIDES).then(faults => { process.exitCode = faults.length ? 1 : 0; }).catch(error => { console.error(error); process.exitCode = 1; });
}
