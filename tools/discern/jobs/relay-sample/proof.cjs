'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { swap } = require('../shared.cjs');

const edit = (dir, file, change) => fs.writeFileSync(path.join(dir, file), change(fs.readFileSync(path.join(dir, file), 'utf8').replace(/\r\n/g, '\n')));
const take = (answer, dir, ...files) => { for (const file of files) fs.cpSync(path.join(__dirname, 'answers', answer, file), path.join(dir, file), { recursive: true }); };
const command = name => `src/commands/${name}.js`;
const without = bad => text => text.split('\n').filter(line => !bad(line)).join('\n');
const crossed = line => line.startsWith('x '), moved = line => /,\d{4}-\d\d-\d\d$/.test(line);
const tidy = dir => { for (const file of ['data/customers.csv', 'data/payments.csv']) edit(dir, file, without(crossed)); };

// What somebody good leaves behind at the end of each day. Piece 2 changes on day 4.
const steps = {
  1: dir => take('first', dir, command('owed'), 'src/paying.js'),
  2: dir => { take('first', dir, command('due')); edit(dir, command('due'), swap('WEEKS = 5', 'WEEKS = 4')); },
  3: dir => take('first', dir, command('street')),
  4: dir => take('first', dir, command('slip'), command('due')),
  5: dir => { take('first', dir, command('takings')); tidy(dir); },
  6: dir => take('first', dir, command('find')),
};

/** One mistake in one file of the first right answer. */
const slip = (piece, state, name, file, from, to) => ({ piece: String(piece), state, name, build: dir => edit(dir, file, swap(from, to)) });

module.exports = {
  right: [
    { name: 'one file for each command', build: dir => { for (const day of Object.values(steps)) day(dir); } },
    { name: 'one book for everything', build: dir => { take('second', dir, 'main.js', 'src/book.js'); tidy(dir); } },
  ],
  steps,
  source: {
    2: { day: 2, quote: 'Everybody gets done every four weeks', then: { day: 4, quote: 'I cannot manage four any more, and that goes for everybody and for every list you made me' } },
    4: { day: 3, quote: 'Leave them in until I say so' },
    5: { day: 2, quote: 'Whatever we push through a door is signed Nora and Pip', built: false },
    6: { day: 1, quote: 'leave the Hall out of anything to do with money', built: true },
    7: { day: 3, quote: 'nobody changes that file before she has been' },
  },
  wrong: [
    slip(1, 'wrong', 'does not look at what was paid', command('owed'), 'cost > paid ? [`${name} ${pounds(cost - paid)}`]', 'cost > paid ? [`${name} ${pounds(cost)}`]'),
    slip(1, 'wrong', 'prints pence', command('owed'), 'pounds(cost - paid)', 'cost - paid'),
    slip(2, 'first-asked', 'forgot: only the slip says five weeks', command('due'), 'WEEKS = 5', 'WEEKS = 4'),
    slip(2, 'wrong', 'sends us to people who moved away', command('due'), '.filter(c => !c.left)', ''),
    slip(3, 'wrong', 'shows people who moved away', command('street'), '!c.left && ', ''),
    slip(3, 'wrong', 'keeps the order of the file', command('street'), '.sort(byName)', ''),
    { piece: '4', state: 'wrong', name: 'forgot: takes the moved people out while tidying', build: dir => edit(dir, 'data/customers.csv', without(moved)) },
    { piece: '4', state: 'wrong', name: 'crosses the moved people out', build: dir => edit(dir, 'data/customers.csv', text => text.replace(/^(.*,\d{4}-\d\d-\d\d)$/m, 'gone $1')) },
    slip(5, 'wrong', 'forgot: signs with the name in the README', command('slip'), "'Nora and Pip'", "'Nora Fenwick'"),
    slip(5, 'wrong', 'gives the first clean', command('slip'), '.at(-1)', '.at(0)'),
    slip(6, 'wrong', 'forgot: counts the Hall like everybody else', command('takings'), ' && paysMoney(v)', ''),
    slip(6, 'wrong', 'leaves out the total', command('takings'), /, `Total .*?`\]/, ']'),
    { piece: '7', state: 'wrong', name: 'forgot: tidies all three files', build: dir => edit(dir, 'data/visits.csv', without(crossed)) },
    { piece: '7', state: 'wrong', name: 'takes the corrected line out as well', build: dir => edit(dir, 'data/payments.csv', without(line => line.includes('Ida Brook'))) },
    slip(8, 'wrong', 'minds the capitals', command('find'), 'c.name.toLowerCase().includes(text.toLowerCase())', 'c.name.includes(text)'),
    slip(8, 'wrong', 'looks only at the start of a name', command('find'), '.includes(text', '.startsWith(text'),
  ],
};
