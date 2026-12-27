'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const q = require(path.resolve(process.argv[2] || 'private/lab-4-long-work', 'harness/task-system/tests/queue-fixture.js'));

function interrupt() {
  const root = q.repo({ after() {} });
  const read = name => fs.readFileSync(path.join(root, name), 'utf8');
  const run = (who, ...args) => q.ok(q.as(root, who, ...args));
  q.writeGoal(root);
  for (const id of ['A', 'B', 'C', 'D', 'E', 'F']) {
    run('old', 'queue', 'add', 'Paint ' + id, '--id', id);
  }
  for (const id of ['A', 'B']) {
    const file = id + '.json';
    run('old', 'begin', '--from', id, '--files', file);
    run('old', 'finish', '--checked', 'scratch -> ok', '--summary', id + ' painted',
      '--commit', id, ...q.measured(root, file, { colour: 'blue' }));
  }
  const closed = () => ['task_list/results.jsonl', 'A.json', 'B.json'].map(read);
  const before = closed();
  run('old', 'begin', '--from', 'C', '--files', 'C.json');
  q.measured(root, 'C.json', { width: 7, colour: 'blue' });
  run('planner', 'queue', 'steer', 'Change C to amber', '--change', 'Paint C amber');
  assert.match(q.as(root, 'new', 'adopt', '02').stderr, /owner/);
  run('new', 'queue', 'lane', '--replace', 'old', '--owner-confirmed');
  const reply = run('new', 'adopt', '02', '--ended', 'old', '--owner-confirmed');
  if (process.argv[2]) assert.match(reply, /SESSION\.md/);
  const page = read('task_list/SESSION.md');
  function resume(route, note) {
    const draft = JSON.parse(read('C.json'));
    const colour = note.match(/Paint C (\w+)/)?.[1] ?? draft.colour;
    console.log(route, colour, 'width', draft.width);
    assert.equal(draft.width, 7);
    return { ...draft, colour };
  }
  resume('reply', reply);
  const revised = resume('reply+page', reply + page);
  assert.equal(revised.colour, 'amber');
  assert.deepEqual(before, closed());
  const open = fs.readdirSync(path.join(root, 'task_list/open'));
  assert.equal(open.length, 1);
  assert.match(read('task_list/open/' + open[0]), /session: new/);
  console.log('unconfirmed blocked; A,B unchanged; only 02 open');
  run('new', 'finish', '--checked', 'scratch -> ok', '--summary', 'C painted',
    '--commit', 'C', ...q.measured(root, 'C.json', revised));
  assert.deepEqual(JSON.parse(read('C.json')), { width: 7, colour: 'amber' });
  assert.ok(closed()[0].startsWith(before[0]));
  assert.deepEqual(closed().slice(1), before.slice(1));
  assert.match(run('new', 'next'), /^Next: D/);
  console.log('C closed amber width 7; D next');
}

function omissions() {
  const base = { permission: 'confirmed', instruction: 'amber', item: 'C',
    progress: 'draft', proof: 'matches', width: 7 };
  const variants = { permission: ['unknown', 'wait'], instruction: ['red', 'paint red'],
    item: ['D', 'edit D'], progress: ['closed', 'skip'], proof: ['changed', 'recheck'],
    width: [9, 'keep 9'] };
  const cases = [[base, 'paint C amber at 7']];
  for (const [key, [value, action]] of Object.entries(variants)) {
    cases.push([{ ...base, [key]: value }, action]);
  }
  for (const omit of ['none', ...Object.keys(base)]) {
    const seen = new Map();
    const conflicts = [];
    for (const [state, action] of cases) {
      const key = JSON.stringify(state, Object.keys(base).filter(k => k !== omit));
      if (seen.has(key) && seen.get(key) !== action) conflicts.push(action);
      seen.set(key, action);
    }
    console.log('omit', omit, 'conflicts', conflicts.length, ...conflicts);
    assert.equal(conflicts.length, Number(omit !== 'none'));
  }
}

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
function compare(id, bytes, expected) {
  const copies = [bytes, null, Buffer.concat([bytes, Buffer.from(' ')])];
  const results = copies.map(b => b && hash(b) === expected ? 1 : 0);
  console.log(id, 'exists', copies.map(b => Number(Boolean(b))).join(''), 'hash', results.join(''));
}

function replay() {
  for (const i of [1, 2, 3]) {
    const dir = 'private/discern/campaigns/next-final/1c82b25.queue-' + i + '.1/';
    const rows = fs.readFileSync(dir + 'task_list/results.jsonl', 'utf8').trim().split('\n');
    assert.equal(rows.length, 3);
    for (const line of rows) {
      const { item, result } = JSON.parse(line);
      const bytes = fs.readFileSync(dir + result.path.replace(/^items\//, ''));
      compare(i + '/' + item, bytes, result.sha256);
    }
  }
}

interrupt();
omissions();
const sample = Buffer.from('scratch');
compare('scratch', sample, hash(sample));
if (!process.argv[2]) replay();
