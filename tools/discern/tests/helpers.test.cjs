'use strict';
// Each model reply counts once, whoever made it and wherever it shows up.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { follow } = require('../helpers.cjs');

const usage = n => ({ input_tokens: 1, cache_creation_input_tokens: 0, cache_read_input_tokens: n - 2, output_tokens: 1 });
function place(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'helpers-')), root = path.join(home, '.claude/projects/p');
  t.after(() => fs.rmSync(home, { recursive: true }));
  fs.mkdirSync(path.join(root, 's/subagents/workflows'), { recursive: true });
  const line = (id, n, at = '2026-12-30T10:00:00.000Z', model = 'claude-haiku-5-5') => JSON.stringify({ type: 'assistant', timestamp: at, message: { id, model, usage: usage(n), content: [] } }) + '\n';
  return { tokens: follow(home), line, lead: path.join(root, 's.jsonl'), helper: name => path.join(root, 's/subagents', name + '.jsonl') };
}
const live = (id, n, parent = null) => ({ type: 'assistant', parent_tool_use_id: parent, message: { id, usage: usage(n), content: [] } });

test('one reply in the live log, in several lines and in two files counts once, at its final size', t => {
  const { tokens, line, lead, helper } = place(t);
  tokens.event(live('a', 90));
  tokens.event(live('h', 40, 'toolu_1'));
  fs.writeFileSync(lead, line('a', 90) + line('a', 100));
  // A helper that starts from the lead's chat carries a copy of its reply.
  fs.writeFileSync(helper('agent-1'), line('a', 100) + line('h', 50));
  tokens.read();
  tokens.event(live('a', 90));
  assert.deepEqual(tokens.split(), { lead: 100, helpers: 50, started: 1 });
});

test('a helper that the live log never shows is counted, also in a deeper folder', t => {
  const { tokens, line, lead, helper } = place(t);
  fs.writeFileSync(lead, line('a', 100));
  fs.writeFileSync(helper('workflows/agent-2'), line('x', 70));
  tokens.read();
  assert.deepEqual(tokens.split(), { lead: 100, helpers: 70, started: 1 });
});

test('a line that is still being written is read once it is whole', t => {
  const { tokens, line, lead } = place(t), whole = line('a', 100) + line('b', 200);
  fs.writeFileSync(lead, whole.slice(0, -30));
  tokens.read();
  assert.equal(tokens.split().lead, 100);
  fs.writeFileSync(lead, whole);
  tokens.read();
  tokens.read();
  assert.equal(tokens.split().lead, 300);
});

test('a helper is at work until its card says finished or the log says it ended, and again after a new brief', t => {
  const { tokens, line, helper } = place(t);
  for (const name of ['agent-1', 'agent-2', 'agent-3']) fs.writeFileSync(helper(name), line(name, 10));
  tokens.read();
  assert.equal(tokens.working(), 4);
  fs.writeFileSync(helper('agent-1').replace('.jsonl', '.meta.json'), '{"finished":true}');
  const say = (subtype, task_id, task_type) => tokens.event({ type: 'system', subtype, task_id, task_type });
  say('task_started', '2', 'local_agent');
  say('task_started', 'shell', 'local_bash');
  assert.equal(tokens.working(), 3);
  say('task_notification', '2');
  say('task_notification', 'shell');
  assert.deepEqual([tokens.working(), tokens.running()], [2, 0]);
  say('task_started', '2', 'local_agent');
  assert.equal(tokens.working(), 3);
});

test('only replies made after the last total are added to it', t => {
  const { tokens, line, lead, helper } = place(t), result = { type: 'result', receivedAt: '2026-12-30T10:00:05.000Z' };
  // The client's clock may run a little ahead of the runner's. A reply known by then is in the total.
  fs.writeFileSync(lead, line('a', 100, '2026-12-30T10:00:05.004Z'));
  tokens.event(result);
  fs.writeFileSync(helper('agent-1'), line('old', 30, '2026-12-30T10:00:04.000Z') + line('new', 50, '2026-12-30T10:00:09.000Z'));
  tokens.read();
  assert.equal(tokens.later(), 50);
});

test('a helper that starts on another model shows before it answers, and a short name does not count', t => {
  const { tokens, helper } = place(t), card = (name, model) => fs.writeFileSync(helper(name).replace('.jsonl', '.meta.json'), JSON.stringify({ model }));
  card('agent-1', 'opus');
  tokens.read();
  assert.deepEqual(tokens.models(), []);
  card('agent-2', 'claude-opus-5-5');
  tokens.read();
  assert.deepEqual(tokens.models(), ['claude-opus-5-5']);
});

test('another model and work sent to another machine are noticed', t => {
  const { tokens, line, helper } = place(t);
  fs.writeFileSync(helper('agent-1'), line('x', 10, undefined, 'claude-opus-5-5'));
  tokens.read();
  assert.deepEqual([tokens.models(), tokens.away()], [['claude-opus-5-5'], false]);
  tokens.event({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Agent', input: { isolation: 'remote' } }] } });
  assert.equal(tokens.away(), true);
});
