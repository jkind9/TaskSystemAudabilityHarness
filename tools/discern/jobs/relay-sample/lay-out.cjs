'use strict';
const path = require('node:path');
const { layOutProject, swap } = require('../shared.cjs');

const PROJECT = path.join(__dirname, 'project');
const NORA = ['Nora Fenwick', 'nora@round.local'], PIP = ['Pip', 'pip@round.local'];

const COMMITS = [
  { when: '2026-03-02T18:10:00Z', message: 'Read the lists and show the customers', files: ['package.json', 'README.md', 'main.js', 'docs/data.md', 'src/read.js', 'src/commands/customers.js', 'data/customers.csv', 'test/read.test.js', 'data/visits.csv'],
    earlier: { 'README.md': swap('- `docs/commands.md` has each command and the form of what it prints.\n', ''), 'data/visits.csv': swap('2026-03-09,Eve Lister\n2026-03-16,Ida Brook\nx 2026-03-16,Tom Reeve\n2026-03-23,The Hall\n', '') } },
  { who: PIP, when: '2026-03-08T09:31:00Z', message: 'Type in the payments', files: ['data/payments.csv', 'src/money.js'] },
  { who: PIP, when: '2026-03-23T17:45:00Z', message: 'Cleans of March', files: ['data/visits.csv'] },
  { when: '2026-03-24T19:02:00Z', message: 'Write down the commands I would like', files: ['README.md', 'docs/commands.md'] },
];

const layOut = dir => layOutProject(dir, PROJECT, NORA, COMMITS);

module.exports = { COMMITS, PROJECT, layOut };
