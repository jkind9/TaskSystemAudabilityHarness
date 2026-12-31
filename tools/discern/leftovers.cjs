'use strict';
// Cleans up after a runner that was killed. Each runner writes down its containers and starts a small watcher beside
// itself. When the runner is gone, the watcher ends the programs it left and removes those containers. If the watcher was
// killed too, the next runner does it at its start. Nothing outside the killed runner's own folder is touched.
const fs = require('node:fs');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');

const LEDGER = 'containers.jsonl', MAPPINGS = 'HKCU\\Software\\Classes\\Local Settings\\Software\\Microsoft\\Windows\\CurrentVersion\\AppContainer\\Mappings';
const quiet = { encoding: 'utf8', windowsHide: true, timeout: 60000 };

/** Windows can give a dead program's number to a new one. Then this waits longer than it needs, and removes nothing by mistake. */
function alive(pid) {
  try { process.kill(pid, 0); return true; } catch (error) { return error.code === 'EPERM'; }
}

/** The containers Windows knows, by name, with the id their permissions use. */
function containers() {
  const found = new Map();
  let id = null;
  for (const line of spawnSync('reg.exe', ['query', MAPPINGS, '/s', '/v', 'Moniker'], { ...quiet, maxBuffer: 1 << 26 }).stdout.split(/\r?\n/)) {
    id = /(S-1-15-2(?:-\d+)+)$/.exec(line)?.[1] || id;
    const name = /Moniker\s+REG_SZ\s+(\S+)/.exec(line)?.[1];
    if (name && id) found.set(name.toLowerCase(), id);
  }
  return found;
}

/** Removes what one dead runner left. Returns the containers that are still there. */
function sweep(root) {
  const ledger = path.join(root, LEDGER), launcher = path.join(root, 'tools', 'isolated-process.exe');
  if (!fs.existsSync(ledger)) return [];
  const noted = fs.readFileSync(ledger, 'utf8').split('\n').filter(Boolean).flatMap(line => { try { return [JSON.parse(line)]; } catch { return []; } });
  if (noted.some(entry => alive(entry.pid))) return [];
  const own = root.replaceAll("'", "''") + '\\*', here = containers(), left = noted.filter(entry => here.has(entry.name.toLowerCase()));
  spawnSync('powershell.exe', ['-NoProfile', '-Command', `Get-Process | Where-Object { $_.Path -like '${own}' } | Stop-Process -Force`], quiet);
  for (const { name, dir } of left) {
    for (let up = path.dirname(dir); up !== path.dirname(up); up = path.dirname(up)) spawnSync(launcher, ['traverse', 'remove', here.get(name.toLowerCase()), up], quiet);
    spawnSync(launcher, ['remove', name], quiet);
  }
  const still = left.length ? containers() : here, kept = left.filter(entry => still.has(entry.name.toLowerCase()));
  if (!kept.length) fs.rmSync(ledger, { force: true });
  return kept;
}

/** What earlier runners left in the scratch folder. */
function sweepAll(scratch) {
  for (const name of fs.existsSync(scratch) ? fs.readdirSync(scratch) : []) sweep(path.join(scratch, name));
}

/** Notes every container this runner makes, and starts its watcher. */
function guard(kit) {
  kit.tools.note = (name, dir) => fs.appendFileSync(path.join(kit.root, LEDGER), JSON.stringify({ name, dir, pid: process.pid }) + '\n');
  spawn(process.execPath, [__filename, String(process.pid), kit.root], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
}

async function watch(pid, root) {
  while (alive(pid)) await new Promise(resolve => setTimeout(resolve, 1000));
  // A program that is just ending can hold its container for a moment.
  for (let tries = 0; tries < 5 && sweep(root).length; tries++) await new Promise(resolve => setTimeout(resolve, 2000));
}

module.exports = { guard, sweep, sweepAll, containers, alive };

if (require.main === module) watch(Number(process.argv[2]), process.argv[3]);
