'use strict';
const path = require('node:path');
const { laneId } = require('./queue-claim.js');
const { section } = require('./lean-board.js');

const keys = ['model', 'lane'];
function fields(values) {
  return keys.filter(key => values[key] !== undefined).map(key => {
    if (!/^[A-Za-z0-9][A-Za-z0-9._:/-]{0,127}$/.test(values[key])) throw new Error('--' + key + ' needs one model or lane label.');
    return key + ': ' + values[key];
  });
}
function mismatch(item, model = process.env.HARNESS_MODEL, lane = laneId()) {
  if (item.lane && item.lane !== lane) return 'assigned to lane ' + item.lane;
  if (item.model && item.model !== model) return 'assigned to model ' + item.model;
  return '';
}
const suffix = item => {
  const parts = keys.filter(key => item[key]).map(key => key + ' ' + item[key]);
  return parts.length ? ' [' + parts.join(', ') + ']' : '';
};
const claimModel = item => item.model ? ' --model ' + item.model : '';

const TASK = 'node "' + path.join(__dirname, 'task.js').replace(/\\/g, '/') + '"';

function compact(item, ownerGoal, rules, steer, direction, builds) {
  return [
    item.id + ' ' + item.title + suffix(item),
    ownerGoal && 'Project: ' + section(ownerGoal, 'Project goal'),
    ownerGoal && 'Target: ' + section(ownerGoal, 'Session target'),
    ownerGoal && 'Done: ' + section(ownerGoal, 'Done looks like'),
    require('./plain-english.js').brief(item.text), 'Plan: ' + section(item.text, 'Plan'),
    item.adoptIf && 'Adopt if: ' + item.adoptIf, steer && 'Owner: ' + steer, direction, rules,
    ...builds, 'T = ' + TASK,
    'T begin --from ' + item.id + claimModel(item) + ' --files <paths>. Work after claim succeeds.',
    'Check T queue status for owner changes. T finish --item ' + item.id + ' --verdict measured --result <file> --checked "<command> -> <outcome>" --summary "<finding>". A last --run <check> replaces --checked. Commit the named evidence.',
  ].filter(Boolean).join('\n');
}
module.exports = { TASK, fields, mismatch, suffix, claimModel, compact };
