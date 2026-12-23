'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { as, git, ok, repo, writeGoal } = require('./queue-fixture.js');

const FAIR = { sides: { old: { inputs: ['data.csv'], settings: { window: 3, seed: 1 }, dropped: [], command: 'node run.js 3', exit: 0 },
  new: { inputs: ['data.csv'], settings: { window: 5, seed: 1 }, dropped: [], command: 'node run.js 5', exit: 0 } }, intended: ['settings.window'], numbers: { 0.31: 'new.error' } };
function board(t, change = x => x) {
  const root = repo(t), write = (name, value) => fs.writeFileSync(path.join(root, name), typeof value === 'string' ? value : JSON.stringify(value));
  writeGoal(root);
  ok(as(root, 'S', 'queue', 'add', 'Try a wider window', '--id', 'ONE', '--compares', 'old,new'));
  ok(as(root, 'S', 'begin', '--from', 'ONE', '--files', 'out.json,sides.json'));
  write('data.csv', '1,2\n'); write('other.csv', '1,3\n'); write('out.json', { old: { error: 0.4 }, new: { error: 0.3112 } });
  write('sides.json', change(structuredClone(FAIR)));
  return { root, write };
}
const close = (root, verdict = 'adopted', ...more) => as(root, 'S', 'finish', '--item', 'ONE', '--verdict', verdict, '--result', 'out.json', '--summary', 'Error fell to 0.31.', '--left', 'none', '--unchecked', 'a test fixture', ...more);
const row = root => JSON.parse(fs.readFileSync(path.join(root, 'task_list', 'results.jsonl'), 'utf8').trim());
const open = root => fs.readFileSync(path.join(root, 'task_list', 'queue', 'ONE.md'), 'utf8').includes('status: taken');

test('a fair comparison is adopted, with each side and the source of its number on record', t => {
  const { root } = board(t);
  const out = ok(close(root, 'adopted', '--compare', 'sides.json'));
  assert.doesNotMatch(out, /differ|No field/);
  const { comparison } = row(root);
  assert.match(comparison.sides.old.inputs['data.csv'], /^[0-9a-f]{64}$/);
  assert.deepEqual([comparison.numbers, comparison.undeclared], [{ 0.31: 'new.error' }, []]);
});

for (const [name, change, said] of [
  ['a different input', s => { s.sides.new.inputs = ['other.csv']; return s; }, /inputs: data\.csv against other\.csv/],
  ['a different setting', s => { s.sides.new.settings.seed = 2; return s; }, /settings\.seed: 1 against 2/],
  ['a dropped case', s => { s.sides.new.dropped = ['walk-7']; return s; }, /dropped: none against walk-7/],
]) test(name + ' that nobody declared stops adoption, and is recorded if the item closes otherwise', t => {
  const { root } = board(t, change);
  assert.match(close(root, 'adopted', '--compare', 'sides.json').stderr, said);
  assert.equal(open(root), true);
  assert.match(ok(close(root, 'measured', '--compare', 'sides.json')), /open question/);
  assert.equal(row(root).comparison.undeclared.length, 1);
});

test('the same data under another name is not a difference', t => {
  const { root, write } = board(t, s => { s.sides.new.inputs = ['copy.csv']; return s; });
  write('copy.csv', '1,2\n');
  ok(close(root, 'adopted', '--compare', 'sides.json'));
});

test('a number that its field does not hold, or a result git ignores, stops the item', t => {
  const wrong = board(t, s => { s.numbers = { 0.31: 'old.error' }; return s; });
  assert.match(close(wrong.root, 'adopted', '--compare', 'sides.json').stderr, /0\.31 is said to come from old\.error.*holds 0\.4/);
  const { root, write } = board(t);
  write('.gitignore', 'out.json\n');
  assert.match(close(root, 'adopted', '--compare', 'sides.json').stderr, /Git ignores out\.json/);
  fs.mkdirSync(path.join(root, 'kept-data'));
  write('kept-data/MANIFEST.md', 'out.json ' + require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root, 'out.json'))).digest('hex'));
  ok(close(root, 'adopted', '--compare', 'sides.json'));
});

test('without the file finish shows its form; a failed run needs none; an ordinary item is not asked', t => {
  const { root } = board(t);
  assert.match(close(root).stderr, /compares old and new[\s\S]*"sides"/);
  ok(as(root, 'S', 'finish', '--item', 'ONE', '--verdict', 'failed', '--checked', 'node run.js -> crashed', '--summary', 'It crashed.'));
  ok(as(root, 'S', 'queue', 'add', 'Plain', '--id', 'TWO'));
  const began = ok(as(root, 'S', 'begin', '--from', 'TWO', '--files', 'out.json'));
  const closed = ok(as(root, 'S', 'finish', '--item', 'TWO', '--verdict', 'measured', '--result', 'out.json', '--summary', 'x', '--unchecked', 'a test fixture'));
  assert.doesNotMatch(began + closed, /--compare|sides/);
});
