'use strict';

const { createHash } = require('node:crypto');
const { slots } = require('../8-conductor/practice.test.cjs');
const { schedule } = require('../../discern/plan.cjs');
const { quick } = require('../../discern/tasks.json');
const { answers, coding, reading } = require('../gate/rules.json');

const clients = ['H', 'L'];
const numbers = n => Array.from({ length: n }, (_, i) => String(i + 1).padStart(2, '0'));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const rotate = (list, n) => list.slice(n).concat(list.slice(0, n));

const practical = [
  ['language-test', 12, ['D', 'A'], 2, 4, 5],
  ['coding-test', 9, ['P', 'D', 'A'], 2, 90, 15],
  ['dialogue-test', 4, ['D', 'A', 'lead'], 2, 72, 45],
  ['cross-routing', 1, ['opposite'], 3, 6, 20],
  ['specialist-test', 6, ['B', 'C'], 3, 108, 45],
  ['routing-test', 9, ['single', 'fixed', 'selected'], 3, 162, 30],
  ['long-run', 4, ['solo', 'coordinated'], 3, 144, 60],
  ['replay-audit', 4, ['D', 'A', 'assembled'], 2, 12, 10],
];

function block(study, client, count, arms, repeats) {
  const seed = id => digest('231/' + study + '/' + client + '/' + id);
  const cases = numbers(count).sort((a, b) => seed(a).localeCompare(seed(b)));
  return cases.flatMap(id => {
    const initial = rotate(arms, parseInt(seed(id).slice(0, 2), 16) % arms.length);
    return numbers(repeats).flatMap(repeat => {
      const order = repeats === 3 && arms.length === 3 ? rotate(initial, repeat - 1)
        : repeat === '02' ? [...initial].reverse() : initial;
      return order.map(arm => ({ id: [id, repeat, arm].join('/'), caseId: id, repeat, arm, client }));
    });
  });
}

const calibration = () => clients.flatMap(client => numbers(10).map(n => ({
  id: 'calibrate/' + client + '/' + n, client, order: n % 2 ? 1 : 2,
})));

function readers(writers) {
  const facts = writers.flatMap(row => clients.map(client => ({ id: row.id + '/facts/' + client, client, report: row.id })));
  const pairs = writers.filter(row => row.arm === 'A').flatMap(({ caseId, repeat }) => {
    const pair = caseId + '/' + repeat;
    return clients.flatMap(client => [1, 2].map(order => ({
      id: pair + '/prefer/' + client + '/' + order, client, pair, order,
    })));
  });
  return [...calibration(), ...writers, ...facts, ...pairs];
}

function campaign(study, rows, million, minutes) {
  const tokens = Math.floor(million * 1e6 / rows.length);
  const qualify = id => study + '/' + id;
  const scheduled = rows.map(row => {
    const slot = { ...row, id: qualify(row.id), tokens, minutes };
    if (row.report) slot.report = qualify(row.report);
    if (row.requires) slot.requires = qualify(row.requires);
    if (row.pair) slot.pair = qualify(row.pair);
    return slot;
  });
  return { study, million, rows: scheduled };
}

function newStudy(lead, [study, count, arms, repeats, million, minutes]) {
  let rows = block(study, lead, count, arms, repeats);
  if (study === 'language-test') rows = readers(rows);
  if (study === 'coding-test') {
    const edits = rows.filter(row => Number(row.caseId) > 3);
    rows.push(...edits.map(row => ({ ...row, id: row.id + '/extend', requires: row.id })));
  }
  return campaign(study + '/' + lead, rows, million, minutes);
}

function existing() {
  // The reserved problems and the unfrozen build stay anonymous.
  const paired = (ids, arms, passes = 1) => schedule(ids.map(id => ({ id })), arms, passes).map(row => ({ ...row, client: 'H' }));
  const practice = ['c423e6b', '2f06f5c'], gate = ['c423e6b', 'frozen'];
  const votes = numbers(reading.pairs).flatMap(pair => clients.flatMap(client =>
    numbers(16).map(n => ({ id: [pair, client, n].join('/'), client, order: n % 2 ? 1 : 2 }))));
  return [
    campaign('practice-again', paired(['file_backup', 'etl_pipeline'], practice), 25, 30),
    campaign('second-look-2', paired(quick, practice), 35, 15),
    ...clients.map(client => campaign('trial-' + client, slots.filter(row => row.client === client), 120, 15)),
    campaign('gate-answers', paired(numbers(answers.tasks), gate, answers.passes), 230, 15),
    campaign('gate-coding', paired(numbers(coding.problems), gate), 100, 30),
    campaign('gate-readers', [...calibration(), ...votes], 8, null),
  ];
}

function plan() {
  return clients.flatMap(client => practical.map(spec => newStudy(client, spec))).concat(existing());
}

module.exports = { digest, plan };
