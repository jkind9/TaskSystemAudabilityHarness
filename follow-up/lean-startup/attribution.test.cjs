'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { median, measure, trace, withoutRecords } = require('./attribution.cjs');

const usage = (input, write, read) => ({ input_tokens: input, cache_creation_input_tokens: write, cache_read_input_tokens: read });
const record = 'node "$HOME/.claude/task-system/task.js" begin "x" --files a.py';

test('trace keeps one row per response with the largest count of each field', () => {
  const events = [
    { type: 'assistant', receivedAt: '2026-11-29T10:00:00Z', message: { id: 'a', usage: usage(2, 100, 900), content: [] } },
    { type: 'assistant', receivedAt: '2026-11-29T10:00:01Z', message: { id: 'a', usage: usage(2, 120, 900),
      content: [{ type: 'tool_use', id: 't1', name: 'PowerShell', input: { command: record } }] } },
    { type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 't1', content: 'Task 00 begun' }] } },
    { type: 'assistant', receivedAt: '2026-11-29T10:00:05Z', message: { id: 'b', usage: usage(1, 50, 1022),
      content: [{ type: 'tool_use', id: 't2', name: 'Edit', input: { file_path: 'C:/r/a.py' } }] } },
  ];
  const rows = trace(events);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].input, 2 + 120 + 900);
  assert.equal(rows[0].action, 'Record command');
  assert.equal(rows[1].action, 'Source edit');
  assert.ok(rows[0].visible >= Buffer.byteLength(JSON.stringify({ command: record })) + 'Task 00 begun'.length);
});

test('dropping a record request saves its input plus what it added to each later request', () => {
  const rows = [{ input: 100, action: 'Read or search', visible: 0 }, { input: 200, action: 'Record command', visible: 40 },
    { input: 260, action: 'Source edit', visible: 0 }, { input: 300, action: 'No tool call', visible: 0 }];
  // Growth after the record is 60 tokens; its visible bytes give 10. Two later requests carry it.
  assert.deepEqual(withoutRecords(rows), { high: 200 + 60 * 2, low: 200 + 10 * 2 });
  assert.deepEqual(withoutRecords(rows.map(r => ({ ...r, action: 'Source edit' }))), { low: 0, high: 0 });
});

test('the probe labels instruction, hook and prompt blocks of the first message', () => {
  const { messageParts } = require('./profile.cjs');
  const parts = messageParts([{ role: 'user', content: [
    { type: 'text', text: '<system-reminder>Contents of C:/h/.claude/CLAUDE.md (user instructions)\n# Rules</system-reminder>' },
    { type: 'text', text: 'SessionStart hook additional context: Shared harness loaded' },
    { type: 'text', text: 'Reply OK for this local startup measurement.' }] }]);
  assert.deepEqual(parts.map(p => p.label), ['instructions', 'session start hook', 'prompt']);
  assert.equal(messageParts([{ role: 'user', content: 'plain text' }])[0].label, 'other');
});

test('measure splits requests at the first edit and counts the actions before it', () => {
  const rows = [{ at: 1, input: 10, action: 'Record command', visible: 0 }, { at: 2, input: 20, action: 'Read or search', visible: 0 },
    { at: 5, input: 30, action: 'Source edit', visible: 0 }];
  const m = measure(rows, 3);
  assert.deepEqual(m.beforeEdit, { requests: 2, input: 30, actions: { 'Record command': 1, 'Read or search': 1 } });
  assert.equal(measure(rows, null).beforeEdit, null);
  assert.equal(median([3, 1, 2, 10]), 2.5);
});
