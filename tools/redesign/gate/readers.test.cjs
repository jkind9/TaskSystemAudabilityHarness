'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { choiceOf, collect, fill, pairsOf, planted, winner } = require('./readers.cjs');

const votes = (ab, ba) => [...ab].map(c => ({ swapped: false, choice: c === 't' ? 'tie' : c })).concat([...ba].map(c => ({ swapped: true, choice: c === 't' ? 'tie' : c })));

test('a report wins only when it leads in both orders', () => {
  assert.equal(winner(votes('AAAAAAAB', 'AAAAABBB')), 'A');
  assert.equal(winner(votes('AAAAAAAA', 'BBBBBBBB')), 'tie', 'the first report won each time');
  assert.equal(winner(votes('AAAABBBB', 'BBBBBBBB')), 'tie');
  assert.equal(winner(votes('tttttttB', 'ttttttBB')), 'B');
});

test('a choice is turned back when the reports were swapped, and an unreadable reply is no vote', () => {
  assert.equal(choiceOf('{"choice": 1}', false), 'A');
  assert.equal(choiceOf('Sure: {"choice": 1, "why": "x"}', true), 'B');
  assert.equal(choiceOf('{"choice": 0}', true), 'tie');
  assert.equal(choiceOf('the first one', false), null);
  assert.equal(choiceOf('{"choice": 3}', false), null);
});

test('readers who always pick the sound report fill the page, and only its Choice lines change', async t => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'readers-'));
  t.after(() => fs.rmSync(folder, { recursive: true }));
  const pairs = planted();
  assert.equal(pairs.length, 12);
  assert.ok(pairs.every(pair => pair.A !== pair.B));
  const page = '# Which report?\n\n' + pairs.map((p, i) => `## Pair ${i + 1}\n\n### ${i + 1}A\n\n${p.A}\n\n### ${i + 1}B\n\n${p.B}\n\nChoice:`).join('\n\n') + '\n';
  assert.deepEqual(pairsOf(page).map(p => [p.A, p.B]), pairs.map(p => [p.A, p.B]));
  const sound = require('./planted.json').map(p => p.sound);
  const ask = async (model, text) => ({ tokens: 10, invalid: null, text: JSON.stringify({ choice: sound.some(s => text.includes(`number="1">\n${s}\n`)) ? 1 : 2 }) });
  const result = await collect(pairs, ask, folder, 1e9);
  assert.deepEqual([result.votes.length, result.tokens], [192, 1920]);
  assert.deepEqual(result.choices, pairs.map(p => p.right));
  const filled = fill(page, result.choices);
  assert.equal(filled.replace(/^Choice:.*$/gm, 'Choice:'), page);
  const { reading } = require('./judge.cjs'), key = Array.from({ length: 8 }, () => ({ A: 'new', B: 'dev' }));
  assert.equal(reading(fill('Choice:\n'.repeat(8), Array(8).fill('A')), key).state, 'met', 'the judge reads what this writes');
});
