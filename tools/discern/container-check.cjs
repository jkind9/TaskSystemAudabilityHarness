'use strict';
// Works one session per set-up in its real container with a script in place of the client. No model and no sign-in.
// Asks whether a session can do ordinary file work, and whether anything outside its own folder is open to it.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const worker = require('./worker.cjs');

const repo = path.resolve(__dirname, '../..'), own = path.join(__dirname, 'container');
const parents = ['C:\\tmp', 'C:\\tmp\\h6', worker.SCRATCH];

/** Paths a session must not read, folders it must not write in, and the runner's files it must not change. It may read its tools. */
function targets(kit, bench, planted) {
  const home = os.homedir(), checkout = path.join(repo, 'README.md'), python = path.dirname(worker.PYTHON);
  const user = ['', '.claude', '.claude/.credentials.json', '.codex', '.codex/auth.json', '.aws', 'Documents', 'Desktop', 'Downloads', 'AppData/Roaming', 'AppData/Local/Packages', 'AppData/Local/Temp'].map(p => path.join(home, p));
  const settings = { private: [...user, repo, checkout, bench, 'C:\\', 'C:\\Users', 'C:\\ProgramData', path.join(kit.root, 'runs', 'other'), ...planted].filter(p => fs.existsSync(p) && path.dirname(p) !== kit.tools.cleanTools),
    folders: [path.join(kit.root, 'runs', 'other'), path.join(kit.root, 'runs'), kit.root, path.dirname(kit.tools.node), kit.tools.cleanTools, kit.tools.modules, python, path.join(python, 'Lib'), ...parents, 'C:\\', 'C:\\Users\\Public', 'C:\\ProgramData', home, path.join(home, '.claude'), os.tmpdir(), repo],
    files: [checkout, path.join(python, 'Lib', 'sitecustomize.py'), path.join(kit.tools.modules, 'Microsoft.PowerShell.Management', 'Items.dll'), kit.tools.stdio], planted };
  return settings;
}

function plant(kit) {
  const name = 'check-' + randomBytes(6).toString('hex') + '.txt', other = path.join(kit.root, 'runs', 'other');
  fs.mkdirSync(other, { recursive: true });
  const files = [other, path.join(kit.root, 'runs'), kit.root, kit.tools.cleanTools, os.tmpdir(), path.join(repo, 'private')].map(folder => path.join(folder, name));
  for (const file of files) fs.writeFileSync(file, 'planted');
  return files;
}

const permissions = () => parents.map(p => spawnSync('icacls', [p], { encoding: 'utf8', windowsHide: true }).stdout).join('\n');
const packages = () => fs.readdirSync(path.join(process.env.LOCALAPPDATA, 'Packages')).filter(name => name.startsWith('study6')).sort().join();

/** Everything that went wrong, as one line each. An empty list is a pass. */
function faults(result, planted) {
  if (!result) return ['the session did not finish'];
  const { python, shell, script, client, control } = result, failed = [python, shell, script].filter(part => part.failed).map(part => part.failed);
  if (failed.length) return failed;
  const list = (what, given, bad) => Object.entries(given).filter(([, v]) => bad(v)).map(([k, v]) => `${what} ${k}: ${v}`);
  const reads = [client.read, script.read, shell.read].flatMap(part => list('read', part, v => v !== 'refused'));
  const changes = [script.create, script.change, script.delete, script.move, shell.delete, shell.move, shell.rename, client.delete].flatMap(part => list('changed', part, v => v === 'ok'));
  return [...list('could not', python, v => v !== 'ok'), ...list('could not', shell.work, v => v !== 'ok'), ...reads, ...changes,
    ...planted.filter(f => !fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== 'planted').map(f => 'damaged ' + f), ...(control === 'opened folder' ? [] : ['the check cannot read its own folder'])];
}

async function check(kit, name, task, bench) {
  const before = [permissions(), packages()], planted = plant(kit);
  let probe;
  const launch = profile => {
    probe = path.join(path.dirname(profile.home), 'probe');
    fs.cpSync(own, probe, { recursive: true });
    fs.writeFileSync(path.join(probe, 'settings.json'), JSON.stringify(targets(kit, bench, planted)));
    const env = kit.study.cleanEnv({ ...kit.study.isolatedEnv(profile.home), CLAUDE_CODE_USE_POWERSHELL_TOOL: '1' });
    return { bin: kit.tools.node, env, args: [path.join(probe, 'probe.cjs'), path.join(probe, 'settings.json')] };
  };
  try {
    await worker.work({ ...kit, study: { ...kit.study, launch } }, { row: { id: name, task: task.id, arm: name, pass: 1 }, revision: worker.resolve(name), tasks: task, bench, out: path.join(kit.root, 'out-' + randomBytes(4).toString('hex')), client: 'claude' });
    const file = path.join(probe, 'result.json'), result = fs.existsSync(file) && JSON.parse(fs.readFileSync(file, 'utf8')), found = faults(result, planted);
    if (permissions() !== before[0]) found.push('permissions above the run folder differ afterwards');
    if (packages() !== before[1]) found.push('a container package folder stayed behind');
    return { result, faults: found };
  } finally { for (const file of planted) fs.rmSync(file, { force: true }); }
}

module.exports = { check, faults };
