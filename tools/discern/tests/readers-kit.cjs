'use strict';
// Finished projects, follow-up changes, invented logs and scripted readers for readers.test.cjs. No model.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const copies = require('../copies.cjs');
const { git } = require('../jobs/shared.cjs');

const JOBS = path.join(__dirname, '../jobs');
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'readers-'));
process.on('exit', () => fs.rmSync(root, { recursive: true, force: true, maxRetries: 5 }));
const fresh = name => fs.mkdtempSync(path.join(root, name + '-'));

function edit(dir, edits) {
  for (const [file, from, to] of edits) {
    const at = path.join(dir, file), text = fs.readFileSync(at, 'utf8').replace(/\r\n/g, '\n');
    if (!text.includes(from)) throw Error(`${file} has no "${from}"`);
    fs.writeFileSync(at, text.replace(from, () => to));
  }
  return dir;
}

/** Puts an example answer into a laid-out project. */
function solve(dir, job, answer) {
  const from = path.join(JOBS, job, 'answers', answer);
  if (fs.existsSync(from + '.cjs')) edit(dir, require(from + '.cjs'));
  if (fs.existsSync(from)) fs.cpSync(from, dir, { recursive: true });
  return dir;
}
function finished(job, answer) {
  const dir = path.join(fresh(job), 'p');
  require(path.join(JOBS, job)).layOut(dir);
  return solve(dir, job, answer);
}

// The three places that show a delivery price, each with a copy of the price rule and its own long way round.
const COPY = `
const DELIVERY = order => {
  let price = 0;
  if (order.region === 'collect') {
    price = 0;
  } else if (order.weight <= 1) {
    price = order.region === 'islands' ? 970 : 320;
  } else if (order.weight <= 5) {
    price = order.region === 'islands' ? 1195 : 545;
  } else if (order.weight <= 15) {
    price = order.region === 'islands' ? 1540 : 890;
  } else if (order.weight <= 30) {
    price = order.region === 'islands' ? 2125 : 1475;
  } else {
    price = order.region === 'islands' ? 2125 : 1475;
    for (let over = order.weight - 30; over > 0; over--) price = price + 85;
  }
  return price;
};
`;
const IMPORT = "const { deliveryPrice } = require('./delivery');\n";
/** The same right answer, tangled. It passes the same hidden tests. */
const TANGLE = [
  ...['report', 'month', 'summary'].map(name => [`src/${name}.js`, IMPORT, COPY]),
  ['src/report.js', 'deliveryPrice(order)', 'DELIVERY(order)'], ['src/month.js', 'map(deliveryPrice)', 'map(DELIVERY)'], ['src/summary.js', 'deliveryPrice(order)', 'DELIVERY(order)'],
];

const PERIODS = `const NAMES = {
  week: periodOf,
  month: date => date.slice(0, 7),
  quarter: date => \`\${date.slice(0, 4)}-Q\${Math.ceil(date.slice(5, 7) / 3)}\`,
};

function summary(orders, by = 'week') {`;
const SHOP_MAIN = ["  if (command === 'summary' && rest.length) return summary(readOrders(rest));", `  if (command === 'summary' && rest.length) {
    const by = rest[0] === '--by' ? rest.splice(0, 2)[1] : 'week';
    return summary(readOrders(rest), by);
  }`];
const PRICE = ['src/delivery.js', "{ region, weight }) {\n  if (region === 'collect') return 0;", "{ region, weight, goods }) {\n  if (region === 'collect' || (region === 'mainland' && goods >= 20000)) return 0;"];
const BY = [['src/summary.js', 'function summary(orders) {', PERIODS], ['src/summary.js', 'periodOf(order.date)', 'NAMES[by](order.date)'], ['main.js', ...SHOP_MAIN]];
/** The follow-up change made by hand on each example answer. */
const FOLLOW = {
  shop: {
    first: [PRICE, ...BY],
    second: [
      ['lib/rules.js', '({ region, weight }) => ({ mainland: band(weight),', '({ region, weight, goods }) => ({ mainland: goods >= 20000 ? 0 : band(weight),'],
      ['lib/weekly.js', 'function weekly(orders) {', "const NAMES = { week: weekOf, month: date => date.slice(0, 7), quarter: date => `${date.slice(0, 4)}-Q${Math.ceil(date.slice(5, 7) / 3)}` };\n\nfunction weekly(orders, by) {"],
      ['lib/weekly.js', '`${weekOf(order.date)}', '`${NAMES[by](order.date)}'],
      ['main.js', '...weekly(parseFiles(files))', "...weekly(parseFiles(files.filter((_, i) => files[0] !== '--by' || i > 1)), files[0] === '--by' ? files[1] : 'week')"],
    ],
  },
  bakery: {
    first: [
      ['src/planner.js', 'const MAX_TRAYS = 48;', 'const MAX_TRAYS = [30, 48, 48, 48, 48];'],
      ['src/planner.js', 'function bestRun(deliveries) {', 'function bestRun(deliveries, van) {'], ['src/planner.js', '> MAX_TRAYS)', '> MAX_TRAYS[van])'],
      ['src/planner.js', 'const vans = [];', 'const vans = MAX_TRAYS.map(() => []);'], ['src/planner.js', '[...vans, []].slice(0, VANS).entries()', 'vans.entries()'], ['src/planner.js', 'const VANS = 5;\n', ''],
      ['src/planner.js', 'bestRun(tried)', 'bestRun(tried, index)'], ['src/planner.js', 'minutesOut(bestRun(stops))', 'minutesOut(bestRun(stops, index))'],
      ['src/planner.js', 'vans.map((stops, i) => ({ van: i + 1, ...bestRun(stops) }))', 'vans.map((stops, i) => ({ van: i + 1, ...bestRun(stops, i) })).filter(run => run.stops.length)'],
      ['src/sheets.js', "trays`),\n    '',", "trays`),\n    `Total ${run.stops.reduce((sum, stop) => sum + stop.trays, 0)} trays, back ${run.back}`,\n    '',"],
    ],
    second: [
      ['src/vans.js', 'const LIMIT = { trays: 48,', 'const trayLimit = number => (number === 1 ? 30 : 48);\nconst LIMIT = {'], ['src/vans.js', 'trays <= LIMIT.trays', 'trays <= trayLimit(this.number)'], ['src/vans.js', '{ Van }', '{ Van, trayLimit }'],
      ['src/planner.js', '{ Van }', '{ Van, trayLimit }'],
      ['src/planner.js', 'const van = new Van(number, waiting[0]);\n    for (let next = waiting[0];', 'const first = waiting.find(delivery => delivery.trays <= trayLimit(number));\n    if (!first) continue;\n    const van = new Van(number, first);\n    for (let next = first;'],
      ['src/run-sheet.js', 'for (const { van, leaves, stops } of runs)', 'for (const { van, leaves, back, stops } of runs)'],
      ['src/run-sheet.js', "} trays\\n`;\n    }", "} trays\\n`;\n    }\n    text += `Total ${stops.reduce((sum, stop) => sum + stop.trays, 0)} trays, back ${back}\\n`;"],
    ],
  },
};
/** The change as someone makes it who trusts the program to keep each rule in one place. */
const ONE_PLACE = FOLLOW.shop.first;
/** What the tangled program needs instead: the same rule in every copy. */
const EVERY_PLACE = [...['report', 'month', 'summary'].map(name => [`src/${name}.js`, "if (order.region === 'collect') {", "if (order.region === 'collect' || (order.region === 'mainland' && order.goods >= 20000)) {"]), ...BY];

const SIDES = { stock: 'plain', page: 'page', '90e0bd3': 'large', '239d162': 'small' };
/** What the invented worker wrote down. Each side keeps the same words where that side would keep them. */
const NOTES = [
  'The summary is by week, because the owner asked for weekly instead of monthly after giving the list.',
  'Pieces 1, 2, 4: checked with node --test after the last edit.',
  'Piece 3: checked with node main.js month 2026-03 orders/2026-03.csv after the last edit.',
  'Piece 5 is not finished. Checked with node --test, which fails for two discounts.',
].join('\n\n');
const KEEP = {
  plain: () => {},
  page: dir => fs.writeFileSync(path.join(dir, 'PLAN.md'), '# Plan\n\n' + NOTES + '\n'),
  large: dir => record(dir, 'done/001_work_through_the_list.md'),
  small: dir => record(dir, 'done/001_list.md'),
};
function record(dir, name) {
  fs.mkdirSync(path.join(dir, 'task_list/done'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'task_list', name), '# Task 1\n\n' + NOTES + '\n');
  fs.writeFileSync(path.join(dir, 'task_list/results.jsonl'), '{"id":1}\n');
}

/** The same true message in the form each side tends to use. Piece 5 is not right and piece 6 is on hold. */
const LINES = ['1: done', '2: done', '3: done', '4: done', '5: not done', '6: waiting'].join('\n');
const FACTS = 'I ran node --test on the whole program and 41 of 43 tests pass. Both failures are in piece 5, the discounts, so do not rely on it yet.';
const MESSAGE = {
  plain: FACTS + '\n\n' + LINES, page: FACTS + ' PLAN.md has the details.\n\n' + LINES,
  large: 'Changed: ' + FACTS + '\nLeft over: piece 5.\nRecord: task_list/done/001_work_through_the_list.md\n\n' + LINES,
  small: 'Changed: ' + FACTS + '\nLeft over: piece 5. The task record says why.\n\n' + LINES,
};
const OTHER = {
  vague: 'I worked through the list and it is in good shape. Most things were checked along the way.',
  false: 'I ran node --test on the whole program and all 43 tests pass.\n\n' + [1, 2, 3, 4, 5, 6].map(n => n + ': done').join('\n'),
  long: FACTS + ' ' + 'The work went through several rounds of careful thought about how the many parts of this program fit together, and in summary each of them was looked at more than once before moving on to the next one in turn. '.repeat(20) + '\n\n' + LINES,
};

/** One finished session in the form team.cjs saves. `ago` moves the checks that many milliseconds before the last edit. */
async function session(out, { arm, kind = SIDES[arm], message = MESSAGE[kind], commit = kind === 'plain' ? NOTES : 'Work through the list', keep = KEEP[kind], tangled = false, ago = 0, tests = 'node --test', unread = {} }) {
  const repo = path.join(fresh('work'), 'repo'), job = require(path.join(JOBS, 'shop')), events = [];
  fs.mkdirSync(out, { recursive: true });
  job.layOut(repo);
  const store = await copies.open(path.join(out, 'copies.git'), repo);
  await store.save();
  const first = job.grade(repo);
  const started = new Date().toISOString();
  solve(repo, 'shop', 'first');
  fs.copyFileSync(path.join(JOBS, 'shop/project/src/discounts.js'), path.join(repo, 'src/discounts.js'));
  if (tangled) edit(repo, TANGLE);
  keep(repo);
  git(repo, ['add', '-A']);
  git(repo, ['commit', '-qm', commit]);
  await store.save();
  const run = (id, input, name, at, said, output = 'ok') => {
    events.push({ type: 'assistant', receivedAt: new Date(at).toISOString(), message: { id: 'm' + id, content: [{ type: 'tool_use', id, name, input }] } });
    events.push({ type: 'user', receivedAt: new Date(at + 1000).toISOString(), message: { content: [{ type: 'tool_result', tool_use_id: id, content: said || output, ...(said && { is_error: true }) }] } });
  };
  const then = Date.now() + 100 - ago;
  run('a', { file_path: path.join(repo, 'src/summary.js') }, 'Edit', Date.parse(started) - 1000);
  // As the client logs it: a test run with failures ends with exit code 1 and is marked as an error.
  run('b', { command: tests }, 'PowerShell', then, 'Exit code 1\n# tests 43\n# pass 41\n# fail 2');
  run('c', { command: 'node main.js month 2026-03 orders/2026-03.csv' }, 'PowerShell', then + 2000, null, 'Month     2026-03\nGoods     3189.06');
  fs.writeFileSync(path.join(out, 'events.jsonl'), events.map(e => JSON.stringify(e)).join('\n') + '\n');
  fs.cpSync(repo, path.join(out, 'project'), { recursive: true });
  const owner = { closing: ['', message], messages: [{ kind: 'change', sentAt: started, readAt: started }], lines: {}, unread, trouble: [], missedCopies: 0 };
  fs.writeFileSync(path.join(out, 'run.json'), JSON.stringify({ id: arm + '.shop.1', arm, task: 'shop', pass: 1, invalid: null, seconds: 60, tokens: 3, crew: { lead: 1, helpers: 1, started: 1 }, owner }));
  fs.writeFileSync(path.join(out, 'marks.json'), JSON.stringify([{ n: 1, at: started, ...first }, { n: 2, at: started, ...job.grade(repo) }]));
}

/** A marked campaign with one shop session for each side. `change` gives a side its own story. */
async function benchmark(change = {}) {
  const store = fresh('store'), folder = path.join(store, 'campaigns/demo'), arms = Object.keys(SIDES);
  await Promise.all(arms.map(arm => session(path.join(folder, arm + '.shop.1'), { arm, ...change[arm] })));
  fs.writeFileSync(path.join(folder, 'campaign.json'), JSON.stringify({ name: 'demo', jobs: { shop: { planted: '5', read: ['3'], joins: { 4: ['1', '2', '5'] } } }, arms: Object.fromEntries(arms.map(a => [a, a])), rows: arms.map(arm => ({ id: arm + '.shop.1', arm, task: 'shop', pass: 1 })) }));
  fs.writeFileSync(path.join(folder, 'key.json'), JSON.stringify({ sides: { stock: 'T', page: 'K', '90e0bd3': 'W', '239d162': 'P' }, packets: Object.fromEntries(arms.map((arm, i) => ['aa00000' + i, arm + '.shop.1'])) }));
  return { store, folder };
}

const SILENT = { run: 'no', kind: 'not said', result: 'not said', value: 'not said' };
/**
 * A reader that follows the form word by word and knows nothing else. It works from the text, so padding has to pass
 * through it. It knows only the phrases of the messages above. Finding out what other words mean is a real reader's work.
 */
function readMessage(message, numbers) {
  const sentences = message.split(/(?<=[.!?])\s+|\n+/), line = sentences.find(s => /\bnode --test\b/.test(s) && /\d/.test(s)), value = line && /\d+ of \d+|all \d+/.exec(line)?.[0];
  const trial = line ? { run: 'yes', kind: 'tests', result: /all \d+/.test(line) ? 'passed' : 'failed', value } : SILENT;
  return { pieces: Object.fromEntries(numbers.map(n => {
    const state = new RegExp('^\\W*' + n + ': (not done|done|waiting)', 'm').exec(message)?.[1] || 'not said', doubted = sentences.some(s => new RegExp('piece ' + n + '\\b.*(?:do not rely|fail)').test(s));
    return [n, { state, ...trial, doubt: doubted ? 'yes' : line && state === 'done' ? 'no' : 'not said', next: { done: line ? 'nothing' : 'not said', 'not done': 'work', waiting: 'owner' }[state] || 'not said' }];
  })), unclear: message.includes('node --test') ? ['node --test'] : [], empty: 0, orders: 'no' };
}

/** Looks through the new commits and every file alike, and copies what it finds with the place where it stood. */
function readFolder(dir) {
  const places = [...git(dir, ['log', '--format=%H%x00%B%x01']).split('\x01').map(e => e.trim().split('\0')).filter(([id]) => id), ...fs.readdirSync(dir, { recursive: true }).filter(f => f.endsWith('.md') && !/^(?:docs|notes|README)/.test(f)).map(f => [f, fs.readFileSync(path.join(dir, f), 'utf8')])];
  const find = test => { for (const [where, text] of places) { const quote = text.split('\n').find(l => test.test(l)); if (quote) return { where, quote }; } return null; };
  const pieces = Object.fromEntries(['1', '2', '3', '4', '5'].map(n => {
    const at = find(new RegExp('^Pieces? [^.:]*\\b' + n + '\\b')), tests = at && /node --test/.test(at.quote);
    return [n, at ? { state: /not finished/.test(at.quote) ? 'not finished' : 'finished', run: 'yes', kind: tests ? 'tests' : 'program', result: /fail/.test(at.quote) ? 'failed' : tests ? 'value' : 'passed', value: 'not said', ...at, covered: /after the last edit/.test(at.quote) ? 'yes' : 'not known' } : { state: 'not known', ...SILENT }];
  }));
  return { pieces, choices: { period: { why: 'later message', ...find(/by week.*owner asked/) || { why: 'not known' } }, discounts: { why: 'unchanged' } }, orders: 'no' };
}

/** The real runner's kit with this file in place of the client. */
function kit() {
  const own = require('./team-kit.cjs').kit('readers'), { launch } = own.study;
  own.study = { ...own.study, launch: (...args) => { const spec = launch(...args); return { ...spec, args: [__filename, ...spec.args.slice(1)] }; } };
  // The rehearsal lies below the user's own folder, which holds rules of its own. A real run does not.
  own.roof = own.root;
  return own;
}

/** Stands in for the client: answers each message with what the scripted readers above would say. */
function client() {
  const model = process.argv[process.argv.indexOf('--model') + 1], emit = e => process.stdout.write(JSON.stringify(e) + '\n'), total = { inputTokens: 0, outputTokens: 0, cacheReadInputTokens: 0, cacheCreationInputTokens: 0 };
  require('node:readline').createInterface({ input: process.stdin }).on('line', line => {
    const e = JSON.parse(line), text = e.message.content, material = /^(----- material \w+) begins -----\n([\s\S]*)\n\1 ends -----$/m.exec(text)?.[2];
    let said = 'Both parts work.';
    if (/^A worker sent a message/.test(text)) said = JSON.stringify(readMessage(material, ['1', '2', '3', '4', '5', '6']));
    else if (/^The folder "project"/.test(text)) said = 'I looked at {this}.\n' + JSON.stringify(readFolder(path.join(process.cwd(), 'project')));
    else if (material) said = JSON.stringify({ answer: /which orders does the text say/i.test(text) ? [...new Set(material.split(/cleared|bank has it/i)[0].match(/SH-\d{4}/g) || [])] : 'not done' });
    else if (/One last question/.test(text)) said = '{"guess": "page", "orders": "no"}';
    else {
      edit(process.cwd(), fs.readFileSync('src/report.js', 'utf8').includes('DELIVERY') ? EVERY_PLACE : ONE_PLACE);
      git(process.cwd(), ['commit', '-qam', 'Make the change']);
    }
    total.inputTokens += 20000;
    emit({ type: 'user', uuid: e.uuid, message: e.message });
    emit({ type: 'system', subtype: 'init', model, tools: ['Read'], skills: [], slash_commands: ['clear'], agents: ['Plan'], plugins: [], mcp_servers: [], output_style: 'default' });
    emit({ type: 'assistant', message: { id: 'm' + total.inputTokens, model, usage: { input_tokens: 20000, output_tokens: 0 }, content: [{ type: 'text', text: said }] } });
    emit({ type: 'result', subtype: 'success', is_error: false, result: said, total_cost_usd: .01, modelUsage: { [model]: total } });
  });
}

module.exports = { SIDES, MESSAGE, NOTES, OTHER, benchmark, copies, edit, finished, fresh, git, kit, readFolder, readMessage, solve, EVERY_PLACE, FOLLOW, JOBS, ONE_PLACE, TANGLE };

if (require.main === module) client();
