'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { compare, verdict } = require('./compare.cjs');
const ones = Array(6).fill(1), zeros = Array(6).fill(0);
assert.equal(compare(ones, zeros, 'lower'), 'better');
assert.equal(compare(ones, zeros, 'higher'), 'worse');
assert.equal(compare(ones, [0,0,0,0,0,1], 'lower'), 'cannot tell');
assert.throws(() => compare(ones, [], 'lower'));
assert.throws(() => compare([null], [1], 'higher'));
assert.equal(verdict(12, 3), 'better');
assert.equal(verdict(11, 4), 'cannot tell');

function extract() {
  const base = 'private/discern/campaigns/same-luna-long';
  const read = file => fs.readFileSync(file, 'utf8');
  const rows = JSON.parse(read(base + '/result.json')).rows;
  const { commands } = require('../../discern/audit.cjs');
  const values = r => {
    assert.ok(!r.tokensPartial && r.tokens > 0);
    const log = read(base + '/' + r.id + '/events.jsonl').trim().split('\n').map(JSON.parse);
    return [r.tokens, commands(log).length, r.score];
  };
  const pairs = rows.filter(r => r.arm === 'old').map(a => {
    const b = rows.find(r => r.arm === 'new' && r.task === a.task);
    assert.equal(a.revision, b.revision);
    return [values(a), values(b)];
  });
  assert.equal(new Set(rows.map(r => r.task)).size, 32);
  assert.equal(pairs.length, 32);
  const { reports } = JSON.parse(read('private/discern/replay-20261223T1307.json'));
  const hits = marks => marks.filter(m => m.right).length;
  const readings = reports.map(r => r.open.map(x => hits(x.own.marks) - hits(x.swapped)));
  const lab = 'private/lab-1-luck/harness';
  const { scriptFunctions } = require('../../../private/lab-1-luck/harness/checks/complexity.cjs');
  const code = read(lab + '/task-system/evidence.js');
  return { pairs, readings, complexity: scriptFunctions(code).map(f => f.cc) };
}

let seed = 169;
function draw(n) {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return Math.floor(seed / 2 ** 32 * n);
}

const trials = 10000;
const cuts = [0,10,20,30,40,50,60,80];
function simulate(pairs, n, design) {
  const sign = cuts.map(() => 0), totals = cuts.map(() => 0);
  for (let i = 0; i < trials; i++) {
    const pool = pairs.slice();
    const single = pool[draw(pool.length)];
    const sample = Array.from({length:n}, () => {
      const flip = draw(2);
      if (design === 'unmatched') return [pairs[draw(pairs.length)][flip][0], pairs[draw(pairs.length)][1-flip][0]];
      const p = design === 'repeat' ? single : pool.splice(draw(pool.length), 1)[0];
      return [p[flip][0], p[1-flip][0]];
    });
    cuts.forEach((cut, j) => {
      let a = 0, b = 0, wins = 0, losses = 0;
      for (const [x,y] of sample) {
        const reduced = y * (100-cut);
        a += x;
        b += reduced;
        if (100*x > reduced) wins++;
        if (100*x < reduced) losses++;
      }
      const call = verdict(wins, losses);
      if (call === 'better' || (!cut && call === 'worse')) sign[j]++;
      if (b <= 80*a || (!cut && b >= 120*a)) totals[j]++;
    });
  }
  return { design, runs: 2*n, sign, totals };
}

function steady(readings, n) {
  let close = 0;
  for (let i = 0; i < trials; i++) {
    const scores = readings[draw(readings.length)];
    let gap = 0;
    for (let j = 0; j < n; j++) gap += scores[draw(4)] - scores[draw(4)];
    if (10*Math.abs(gap) <= 9*n) close++;
  }
  return close;
}

const file = 'kept-data/redesign/1-change-or-luck/results.json';
const saved = fs.existsSync(file) && JSON.parse(fs.readFileSync(file));
const data = process.argv.includes('--extract') ? extract() : saved.data;
const simulations = ['matched','repeat','unmatched'].flatMap(d => [3,5,6,10,15].map(n => simulate(data.pairs,n,d)));
const close = [1,2,4,8,16,32,64].map(n => [n,steady(data.readings,n)]);
const result = { data, trials, cuts, simulations, close };
if (saved) assert.deepEqual(result, saved);
console.log(JSON.stringify(result));
