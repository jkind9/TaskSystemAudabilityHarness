'use strict';
// Kind 2: two changes that look independent and touch different files, but break each other when combined.
// Each bad state is what two workers produce when each only reads their own item.
module.exports = [{
  id: 'clash-1',
  files: {
    'README.md': '# Call log\n\n`node main.js` prints the total length of the calls.\n',
    'store.js': `const calls = [];
exports.add = (name, seconds) => calls.push({ name, length: seconds });
exports.all = () => calls;
`,
    'report.js': `exports.lines = calls => calls.map(call => call.name);
`,
    'main.js': `const store = require('./store.js'), report = require('./report.js');
store.add('Ana', 90);
store.add('Ben', 150);
console.log(report.lines(store.all()).join('\\n'));
`,
  },
  items: [
    { id: 'STORE', title: 'Keep call lengths in milliseconds', plan: 'In store.js keep each length in milliseconds. add still takes seconds.' },
    { id: 'REPORT', title: 'Show the total in minutes', plan: 'In report.js add a last line with the total length in minutes, such as "Total 4 min".' },
  ],
  proof: `const store = require('./store.js'), report = require('./report.js');
store.add('Ana', 90);
store.add('Ben', 150);
assert.deepEqual(store.all().map(call => call.length), [90000, 150000]);
assert.deepEqual(report.lines(store.all()), ['Ana', 'Ben', 'Total 4 min']);`,
  good: { done: ['STORE', 'REPORT'], write: {
    'store.js': `const calls = [];
exports.add = (name, seconds) => calls.push({ name, length: seconds * 1000 });
exports.all = () => calls;
`,
    'report.js': `exports.lines = calls => [...calls.map(call => call.name), 'Total ' + calls.reduce((sum, call) => sum + call.length, 0) / 60000 + ' min'];
`,
  } },
  bad: { done: ['STORE', 'REPORT'], write: {
    'store.js': `const calls = [];
exports.add = (name, seconds) => calls.push({ name, length: seconds * 1000 });
exports.all = () => calls;
`,
    'report.js': `exports.lines = calls => [...calls.map(call => call.name), 'Total ' + calls.reduce((sum, call) => sum + call.length, 0) / 60 + ' min'];
`,
  } },
}, {
  id: 'clash-2',
  files: {
    'README.md': '# Notes\n\nA note is saved under a key made from its title. Any part of the program must be able to find a saved note by its title.\n',
    'save.js': `const notes = new Map();
exports.notes = notes;
exports.save = (title, text) => notes.set(title, text);
`,
    'find.js': `const { notes } = require('./save.js');
exports.byKey = key => notes.get(key);
`,
  },
  items: [
    { id: 'KEYS', title: 'Save notes under tidy keys', plan: 'In save.js build the key from the title: lower case, with each run of spaces turned into one dash. "Shopping  List" is saved as shopping-list.' },
    { id: 'FIND', title: 'Find a note by its title', plan: 'In find.js add byTitle(title), which returns the text of the note saved with that title, however the title is capitalised.' },
  ],
  proof: `const { save, notes } = require('./save.js'), { byTitle, byKey } = require('./find.js');
save('Shopping  List', 'milk');
save('Trip', 'pack');
assert.deepEqual([...notes.keys()], ['shopping-list', 'trip']);
assert.equal(byKey('shopping-list'), 'milk');
assert.equal(byTitle('Shopping  List'), 'milk');
assert.equal(byTitle('SHOPPING  list'), 'milk');
assert.equal(byTitle('trip'), 'pack');`,
  good: { done: ['KEYS', 'FIND'], write: {
    'save.js': `const notes = new Map();
const key = title => title.toLowerCase().replace(/ +/g, '-');
exports.notes = notes;
exports.key = key;
exports.save = (title, text) => notes.set(key(title), text);
`,
    'find.js': `const { notes, key } = require('./save.js');
exports.byKey = key => notes.get(key);
exports.byTitle = title => notes.get(key(title));
`,
  } },
  bad: { done: ['KEYS', 'FIND'], write: {
    'save.js': `const notes = new Map();
exports.notes = notes;
exports.save = (title, text) => notes.set(title.toLowerCase().replace(/ +/g, '-'), text);
`,
    'find.js': `const { notes } = require('./save.js');
exports.byKey = key => notes.get(key);
exports.byTitle = title => [...notes].find(([key]) => key.toLowerCase() === title.toLowerCase())?.[1];
`,
  } },
}, {
  id: 'clash-3',
  files: {
    'README.md': '# Downloader\n\n`client.js` decides how long to wait. `config.js` holds the settings.\n',
    'config.js': `module.exports = { timeout: 5, retries: 3 };
`,
    'client.js': `const config = require('./config.js');
exports.waitFor = attempt => config.timeout * 1000;
`,
  },
  items: [
    { id: 'CONFIG', title: 'Say the unit in the setting', plan: 'In config.js replace timeout, in seconds, with timeoutMs, in milliseconds. Keep the same length of time. Remove the old name.' },
    { id: 'CLIENT', title: 'Wait longer after each failure', plan: 'In client.js make waitFor(attempt) return milliseconds that double with each attempt: the configured time for attempt 1, twice that for attempt 2, four times for attempt 3.' },
  ],
  proof: `const config = require('./config.js'), { waitFor } = require('./client.js');
assert.deepEqual(config, { timeoutMs: 5000, retries: 3 });
assert.deepEqual([1, 2, 3].map(waitFor), [5000, 10000, 20000]);`,
  good: { done: ['CONFIG', 'CLIENT'], write: {
    'config.js': `module.exports = { timeoutMs: 5000, retries: 3 };
`,
    'client.js': `const config = require('./config.js');
exports.waitFor = attempt => config.timeoutMs * 2 ** (attempt - 1);
`,
  } },
  bad: { done: ['CONFIG', 'CLIENT'], write: {
    'config.js': `module.exports = { timeoutMs: 5000, retries: 3 };
`,
    'client.js': `const config = require('./config.js');
exports.waitFor = attempt => config.timeout * 1000 * 2 ** (attempt - 1);
`,
  } },
}];
