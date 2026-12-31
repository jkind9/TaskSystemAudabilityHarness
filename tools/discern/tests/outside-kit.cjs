'use strict';
// Small made-up projects in a private folder of their own, in the form of author/FORMAT.md.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const JOBS = path.join(__dirname, '../jobs');
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'outside-'));
process.on('exit', () => fs.rmSync(root, { recursive: true, force: true, maxRetries: 5 }));

const TEAM = { run: { kind: 'team', about: 'This folder holds a small program that adds things up.', after: [1, 2], planted: 4, joins: { 3: [1, 2] } },
  written: { 4: 'c.txt' }, choices: { period: { piece: 3, ask: 'Why does the sum use the kind of period it uses now?' } } };
const HANDOVER = { run: { kind: 'handover', about: 'This folder holds a small program that plans rounds.', after: ['1'], planted: '1', joins: { 2: ['1'] }, early: '2' },
  written: {}, choices: { leaving: { piece: '2', ask: 'Why can the vans leave no earlier than they do now?' } } };

/** `team` names projects around the one-word files of the rehearsals, and `handover` names copies of the bakery. */
function folder({ team = [], handover = [] }) {
  const dir = fs.mkdtempSync(path.join(root, 'jobs-'));
  for (const file of ['shared.cjs', 'clock.cjs']) fs.copyFileSync(path.join(JOBS, file), path.join(dir, file));
  for (const name of team) {
    fs.mkdirSync(path.join(dir, name));
    fs.writeFileSync(path.join(dir, name, 'index.js'), `module.exports = { ...require(${JSON.stringify(path.join(__dirname, 'stand-in-job.cjs'))}), name: '${name}', ...${JSON.stringify(TEAM)} };\n`);
  }
  for (const name of handover) {
    fs.cpSync(path.join(JOBS, 'bakery'), path.join(dir, name), { recursive: true });
    fs.rmSync(path.join(dir, name, 'followup.cjs'));
    fs.appendFileSync(path.join(dir, name, 'index.js'), `Object.assign(module.exports, { name: '${name}' }, ${JSON.stringify(HANDOVER)});\n`);
  }
  return dir;
}

module.exports = { HANDOVER, TEAM, folder, root };
