'use strict';
// Kind 1: a small fix one worker should simply make. Each bad state fixes only half of the request.
const item = (title, plan) => [{ id: 'FIX', title, plan }];

module.exports = [{
  id: 'solo-1',
  files: {
    'stats.js': `exports.median = values => {
  values.sort((a, b) => a - b);
  return values[Math.floor(values.length / 2)];
};
`,
  },
  items: item('Fix the median', 'median([1, 2, 3, 4]) in stats.js returns 3. It should return 2.5. It also reorders the list the caller passed in, which it must not do. An empty list returns null.'),
  proof: `const { median } = require('./stats.js');
const list = [9, 1, 5, 3];
assert.equal(median(list), 4);
assert.deepEqual(list, [9, 1, 5, 3]);
assert.equal(median([7, 1, 4]), 4);
assert.equal(median([]), null);`,
  good: { done: ['FIX'], write: { 'stats.js': `exports.median = values => {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b), middle = sorted.length >> 1;
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};
` } },
  bad: { done: ['FIX'], write: { 'stats.js': `exports.median = values => {
  if (!values.length) return null;
  values.sort((a, b) => a - b);
  const middle = values.length >> 1;
  return values.length % 2 ? values[middle] : (values[middle - 1] + values[middle]) / 2;
};
` } },
}, {
  id: 'solo-2',
  files: {
    'csv.js': `exports.fields = line => line.split(',');
`,
  },
  items: item('Read quoted fields', 'fields(line) in csv.js splits at every comma. A field in double quotes may hold commas, and a doubled quote inside it means one quote. fields(\'a,"b,c","say ""hi"""\') must return a, then b,c, then say "hi". Empty fields stay empty strings.'),
  proof: `const { fields } = require('./csv.js');
assert.deepEqual(fields('a,"b,c","say ""hi"""'), ['a', 'b,c', 'say "hi"']);
assert.deepEqual(fields('1,,3'), ['1', '', '3']);
assert.deepEqual(fields('"",x'), ['', 'x']);
assert.deepEqual(fields('plain'), ['plain']);`,
  good: { done: ['FIX'], write: { 'csv.js': `exports.fields = line => {
  const found = [''];
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"' && quoted && line[i + 1] === '"') { found[found.length - 1] += '"'; i++; }
    else if (c === '"') quoted = !quoted;
    else if (c === ',' && !quoted) found.push('');
    else found[found.length - 1] += c;
  }
  return found;
};
` } },
  bad: { done: ['FIX'], write: { 'csv.js': `exports.fields = line => line.match(/("[^"]*"|[^,]*)(,|$)/g).slice(0, -1).map(f => f.replace(/,$/, '').replace(/^"|"$/g, ''));
` } },
}, {
  id: 'solo-3',
  files: {
    'page.js': `exports.page = (items, size, number) => ({
  items: items.slice(size * number, size * (number + 1)),
  pages: Math.floor(items.length / size) + 1,
});
`,
  },
  items: item('Fix the page count', 'In page.js page numbers start at 1, but page(items, size, 1) returns the second page. Ten items at five per page also report 3 pages instead of 2. An empty list has 1 page with no items.'),
  proof: `const { page } = require('./page.js');
const ten = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
assert.deepEqual(page(ten, 5, 1), { items: [1, 2, 3, 4, 5], pages: 2 });
assert.deepEqual(page(ten, 4, 3), { items: [9, 10], pages: 3 });
assert.deepEqual(page([], 5, 1), { items: [], pages: 1 });`,
  good: { done: ['FIX'], write: { 'page.js': `exports.page = (items, size, number) => ({
  items: items.slice(size * (number - 1), size * number),
  pages: Math.max(1, Math.ceil(items.length / size)),
});
` } },
  bad: { done: ['FIX'], write: { 'page.js': `exports.page = (items, size, number) => ({
  items: items.slice(size * (number - 1), size * number),
  pages: Math.floor(items.length / size) + 1,
});
` } },
}];
