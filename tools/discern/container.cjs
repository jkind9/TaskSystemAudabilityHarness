'use strict';
// What a session needs inside its Windows container to do ordinary work. It is the same for every set-up and opens no
// folder that was closed before. container-check.cjs proves both without a model.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const windows = process.env.SystemRoot || 'C:\\Windows';
const own = path.join(__dirname, 'container');

/** Builds the PowerShell module in `target`. Its three commands are compiled from Items.cs, which stays out of the session. */
function modules(target) {
  const folder = path.join(target, 'Microsoft.PowerShell.Management'), net = path.join(windows, 'Microsoft.NET');
  const library = name => path.join(net, 'assembly', 'GAC_MSIL', name, 'v4.0_3.0.0.0__31bf3856ad364e35', name + '.dll');
  fs.cpSync(path.join(own, 'modules'), target, { recursive: true });
  const p = spawnSync(path.join(net, 'Framework64', 'v4.0.30319', 'csc.exe'), ['/nologo', '/target:library', '/out:' + path.join(folder, 'Items.dll'), '/reference:' + library('System.Management.Automation'),
    '/reference:Windows=' + library('Microsoft.PowerShell.Commands.Management'), path.join(own, 'Items.cs')], { encoding: 'utf8', windowsHide: true });
  if (p.status !== 0) throw Error('Could not build the PowerShell module: ' + (p.stdout || p.error?.message));
}

/** Adds the three repairs to a prepared kit: the PowerShell module and the test helper beside the tools, and the Python one in the shared Python. */
function repair(kit, python) {
  kit.tools.modules = path.join(kit.tools.cleanTools, 'modules');
  modules(kit.tools.modules);
  kit.tools.oneProcess = path.join(kit.tools.cleanTools, 'one-process-tests.cjs');
  fs.copyFileSync(path.join(own, 'one-process-tests.cjs'), kit.tools.oneProcess);
  const from = fs.readFileSync(path.join(own, 'sitecustomize.py')), to = path.join(path.dirname(python), 'Lib', 'sitecustomize.py');
  if (!fs.existsSync(to) || !fs.readFileSync(to).equals(from)) fs.writeFileSync(to, from);
}

/** The variables every program in a session starts with, besides its own home folder and sign-in. */
function variables(kit, guard, folder) {
  // PowerShell finds a command in the first of these folders that has it.
  const modules = [kit.tools.modules, path.join(process.env.ProgramFiles || 'C:\\Program Files', 'WindowsPowerShell', 'Modules'), path.join(windows, 'System32', 'WindowsPowerShell', 'v1.0', 'Modules')];
  return { PATH: guard.toolPath, STUDY6_REPO_ROOT: folder, PSModulePath: modules.join(path.delimiter),
    NODE_OPTIONS: '--preserve-symlinks-main --preserve-symlinks --require=' + kit.tools.stdio + ' --require=' + kit.tools.oneProcess };
}

module.exports = { modules, repair, variables };
