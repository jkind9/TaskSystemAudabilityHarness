'use strict';
// The away notice (PLAN.md Release 1B): the nine cases from the plan, with a throwaway home, a fixed
// clock and the file channel in place of WhatsApp and email.
// Run: node --test task-system/tests/test_away.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..', '..');
const AWAY = path.join(ROOT, 'task-system/away.js');
const NOW = Date.parse('2026-11-15T22:00:00Z'), MIN = 60000;
const iso = ms => new Date(ms).toISOString();
const local = ms => iso(ms).slice(0, 19).replace('T', ' ');  // journal time; tests run with TZ=UTC
const DEAD = spawnSync(process.execPath, ['-e', '']).pid;

function machine(t, { config = {}, sessions = [], hooks = [], tasks = {} } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'away-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const home = path.join(dir, 'home'), state = path.join(dir, 'state'), repo = path.join(dir, 'WACV');
  for (const d of [path.join(home, '.claude/sessions'), path.join(home, '.agents'), state, path.join(repo, '.git'), path.join(repo, 'task_list/done'), path.join(repo, 'task_list/open')]) fs.mkdirSync(d, { recursive: true });
  const out = path.join(dir, 'out.jsonl');
  if (config) fs.writeFileSync(path.join(home, '.agents/away-notice.json'), JSON.stringify({ enabled: true, file: out, ...config }));
  sessions.forEach((s, i) => fs.writeFileSync(path.join(home, '.claude/sessions', (s.pid || i) + '.json'),
    typeof s === 'string' ? s : JSON.stringify({ pid: process.pid, sessionId: 'sid-' + i, cwd: repo, name: 'wacv-' + i, status: 'idle', statusUpdatedAt: NOW - 6 * MIN, peerProtocol: 1, ...s })));
  fs.writeFileSync(path.join(state, 'hook-runs.jsonl'), hooks.map(h => JSON.stringify({ provider: 'claude', event: 'Stop', session: 'sid-0', cwd: repo, ...h, time: iso(h.at) })).join('\n') + '\n');
  const journal = [];
  for (const [id, task] of Object.entries(tasks)) {
    const folder = task.open ? 'open' : 'done';
    fs.writeFileSync(path.join(repo, 'task_list', folder, id + '_t.md'), '---\nid: "' + id + '"\ntitle: ' + task.title + '\nstatus: ' + (task.open ? 'in_progress' : 'done') +
      '\nsession: ' + (task.session || 'sid-0') + '\nfiles:\n  - a.py\n---\n# ' + task.title + '\n\n## Left over\n\n' + (task.left || 'None.') + '\n');
    journal.push(local(task.at || NOW - 40 * MIN) + ' begin ' + id + ' open/' + id + '_t.md session ' + (task.session || 'sid-0'));
    if (!task.open) journal.push(local(task.at || NOW - 30 * MIN) + ' finish ' + id + ' done/' + id + '_t.md');
  }
  fs.writeFileSync(path.join(repo, 'task_list/.journal.log'), journal.join('\n') + '\n');
  const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(CLAUDE_|CODEX_|HARNESS_)/i.test(k))),
    HOME: home, USERPROFILE: home, HARNESS_STATE: state, HARNESS_NOW: iso(NOW), TZ: 'UTC' };
  const run = (args, extra = {}) => spawnSync(process.execPath, [AWAY, ...args], { env: { ...env, ...extra }, encoding: 'utf8', windowsHide: true, timeout: 60000 });
  const lines = file => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : []);
  return { dir, home, state, repo, env, run, sent: () => lines(out), log: () => lines(path.join(state, 'away-log.jsonl')) };
}
const quiet = { hooks: [{ event: 'UserPromptSubmit', at: NOW - 20 * MIN }, { event: 'Stop', at: NOW - 6 * MIN }] };
const exitReason = m => m.log().filter(e => e.type === 'exit').map(e => e.reason).pop();

test('all sessions idle for 5 minutes and no prompt for 20: one message naming both finished tasks', t => {
  const m = machine(t, { ...quiet, sessions: [{}, {}], tasks: { '41': { title: 'Deploy script' }, '42': { title: 'README', left: 'E30 run still going.' } } });
  assert.equal(m.run(['check', '--once']).status, 0);
  const sent = m.sent();
  assert.equal(sent.length, 1);
  assert.equal(sent[0].short, 'All 2 sessions stopped. Finished 2: Deploy script; README. Left: E30 run still going.');
  assert.equal(sent[0].subject, 'All 2 sessions stopped.');
  assert.match(sent[0].body, /- 42 README\. Left over: E30 run still going\./);
  assert.match(sent[0].body, /- wacv-0 \(idle\) in /);
  assert.match(sent[0].body, /away\.js" off$/);
});

test('a prompt 3 minutes ago: no message yet; a busy session ends the checker with no message', t => {
  const m = machine(t, { sessions: [{}], hooks: [{ event: 'UserPromptSubmit', at: NOW - 3 * MIN }], tasks: { '41': { title: 'Deploy script' } } });
  m.run(['check', '--once']);
  assert.equal(exitReason(m), 'a prompt 3 minutes ago');
  const busy = machine(t, { ...quiet, sessions: [{}, { status: 'busy', name: 'wacv-busy' }] });
  busy.run(['check', '--once']);
  assert.equal(exitReason(busy), 'busy: wacv-busy');
  assert.deepEqual([m.sent(), busy.sent()], [[], []]);
});

test('a Codex hook event 2 minutes ago: no message', t => {
  const m = machine(t, { sessions: [{}], hooks: [...quiet.hooks, { provider: 'codex', event: 'PreToolUse', at: NOW - 2 * MIN }], tasks: { '41': { title: 'x' } } });
  m.run(['check', '--once']);
  assert.equal(exitReason(m), 'a Codex hook event 2 minutes ago');
  assert.deepEqual(m.sent(), []);
});

test('a second quiet spell with no news: no second message', t => {
  const m = machine(t, { ...quiet, sessions: [{}], tasks: { '41': { title: 'Deploy script' } } });
  m.run(['check', '--once']);
  m.run(['check', '--once']);
  assert.equal(m.sent().length, 1);
  assert.equal(exitReason(m), 'no news since the last message');
});

test('an open task whose session is not listed is shown as open, with its session closed; a waiting session is named', t => {
  const m = machine(t, { ...quiet, sessions: [{ status: 'waiting', waitingFor: 'dialog open', name: 'wacv-51' }],
    tasks: { '253': { title: 'Long run', open: true, session: 'gone' }, '41': { title: 'Deploy script' } } });
  m.run(['check', '--once']);
  const [sent] = m.sent();
  assert.equal(sent.short, 'All 1 session stopped; 1 waiting for your answer: wacv-51. Finished 1: Deploy script. Open 1: WACV 253 (its session has closed).');
  assert.match(sent.body, /- 253 Long run: its session is not listed, so it has probably closed/);
  assert.match(sent.body, /- wacv-51 \(waiting: dialog open\)/);
});

test('no config file, or HARNESS_AWAY=off: no checker starts and the hook prints nothing', t => {
  for (const [config, extra] of [[null, {}], [{}, { HARNESS_AWAY: 'off' }]]) {
    const m = machine(t, { config, ...quiet, sessions: [{}], tasks: { '41': { title: 'x' } } });
    const r = spawnSync(process.execPath, [path.join(ROOT, 'scripts/hooks/away-stop.js')], { env: { ...m.env, ...extra }, input: '{}', encoding: 'utf8' });
    assert.equal(r.status, 0);
    assert.equal(r.stdout + r.stderr, '');
    m.run(['check', '--once'], extra);
    assert.deepEqual(m.log(), []);
  }
});

test('one channel fails: the other still sends, and the next session-start note names the failure once', t => {
  const m = machine(t, { ...quiet, config: { whatsapp: { phone: '+440000000000', apikey: 'k', url: 'http://127.0.0.1:9/' } }, sessions: [{}], tasks: { '41': { title: 'Deploy script' } } });
  m.run(['check', '--once']);
  assert.equal(m.sent().length, 1, 'the file channel still sent');
  const notice = m.log().find(e => e.type === 'notice');
  assert.deepEqual(notice.channels.map(c => [c.name, c.ok]), [['whatsapp', false], ['file', true]]);
  const note = () => spawnSync(process.execPath, [path.join(ROOT, 'scripts/hooks/lean-session-note.js')], { env: m.env, input: JSON.stringify({ cwd: m.dir }), encoding: 'utf8' }).stdout;
  assert.match(note(), /Away notice failed at 22:00: whatsapp: /);
  assert.doesNotMatch(note(), /Away notice failed/);
});

test('two stops at the same moment start one checker', async t => {
  const m = machine(t, { sessions: [{}], hooks: [{ event: 'UserPromptSubmit', at: NOW - 3 * MIN }] });
  const env = { ...m.env, HARNESS_AWAY_TICK_MS: '200', HARNESS_AWAY_MAX_MS: '1000' };
  const stop = () => new Promise(resolve => { const c = spawn(process.execPath, [path.join(ROOT, 'scripts/hooks/away-stop.js')], { env, windowsHide: true }); c.on('exit', resolve); c.stdin.end('{}'); });
  await Promise.all([stop(), stop()]);
  const finished = () => m.log().some(e => e.type === 'started') && !fs.existsSync(path.join(m.state, 'away-check.lock'));
  for (let waited = 0; waited < 20000 && !finished(); waited += 200) await new Promise(r => setTimeout(r, 200));
  assert.equal(m.log().filter(e => e.type === 'started').length, 1, JSON.stringify(m.log()));
  assert.ok(!fs.existsSync(path.join(m.state, 'away-check.lock')), 'the lock is released');
});

test('a malformed session file: no message, and the log says why', t => {
  const m = machine(t, { ...quiet, sessions: ['{ not json', {}], tasks: { '41': { title: 'x' } } });
  m.run(['check', '--once']);
  assert.deepEqual(m.sent(), []);
  assert.match(exitReason(m), /^unreadable session file, counted as busy: 0\.json/);
});
