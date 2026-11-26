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

function programme(id) {
  const spec = require('../protocol.json').campaigns[id];
  if (!spec) throw new Error('Unknown contained campaign: ' + id);
  const groups = spec.conditions.flatMap((condition, c) => spec.orders.map((order, r) => {
    const offset = spec.rotate ? (c * spec.orders.length + r) % order.length : 0;
    return { condition, repeat: r + 1, setups: [...order.slice(offset), ...order.slice(0, offset)] };
  }));
  const cases = groups.flatMap(g => g.setups.map(setup => 'r' + g.repeat + '-' + g.condition + '-' + setup));
  const limits = require('../protocol.json').limits;
  const nominalBudgetUsd = groups.reduce((n, g) => n + Math.round(limits[g.condition].usd * 100) * g.setups.length, 0) / 100;
  return { groups, cases, nominalBudgetUsd };
}
function checkStaged(staged, id, inputs) {
  const schedule = programme(id);
  if (JSON.stringify(staged?.campaigns?.[id]) !== JSON.stringify(schedule)) throw new Error('Missing or changed frozen case list for ' + id);
  const expected = staged.inputs;
  if (!expected || Object.keys({ ...expected, ...inputs }).some(key => expected[key] !== inputs[key])) throw new Error('Inputs differ from the contained manifest');
  return schedule;
}
module.exports = { checkStaged, inputHashes, programme };
