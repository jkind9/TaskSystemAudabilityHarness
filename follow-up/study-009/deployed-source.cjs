'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { treeManifest } = require('./four-profile.cjs');
const { deployed, harnessTree } = require('../study-008/protocol.json');

const repo = path.resolve(__dirname, '../..');
const cache = path.join(repo, 'private');
// The original native stage has 781 files. Their bytes were checked against every blob in harnessTree.
const filesSha256 = '6b9981969b93a49b80f8a013f8193b9d83631082308b0f29e7a2f2f2db25758d';

function materialize(parent = cache) {
  fs.mkdirSync(parent, { recursive: true });
  parent = fs.realpathSync(parent);
  const destination = path.join(parent, 'replay-' + harnessTree.slice(0, 12));
  const receipt = path.join(destination, 'source.json');
  if (!fs.existsSync(destination)) {
    const staging = fs.mkdtempSync(path.join(parent, 'replay-'));
    try {
      const tree = execFileSync('git', ['-C', repo, 'rev-parse', deployed + ':harness'], { encoding: 'utf8', windowsHide: true }).trim();
      if (tree !== harnessTree) throw new Error('The deployed commit differs from the Study 8 harness tree');
      const ready = path.join(staging, 'snapshot');
      fs.mkdirSync(ready);
      const archive = path.join(staging, 'source.tar');
      execFileSync('git', ['-C', repo, '-c', 'core.autocrlf=false', 'archive', '-o', archive, deployed, 'harness'], { windowsHide: true });
      execFileSync('tar', ['-xf', archive, '-C', ready], { windowsHide: true });
      if (treeManifest(path.join(ready, 'harness')).filesSha256 !== filesSha256) throw new Error('Git exported different bytes from the original native stage');
      fs.writeFileSync(path.join(ready, 'source.json'), JSON.stringify({ revision: deployed, tree, filesSha256 }));
      try { fs.renameSync(ready, destination); }
      catch (error) { if (!fs.existsSync(receipt)) throw error; }
    } finally {
      if (path.dirname(fs.realpathSync(staging)) === parent) fs.rmSync(staging, { recursive: true, force: true });
    }
  }
  const input = JSON.parse(fs.readFileSync(receipt, 'utf8'));
  const harness = path.join(destination, 'harness');
  if (input.revision !== deployed || input.tree !== harnessTree || input.filesSha256 !== filesSha256 ||
      treeManifest(harness).filesSha256 !== filesSha256) {
    throw new Error('The cached deployed source differs from its receipt: ' + destination);
  }
  return harness;
}

let root;
function deployedPath(...parts) {
  root ||= materialize();
  return path.join(root, ...parts);
}

// Run `node follow-up/study-009/deployed-source.cjs` to materialize and verify the replay input.
if (require.main === module) console.log(deployedPath());
module.exports = { deployedPath, materialize };
