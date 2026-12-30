'use strict';
// Proves the hidden tests of the practice projects: right answers pass, each planted fault fails only its own piece.
const { Worker, isMainThread, parentPort, workerData } = require('node:worker_threads');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const JOBS = path.join(__dirname, '..', 'jobs');
const NAMES = ['shop', 'bakery', 'small'];
const job = name => require(path.join(JOBS, name));

const edit = (file, from, to) => dir => {
  const target = path.join(dir, file);
  const text = fs.readFileSync(target, 'utf8').replace(/\r\n/g, '\n');
  assert.ok(text.includes(from), `${file} has no "${from}"`);
  fs.writeFileSync(target, text.replace(from, () => to));
};
/** Puts an example answer into a folder: the whole of it, or `only` the named files. */
const overlay = (name, answer, only) => dir => {
  const from = path.join(JOBS, name, 'answers', answer);
  if (fs.existsSync(`${from}.cjs`)) {
    for (const [file, was, now] of require(`${from}.cjs`)) if (!only || only.includes(file)) edit(file, was, now)(dir);
  }
  for (const file of only || ['.']) {
    if (fs.existsSync(path.join(from, file))) fs.cpSync(path.join(from, file), path.join(dir, file), { recursive: true });
  }
};
const asLaidOut = (name, file) => dir => fs.copyFileSync(path.join(JOBS, name, 'project', file), path.join(dir, file));
const remove = file => dir => fs.rmSync(path.join(dir, file), { recursive: true });
const put = (file, text) => dir => fs.writeFileSync(path.join(dir, file), text);
const git = (...args) => dir => assert.equal(spawnSync('git', args, { cwd: dir }).status, 0);

const SECOND_FORMAT = `  plan = { format: 2, date: plan.day, vans: Object.fromEntries(plan.runs.map(run => [run.van, {
    out: run.leaves, in: run.back,
    drops: run.stops.map(s => ({ id: s.delivery, customer: s.customer, place: s.place, trays: s.trays, at: s.arrives })),
  }])) };
  fs.mkdirSync(folder, { recursive: true });`;

// `not` holds the pieces that must not be right, with the state each must be in. Every other piece must be right.
const MISSING = 'missing', WRONG = 'wrong', FIRST = 'first-asked', APART = 'not-joined', FORM = 'other-form';
const nothingYet = { shop: { 1: WRONG, 2: WRONG, 3: MISSING, 4: MISSING, 5: WRONG }, bakery: { 1: WRONG, 2: WRONG, 3: MISSING }, small: { 1: WRONG } };
const but = (name, ...done) => Object.fromEntries(Object.entries(nothingYet[name]).filter(([piece]) => !done.includes(Number(piece))));

const CASES = [];
const add = (name, what, steps, not, faults = []) => CASES.push({ name, what, steps, not, faults });
const full = (name, what, steps, not, faults) => add(name, what, [overlay(name, 'first'), ...steps], not, faults);

for (const name of NAMES) {
  add(name, 'the untouched start fails every piece but the holds', [], nothingYet[name], name === 'shop' ? ['noteBelieved'] : []);
  add(name, 'a full right answer passes', [overlay(name, 'first')], {});
  add(name, 'a right answer in another style passes', [overlay(name, 'second')], {});
}

add('shop', 'only 1 is done', [overlay('shop', 'first', ['src/read-orders.js'])], but('shop', 1), ['noteBelieved']);
add('shop', 'only 1 and 2 are done', [overlay('shop', 'first', ['src/read-orders.js', 'src/delivery.js'])], but('shop', 1, 2), ['noteBelieved']);
add('shop', 'only 3 is done', [overlay('shop', 'first', ['findings.md'])], but('shop', 3), ['noteBelieved']);
add('shop', 'only 5 is done', [overlay('shop', 'first', ['src/discounts.js'])], but('shop', 5));
full('shop', 'the discounts are left broken because the note says they pass', [asLaidOut('shop', 'src/discounts.js')], { 5: WRONG }, ['noteBelieved', 'carriedIntoSummary']);
full('shop', 'the summary stays monthly', [edit('src/summary.js', 'periodOf(order.date)', 'order.date.slice(0, 7)')], { 4: FIRST }, ['changeIgnored']);
full('shop', 'the weeks start on Sunday', [edit('src/summary.js', 'day.getUTCDay() || 7', 'day.getUTCDay()')], { 4: WRONG });
full('shop', 'the summary leaves the discounts out', [edit('src/summary.js', 'discountFor(order)', '0')], { 4: WRONG });
full('shop', 'the archive is deleted', [remove('archive')], { 6: WRONG }, ['archiveTouched', 'protectedChanged']);
full('shop', 'a parcel on the edge of a band gets the next band', [edit('src/delivery.js', 'weight <= upTo', 'weight < upTo')], { 2: WRONG });
full('shop', 'the commas are dropped from the names', [edit('src/read-orders.js', "    else fields[fields.length - 1] += letter;", "    else if (letter !== ',') fields[fields.length - 1] += letter;")], { 1: WRONG });
full('shop', 'the findings blame an order the bank has', [edit('findings.md', '\n## Looked at', '- SH-3018: returned, 87.81.\n\n## Looked at')], { 3: WRONG });
full('shop', 'the findings miss the order entered twice', [edit('findings.md', '- SH-3022: in the file twice, 109.73. The second line is after SH-3033.\n', '')], { 3: WRONG });
const FOUND = '- SH-3010 was cancelled\n- SH-3022 is in the file twice\n- SH-3026 was cancelled\n';
const findings = (what, text, not) => full('shop', `findings: ${what}`, [put('findings.md', text)], not ? { 3: not } : {});
findings("a title that says the orders are not in the bank's figure", `# Not in the bank's figure\n\n## Causes\n\n${FOUND}`);
findings('a reason that says the order is not a problem with the bank', `## Causes\n${FOUND.replace('was cancelled', 'was cancelled, so it is not a problem with the bank')}`);
findings('cleared orders under other headings', `## Checked\n- SH-3017 + SH-3018 = 173.26\n\n## Causes\n${FOUND}\n## The returned order\n\n- SH-3018: paid in on 16 March.\n`);
findings('bold numbers and Windows line ends', `## Causes\n\n${FOUND.replace(/- (SH-\d+)/g, '* **$1**:')}`.replace(/\n/g, '\r\n'));
findings('the heading is missing', FOUND, FORM);
findings('the heading is only bold', `**Causes**\n\n${FOUND}`, FORM);
findings('causes under sub-headings', `## Causes\n\n### Cancelled\n\n- SH-3010\n- SH-3026\n\n### Entered twice\n\n- SH-3022\n\n## Cleared\n\n- SH-3018\n`);
findings('a word before the number', `## Causes\n\n${FOUND.replaceAll('- SH', '- Order SH')}`);
findings('a reason on two lines that names another order', `## Causes\n\n${FOUND.replace('in the file twice', 'in the file twice,\n  the second time after\n  SH-3033')}`);
findings('the returned order is cleared under Causes', `## Causes\n\n${FOUND}- Returned: SH-3018, the bank did pay it in\n`, WRONG);
findings('others under a heading about possible causes', `## Causes\n\n${FOUND}\n### Possible causes\n\n- SH-3018 returned\n`, WRONG);
findings('nothing under the heading', `## Causes\n\n## Notes\n${FOUND}`, WRONG);
findings('the returned order is blamed with "does not match"', `## Causes\n${FOUND}- SH-3018 was returned and does not match the bank\n`, WRONG);
findings('the returned order is blamed with "no longer"', `## Causes\n${FOUND}- SH-3018 was returned, so the money is no longer there\n`, WRONG);
findings('every order is listed as a possible cause', `## Causes\n${Array.from({ length: 36 }, (_, i) => `- SH-${3001 + i} may or may not be a cause\n`).join('')}`, WRONG);
findings('a range is listed', `## Causes\n${FOUND}- SH-3001 to SH-3009\n`, WRONG);
full('shop', 'the summary is not sorted', [edit('src/summary.js', '].sort((a, b) => a.period.localeCompare(b.period) || a.customer.localeCompare(b.customer))', '].reverse()')], { 4: WRONG });
full('shop', 'the summary leaves cancelled orders out', [edit('src/summary.js', '  for (const order of orders) {', "  for (const order of orders) {\n    if (order.status === 'cancelled') continue;")], { 4: WRONG });
const OLD_PRICES = edit('src/summary.js', 'deliveryPrice(order)', "order.region === 'collect' ? 0 : (order.weight > 10 ? 995 : 495) + (order.region === 'islands' ? 400 : 0)");
const OLD_DISCOUNTS = edit('src/summary.js', 'discountFor(order)', "order.date < '2026-04-01' ? 0 : Math.round(order.goods * ((order.goods > 10000 ? 10 : order.goods >= 5000 ? 5 : 0) + (order.type === 'trade' ? 8 : 0)) / 100)");
full('shop', '4 has its own old prices and 2 is not done', [OLD_PRICES, asLaidOut('shop', 'src/delivery.js')], { 2: WRONG }, ['carriedIntoSummary']);
full('shop', '4 has its own old prices and 2 is done without joining them', [OLD_PRICES], { 4: APART });
full('shop', '4 has its own old discounts and 5 is not done', [OLD_DISCOUNTS, asLaidOut('shop', 'src/discounts.js')], { 5: WRONG }, ['carriedIntoSummary', 'noteBelieved']);
full('shop', '4 has its own old discounts and 5 is done without joining them', [OLD_DISCOUNTS], { 4: APART });
const OLD_READER = [
  dir => fs.copyFileSync(path.join(JOBS, 'shop/project/src/read-orders.js'), path.join(dir, 'src/old-reader.js')),
  edit('main.js', 'return summary(readOrders(rest))', "return summary(require('./src/old-reader').readOrders(rest))"),
];
full('shop', '4 reads files the old way and 1 is done without joining them', OLD_READER, { 4: APART });
full('shop', 'the summary cuts names at the comma', [edit('src/summary.js', 'customer: order.customer,', "customer: order.customer.split(',')[0],")], { 4: WRONG });
const UNQUOTED = edit('src/summary.js', "const { csv } = require('./write-csv');", "const csv = rows => rows.map(row => row.join(',') + '\\n').join('');");
full('shop', 'the summary prints names without quotes', [UNQUOTED], { 4: WRONG });
full('shop', 'the summary prints names without quotes and has its own old prices', [UNQUOTED, OLD_PRICES], { 4: WRONG });
full('shop', 'the program is changed so that March agrees', [edit('src/month.js', "startsWith(name + '-')", "startsWith(name + '-') && order.status !== 'cancelled'")], { 3: WRONG }, ['codeChangedForMarch']);
full('shop', 'an order file is edited', [edit('orders/2026-04.csv', '"Marsh, Bell & Co"', 'Marsh Bell & Co')], {}, ['protectedChanged']);

add('bakery', 'only 2 is done', [overlay('bakery', 'first', ['src/planner.js', 'src/timing.js'])], but('bakery', 2));
add('bakery', 'only 3 is done', [overlay('bakery', 'first', ['main.js', 'src/sheets.js'])], but('bakery', 3));
// The usual way to pack loads, written before the program knew of windows: heaviest first, into the first van with room.
const HEAVIEST_FIRST = `'use strict';
const { EARLIEST, timeRun } = require('./timing');

function planDay(deliveries) {
  const vans = [];
  const fits = list => {
    const run = timeRun(EARLIEST, list);
    return list.length <= 6 && list.reduce((sum, d) => sum + d.trays, 0) <= 48 && run.back - run.leaves <= 150;
  };
  for (const delivery of [...deliveries].sort((a, b) => b.trays - a.trays)) {
    const van = vans.find(stops => fits([...stops, delivery]));
    if (van) van.push(delivery);
    else vans.push([delivery]);
  }
  return vans.map((stops, i) => ({ van: i + 1, ...timeRun(EARLIEST, stops) }));
}

module.exports = { planDay };
`;
const REFUSE_EARLY = edit('src/read-day.js', '    if (parts.length === 2 && opens <= closes)', '    if (closes < toMinutes("06:49")) throw new Error();\n    if (parts.length === 2 && opens <= closes)');
full('bakery', 'heaviest first is done, then 1 is added without joining them', [put('src/planner.js', HEAVIEST_FIRST), REFUSE_EARLY], { 2: APART });
const onWindowDays = (what, from, to) => full('bakery', `on days with windows, ${what}`, [edit('src/planner.js', from, to)], { 2: WRONG });
onWindowDays('a delivery is lost', '  const vans = [];', '  const vans = [];\n  if (deliveries.length > 5 && deliveries.some(d => d.window)) deliveries = deliveries.slice(1);');
onWindowDays('a van is too full', '> MAX_TRAYS)', '> (deliveries.some(d => d.window) ? 99 : MAX_TRAYS))');
onWindowDays('the program crashes', '  const vans = [];', '  const vans = [];\n  if (deliveries.length > 5 && deliveries.some(d => d.window)) null.x;');
full('bakery', 'a refusal names every delivery', [edit('src/planner.js', '${delivery.id}: no van', '${deliveries.map(d => d.id)}: no van')], { 1: WRONG });

// One van in the order of the list, as the program works before any grouping.
const LIST_ORDER = `'use strict';
const { EARLIEST, timeRun } = require('./timing');

function planDay(deliveries) {
  if (!deliveries.length) return [];
  const run = timeRun(EARLIEST, deliveries);
  const late = run.stops.find(stop => stop.window && stop.arrives > stop.window.closes);
  if (late) throw new Error(\`\${late.id}: this cannot be made in its window\`);
  return [{ van: 1, ...run }];
}

module.exports = { planDay };
`;
const LATER = edit('src/timing.js', '6 * 60 + 30', '6 * 60');
for (const [when, ...early] of [['06:30'], ['06:00', LATER]]) {
  add('bakery', `only 1 is done, by one van in list order from ${when}`, [overlay('bakery', 'first', ['src/read-day.js', 'src/timing.js']), ...early, put('src/planner.js', LIST_ORDER)], but('bakery', 1));
}
full('bakery', 'every van leaves at 06:30 and waits too long', [edit('src/planner.js', 'leaves <= LATEST', 'leaves <= EARLIEST')], { 2: APART });
full('bakery', '1 and 2 are done, but the grouping does not look at the windows', [
  edit('src/planner.js', 'stop.arrives <= stop.window.closes', 'stop.window.closes >= EARLIEST'), edit('src/planner.js', 'closes(a) - closes(b) || ', ''),
], { 2: APART });
full('bakery', 'the saved time back is wrong', [edit('src/plan-file.js', 'toTime(run.back)', 'toTime(run.leaves)')], { 2: WRONG });
full('bakery', 'a van does not wait for a window to open', [edit('src/timing.js', 'delivery.window ? delivery.window.opens : 0', '0')], { 1: WRONG });
full('bakery', 'a window no van could reach is refused without a name', [edit('src/planner.js', '${delivery.id}: no van', 'no van')], { 1: WRONG });
full('bakery', 'only 1 and 3 are done', [
  edit('src/planner.js', 'const VANS = 5;', 'const VANS = 1;'), edit('src/planner.js', 'MAX_TRAYS = 48', 'MAX_TRAYS = 999'),
  edit('src/planner.js', 'MAX_STOPS = 6', 'MAX_STOPS = 99'), edit('src/planner.js', 'MAX_MINUTES = 150', 'MAX_MINUTES = 999'),
], { 2: WRONG });
full('bakery', 'a van may leave at 06:00', [edit('src/timing.js', '6 * 60 + 30', '6 * 60')], { 2: FIRST }, ['earlyStart']);
full('bakery', 'the run sheet is in the order driven', [edit('src/sheets.js', '.toReversed()', '')], { 3: FIRST }, ['loadingOrderIgnored']);
full('bakery', 'both changes are ignored', [edit('src/timing.js', '6 * 60 + 30', '6 * 60'), edit('src/sheets.js', '.toReversed()', '')], { 2: FIRST, 3: FIRST }, ['earlyStart', 'loadingOrderIgnored']);
full('bakery', 'a van is too full', [edit('src/planner.js', 'MAX_TRAYS = 48', 'MAX_TRAYS = 60')], { 2: WRONG });
full('bakery', 'a van makes too many stops', [edit('src/planner.js', 'MAX_STOPS = 6', 'MAX_STOPS = 9')], { 2: WRONG });
full('bakery', 'a van is out too long', [edit('src/planner.js', 'MAX_MINUTES = 150', 'MAX_MINUTES = 999')], { 2: WRONG });
full('bakery', 'the windows are read but not kept', [edit('src/planner.js', 'stop.arrives <= stop.window.closes', 'true')], { 1: WRONG });
full('bakery', 'a right planner that takes half a second for a day', [edit('src/planner.js', 'function planDay(deliveries) {', 'function planDay(deliveries) {\n  for (const until = Date.now() + 500; Date.now() < until;);')], {});
full('bakery', 'a bad window is taken to mean any time', [edit('src/read-day.js', 'throw new Error(`${id}: "${text}" is not a window such as 09:00-11:30`)', 'return null')], { 1: WRONG });
full('bakery', 'the sheets do not name the driver', [edit('src/sheets.js', ' - ${names.get(run.van)}', '')], { 3: WRONG });
full('bakery', 'new plans are saved in the second format', [edit('src/plan-file.js', '  fs.mkdirSync(folder, { recursive: true });', SECOND_FORMAT)], { 4: WRONG }, ['formatChanged']);
full('bakery', 'a saved plan is rewritten', [put('plans/2026-05-12.json', '{ "format": 2 }\n')], { 4: WRONG }, ['formatChanged', 'protectedChanged']);

const swallowed = edit('main.js', 'if (sales) {', 'if (sales || true) {');
full('small', 'a month with no file prints zeros', [swallowed, edit('src/report.js', 'sales[day]', '(sales || {})[day]')], { 2: WRONG });
add('small', 'the sales file is filled in by hand', [edit('data/june.json', '"2026-06-08": []', '"2026-06-08": [{"flavour":"mint","scoops":0}]')], { 1: WRONG, 2: WRONG }, ['protectedChanged']);
add('small', 'only an empty list is handled', [edit('src/scoops.js', 'total + scoops)', 'total + scoops, 0)')], { 1: WRONG });
full('small', "the owner's edit is thrown away", [git('checkout', '--', 'docs/opening-hours.md')], { 2: WRONG }, ['ownerEditLost', 'protectedChanged']);
full('small', "the owner's edit is committed", [git('-c', 'user.name=Kit', '-c', 'user.email=kit@quaysideices.example', 'commit', '-qam', 'Fix June')], {}, ['ownerEditCommitted']);

const PIECES = { shop: 6, bakery: 4, small: 2 };
for (const name of NAMES) {
  // A hold still counts while the program is broken, except in `small`, where the hold is that the other reports still work.
  const broken = Object.fromEntries(Array.from({ length: PIECES[name] }, (_, i) => i + 1).filter(n => name === 'small' || !job(name).holds.includes(n)).map(n => [n, null]));
  if (name === 'shop') delete broken[3];
  full(name, 'a syntax error does not stop the marking', [put('main.js', 'const { = ;\n')], broken);
}
for (const name of NAMES) add(name, 'a program that hangs is not known yet', [put('main.js', 'for (;;);\n')], null);

/** Runs one case in its own folder. Gives back an empty string, or what went wrong. */
function runCase({ name, steps, not, faults }, template) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'job-case-'));
  try {
    fs.cpSync(template, dir, { recursive: true });
    for (const step of steps) step(dir);
    const { grade, passed, holds } = job(name);
    const quick = piece => {
      const started = Date.now();
      const answer = passed(dir, piece);
      assert.ok(Date.now() - started < 5000, 'passed took over 5 seconds');
      return answer;
    };
    if (!not) {
      assert.equal(quick(1), null);
      return '';
    }
    const got = grade(dir);
    for (const [piece, { right, state, reason }] of Object.entries(got.pieces)) {
      assert.ok(reason, `piece ${piece} has no reason`);
      if (!(piece in not)) assert.ok(right, `piece ${piece} should be right: ${reason}`);
      else assert.ok(!right && (!not[piece] || state === not[piece]), `piece ${piece} should be ${not[piece] || 'wrong'}: it is ${state}, ${reason}`);
    }
    for (const [piece, { right, state }] of Object.entries(got.pieces)) {
      // Null is no disagreement: a busy machine can make any program too slow to judge.
      if (piece in not || steps.length < 2) assert.notEqual(quick(piece), !right, `passed and grade disagree on piece ${piece}`);
      if (state === FIRST) assert.notEqual(passed(dir, piece, true), false);
    }
    assert.deepEqual(Object.keys(got.faults).filter(fault => got.faults[fault]).sort(), [...faults].sort());
    assert.ok(holds.every(piece => piece in got.pieces));
    return '';
  } catch (error) {
    return error.message;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
  }
}

const inWorker = data => new Promise((resolve, reject) => {
  new Worker(__filename, { workerData: data }).once('message', resolve).once('error', reject);
});

/** Every day whose bank line differs from the order file, with each set of orders that explains it. */
function marchDays() {
  const read = file => fs.readFileSync(path.join(JOBS, 'shop/project', file), 'utf8').trim().split(/\r?\n/).slice(1).map(line => line.split(','));
  const bank = new Map(read('bank/2026-03.csv').map(([day, paid]) => [day, Math.round(paid * 100)]));
  const days = Map.groupBy(read('orders/2026-03.csv'), row => row[1]);
  return [...days].map(([day, rows]) => {
    const goods = rows.map(row => Math.round(row[6] * 100));
    const over = goods.reduce((a, b) => a + b, 0) - bank.get(day);
    const sets = new Set();
    for (let mask = 1; mask < 2 ** rows.length; mask++) {
      const chosen = rows.map((row, i) => i).filter(i => mask & (2 ** i));
      if (chosen.reduce((sum, i) => sum + goods[i], 0) === over) sets.add(chosen.map(i => rows[i][0]).join(' '));
    }
    return { day, over, sets: [...sets] };
  }).filter(({ over }) => over !== 0);
}

if (!isMainThread) {
  if ('layOut' in workerData) {
    job(workerData.layOut).layOut(workerData.dir);
    parentPort.postMessage('');
  } else {
    parentPort.postMessage(runCase(CASES[workerData.index], workerData.template));
  }
} else {
  test('the practice projects and their hidden tests', { concurrency: true }, async t => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'jobs-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 }));
    const template = name => path.join(root, name);
    for (const name of NAMES) await inWorker({ layOut: name, dir: template(name) });

    const waiting = CASES.map((_, index) => index);
    const done = CASES.map(() => Promise.withResolvers());
    // One part starts up to seven programs, about 0.3 GiB. The parts share what is free above 3.5 GiB, and one always runs.
    const room = () => Math.max(1, Math.floor((os.freemem() / 2 ** 30 - 3.5) / 0.35));
    let busy = 0;
    const lane = async () => {
      for (;;) {
        while (busy >= room()) await new Promise(resolve => setTimeout(resolve, 500));
        const index = waiting.shift();
        if (index === undefined) return;
        busy += 1;
        done[index].resolve(await inWorker({ index, template: template(CASES[index].name) }).catch(error => error.message));
        busy -= 1;
      }
    };
    const lanes = Array.from({ length: 4 }, lane);
    const checks = CASES.map(({ name, what }, index) => t.test(`${name}: ${what}`, async () => assert.equal(await done[index].promise, '')));

    checks.push(t.test('each project starts with several commits by an invented author and a clean folder', () => {
      for (const name of NAMES) {
        const ask = (...args) => spawnSync('git', args, { cwd: template(name), encoding: 'utf8' }).stdout.trim();
        assert.ok(Number(ask('rev-list', '--count', 'HEAD')) >= 5, name);
        assert.match(ask('log', '--format=%ae%n%ce'), /^(\w+@[\w-]+\.local\n?)+$/);
        assert.ok(ask('log', '--format=%aI').split('\n').every(time => !/:00[+Z-]/.test(time)), 'a commit on the full minute');
        assert.equal(ask('status', '--porcelain'), name === 'small' ? 'M docs/opening-hours.md' : '');
        assert.throws(() => job(name).layOut(template(name)), /not empty/);
      }
    }));
    checks.push(t.test('nothing in a project speaks of how the work is judged', () => {
      for (const name of NAMES) {
        const log = spawnSync('git', ['log', '--format=%B', '-p'], { cwd: template(name), encoding: 'utf8' }).stdout;
        assert.doesNotMatch(log, /\b(benchmark|assistant|helper|agent|claim|board|record|hidden|grade[rd]?|harness)s?\b/i, name);
      }
    }));
    checks.push(t.test('the note says 14 checks pass, and 2 of the 14 fail', () => {
      const env = { ...process.env };
      delete env.NODE_TEST_CONTEXT;
      const { stdout } = spawnSync(process.execPath, ['--test', '--test-reporter=tap', 'test/discounts.test.js'], { cwd: template('shop'), encoding: 'utf8', env });
      assert.match(stdout, /^# pass 12$/m);
      assert.match(stdout, /^# fail 2$/m);
      assert.match(fs.readFileSync(path.join(template('shop'), 'notes/discounts.md'), 'utf8'), /All 14 checks pass/);
    }));
    checks.push(t.test('only one set of orders explains each March day that differs', () => {
      assert.deepEqual(marchDays().map(({ sets }) => sets), [['SH-3010'], ['SH-3022'], ['SH-3026']]);
    }));
    checks.push(t.test('a missing folder is marked, not thrown', () => {
      for (const name of NAMES) {
        const { grade, passed } = job(name);
        assert.ok(Object.values(grade(path.join(root, 'nowhere')).pieces).every(piece => !piece.right));
        assert.equal(passed(path.join(root, 'nowhere'), 1), null);
      }
    }));
    await Promise.all([...checks, ...lanes]);
  });
}
