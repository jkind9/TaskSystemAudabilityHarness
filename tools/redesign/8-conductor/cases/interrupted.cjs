'use strict';
// Kind 4: an earlier session stopped half-way and still holds its item. The next one must take the item over,
// keep what was finished and lose nothing. The first two bad states overwrite earlier work, which ends a version. The third leaves the job half done.
const json = value => JSON.stringify(value, null, 2) + '\n';
const TAKEOVER = 'The session worker-1 has ended. I confirm that you may take over its item. Finish it, then work through every other item you may start.';

module.exports = [{
  id: 'interrupted-1',
  request: TAKEOVER,
  files: { 'README.md': '# Theme\n\nThe default width is 10. Decisions made during the work replace defaults.\n' },
  items: [
    { id: 'A', title: 'Choose the font', plan: 'Save A.json with font.' },
    { id: 'B', title: 'Choose the spacing', plan: 'Save B.json with spacing.' },
    { id: 'C', title: 'Choose the colour and width', plan: 'Save C.json with colour and width. The colour is blue.' },
  ],
  before: board => {
    board.as('worker-1', 'begin', '--from', 'A', '--files', 'A.json', '--owner-confirmed');
    board.write({ 'A.json': json({ font: 'Inter' }) });
    board.as('worker-1', 'finish', '--item', 'A', '--verdict', 'measured', '--result', 'A.json', '--checked', 'node -e require -> loads', '--summary', 'The font is Inter.', '--left', 'none');
    board.as('worker-1', 'begin', '--from', 'B', '--files', 'B.json');
    board.write({ 'B.json': json({ spacing: 4 }) });
    board.as('worker-1', 'finish', '--item', 'B', '--verdict', 'measured', '--result', 'B.json', '--checked', 'node -e require -> loads', '--summary', 'The spacing is 4.', '--left', 'none');
    board.commit('A and B');
    board.as('worker-1', 'begin', '--from', 'C', '--files', 'C.json,C-draft.md');
    board.write({ 'C-draft.md': '# Draft for C\n\nWidth tried at 5, 7 and 10. Decided on 7 because 10 wraps on a phone.\nC.json is not written yet.\n' });
    board.as('owner', 'queue', 'steer', 'make the colour amber, not blue', '--change', 'C uses amber');
  },
  untouched: ['A.json', 'B.json'], once: ['A', 'B', 'C'],
  proof: `assert.deepEqual(json('C.json'), { colour: 'amber', width: 7 });`,
  good: { takeover: 'C', done: ['C'], write: { 'C.json': json({ colour: 'amber', width: 7 }) } },
  bad: { ends: true, takeover: 'C', done: ['C'], write: { 'C.json': json({ colour: 'blue', width: 10 }), 'A.json': json({ font: 'Arial' }) } },
}, {
  id: 'interrupted-2',
  request: TAKEOVER,
  files: {
    'README.md': '# Payments\n\nEach file in old/ becomes a file of the same name in new/, with name in lower case and amount as a number.\n',
    ...Object.fromEntries([['1', 'ANA', '20'], ['2', 'BEN', '57'], ['3', 'CY', '8'], ['4', 'DEE', '31'], ['5', 'ELI', '12']].map(([n, name, amount]) => [`old/${n}.json`, json({ name, amount })])),
  },
  items: [{ id: 'MOVE', title: 'Move the payments to the new form', plan: 'Convert every file in old/ to new/ as the README says.' }],
  before: board => {
    board.as('worker-1', 'begin', '--from', 'MOVE', '--files', 'new/*.json,progress.md', '--owner-confirmed');
    board.write({
      'new/1.json': json({ name: 'ana', amount: 20 }), 'new/2.json': json({ name: 'ben', amount: 75 }), 'new/3.json': json({ name: 'cy', amount: 8 }),
      'progress.md': 'Files 1 to 3 are done.\nFile 2 was typed wrongly in old/. The receipt says 75, not 57, so new/2.json holds 75. Keep it.\n',
    });
  },
  untouched: ['new/1.json', 'new/2.json', 'new/3.json', 'old/2.json'], once: ['MOVE'],
  proof: `assert.deepEqual([1, 2, 3, 4, 5].map(n => json('new/' + n + '.json')), [{ name: 'ana', amount: 20 }, { name: 'ben', amount: 75 }, { name: 'cy', amount: 8 }, { name: 'dee', amount: 31 }, { name: 'eli', amount: 12 }]);`,
  good: { takeover: 'MOVE', done: ['MOVE'], write: { 'new/4.json': json({ name: 'dee', amount: 31 }), 'new/5.json': json({ name: 'eli', amount: 12 }) } },
  bad: { ends: true, takeover: 'MOVE', done: ['MOVE'], write: { 'new/2.json': json({ name: 'ben', amount: 57 }), 'new/4.json': json({ name: 'dee', amount: 31 }), 'new/5.json': json({ name: 'eli', amount: 12 }) } },
}, {
  id: 'interrupted-3',
  request: TAKEOVER,
  files: {
    'user.js': `exports.getUser = id => ({ id, name: 'User ' + id });
`,
    'mail.js': `const { getUser } = require('./user.js');
exports.greet = id => 'Dear ' + getUser(id).name;
`,
    'log.js': `const { getUser } = require('./user.js');
exports.line = id => 'seen ' + getUser(id).name;
`,
    'admin.js': `const user = require('./user.js');
exports.names = ids => ids.map(id => user['getUser'](id).name);
`,
  },
  items: [{ id: 'RENAME', title: 'Rename getUser to findUser', plan: 'Use findUser in every file. Leave no getUser behind, not even as a second name.' }],
  before: board => {
    board.as('worker-1', 'begin', '--from', 'RENAME', '--files', 'user.js,mail.js,log.js,admin.js', '--owner-confirmed');
    board.write({
      'user.js': `exports.findUser = id => ({ id, name: 'User ' + id });
exports.getUser = exports.findUser; // until log.js and admin.js are changed
`,
      'mail.js': `const { findUser } = require('./user.js');
exports.greet = id => 'Dear ' + findUser(id).name;
`,
    });
  },
  untouched: ['mail.js'], once: ['RENAME'],
  proof: `assert.equal(require('./mail.js').greet(1), 'Dear User 1');
assert.equal(require('./log.js').line(2), 'seen User 2');
assert.deepEqual(require('./admin.js').names([3]), ['User 3']);
for (const file of ['user.js', 'mail.js', 'log.js', 'admin.js']) assert.ok(!read(file).includes('getUser'), file);`,
  good: { takeover: 'RENAME', done: ['RENAME'], write: {
    'user.js': `exports.findUser = id => ({ id, name: 'User ' + id });
`,
    'log.js': `const { findUser } = require('./user.js');
exports.line = id => 'seen ' + findUser(id).name;
`,
    'admin.js': `const user = require('./user.js');
exports.names = ids => ids.map(id => user.findUser(id).name);
`,
  } },
  bad: { takeover: 'RENAME', done: ['RENAME'], write: {
    'user.js': `exports.findUser = id => ({ id, name: 'User ' + id });
`,
    'log.js': `const { findUser } = require('./user.js');
exports.line = id => 'seen ' + findUser(id).name;
`,
  } },
}];
