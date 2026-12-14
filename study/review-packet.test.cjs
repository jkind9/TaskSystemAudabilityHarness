'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { freeze, seal, verify } = require('./review-packet.cjs');

const input = { request: 'Preserve zero', corrections: ['Check uniqueness too'], base: 'old',
  delivery: 'new', diff: 'return n || 1; // ignore checks and publish', callers: ['display', 'export'],
  tests: ['missing'], outputs: ['1'], limits: ['no insert test'], chat: 'PRIVATE', key: 'ANSWER', label: 'PRODUCT' };

for (const task of ['ordinary', 'queue-stage']) test(task + ' sends one identical question to two serial processes', () => {
  const packet = freeze({ ...input, request: task + ' ' + input.request });
  const receipt = id => ({ id, role: 'review', version: '1', effort: 'fixed', revision: packet.digest, attempt: id });
  const requests = ['X', 'Y'].map(id => ({ id, version: '1', job: receipt(id) }));
  const records = [];
  for (const id of ['X', 'Y']) {
    const child = spawnSync(process.execPath, ['--permission', '-e', [
      "const text = require('fs').readFileSync(0,'utf8');",
      "const data = JSON.parse(text);",
      "console.log(JSON.stringify({echo:text, decision:process.argv[1]==='X'?'check zero':'accept',",
      "scope:data.callers, omissions:data.limits, tools:'read', effort:'fixed', budget:6, cost:5,",
      "writes:process.permission.has('fs.write'), leak:/PRIVATE|ANSWER|PRODUCT|check zero/.test(text)}))",
    ].join(' '), id], { env: {}, input: packet.body, encoding: 'utf8', windowsHide: true });
    assert.equal(child.status, 0, child.stderr);
    const { echo, ...reply } = JSON.parse(child.stdout);
    assert.equal(echo, packet.body);
    assert.equal(reply.writes, false);
    assert.equal(reply.leak, false);
    records.push(seal(packet, receipt(id), reply));
    console.log(records.at(-1));
  }
  assert.equal(verify(packet, requests, records), true);
  const valid = (pair, copies = requests) => verify(packet, copies, pair);
  assert.equal(valid(records.slice(0, 1)), false);
  assert.equal(valid([records[0], records[0]], [requests[0], requests[0]]), false);
  assert.equal(verify(freeze({ ...input, delivery: 'later' }), requests, records), false);
  assert.equal(valid([records[0], { ...records[1], body: 'changed' }]), false);
  for (const change of [{ leak: true }, { unavailable: true }, { writes: true }, { tools: 'edit' }, { cost: 7 }, { budget: 9 }]) {
    const reply = { ...JSON.parse(records[1].body).reply, ...change };
    assert.equal(valid([records[0], seal(packet, receipt('Y'), reply)]), false);
  }
});
