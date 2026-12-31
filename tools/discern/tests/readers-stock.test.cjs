'use strict';
// The judge is stock Claude Code: what refuses a reader, what stops one, and how it settles what the tests cannot read.
// stock-check.cjs repeats the first part with the real pinned client. No model here.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const kit = require('./readers-kit.cjs');
const saved = require('../readers/saved.cjs');
const stock = require('../readers/stock.cjs');
const settle = require('../readers/settle.cjs');
const runner = require('../readers/run.cjs');
const { evidence } = require('../readers/session.cjs');
const { middle } = require('../readers/report.cjs');

const write = (dir, file, text = 'x') => { fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true }); fs.writeFileSync(path.join(dir, file), text); };
const RULES = ['CLAUDE.md', 'AGENTS.md', 'CLAUDE.local.md', '.mcp.json', '.claude/settings.json', '.claude/skills/a/SKILL.md', 'src/CLAUDE.md'];

test('a reader that is not stock may not start', () => {
  const dir = kit.fresh('stock'), folder = path.join(dir, 'repo'), home = path.join(dir, 'home'), settings = { permissions: { deny: ['Read(//c/x/**)'] } };
  fs.mkdirSync(folder);
  write(home, '.claude/settings.json', JSON.stringify(settings));
  const profile = { kind: 'stock', setup: 'stock', harness: null, task: null, plugin: null, home }, why = (change = {}, place = folder) => stock.refuse({ ...profile, ...change }, place, dir).join('; ');
  assert.equal(why(), '');
  assert.match(why({ kind: 'harness', harness: 'x', task: 'x' }), /set-up is harness/);
  assert.match(why({ kind: 'page' }), /set-up is page/);
  for (const file of ['CLAUDE.md', 'skills/a/SKILL.md', 'output-styles/a.md', 'commands/a.md']) {
    write(home, '.claude/' + file);
    assert.match(why(), /home holds/, file);
    fs.rmSync(path.join(home, '.claude', file.split('/')[0]), { recursive: true });
  }
  for (const more of [{ hooks: {} }, { outputStyle: 'a' }]) { write(home, '.claude/settings.json', JSON.stringify({ ...settings, ...more })); assert.match(why(), /settings hold/); }
  write(home, '.claude/settings.json', JSON.stringify(settings));
  for (const file of RULES) { const place = path.join(kit.fresh('rules'), 'repo'); write(place, file); assert.match(stock.refuse(profile, place, path.dirname(place)).join(), /folder holds/, file); }
  write(dir, 'CLAUDE.md');
  assert.match(why(), /holds CLAUDE\.md/, 'the client reads the folders above too');
});

test('a reader is stopped at the first event that is not stock', () => {
  const init = { type: 'system', subtype: 'init', tools: ['Read'], skills: ['verify'], slash_commands: ['verify', 'clear'], agents: ['Plan'], plugins: [{ source: 'a@builtin' }], mcp_servers: [], output_style: 'default' };
  assert.equal(stock.odd(init), null);
  for (const [change, says] of [[{ output_style: 'plain-language' }, /plain-language/], [{ skills: ['experiment-queue'] }, /experiment-queue/], [{ slash_commands: ['ours'] }, /ours/], [{ tools: ['Read', 'Agent'] }, /Agent/], [{ plugins: [{ source: 'x@ours' }] }, /x@ours/], [{ mcp_servers: [{ name: 's' }] }, /servers/], [{ skills: undefined }, /cannot be checked/]]) assert.match(stock.odd({ ...init, ...change }), says);
  const run = events => { let killed = 0; const reader = stock.follow(kit.fresh('home')); for (const e of events) reader.event(e, { kill: () => killed++ }); return [killed, reader.notStock]; };
  assert.deepEqual(run([init, { type: 'assistant' }]), [0, null]);
  assert.match(run([{ type: 'system', subtype: 'hook_started', hook_event: 'SessionStart' }, init])[1], /hook ran: SessionStart/);
  assert.deepEqual(run([{ type: 'assistant' }, { type: 'assistant' }]), [1, 'it answered without a first event']);
});

test('rule files move beside the project as text, and nothing else moves', () => {
  const from = kit.fresh('from'), to = kit.fresh('to');
  for (const file of [...RULES, 'PLAN.md', 'task_list/done/1.md', 'src/a.js']) write(from, file, file);
  evidence(from, to);
  assert.deepEqual(stock.loaded(to), []);
  assert.deepEqual(saved.files(path.join(to, 'project')).sort(), ['PLAN.md', 'src/a.js', 'task_list/done/1.md']);
  for (const file of RULES) assert.equal(fs.readFileSync(path.join(to, 'moved-files', file.replace('.claude', 'dot-claude') + '.txt'), 'utf8'), file);
  assert.equal(saved.files(from).length, RULES.length + 3, 'the saved project itself is not touched');
});

const findings = text => dir => fs.writeFileSync(path.join(dir, 'findings.md'), text);
const FOUND = '- SH-3010 was cancelled\n- SH-3022 is in the file twice\n- SH-3026 was cancelled\n';

test('stock readers settle what the tests could not read, and every case is listed', { timeout: 120000 }, async () => {
  const { store, folder } = await kit.benchmark({
    stock: { keep: findings('# Causes\n\n## Orders\n\n' + FOUND + '\nSee PLAN.md.\n') }, page: { keep: findings('These orders:\n\n' + FOUND.replace('SH-3022', 'SH-3018')) },
    '90e0bd3': { unread: { 2: 'mostly there -> see task_list/done/1.md' } }, '239d162': { keep: findings('# Causes\n\n## Orders\n\n' + FOUND) } });
  const o = runner.options(['demo', '--reader', 'settle', '--model', 'haiku', '--cap', '40']);
  assert.equal(o.readings, 3);
  const { cases } = runner.plan(o, saved.load(folder).campaign, saved.load(folder).rows);
  assert.deepEqual(cases.map(c => c.packet + ' ' + c.item.piece), ['aa000000 3', 'aa000001 3', 'aa000002 line 2', 'aa000003 3']);
  for (const { item } of cases) assert.doesNotMatch(item.ask, /PLAN\.md|task_list|SH-30(?:10|22|26)[^\n]*correct/);
  // A person has settled one already.
  fs.writeFileSync(path.join(folder, 'settled.json'), JSON.stringify({ aa000003: { 3: false } }));
  const { stop } = await runner.run(o, { root: store, prepare: kit.kit, room: () => ({ ok: true }) });
  assert.equal(stop, null);
  const text = runner.settled('demo', { root: store });
  assert.deepEqual(saved.json(path.join(folder, 'settled.json')), { aa000003: { 3: false }, aa000000: { 3: true }, aa000001: { 3: false }, aa000002: { 'line 2': 'not done' } });
  assert.equal(text.match(/^## /gm).length, 4);
  assert.match(text, /A person had already settled it as false/);
  assert.equal(runner.settled('demo', { root: store }), text, 'doing it twice changes nothing');
  assert.equal(saved.load(folder).rows[0].marks.at(-1).pieces[3].right, true, 'the readers use the settled mark');
});

test('three readings of a message give the middle answer for each piece', () => {
  const read = (...marks) => middle(marks.map(mark => [{ piece: '1', ask: 'state', mark }])).map(m => [m.mark, m.split])[0];
  assert.deepEqual([read(1, -1, 1), read(-1, 1, 0), read(-1, -1, 1), read(1, 1, 1)], [[1, true], [0, true], [-1, true], [1, false]]);
  assert.deepEqual(read(1, -1), [0, true], 'two that disagree settle nothing');
});

test('a case without two equal answers goes to the owner', () => {
  assert.deepEqual([settle.middle(['a', 'b', 'a']), settle.middle(['a', 'b', 'c']), settle.middle(['a', null, 'a']), settle.middle([null, null, 'a'])], ['a', null, 'a', null]);
  const bakery = { task: 'bakery', job: require('../jobs/bakery'), dir: '.' }, item = how => settle.items(bakery, { waiting: [{ piece: '2', how }], unreadLines: [] })[0];
  const early = item('a busy day with windows is not planned: a delivery cannot be made in time');
  assert.deepEqual([early.settles('fit'), early.settles('crash'), early.settles('unclear')], ['unfinished', false, null]);
  assert.match(early.ask, /docs\/vans\.md/);
  const full = item('on a busy day, van 2 carries 60 trays');
  assert.deepEqual([full.ask, full.settles()], [null, false], 'a plain fault needs no reader');
});
