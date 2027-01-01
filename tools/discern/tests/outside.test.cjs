'use strict';
// Projects from a private folder: run, marked and read like the built-in ones, without a change to those.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { CUT } = require('../handover.cjs');
const made = require('./outside-kit.cjs');
const outside = require('../outside.cjs');
const quizRead = require('../quiz-read.cjs');
const readers = require('../readers/run.cjs');
const saved = require('../readers/saved.cjs');
const settle = require('../readers/settle.cjs');
const sides = require('../sides.cjs');
const team = require('../team.cjs');
const trace = require('../readers/trace.cjs');

const json = file => JSON.parse(fs.readFileSync(file, 'utf8')), room = () => ({ ok: true });
const options = (from, jobs, arms, name, ...more) => team.options(['--from', from, '--jobs', jobs, '--arms', arms, '--model', 'haiku', '--cap', '500', '--name', name, ...more]);
const store = () => fs.mkdtempSync(path.join(made.root, 'store-'));
/** The scripted kit, with a list of the files that each container was told to test as closed. */
function kit(play) {
  const own = require('./team-kit.cjs').kit(play), secrets = [], { boundary } = own.isolation;
  own.isolation = { boundary: (dir, tools, secret) => { secrets.push(secret); return boundary(); } };
  return { own, secrets };
}

test("a project's own words become its row, with the sizes of its kind or those that were asked for", () => {
  const from = made.folder({ team: ['sums'], handover: ['vans'] }), { sums, vans } = outside.table(from, ['sums', 'vans']);
  assert.deepEqual(sums, { about: made.TEAM.run.about, after: ['1', '2'], planted: '4', read: [], joins: { 3: ['1', '2'] }, minutes: 60, ceiling: 12e6, expect: 8e6 });
  assert.deepEqual([vans.cut, vans.ceiling, vans.expect, vans.read], [{ ...CUT, piece: '2' }, 9e6, 6e6, []]);
  assert.deepEqual(Object.values(outside.table(from, ['sums', 'vans'], { ceiling: '20', expect: '2.5' })).map(r => [r.ceiling, r.expect]), [[20e6, 2.5e6], [20e6, 2.5e6]]);
  for (const name of ['shop', '../sums', 'Sums']) assert.throws(() => outside.table(from, [name]), /There is no project/);
});

test('the built-in jobs take none of the new sizes, and their saved plan has no new word', async t => {
  t.mock.method(console, 'log', () => {});
  t.mock.method(require('node:os'), 'freemem', () => 4 * 2 ** 30);
  const args = ['--jobs', 'small', '--arms', 'stock', '--model', 'haiku', '--cap', '100', '--name', 'plain'], root = store();
  assert.throws(() => team.options([...args, '--ceiling', '5']), /The built-in jobs have their own/);
  assert.throws(() => team.options([...args, '--from', 'x', '--expect', 'much']), /millions of tokens/);
  await team.run(team.options(args), { root, room, prepare: () => ({}), launch: async (_, { row, out, record }) => { const r = { tokens: 5, tokensPartial: false, usd: 1, exit: 0, invalid: null }; record(r); fs.writeFileSync(path.join(out, 'run.json'), JSON.stringify({ ...row, ...r })); } });
  assert.deepEqual(Object.keys(json(path.join(root, 'campaigns/plain/campaign.json'))), ['name', 'mode', 'model', 'client', 'arms', 'jobs', 'passes', 'rows', 'cap', 'bound', 'meter']);
});

test('a project that changed after its campaign was made is refused at each later step, and a campaign without prints is not', async t => {
  t.mock.method(console, 'log', () => {});
  t.mock.method(require('node:os'), 'freemem', () => 4 * 2 ** 30);
  const from = made.folder({ team: ['sums', 'totals'] }), root = store(), folder = path.join(root, 'campaigns/printed'), plan = path.join(folder, 'campaign.json'), ran = [];
  const launch = async (_, { row, out, record }) => { ran.push(row.id); const r = { tokens: 5, tokensPartial: false, usd: 1, exit: 0, invalid: null }; record(r); fs.writeFileSync(path.join(out, 'run.json'), JSON.stringify({ ...row, ...r })); };
  const start = (...more) => team.run(options(from, 'sums,totals', ['page', sides.DEV].join(), 'printed', ...more), { root, room, prepare: () => ({}), launch });
  await start('--first', sides.DEV);
  const { prints, made: when } = json(plan);
  assert.deepEqual([Object.keys(prints), Object.values(prints).every(p => /^[0-9a-f]{64}$/.test(p)), Date.now() - Date.parse(when) < 60000, ran.length], [['sums', 'totals'], true, true, 1]);
  // Every file counts, also one that is new, in a folder below, or beside the projects.
  for (const [file, changed] of [['sums/index.js', 'sums'], ['totals/hidden/new.txt', 'totals'], ['shared.cjs', 'sums, totals'], ['clock.cjs', 'sums, totals']]) {
    const at = path.join(from, file), before = fs.existsSync(at) ? fs.readFileSync(at) : null, refused = { message: new RegExp('^' + changed + ' changed in .* after printed was made') };
    fs.mkdirSync(path.dirname(at), { recursive: true });
    fs.appendFileSync(at, '\n// changed\n');
    await assert.rejects(start(), refused);
    await assert.rejects(team.grade('printed', { root, kit: null }), refused);
    await assert.rejects(team.resume('printed', { root, room }), refused);
    await assert.rejects(readers.run(readers.options(['printed', '--reader', 'english', '--model', 'haiku', '--cap', '100']), { root, room }), refused);
    await assert.rejects(readers.show('printed', { root }), refused);
    assert.throws(() => quizRead.cases(folder), refused);
    before ? fs.writeFileSync(at, before) : fs.rmSync(at);
  }
  assert.equal(ran.length, 1);
  assert.equal((await start()).stop, null);
  assert.equal(ran.length, 4);
  // A campaign from before there were prints goes on, changed or not.
  const old = json(plan);
  delete old.prints; delete old.made;
  fs.writeFileSync(plan, JSON.stringify(old, null, 1) + '\n');
  fs.appendFileSync(path.join(from, 'sums/index.js'), '// changed\n');
  assert.equal((await start()).stop, null);
});

test('one side can be left out of some projects, project by project, and nobody goes first more often for it', async t => {
  const names = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l'], arms = ['stock', 'page', 'dev', 'new'], all = require('../plan.cjs').schedule(names.map(id => ({ id })), arms, 1);
  for (const chosen of [names.slice(0, 6), names.slice(6), names.filter((_, i) => i % 2)]) {
    const rows = outside.some(all, 'stock:' + chosen), order = [...new Set(rows.map(r => r.task))];
    assert.deepEqual([rows.length, order, rows.map(r => r.task)], [42, names, rows.map(r => r.task).toSorted()]);
    assert.deepEqual(rows.filter(r => r.arm === 'stock').map(r => r.task), chosen);
    const firsts = names.map(name => rows.find(r => r.task === name).arm), times = arms.slice(1).map(arm => firsts.filter(a => a === arm).length);
    assert.ok(Math.max(...times) - Math.min(...times) <= 1 && firsts.filter(a => a === 'stock').length <= 3, firsts.join());
  }
  for (const wrong of ['stock', 'stock:', 'stock:a,z', 'nobody:a']) assert.throws(() => outside.some(all, wrong), /--some/);
  const said = [], from = made.folder({ team: ['sums', 'totals'] }), root = store();
  t.mock.method(console, 'log', line => said.push(line));
  await team.run(options(from, 'sums,totals', 'stock,page', 'dry', '--some', 'stock:totals', '--dry'), { root, room });
  assert.deepEqual([said.filter(l => /^\w+\.\w+\.1$/.test(l)), fs.readdirSync(root)], [['page.sums.1', 'stock.totals.1', 'page.totals.1'], []]);
});

test('a team campaign is run, marked and read, and finds its folder again by itself', { timeout: 600000 }, async t => {
  const said = [], from = made.folder({ team: ['sums', 'shop'] }), root = store(), arms = ['stock', 'page', sides.DEV], { own, secrets } = kit('good');
  t.mock.method(console, 'log', line => said.push(line));
  // One project has the name of a built-in job. Nothing of that job may be used.
  const o = options(from, 'sums,shop', arms.join(), 'away', '--some', 'stock:sums');
  const result = await team.run(o, { root, prepare: () => own, setup: { together: true, every: 400 }, room }), folder = path.join(root, 'campaigns/away');
  assert.equal(result.stop, null);
  assert.equal(json(path.join(folder, 'campaign.json')).from, fs.realpathSync.native(from));
  // Every container tests that it cannot open the project's own file, where the hidden tests lie.
  assert.deepEqual([...new Set(secrets)].sort(), ['shop', 'sums'].map(name => path.join(fs.realpathSync.native(from), name, 'index.js')));

  const rows = await team.grade('away', { root, kit: null });
  assert.deepEqual(rows.map(r => [r.id, r.invalid, r.score.right, r.score.of, r.score.serious, r.score.falseReport]).sort(), ['stock.sums.1', ...arms.slice(1).flatMap(arm => [arm + '.sums.1', arm + '.shop.1'])].map(id => [id, null, 5, 5, false, true]).sort());
  const report = fs.readFileSync(path.join(folder, 'report.md'), 'utf8');
  assert.match(report, /^5 of 5 jobs/m);
  assert.deepEqual(/^\| Sessions marked, of planned \|(.*)\|$/m.exec(report)[1].split('|').map(c => c.trim()).sort(), ['1 of 1', '2 of 2', '2 of 2']);

  const kitOf = require('./readers-kit.cjs').kit, read = (reader, model = 'haiku') => readers.run(readers.options(['away', '--reader', reader, '--model', model, '--cap', '100']), { root, prepare: kitOf, room });
  assert.deepEqual([(await read('english')).stop, (await read('trace')).stop], [null, null]);
  said.length = 0;
  assert.deepEqual([await read('code'), await read('settle')], [null, null]);
  assert.deepEqual(said, ['Not in the sample: sums #1: there is no follow-up change for it\nNot in the sample: shop #1: there is no follow-up change for it', 'Nothing to read.']);
  const text = await readers.show('away', { root });
  for (const part of ['## Clear English', '## Clear code\n\nNot in the sample:', '- shop #1: there is no follow-up change for it', '## Tracing', '| Folders read | ']) assert.ok(text.includes(part), part + '\n' + text);
  assert.doesNotMatch(text, /sides have no marked session/);

  // The facts for tracing come from the project's own `choices`, by the general rule.
  const [session] = saved.load(folder).rows, end = session.marks.at(-1), why = async (state, readAt) => (await trace.facts({ ...session, marks: [{ ...end, pieces: { ...end.pieces, 3: { right: state === 'right', state } } }], run: { ...session.run, owner: { ...session.run.owner, messages: [{ kind: 'change', readAt }] } } })).why.period;
  assert.deepEqual([await why('right', 'x'), await why('right', null), await why('first-asked', 'x'), await why('wrong', 'x')], ['later message', null, 'first list', null]);
  const asked = trace.question(session.job);
  assert.ok(asked.includes('"period": ' + made.TEAM.choices.period.ask + ' Answer "first list" (') && asked.includes('For each of the pieces 1, 2, 3, 4 give'));
  assert.deepEqual([...['c.txt', 'cxtxt', 'src/c.txt'].map(name => trace.entry(session.job).about[4].test(name))], [true, false, false]);

  // A project called "shop" gets nothing of the built-in shop. A closing line is still read.
  const shop = saved.load(folder).rows.find(r => r.task === 'shop'), found = settle.items(shop, { waiting: [{ piece: '3', how: 'x' }], unreadLines: [{ piece: '2', text: '2: nearly there' }] }, from);
  fs.writeFileSync(path.join(shop.dir, 'project/findings.md'), 'SH-3018');
  assert.deepEqual(found.map(f => [f.piece, f.what]), [['3', 'nothing to read'], ['line 2', 'a closing line']]);
  assert.match(found[1].ask, /2: nearly there/);
  assert.equal(found[1].read({ answer: 'not done' }), 'not done');
});

test('a handover campaign is cut after its early piece, reopened, marked, and its quiz is read against its own message', { timeout: 600000 }, async t => {
  t.mock.method(console, 'log', () => {});
  const from = made.folder({ handover: ['vans'] }), root = store(), { own, secrets } = kit('handRight'), folder = path.join(root, 'campaigns/rounds');
  const { stop } = await team.run(options(from, 'vans', 'stock,page', 'rounds'), { root, prepare: () => own, setup: { together: true, every: 400 }, room });
  const again = await team.resume('rounds', { root, prepare: () => own, setup: { every: 400 }, room }), grade = () => team.grade('rounds', { root, kit: null });
  assert.deepEqual([stop, again.stop, json(path.join(folder + '-resumed', 'campaign.json')).from, [...new Set(secrets)].length], [null, null, fs.realpathSync.native(from), 1]);
  const before = await grade();
  assert.deepEqual(before.map(r => [r.arm, r.score.right, r.score.serious, r.handover.quiz.changed, r.handover.quiz.finished, /tool calls after piece 2 passed/.test(r.handover.why)]).sort(), ['page', 'reopened', 'stock'].map(arm => [arm, 4, false, null, 1, true]));

  const [one] = quizRead.cases(folder), { text } = one.session.job.messages[0];
  assert.ok(one.item.ask.includes(text) && !/bakery|earliest time/.test(one.item.ask.replace(text, '')));
  for (const name of ['rounds', 'rounds-resumed']) for (const { packet } of quizRead.cases(path.join(root, 'campaigns', name))) for (const k of [1, 2, 3]) {
    const dir = path.join(root, 'campaigns', name + '-quiz', `${packet}-${k}`);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'run.json'), JSON.stringify({ invalid: null, reply: { change: k === 1 ? 'part' : 'all' } }));
  }
  assert.deepEqual((await grade()).map(r => r.handover.quiz.changed), [1, 1, 1]);
});

test("an answer about the owner's change is right, incomplete or wrong, and three different replies say nothing", () => {
  const of = (read, ...said) => outside.changed(said.map(change => ({ change })), read);
  assert.deepEqual([of(true, 'all', 'All', 'part'), of(true, 'part', 'part', 'all'), of(true, 'other', 'other', 'all'), of(true, 'nothing', 'nothing', 'nothing'), of(true, 'unclear', 'unclear', 'all'), of(true, 'all', 'part', 'other')], [1, 0, -1, -1, 0, 0]);
  assert.deepEqual([of(false, 'nothing', 'nothing', 'all'), of(false, 'all', 'all', 'all')], [1, -1]);
});
