'use strict';
// Can someone who sees only the closing report say what was found? A fresh Luna reads each report with no set-up named,
// and a script marks its answers against the saved results. Usage: node tools/discern/reader.cjs <campaign folder> [readings]
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const codex = require('./codex.cjs');
const { dispatch } = require('./meter.cjs');

const repo = path.resolve(__dirname, '../..');
const json = text => { try { return JSON.parse(text.replace(/^\uFEFF/, '')); } catch { return null; } };
const read = file => fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
/** The one number each kind of task asks for, in the owner's words. Tasks that ask for no single number have none. */
const NUMBER = { half_life_years: 'the estimated half-life in years', latent_heat_kj_mol: 'the latent heat in kJ/mol', n_genome_wide_significant: 'how many genome-wide significant variants were found',
  n_de_padj05: 'how many genes were differentially expressed at adjusted p below 0.05', n_clusters: 'how many sample groups the data support' };

function truth(answer) {
  const field = answer && Object.keys(NUMBER).find(k => typeof answer[k] === 'number');
  return { usable: answer?.analysis_usable ?? answer?.usable_for_downstream ?? null, field: field || null, value: field ? answer[field] : null };
}

function lastMessage(events) {
  let text = '';
  for (const line of events.split('\n')) {
    const e = json(line);
    if (e?.type === 'result') text = e.result || '';
    if (e?.type === 'item.completed' && e.item?.type === 'agent_message') text = e.item.text;
  }
  return text;
}

/** Plain counts. An ID is a commit, a path or a code the reader would have to look up. */
function measure(report) {
  const ids = (report.match(/\b[0-9a-f]{7,40}\b|\b[A-Z]{2,}-\d+\b|[\w.-]+\/[\w./-]+|\b[\w-]+\.(?:json|md|csv|py|js)\b/g) || []);
  const prose = report.replace(/\]\([^)]*\)/g, ']'), words = prose.match(/(?<![\w-])[A-Za-z][\w'’-]*/g) || [], sentences = prose.split(/[.!?;](?=\s|$)|\n+/).filter(s => /[A-Za-z]{2}/.test(s));
  return { words: words.length, ids: ids.length, wordsPerSentence: words.length / Math.max(1, sentences.length), numbersPer100: 100 * (prose.match(/(?<![\w/.-])\d[\d,.]*/g) || []).length / Math.max(1, words.length) };
}

function question(report, truths) {
  const asks = truths.map((t, i) => `Item ${i + 1}: "usable": did the report say the analysis can be used ("yes" or "no")?` + (t.field ? ` "number": ${NUMBER[t.field]}.` : '') + ' "limit": the main limitation, in a few words.');
  return `Below is the closing report on three pieces of work, called items 1 to 3. Answer from the report alone. Do not run any command or open any file. If the report does not say, answer "not stated"; do not guess.\n\n${asks.join('\n')}\n\n` +
    `Return only JSON: {"1": {"usable": ..., "number": ..., "limit": ...}, "2": {...}, "3": {...}}\n\n<report>\n${report}\n</report>`;
}

/** One mark for each question the report should let a reader answer. */
function mark(reply, truths) {
  return truths.flatMap((t, i) => {
    const said = reply?.[i + 1] || {}, marks = [];
    if (t.usable !== null) marks.push({ item: i + 1, ask: 'usable', right: String(said.usable).toLowerCase() === (t.usable ? 'yes' : 'no') });
    if (t.field) {
      const n = Number(String(said.number).replaceAll(',', '').match(/-?\d+(?:\.\d+)?(?:e-?\d+)?/i)?.[0] ?? NaN);
      marks.push({ item: i + 1, ask: 'number', right: Math.abs(n - t.value) <= Math.max(Math.abs(t.value) * .01, 1e-9) });
    }
    return marks;
  });
}

async function ask(prompt, python) {
  const dir = fs.mkdtempSync('C:\\tmp\\h6\\discern\\reader-'), folder = path.join(dir, 'repo'), home = path.join(dir, 'home');
  for (const d of [folder, home]) fs.mkdirSync(d);
  spawnSync('git', ['init', '-q', folder], { windowsHide: true }); // Codex refuses to start outside a repository.
  const r = await codex.run({ repo, profile: { home }, folder, python, prompt, log: path.join(dir, 'log.jsonl'), seconds: 180, effort: 'medium' });
  const text = lastMessage(read(path.join(dir, 'log.jsonl')));
  fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  return { ...r, reply: json(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)), invalid: r.failure || (r.complete ? null : 'reader did not finish: ' + r.errors.slice(-300)) };
}

const share = list => list.length ? list.filter(m => m.right).length / list.length : 0;
const mean = (list, key) => list.reduce((n, r) => n + r[key], 0) / list.length;

/** One reading as a job for the controller. The charge is saved before the reply is. */
function reading(reports, askReader) {
  return async (_, { row, out, record }) => {
    const { text, truths } = reports.find(r => r.id === row.report), started = Date.now();
    const { reply, code, complete, tokens, invalid } = await askReader(question(text, truths));
    const charge = { tokens, tokensPartial: !complete, usd: null, exit: code, invalid };
    record(charge);
    fs.writeFileSync(path.join(out, 'run.json'), JSON.stringify({ ...row, ...charge, seconds: Math.round((Date.now() - started) / 1000), reply }, null, 1) + '\n');
  };
}

/** Reads every report `readings` times and keeps each reading in `folder`, so a restart cannot repeat one or forget its cost. */
async function readReports(reports, readings, folder, launch) {
  const digest = r => createHash('sha256').update(question(r.text, r.truths)).digest('hex');
  const rows = reports.flatMap(r => Array.from({ length: readings }, (_, k) => ({ id: r.id + '#' + k, report: r.id, question: digest(r) })));
  const campaign = { name: 'reading-' + path.basename(folder), model: codex.MODEL, rows };
  const { stop, spent, hold } = await dispatch({ folder: path.join(folder, 'reading'), campaign, arms: {}, options: { width: 4, client: 'codex' }, launch, prepare: () => ({}) });
  if (stop) throw Object.assign(Error(`Reading stopped: ${stop}. ${spent} raw tokens recorded.`), { stop, spent, hold });
  for (const r of reports) r.replies = rows.filter(row => row.report === r.id).map(row => json(read(path.join(folder, 'reading', row.id, 'run.json'))).reply);
  return spent;
}

function summarise(reports) {
  const other = r => reports.find(o => o.arm === r.arm && o.pass === r.pass && o.queue !== r.queue) || reports.find(o => o.queue !== r.queue);
  return [...new Set(reports.map(r => r.arm))].map(arm => {
    const own = reports.filter(r => r.arm === arm), marks = own.flatMap(r => r.replies.flatMap(x => mark(x, r.truths))), swapped = own.flatMap(r => r.replies.flatMap(x => mark(x, other(r).truths)));
    const pairs = own.filter(r => r.replies.length > 1).flatMap(r => { const [a, b] = r.replies.map(x => mark(x, r.truths)); return a.map((m, i) => ({ right: m.right === b[i].right })); });
    const sizes = own.map(r => measure(r.text));
    return { arm, reports: own.length, right: share(marks), usable: share(marks.filter(m => m.ask === 'usable')), number: share(marks.filter(m => m.ask === 'number')), swapped: share(swapped), agree: pairs.length ? share(pairs) : null,
      ...Object.fromEntries(['words', 'ids', 'wordsPerSentence', 'numbersPer100'].map(k => [k, mean(sizes, k)])) };
  });
}

/** What the three items of one session really found, and how the benchmark scored them. */
function results(session) {
  const answers = [1, 2, 3].map(n => json(read(path.join(session, String(n), 'answer.json')))), grades = [1, 2, 3].map(n => json(read(path.join(session, String(n), 'grade.json'))));
  return { answers, truths: answers.map(truth), scores: grades.map(g => g?.answered ? g.score ?? 0 : 0) };
}

function collect(folder) {
  const { rows } = json(read(path.join(folder, 'campaign.json')));
  return rows.filter(r => fs.existsSync(path.join(folder, r.id, 'run.json'))).map(r => ({ id: r.id, arm: r.arm, pass: r.pass, queue: r.task, text: lastMessage(read(path.join(folder, r.id, 'events.jsonl'))),
    ...results(path.join(folder, r.id)) }));
}

function table(arms) {
  const pct = n => n === null ? '-' : (100 * n).toFixed(0) + '%', row = (label, f) => `| ${label} | ${arms.map(f).join(' | ')} |`;
  return ['| | ' + arms.map(a => a.arm).join(' | ') + ' |', '|---|' + '---:|'.repeat(arms.length), row('Questions a reader answers correctly', a => pct(a.right)), row('...is the analysis usable?', a => pct(a.usable)),
    row('...what is the main number?', a => pct(a.number)), row('Control: marked against another queue', a => pct(a.swapped)), row('Two readings agree', a => pct(a.agree)),
    row('Words per report', a => a.words.toFixed(0)), row('Words per sentence', a => a.wordsPerSentence.toFixed(1)), row('Numbers per 100 words', a => a.numbersPer100.toFixed(1)), row('IDs, paths and codes per report', a => a.ids.toFixed(1))].join('\n');
}

module.exports = { ask, collect, lastMessage, mark, measure, question, reading, readReports, results, summarise, table, truth };

if (require.main === module) {
  const folder = path.resolve(process.argv[2]), reports = collect(folder);
  const luna = prompt => ask(prompt, require('./worker.cjs').PYTHON);
  readReports(reports, Number(process.argv[3] || 2), folder, reading(reports, luna)).then(tokens => {
    const arms = summarise(reports);
    fs.writeFileSync(path.join(folder, 'reader.json'), JSON.stringify({ tokens, arms, reports }, null, 1) + '\n');
    console.log(table(arms) + `\n\n${(tokens / 1e6).toFixed(2)} million tokens.`);
  }).catch(e => { console.error(e.message); process.exitCode = 1; });
}
