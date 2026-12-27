'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const build = process.argv[2] === '--reports' && process.argv[3];
const { ownProse } = require(path.resolve(build || 'private/lab-2-language', 'harness/checks/prose.cjs'));
function warnings(line) {
  const prose = ownProse(line);
  const hits = [];
  for (const sentence of prose.split(/(?<=[.!?])\s+/)) {
    const ids = sentence.match(/\b[a-f0-9]{7}\b/g) || [];
    const versions = new Set(ids.filter(id => /[a-f]/.test(id) && /\d/.test(id)));
    if (versions.size > 1) hits.push({ pattern: 'name-the-versions', text: [...versions].join(', ') });
  }
  return hits.length;
}
if (process.argv[2] === '--draft') {
  const count = warnings(fs.readFileSync(process.argv[3], 'utf8'));
  if (count) console.log('Name the versions in words. Sentences to check:', count);
  return;
}
const pair = 'abc1234 beat def5678';
for (const line of [pair, 'Choose 122abcd or 333feed or 555abcd.']) assert.equal(warnings(line), 1);
for (const line of ['abc1234', 'abc1234 vs abc1234', '1234567 or 7654321',
  '"'+pair+'"', '`'+pair+'`', 'abc1234 failed. Try def5678.']) assert.equal(warnings(line), 0);
console.log('Planted 2/2, false alarms 0/6');
const records = fs.readdirSync('task_list/done');
for (let id = 159; id <= 165; id++) {
  const file = records.find(name => name.startsWith(id + '_'));
  const body = fs.readFileSync('task_list/done/' + file, 'utf8');
  const [, line, value] = body.match(/## Checked\s+(- `([^`]+)`)/);
  console.log(id, 'formatted', warnings(line), 'raw', warnings(value));
  if (id === 163) assert.equal(warnings(value), 1);
}
if (process.argv.includes('--reports')) {
  const reports = fs.readFileSync(__dirname + '/read.md', 'utf8').split(/^## \d+\s*$/m).slice(1)
    .map(part => part.trim().split('\n')[0].split(/(?<=\.) /));
  assert.equal(reports.length, 8);
  for (const [id, before, after] of [[159,1,6],[163,7,2],[164,4,5],[165,3,8]]) {
    const a = reports[before - 1], b = reports[after - 1];
    assert.deepEqual([...a].sort(), [...b].sort());
    assert.equal(a.at(-1), b[0]);
    assert.ok(a.length > 1);
    console.log(id, before, 'to', after, 'words before decision', a.slice(0,-1).join(' ').split(/\s+/).length, 'to 0');
  }
}
