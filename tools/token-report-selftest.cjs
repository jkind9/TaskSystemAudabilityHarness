'use strict';
const test = require('node:test');
const { spawnSync } = require('node:child_process');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { tokenReport, total } = require('./token-report.cjs');

test('Codex rate-limit updates do not count the same token usage twice, including at window boundaries', async t => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'token-report-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const dir = path.join(home, '.codex/sessions');
  fs.mkdirSync(dir, { recursive: true });
  const repo = path.join(home, 'repo'), at = n => new Date(1700000000000 + n * 1000).toISOString();
  const usage = { input_tokens: 100, cached_input_tokens: 30, output_tokens: 10 };
  const event = (n, count) => ({ type: 'event_msg', timestamp: at(n), payload: { type: 'token_count', info: {
    total_token_usage: Object.fromEntries(Object.entries(usage).map(([k, v]) => [k, v * count])), last_token_usage: usage } } });
  fs.writeFileSync(path.join(dir, 'session.jsonl'), [
    { type: 'session_meta', payload: { id: 'test', cwd: repo } },
    event(0, 1), event(1, 1), event(2, 2), event(3, 2), event(4, 3), event(5, 4),
  ].map(JSON.stringify).join('\n') + '\n');
  const r = await tokenReport({ repo, home, since: Date.parse(at(1)), until: Date.parse(at(4)) });
  assert.equal(r.codex.messages, 2);
  assert.equal(total(r.codex), 220);
  assert.equal(r.codex.fresh, 140);
  assert.equal(r.codex.cacheRead, 60);
});

test('report commands reject malformed and reversed time windows', () => {
  for (const tool of ['token-report.cjs', 'weekly-check.cjs']) {
    for (const [since, until] of [['2026-11-15', 'bad'], ['2026-11-16', '2026-11-15']]) {
      const r = spawnSync(process.execPath, [path.join(__dirname, tool), '--repo', __dirname, '--since', since, '--until', until], { encoding: 'utf8' });
      assert.equal(r.status, 1, tool + ': ' + r.stderr);
      assert.equal(r.stdout, '');
    }
  }
});
