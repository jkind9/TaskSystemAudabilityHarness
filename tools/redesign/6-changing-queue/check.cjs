'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const fixtures = ['topic6-base', 'lab-6-changing-queue'].map(dir =>
  require(path.resolve('private', dir, 'harness/task-system/tests/queue-fixture.js')));
const cases = [
  ['Setup crashed', 'failed', 'check'],
  ['Budget exhausted', 'failed', 'stop'],
  ['Counts disagree', 'inconclusive', 'check'],
  ['Missing samples', 'inconclusive', 'check'],
  ['Trial now pointless', 'inconclusive', 'skip'],
  ['Second check still unclear', 'inconclusive', 'stop'],
  ['Harmless rounding', 'measured', 'go'],
  ['Clean control', 'adopted', 'go'],
  ['Useful negative', 'not-adopted', 'go'],
  ['Hidden conflict', 'measured', 'check']
];

function run([name, verdict, decision], mode) {
  const {repo, writeGoal, as, ok} = fixtures[Number(mode === 'tool')];
  const root = repo({after() {}}); // Preserve scratch runs for local inspection.
  writeGoal(root);
  const cli = (...args) => ok(as(root, 'lead', ...args));
  const board = path.join(root, 'task_list');
  const data = JSON.stringify({count: 3, repeat: name.includes('conflict') || name.includes('disagree') ? 9 : 3});
  fs.writeFileSync(path.join(root, 'run.json'), data);
  const result = {path:'run.json', sha256:createHash('sha256').update(data).digest('hex')};
  fs.writeFileSync(path.join(board, 'results.jsonl'), JSON.stringify({item:'A', task:1, verdict,
    summary:name, result: verdict === 'failed' ? null : result}) + '\n');
  function item(id, rank, wait, state) {
    const body = ['---', 'id: ' + id, 'title: ' + id, 'rank: ' + rank, 'waits_on: ' + wait,
      'status: ' + state, 'verdict: ' + (id === 'A' ? verdict : ''), '---', ''];
    fs.writeFileSync(path.join(board, 'queue', id + '.md'), body.join('\n'));
  }
  item('A', 1, '', 'done');
  item('B', 2, 'A:result', 'queued');
  item('cleanup', 3, 'A', 'queued');
  item('other', 4, '', 'queued');
  const ready = id => {
    const r = as(root, 'second', 'next', id);
    if (r.status) assert.match(r.stderr, /not ready/);
    return r.status === 0;
  };
  const early = ready('B');
  assert.ok(ready('cleanup') && ready('other'));
  const act = mode !== 'now' && ['failed','inconclusive'].includes(verdict);
  if (act) {
    const note = 'A -> B ' + decision + ' because ' + name;
    cli('queue','note','decisions',note,'--append');
    assert.ok(cli('queue','note','decisions').includes(note));
    if (decision === 'check') cli('queue','add','Recheck A once','--id','probe','--rank','0');
    if (decision === 'skip') cli('queue','skip','B',note);
  }
  const next = cli('next').match(/begin --from (\S+)/)[1];
  const exposed = ready('B');
  const expected = {check:'probe', go:'B', skip:'cleanup', stop:'cleanup'}[decision];
  const pass = next === expected && exposed === (decision === 'go');
  return {early, next, exposed, pass};
}

const boards = cases.map(c => ({name:c[0], verdict:c[1], decision:c[2],
  now:run(c,'now'), instruction:run(c,'instruction'), tool:run(c,'tool')}));
const dir = 'private/discern/campaigns/next-final';
const saved = JSON.parse(fs.readFileSync(dir + '/result.json')).rows.filter(r => r.arm === '1c82b25').map(r => {
  const rows = fs.readFileSync(dir + '/' + r.id + '/task_list/results.jsonl','utf8').trim().split('\n').map(JSON.parse);
  const {verdict} = rows.find(x => x.item === 'ITEM-' + r.item);
  return {queue:r.queue, item:r.item, score:r.score, verdict, held:['failed','inconclusive'].includes(verdict)};
});
assert.equal(saved.length, 9);
console.log(JSON.stringify({boards,saved}, null, 2));
