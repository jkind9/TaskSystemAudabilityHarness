'use strict';
const path = require('node:path');
const { files } = require('./replay.cjs');
const { sha256 } = require('./profile.cjs');

const study = path.resolve(__dirname, '..');
function inputHashes() {
  const names = files(study).filter(name => /^(?:protocol\.json$|e2e\/|fixtures\/|external\/)/.test(name) &&
    !/(?:^|\/)__pycache__\/|\.py[co]$/.test(name));
  return Object.fromEntries(names.map(name => [name, sha256(path.join(study, name))]));
}

function checkStaged(staged, id, phase, repeat, actual) {
  if (!staged || id !== staged.nextCampaign && id !== staged.trial?.campaign) return;
  if (id === staged.trial?.campaign && (phase !== staged.trial.condition || repeat !== staged.trial.repeat)) {
    throw new Error('The staged unscored trial takes ' + staged.trial.condition + ' repeat ' + staged.trial.repeat);
  }
  const mismatches = [...new Set([...Object.keys(staged.inputs), ...Object.keys(actual)])]
    .filter(key => actual[key] !== staged.inputs[key]);
  if (mismatches.length) throw new Error('Inputs differ from the staged manifest: ' + mismatches.join(', '));
}

module.exports = { checkStaged, inputHashes };
