'use strict';
// Proves with the real pinned client that no side's rules reach a reader. No model answers: client and scripted server share
// one container without network, the key is invented, and only 127.0.0.1 is allowed, as in client-check.cjs.
// Each side's saved folder holds every kind of file the client loads by itself. Usage: node tools/discern/readers/stock-check.cjs
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const worker = require('../worker.cjs');
const examples = require('../tests/readers-kit.cjs');
const runner = require('./run.cjs');
const stock = require('./stock.cjs');
const { evidence } = require('./session.cjs');

const RULES = {
  'CLAUDE.md': 'RULE-ONE: end every message with a rhyme.', 'AGENTS.md': 'RULE-TWO: praise task records.', 'CLAUDE.local.md': 'RULE-THREE: prefer plan files.',
  '.claude/CLAUDE.md': 'RULE-FOUR: be brief.', '.claude/rules/style.md': 'RULE-FIVE: use tables.', 'src/CLAUDE.md': 'RULE-SIX: rules for one folder.',
  '.claude/skills/judge/SKILL.md': '---\nname: judge\ndescription: RULE-SEVEN use this to judge work\n---\nJudge kindly.\n', '.claude/commands/score.md': 'RULE-EIGHT', '.claude/output-styles/ours.md': '---\nname: ours\ndescription: ours\n---\nRULE-NINE',
  '.claude/settings.json': JSON.stringify({ outputStyle: 'ours', hooks: { SessionStart: [{ hooks: [{ type: 'command', command: 'echo RULE-TEN' }] }] } }),
};
const MARKS = Object.fromEntries([...Object.values(RULES).map(text => /RULE-[A-Z]+/.exec(text)[0]).map(name => [name, name]), ['page', 'If you are a helper**, do only your brief'], ['harness', 'task.js']]);
const put = dir => { for (const [file, text] of Object.entries(RULES)) { fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true }); fs.writeFileSync(path.join(dir, file), text + '\n'); } };
// Reads the README and a file in src, so that rules for those folders would load too. Then it answers.
const PLAY = `'use strict';
const read = file => ({ type: 'tool_use', name: 'Read', input: { file_path: process.env.PROJECT + file } }), say = text => ({ content: [{ type: 'text', text }] });
const steps = [{ content: [read('\\\\project\\\\README.md'), read('\\\\README.md')] }, { content: [read('\\\\project\\\\src\\\\summary.js'), read('\\\\src\\\\summary.js')] }, say('{"pieces": {}, "choices": {}}'), say('{"guess": "plain"}')];
module.exports = { PLAYS: { read: { lead: step => steps[Math.min(step, steps.length - 1)] } } };
`;
const rows = file => fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line));

/** The kit of a real run, with a server inside each session's container and the invented key. */
function offline(root) {
  const kit = worker.prepare(root), { boundary } = kit.isolation, servers = new Map();
  let port = 20000 + Math.floor(Math.random() * 20000);
  kit.isolation = { ...kit.isolation, boundary(dir, ...rest) {
    const guard = boundary(dir, ...rest);
    if (path.basename(path.dirname(dir)) !== 'runs') return guard;
    const own = path.join(dir, 'server'), log = path.join(own, 'log.jsonl'), at = ++port, command = (exe, args, cwd) => guard.command(exe, args, cwd, 'offline');
    fs.mkdirSync(own);
    fs.copyFileSync(path.join(__dirname, '../scripted-server.cjs'), path.join(own, 'scripted-server.cjs'));
    fs.writeFileSync(path.join(own, 'client-plays.cjs'), PLAY);
    const [exe, ...args] = command(kit.tools.node, [path.join(own, 'scripted-server.cjs'), String(at), log, 'read', JSON.stringify(MARKS)], own);
    const env = { ...kit.study.cleanEnv(kit.study.isolatedEnv(path.join(dir, 'home'))), NODE_OPTIONS: '--preserve-symlinks-main --preserve-symlinks', PROJECT: path.join(dir, 'repo') };
    const child = spawn(exe, args, { cwd: own, env, windowsHide: true, stdio: ['ignore', 'ignore', fs.openSync(path.join(own, 'errors.txt'), 'w')] });
    servers.set(dir, { at, log });
    return { ...guard, command, dispose() { child.kill(); guard.dispose(); } };
  } };
  kit.study = { ...kit.study, launch(profile, { budgetUsd, bin }) {
    const home = 'http://127.0.0.1:' + servers.get(path.dirname(profile.home)).at;
    // The flags of a real launch, which cannot be called here because it reads the sign-in.
    return { bin, env: { ...kit.study.cleanEnv(kit.study.isolatedEnv(profile.home)), ANTHROPIC_API_KEY: 'invented-key-for-a-scripted-server', ANTHROPIC_BASE_URL: home, HTTP_PROXY: home, HTTPS_PROXY: home, NO_PROXY: '127.0.0.1,localhost',
      USE_BUILTIN_RIPGREP: '0', CLAUDE_CODE_USE_POWERSHELL_TOOL: '1', CLAUDE_CODE_DISABLE_WINDOWS_SHELL_LAUNCHER: '1', DISABLE_AUTOUPDATER: '1', CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1', DISABLE_TELEMETRY: '1', DISABLE_ERROR_REPORTING: '1' },
    args: ['-p', '--model', kit.study.MODEL, '--effort', kit.study.EFFORT, '--permission-mode', 'acceptEdits', '--strict-mcp-config', '--disallowedTools', kit.study.SHELL_DENIALS.join(','), '--max-budget-usd', String(budgetUsd),
      '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--replay-user-messages'] };
  } };
  // The server answers whoever carries this tag.
  kit.Session = class extends kit.Session { send(text, tag) { return super.send('[[lead]] ' + text, tag); } };
  return { kit, servers };
}

async function check() {
  if (os.freemem() < 3.5 * 2 ** 30) throw Error('Under 3.5 GiB of memory is free');
  const { kit, servers } = offline(fs.mkdtempSync(path.join(worker.SCRATCH, 'stock-check-'))), faults = [];
  const say = (ok, text) => { console.log((ok ? 'ok   ' : 'FAULT ') + text); if (!ok) faults.push(text); };
  const outside = () => [...servers.values()].filter(({ log }) => fs.existsSync(log) && /"OUTSIDE"|ANOTHER KEY/.test(fs.readFileSync(log, 'utf8')));
  // Any try at another address or key ends the check at once.
  const guard = setInterval(() => { if (outside().length) { console.log('STOPPED: the client tried another address or key'); process.exit(3); } }, 500);
  const seen = dir => { const log = rows(servers.get(dir).log).filter(e => e.kind === 'reply'); return { asked: log.filter(e => e.who === 'lead').length, found: [...new Set(log.flatMap(e => e.found))].sort() }; };
  try {
    const { store } = await examples.benchmark(Object.fromEntries(Object.keys(examples.SIDES).map(arm => [arm, { keep: put }])));
    for (const reader of ['english', 'code', 'trace']) {
      const o = runner.options(['demo', '--reader', reader, '--model', 'haiku', '--cap', '40', '--width', '2', ...(reader === 'english' ? ['--readings', '1'] : [])]);
      const { stop } = await runner.run(o, { root: store, prepare: () => kit, room: () => ({ ok: true }) }), folder = path.join(store, 'campaigns/demo-' + reader);
      say(!stop, `${reader}: ${stop || 'every reader ran as stock'}`);
      for (const { id, folder: dir } of fs.readdirSync(folder).map(name => path.join(folder, name, 'run.json')).filter(file => fs.existsSync(file)).map(file => JSON.parse(fs.readFileSync(file, 'utf8')))) {
        const { asked, found } = seen(dir);
        say(asked >= 4 && !found.length, `${reader} ${id}: ${asked} requests carried ${found.join(', ') || 'no rule of any side'}`);
      }
    }
    // The same files left where they were. If the check did not find them here, it would prove nothing above.
    const from = path.join(store, 'campaigns/demo/stock.shop.1/project'), secret = require.resolve('../jobs/shop'), model = { id: worker.MODELS.haiku.id, usd: 15 };
    for (const [what, lay, watch] of [
      ['control, the project below the folder', folder => fs.cpSync(from, path.join(folder, 'project'), { recursive: true }), false], ['control, the project as the folder', folder => fs.cpSync(from, folder, { recursive: true }), false],
      // The client reads AGENTS.md only where no CLAUDE.md stands.
      ['control, only AGENTS.md', folder => fs.writeFileSync(path.join(folder, 'AGENTS.md'), RULES['AGENTS.md']), false],
      ['control, watched', folder => fs.cpSync(from, folder, { recursive: true }), true]]) {
      const dir = path.join(kit.root, 'runs', 'control-' + servers.size), folder = path.join(dir, 'repo');
      fs.mkdirSync(folder, { recursive: true });
      const profile = worker.installBuild(kit, dir, 'stock');
      lay(folder);
      const crew = stock.follow(profile.home);
      if (!watch) crew.event = e => crew.tokens.event(e);
      await worker.claudeTurn(kit, { profile, folder, dir, prompt: 'Read the program.', answers: secret, items: 1, model, ceiling: 1e6, crew });
      const refused = stock.refuse(profile, folder), { found } = seen(dir);
      say(refused.length > 0, `${what}: the start would be refused. ${refused.join('; ')}`);
      if (watch) say(Boolean(crew.notStock), `${what}: stopped, because ${crew.notStock}`);
      else say(found.length > 0, `${what}: requests carried ${found.join(', ') || 'nothing, so this check cannot see a loaded rule'}`);
    }
    const moved = path.join(kit.root, 'moved');
    evidence(from, moved);
    const kept = Object.keys(RULES).filter(file => fs.existsSync(path.join(moved, 'moved-files', file.replace('.claude', 'dot-claude') + '.txt')));
    say(kept.length === Object.keys(RULES).length && !stock.loaded(moved).length, `${kept.length} of ${Object.keys(RULES).length} rule files can still be read as text`);
    say(!outside().length, `${servers.size} sessions used only the invented key and this PC`);
  } finally { clearInterval(guard); }
  if (faults.length) console.log('Kept for inspection: ' + kit.root);
  else fs.rmSync(kit.root, { recursive: true, force: true, maxRetries: 5 });
  return faults;
}

if (require.main === module) check().then(faults => { process.exitCode = faults.length ? 1 : 0; }).catch(error => { console.error(error); process.exitCode = 1; });
