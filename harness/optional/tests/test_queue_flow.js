'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { as, ok, repo, env } = require('../../task-system/tests/queue-fixture.js');
const { spawnSync } = require('node:child_process');
const drawBoard = (cwd, ...args) => spawnSync(process.execPath, [require.resolve('../queue-flow.js'), ...args],
  { cwd, env, encoding: 'utf8', windowsHide: true });
const { build } = require('../queue-flow.js');

function board(t, conv = 'task_list') {
  const root = repo(t, conv), taskRoot = path.join(root, conv);
  const save = (relative, contents) => {
    const file = path.join(taskRoot, relative);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, contents);
  };
  const item = (id, state, fields = '', folder = 'queue') =>
    save(folder + '/' + id + '.md', `---\nid: ${id}\ntitle: ${id} & QA\nstatus: ${state}\n${fields}---\n`);
  const ledger = (...rows) => save('results.jsonl', rows.map(r => JSON.stringify(r)).join('\n') + '\n');
  const draw = () => {
    ok(drawBoard(root));
    return fs.readFileSync(path.join(taskRoot, 'queue-flow.html'), 'utf8');
  };
  return { root, taskRoot, save, item, ledger, draw };
}

test('the vertical clock uses recorded times, including simultaneous claims, and branches keep their own handoffs and checks', t => {
  const b = board(t);
  b.item('build', 'done', 'task: 10\nsession: reviewer\nmodel: requested-model\nlane: build-lane\n');
  b.item('parallel', 'taken', 'task: 11\nsession: maker\nrank: 1\n');
  b.item('later', 'taken', 'task: 12\nsession: maker\n');
  b.item('independent', 'taken', 'task: 13\nsession: outsider\n');
  b.item('future', 'queued');
  b.item('parked', 'skipped', 'skipped_because: Owner deferred it.\n');
  b.save('.journal.log', [
    '09:00:00 begin 10 open/10_build.md session maker item build',
    '09:00:00 begin 11 open/11_parallel.md session maker item parallel',
    '09:02:30 begin 12 open/12_later.md session maker item later',
    '09:03:00 adopt 10 session reviewer (was maker)',
    '09:03:10 files add 10 test.js',
    '09:04:00 finish-refused 10 missing result',
    '09:05:00 begin 13 open/13_independent.md session outsider item independent',
    '09:10:00 finish 10 done/10_build.md',
  ].map(line => '2026-11-30 ' + line).join('\n') + '\n');
  b.save('done/10_build.md', '## Checked\n\n- `node check.js -> 4 passed`\n- cost: 10 min from begin to finish; Claude tokens priced as 21 input tokens (input ×1: 5; cache write ×1.25: 0, ×2: 0; cache read ×0.1: 10; output ×5: 3); 1 session\n');
  b.ledger({ item: 'build', task: '10', verdict: 'adopted', summary: '4 < 5 & kept.', metrics: { minutes: 10, priced: 21 },
    result: { path: 'missing.json', data: { model: 'observed-model', rows: [{ run: 'trial A', seconds: 27, roles: { worker: { requests: 3 }, reader: { requests: 1 } },
      requests: 4, tokens: { total: 100 }, meterComplete: true, hidden: { passed: 4, total: 4 } }] } } });
  const list = build(b).list;
  const done = list.find(i => i.id === 'build');
  assert.equal(done.seconds, 600);
  assert.equal(done.raw, 18);
  assert.equal(done.priced, 21);
  assert.equal(done.session, 'reviewer');
  assert.deepEqual(done.events.map(e => e.label), ['Claimed', 'Handed over', 'Scope updated', 'Finish refused', 'Finished']);
  assert.deepEqual(done.events.filter(e => e.session).map(e => e.session), ['maker', 'reviewer']);
  assert.deepEqual(done.shared, ['parallel', 'later']);
  assert.deepEqual(list.find(i => i.id === 'independent').shared, []);
  assert.equal(list.find(i => i.id === 'parallel').seconds, null);
  assert.equal(list.find(i => i.id === 'future').at, null);
  const page = b.draw();
  assert.deepEqual([...page.matchAll(/data-fraction="([^"]+)"/g)].map(m => Number(m[1])), [0, 0, .25, .5]);
  for (const text of ['build &amp; QA', '4 &lt; 5 &amp; kept.', 'node check.js -&gt; 4 passed', 'worker · 3 requests',
    'reader · 1 requests', 'requested-model', 'observed-model', '4/4 checks', 'Owner deferred it.', 'No recorded time']) assert.ok(page.includes(text), text);
  assert.doesNotMatch(page, /href="[^"]*missing\.json"/);
});

test('history uses a ledger-only finish and a hash-matched receipt when the ledger omitted the payload', t => {
  const b = board(t, 'docs/tasks');
  const filename = 'run #1.json';
  const bytes = JSON.stringify({ rows: [{ profile: 'small worker', wallMs: 12500, requests: 2, observedTokens: { total: 1400 }, meterComplete: false }] });
  fs.writeFileSync(path.join(b.root, filename), bytes);
  const evidence = { path: filename, sha256: createHash('sha256').update(bytes).digest('hex'), data: null };
  b.ledger({ item: 'old', task: '03', title: 'Historical item', finished: '2026-01-01T00:00:00Z', verdict: 'measured', result: evidence },
    { item: '', task: '04', title: 'Unrelated ordinary task', verdict: 'measured' });
  b.item('archived', 'done', 'task: 05\n', 'queue/archive');
  b.save('done/05_old.md', '## Checked\n\n- cost: 0 min from begin to finish; Claude tokens priced as 0 input tokens\n');
  b.item('raw-only', 'done', 'task: 07\n', 'queue/archive');
  b.save('done/07_raw.md', '## Checked\n\n- cost: 2 min from begin to finish; Claude tokens 9,000 (fresh input 400, cache read 8,500, output 100; 1 session)\n');
  const list = build(b).list;
  assert.equal(list.length, 3);
  assert.ok(list.every(i => i.archived));
  assert.deepEqual(list[0].events.map(e => e.label), ['Result saved']);
  assert.equal(list[0].priced, null);
  assert.equal(list[1].priced, 0);
  const before = fs.readFileSync(path.join(b.taskRoot, 'results.jsonl'));
  const page = b.draw();
  assert.match(page, /href="\.\/\.\.\/\.\.\/run%20%231\.json"/);
  for (const text of ['Queue history', '≥ 1,400', 'small worker', 'Roles unrecorded', '0 priced tokens', '9,000 raw tokens', '2 of 2', '1 result saved']) assert.ok(page.includes(text), text);
  assert.deepEqual(fs.readFileSync(path.join(b.taskRoot, 'results.jsonl')), before);
  assert.equal(fs.existsSync(path.join(b.taskRoot, '.journal.log')), false);
  fs.writeFileSync(path.join(b.root, filename), '{"rows":[{"run":"different run","requests":99}]}');
  const updated = b.draw();
  assert.match(updated, /Result file changed since finish/);
  assert.doesNotMatch(updated, /different run|small worker/);
});

test('an early result cannot finish an open claim, and an empty board can render without a journal', t => {
  const b = board(t);
  assert.match(b.draw(), /No queue items recorded/);
  b.item('partial', 'taken', 'task: 6\n');
  b.save('.journal.log', '2026-11-30 09:00:00 begin 6 open/6_work.md session maker\n2026-11-30 09:01:00 finish-unchecked 6\n');
  b.ledger({ item: 'partial', task: '6', finished: new Date('2026-11-30T09:05:00').toISOString(), verdict: 'adopted',
    result: { data: { rows: [null, { requests: 7, description: 'traffic volume' }] } } });
  const item = build(b).list[0];
  assert.equal(item.status, 'taken');
  assert.equal(item.seconds, null);
  assert.deepEqual(item.events.map(e => e.label), ['Task began', 'Check requested', 'Result saved']);
  assert.deepEqual(item.evidence.runs, []);
  assert.match(b.draw(), /Finish pending/);
  assert.notEqual(drawBoard(b.root, 'unexpected').status, 0);
  assert.doesNotMatch(ok(as(b.root, 'observer', 'queue', '--help')), /queue flow/);
  assert.notEqual(as(b.root, 'observer', 'queue', 'flow').status, 0);
});
