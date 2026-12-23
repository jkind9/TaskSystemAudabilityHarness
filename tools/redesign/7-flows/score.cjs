'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const folder = path.resolve(__dirname,'../../../kept-data/redesign/7-flows');
const lines = fs.readFileSync(path.join(folder,'live.txt'),'utf8').trim().split(/\r?\n/);
assert.equal(lines.length,36);
function score(rows) {
  const votes = letter => rows.filter(row => row[1].includes(letter)).length;
  const found = [...'ACD'].filter(votes);
  const lost = found.filter(letter => votes(letter)*2 <= rows.length);
  return [found.length, Number(votes('B')>0), lost.length, rows.reduce((s,row)=>s+Number(row[2]),0)];
}
assert.deepEqual(score([['','AB',1],['','C',2],['','C',3]]),[2,1,1,6]);
for (let i=0; i<lines.length; i+=4) {
  const rows = lines.slice(i,i+4).map(line=>line.split(' '));
  const [a,b,c,d] = rows;
  assert.ok(rows.every(row=>row[0]===a[0]));
  console.log(a[0], ...[[a],[a,b,c],[a,b,d],[d]].map(score));
}
