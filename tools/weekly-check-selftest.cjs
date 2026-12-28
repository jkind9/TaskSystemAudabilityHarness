'use strict';
// Self-test for tools/weekly-check.cjs on a small fixture: a board, a Claude transcript and a hook log
// in a throwaway home. The real check against WACV is in the task record (it must reproduce docs/release-1-plan.md).
// Run: node --test tools/weekly-check-selftest.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const T = Date.parse('2026-11-13T10:00:00Z'), S = 1000;
const at = ms => new Date(T + ms).toISOString();
const SID = '0a1b2c3d-1111-2222-3333-444455556666';

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'weekly-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const repo = path.join(dir, 'Repo One'), home = path.join(dir, 'home');
  const env = { ...process.env, HOME: home, USERPROFILE: home, TZ: 'UTC', GIT_AUTHOR_DATE: at(-3600 * S), GIT_COMMITTER_DATE: at(-3600 * S) };
  for (const d of ['task_list/done', 'task_list/open']) fs.mkdirSync(path.join(repo, d), { recursive: true });
  for (const args of [['init', '-q'], ['-c', 'user.name=T', '-c', 'user.email=t@x.invalid', 'commit', '-q', '--allow-empty', '-m', 'one']]) spawnSync('git', args, { cwd: repo, env });
  const local = ms => at(ms).slice(0, 19).replace('T', ' ');
  fs.writeFileSync(path.join(repo, 'task_list/.journal.log'), [
    local(0) + ' begin 01 open/01_a.md session ' + SID, local(600 * S) + ' finish 01 done/01_a.md',
    local(700 * S) + ' begin 02 open/02_b.md session x', local(800 * S) + ' adopt 02 session ' + SID + ' (was x)', local(2 * 3600 * S) + ' finish 02 done/02_b.md',
    local(3 * 3600 * S) + ' begin 03 open/03_c.md session ' + SID, local(3 * 3600 * S) + ' files add 03 e/v.py copy-ok: frozen validator',
  ].join('\n') + '\n');
  const record = (files, listed, tokens) => '---\nid: "x"\nstatus: done\nfiles:\n' + files.map(f => '  - ' + f + '\n').join('') + '---\n# x\n\n## Files\n\n' +
    listed.map(f => '- ' + f + ' (+1 -0, 1 lines)').join('\n') + '\n\n## Checked\n\n- `x -> y`\n- cost: 5 min from begin to finish; Claude tokens ' + tokens + ' (fresh input 1)\n\n## Left over\n\nNone.\n';
  fs.writeFileSync(path.join(repo, 'task_list/done/01_a.md'), record(['a.py'], ['a.py', 'b.py'], '2,000,000'));
  fs.writeFileSync(path.join(repo, 'task_list/done/02_b.md'), record(['src/**'], ['src/a.py'], '4,000,000'));
  const projects = path.join(home, '.claude/projects', path.resolve(repo).replace(/[^A-Za-z0-9]/g, '-'));
  fs.mkdirSync(projects, { recursive: true });
  const usage = { input_tokens: 100, cache_creation_input_tokens: 0, cache_read_input_tokens: 1000, output_tokens: 10 };
  const feedback = ms => ({ type: 'user', timestamp: at(ms), message: { role: 'user', content: 'Stop hook feedback:\n[node dispatch.cjs claude Stop]: [Hook] Task 01 is still open. Run: ...' } });
  fs.writeFileSync(path.join(projects, SID + '.jsonl'), [
    { type: 'attachment', timestamp: at(-10 * S), attachment: { type: 'hook_success', hookEvent: 'SessionStart', stdout: '{"additionalContext":"3 files uncommitted, 31 hours since the last commit. Ask the user whether to commit."}' } },
    { type: 'assistant', timestamp: at(-5 * S), message: { id: 'm0', role: 'assistant', model: 'm', usage, content: [{ type: 'tool_use', id: 't1', name: 'Bash', input: { command: 'node "$HOME/.claude/task-system/task.js" finish --checked "x -> y"' } }] } },
    { type: 'user', timestamp: at(-4 * S), message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: 't1', content: 'Exit code 1\nTask 01 not finished:\n  1 new duplicate block(s), e.g. a.py: "x"\nFix these, then run finish again.' }] } },
    feedback(0), { type: 'system', subtype: 'stop_hook_summary', timestamp: at(1 * S) },
    { type: 'assistant', timestamp: at(5 * S), message: { id: 'm1', role: 'assistant', model: 'm', usage, content: [{ type: 'text', text: 'ok' }] } },
    { type: 'system', subtype: 'stop_hook_summary', timestamp: at(10 * S) },
    feedback(20 * S), { type: 'system', subtype: 'stop_hook_summary', timestamp: at(21 * S) },
    { type: 'assistant', timestamp: at(30 * S), message: { id: 'm2', role: 'assistant', model: 'm', content: [{ type: 'tool_use', id: 't2', name: 'Write', input: { file_path: path.join(repo, 'tools/x.cjs') } }] } },
    { type: 'user', timestamp: at(31 * S), message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: 't2', is_error: true, content: 'PreToolUse:Write hook error: [Hook] TASK GATE: STOP-AND-REDIRECT' }] } },
  ].map(l => JSON.stringify(l)).join('\n') + '\n');
  const hookLog = path.join(dir, 'hook-runs.jsonl');
  fs.writeFileSync(hookLog, [
    { time: at(0), provider: 'claude', event: 'Stop', session: SID, blocked: true },
    { time: at(20 * S), provider: 'claude', event: 'Stop', session: SID, blocked: true },
    { time: at(40 * S), provider: 'claude', event: 'Stop', session: SID, blocked: false, gaveUp: true },
    { time: at(50 * S), provider: 'claude', event: 'Stop', session: 'stop-once-claude-x', blocked: true },
  ].map(l => JSON.stringify(l)).join('\n') + '\n');
  return { repo, env, hookLog };
}

test('the weekly check counts tasks, refusals, records, stops, gate refusals, commits and tokens', t => {
  const f = fixture(t);
  const r = spawnSync(process.execPath, [path.join(__dirname, 'weekly-check.cjs'), '--repo', f.repo, '--since', at(-7200 * S), '--until', at(4 * 3600 * S), '--hook-log', f.hookLog, '--json'], { env: f.env, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const w = JSON.parse(r.stdout);
  assert.deepEqual(w.tasks, { begun: 3, finished: 2, adopted: 1, adoptions: 1, openHours: [(2 * 3600 - 700) / 3600] });
  assert.deepEqual(w.finishRefusals, { count: 1, tasks: 1, byReason: { 'duplicate blocks': 1 } });
  assert.deepEqual(w.copies, [{ id: '03', files: 'e/v.py', reason: 'frozen validator' }]);
  assert.deepEqual(w.records, { count: 2, withUndeclared: 1, undeclared: 1 });
  assert.deepEqual(w.stopsHere, { refused: 2, sessions: 1, sameTaskRepeats: 1, afterRefusalTokens: 1110 });
  assert.deepEqual(w.stopsAllProjects, { turnEnds: 3, refused: 2, gaveUp: 1, sessions: 1, repeats: 1, mostInOneSession: 2 });
  assert.equal(w.gateRefusalsCjs, 1);
  assert.equal(w.startUncommittedMedian, 3);
  assert.equal(w.commits.count, 1);
  assert.deepEqual(w.tokensPerTask, { median: 3000000, records: 2 });
  assert.equal(w.tokens.claude, 2220);
});

test('tokens after a refusal stay within the requested report window', t => {
  const f = fixture(t);
  const r = spawnSync(process.execPath, [path.join(__dirname, 'weekly-check.cjs'), '--repo', f.repo,
    '--since', at(0), '--until', at(2 * S), '--hook-log', f.hookLog, '--json'], { env: f.env, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const w = JSON.parse(r.stdout);
  assert.equal(w.stopsHere.refused, 1);
  assert.equal(w.stopsHere.afterRefusalTokens, 0);
});
