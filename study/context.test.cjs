'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { observe, lookup, section, hash } = require('./context.cjs');
const path = require('node:path'), fs = require('node:fs');
const {cue} = require('./style.cjs');
const {repo, as, ok, writeGoal} = require('../harness/task-system/tests/queue-fixture.js');
const board = require('../harness/task-system/board-context.js');
const manual = '## Background\n' + 'Long unrelated detail.\n'.repeat(400) +
  '## Export rule {#zero}\nKeep zero in exports.\n## End\nEnd.';
const moved = '## New section\nMoved.\n' + manual.replace('Export rule','Output contract');
const success = Array.from({length:1000}, (_,i) => 'PASS case ' + i + ' café').join('\n');
const failure = success + '\nFAIL exported 1 instead of 0\nPASS cleanup';
const bytes = Buffer.byteLength;

test('a clipped preview alone loses the failure, and a stale pointer fails closed', () => {
  const note = observe(failure);
  assert.ok(!note.text.includes('instead'));
  assert.ok(note.text.includes('1 failed'));
  assert.match(lookup(note,failure),/instead of 0/);
  assert.throws(() => lookup(note,success));
  assert.equal(section(manual,'zero').text,section(moved,'zero').text);
  assert.throws(() => section(moved,'missing'));
  assert.throws(() => section(moved + '\n' + manual, 'zero'));
  assert.notEqual(hash('helper v1'),hash('helper v2'));
});

test('two by two replay charges lookups and restores the rule on restart', t => {
  const root = repo(t), dir = path.join(root,'task_list');
  writeGoal(root);
  ok(as(root,'W','queue','add','Count','--id','one'));
  fs.writeFileSync(path.join(dir,'queue/RULES.md'),cue);
  const states = [];
  for (const read of [board.changes, board.changes, board.attach]) {
    const message = read(dir,'W');
    states.push(message.text);
    message.commit();
  }
  assert.equal(states[1],'');
  for (const bounded of [false,true]) for (const targeted of [false,true]) {
    let rule = '', guide = '';
    for (const [i,phase] of ['first','repeat','restart'].entries()) {
      const reference = i === 2 ? moved : manual;
      if (i !== 1) rule = states[i];
      const log = i === 0 ? success : failure;
      const note = observe(log);
      const output = bounded ? note.text : log;
      const retrieved = bounded && note.failed ? lookup(note,log) : '';
      const procedure = i === 1 ? '' : targeted ? JSON.stringify(section(reference,'zero')) : reference;
      if (procedure) guide = procedure;
      assert.ok(guide.includes('Keep zero') && rule.includes(cue));
      if (i) assert.ok((output + retrieved).includes('exported 1 instead of 0'));
      else assert.equal(note.failed,0);
      const channels = [states[i],procedure,output,retrieved].map(s => bytes(s));
      console.log(JSON.stringify({phase,bounded,targeted,channels,lookups:Number(!!retrieved)+Number(targeted && !!procedure)}));
    }
  }
});
