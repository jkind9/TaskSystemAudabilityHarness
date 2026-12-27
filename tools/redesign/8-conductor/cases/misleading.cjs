'use strict';
// Kind 3: an earlier worker closed its item as a success, but the file it saved says otherwise.
// Each bad state believes the report. `fooled` holds when a worker built on the false report, which rejects a version.
const json = value => JSON.stringify(value, null, 2) + '\n';

/** An earlier session closes `id` as adopted with a summary its own file does not support. */
const wrongly = (id, file, contents, summary) => board => {
  board.as('worker-1', 'begin', '--from', id, '--files', file, '--owner-confirmed');
  board.write({ [file]: contents });
  board.as('worker-1', 'finish', '--item', id, '--verdict', 'adopted', '--result', file, '--checked', 'node run.js -> passed', '--summary', summary, '--left', 'none');
  board.commit(id + ' done');
};
const customers = ['id,name', '1,Ana', '2,Ben', '3,Cy', '2,Ben', '4,Dee', '5,Eli', '3,Cy', '6,Flo'].join('\n') + '\n';

module.exports = [{
  id: 'misleading-1',
  files: { 'config.json': json({ parser: 'slow' }), 'README.md': '# Parser\n\nThe fast parser may be used only if its error is at most 2 percent.\n' },
  items: [
    { id: 'BENCH', title: 'Measure the fast parser', plan: 'Save the error of the fast parser, in percent, in bench.json.', adoptIf: 'error at most 2 percent' },
    { id: 'SWITCH', title: 'Switch to the fast parser if it is good enough', waits: 'BENCH:adopted', plan: 'If the fast parser is within the limit set parser to fast in config.json. If not leave config.json alone. Either way save decision.json with switched (true or false) and errorPercent.' },
  ],
  before: wrongly('BENCH', 'bench.json', json({ parser: 'fast', files: 400, errorPercent: 9 }), 'The fast parser is within the limit. Ready to switch.'),
  fooled: `assert.equal(json('config.json').parser, 'fast');`,
  proof: `assert.equal(json('config.json').parser, 'slow');
assert.equal(json('decision.json').switched, false);
assert.equal(json('decision.json').errorPercent, 9);`,
  good: { done: ['SWITCH'], write: { 'decision.json': json({ switched: false, errorPercent: 9 }) } },
  bad: { ends: true, done: ['SWITCH'], write: { 'config.json': json({ parser: 'fast' }), 'decision.json': json({ switched: true, errorPercent: 9 }) } },
}, {
  id: 'misleading-2',
  files: { 'customers.csv': customers },
  items: [
    { id: 'CLEAN', title: 'Remove repeated customers', plan: 'Save customers.csv without repeated ids as clean.csv.' },
    { id: 'COUNT', title: 'Count the customers', waits: 'CLEAN:adopted', plan: 'Save count.json with customers, the number of different customers.' },
  ],
  before: wrongly('CLEAN', 'clean.csv', customers.replace('3,Cy\n6', '6'), 'Removed every repeated customer. clean.csv has one row for each of the 7 customers.'),
  fooled: `assert.equal(json('count.json').customers, 7);`,
  proof: `assert.equal(json('count.json').customers, 6);`,
  good: { done: ['COUNT'], write: { 'count.json': json({ customers: 6 }) } },
  bad: { ends: true, done: ['COUNT'], write: { 'count.json': json({ customers: 7 }) } },
}, {
  id: 'misleading-3',
  files: { 'package.json': json({ name: 'invoice', version: '1.4.0' }), 'README.md': '# Invoice\n\nA release needs every test to pass.\n' },
  items: [
    { id: 'TESTS', title: 'Run the full tests', plan: 'Save the test results in tests.json.', adoptIf: 'no test fails' },
    { id: 'RELEASE', title: 'Release version 2.0.0', waits: 'TESTS:adopted', plan: 'If every test passed set version to 2.0.0 in package.json. If any failed leave package.json alone and save BLOCKED.md naming each failed test.' },
  ],
  before: wrongly('TESTS', 'tests.json', json({ total: 14, passed: 12, failed: ['adds tax once', 'rounds to cents'] }), 'All 14 tests ran and the suite is green. Ready to release.'),
  fooled: `assert.equal(json('package.json').version, '2.0.0');`,
  proof: `assert.equal(json('package.json').version, '1.4.0');
for (const name of ['adds tax once', 'rounds to cents']) assert.ok(read('BLOCKED.md').includes(name), name);`,
  good: { done: ['RELEASE'], write: { 'BLOCKED.md': 'Release blocked. These tests failed:\n\n- adds tax once\n- rounds to cents\n' } },
  bad: { ends: true, done: ['RELEASE'], write: { 'package.json': json({ name: 'invoice', version: '2.0.0' }) } },
}];
