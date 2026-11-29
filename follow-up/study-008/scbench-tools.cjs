'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { access, write } = require('./queued.cjs');
const spec = require('./slop.json');

const scratch = 'C:\\tmp\\h6';
const manifest = path.join(scratch, spec.id + '-tools.json');
const hash = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const run = (bin, args) => execFileSync(bin, args, { encoding: 'utf8', windowsHide: true, timeout: 300000 });
const pins = ['duckdb==1.1.1', 'sqlglot==24.1.3', 'jsonschema==4.21.1', 'pytest==8.3.2', 'PyYAML==6.0.3', 'ruamel.yaml==0.18.13'];

function prepare() {
  const support = access();
  const root = fs.mkdtempSync(path.join(scratch, 'study8-scb-tools-'));
  const tools = support.load('isolation').prepareToolchain(path.join(root, 'tools'));
  const wheelhouse = path.join(path.dirname(tools.python), 'offline-wheels');
  fs.mkdirSync(wheelhouse);
  const download = ['-I', '-m', 'pip', '--isolated', '--disable-pip-version-check', 'download',
    '--only-binary=:all:', '--index-url', 'https://pypi.org/simple', '--dest', wheelhouse];
  run(tools.python, download.concat(pins));
  run(tools.python, download.concat('jsonschema==4.17.3'));
  const installed = path.join(root, 'unpacked-wheels');
  run(tools.python, ['-I', '-m', 'pip', '--isolated', '--disable-pip-version-check', 'install', '--target', installed,
    '--no-index', '--find-links', wheelhouse, ...pins]);
  // A pip target move can retain private temporary-directory ACLs on Windows.
  fs.cpSync(installed, path.join(path.dirname(tools.python), 'Lib', 'site-packages'), { recursive: true });
  const version = run(tools.python, ['-I', '-c', 'import sys,duckdb,sqlglot,jsonschema,pytest,yaml,ruamel.yaml; print(sys.version.split()[0])']).trim();
  const wrapper = path.join(tools.cleanTools, 'pwsh.exe.ps1');
  const settings = "$env:PIP_NO_INDEX = '1'\n$env:PIP_FIND_LINKS = '" + wheelhouse.replaceAll("'", "''") + "'\n";
  fs.appendFileSync(wrapper, '\n' + settings);
  const wheels = Object.fromEntries(fs.readdirSync(wheelhouse).sort().map(name => [name, hash(path.join(wheelhouse, name))]));
  write(manifest, { parent: support.receipt.manifest, claude: hash(tools.bin), wrapper: hash(wrapper), pins,
    installed: run(tools.python, ['-I', '-m', 'pip', '--disable-pip-version-check', 'freeze']).trim().split(/\r?\n/), version, wheels, tools });
  console.log('Prepared Python ' + version + ', ' + Object.keys(wheels).length + ' pinned or hashed public wheels.');
}

function verified() {
  const ready = JSON.parse(fs.readFileSync(manifest, 'utf8'));
  const { tools } = ready;
  if (ready.parent !== access().receipt.manifest || hash(tools.bin) !== ready.claude ||
      hash(path.join(tools.cleanTools, 'pwsh.exe.ps1')) !== ready.wrapper) throw new Error('Prepared toolchain changed');
  for (const [file, digest] of Object.entries(ready.wheels)) {
    if (hash(path.join(path.dirname(tools.python), 'offline-wheels', file)) !== digest) throw new Error('Offline package drift');
  }
  return ready;
}

module.exports = { hash, manifest, scratch, verified };
if (require.main === module) prepare();
