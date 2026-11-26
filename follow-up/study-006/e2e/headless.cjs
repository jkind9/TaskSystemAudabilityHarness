'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { ROOT, must } = require('./profile.cjs');
const { checkScratch } = require('./isolation.cjs');

const root = path.resolve(__dirname, '../../..');
const entries = {
  comparator: path.join(__dirname, 'retest.cjs'),
  campaign: path.join(__dirname, 'campaign.cjs'),
  dry: path.join(__dirname, 'dry.cjs'),
  isolation: path.join(__dirname, 'isolation.cjs'),
  replay: path.join(__dirname, 'replay.cjs'),
  finish: path.join(process.env.USERPROFILE, '.claude', 'task-system', 'task.js'),
};

function inside(controller, action, args) {
  if (process.env.STUDY6_HEADLESS !== '1') throw new Error('Missing non-interactive station');
  const proof = must(controller, ['proof']).trim();
  if (proof !== 'non-interactive') throw new Error('Child inherited an interactive station');
  console.log('Verified non-interactive window station for the runner and its child.');
  if (action === 'probe') return 0;
  const child = spawn(process.execPath, [entries[action], ...(action === 'finish' ? ['finish'] : []), ...args],
    { cwd: root, windowsHide: true, stdio: 'inherit' });
  return new Promise(resolve => child.once('close', code => resolve(code ?? 1)));
}

async function main() {
  const [, , action, ...args] = process.argv;
  if (action === '--inside') return inside(args[0], args[1], args.slice(2));
  if (action !== 'probe' && !Object.hasOwn(entries, action)) throw new Error('Expected probe, comparator, isolation, replay, dry, campaign or finish');
  const dir = fs.mkdtempSync(path.join(ROOT, 'headless-'));
  checkScratch(dir);
  const controller = path.join(dir, 'controller.exe');
  const compiler = path.join(process.env.SystemRoot, 'Microsoft.NET', 'Framework64', 'v4.0.30319', 'csc.exe');
  must(compiler, ['/nologo', '/platform:x64', '/out:' + controller, path.join(__dirname, 'IsolatedProcess.cs')]);
  const child = spawn(controller, ['headless', '', '', root, process.execPath, __filename, '--inside', controller, action, ...args],
    { cwd: root, windowsHide: true, stdio: 'inherit' });
  for (const signal of ['SIGINT', 'SIGBREAK']) process.once(signal, () => child.kill());
  return new Promise(resolve => child.once('close', code => resolve(code ?? 1)));
}

if (require.main === module) {
  main().then(code => { process.exitCode = code; }).catch(error => { console.error(error.message); process.exitCode = 1; });
}
