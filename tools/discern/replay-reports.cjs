'use strict';
// Same finished sessions, two closing reports: the one sent, and the one a build's own code makes from their records.
// Usage: node tools/discern/replay-reports.cjs <harness folder of the build> <arm> <readings> <most million tokens> <campaign folder>...   (0 readings only prints)
const fs = require('node:fs');
const path = require('node:path');
const { ask, collect, measure } = require('./reader.cjs');
const { readOpen, summarise, table } = require('./reader-open.cjs');
const { pool } = require('./plan.cjs');

const [harness, arm, readings, cap, ...folders] = process.argv.slice(2);
if (!folders.length) throw Error('Usage: see the top of this file');
const { report } = require(path.resolve(harness, 'task-system/closing-report.js'));
const sent = folders.flatMap(f => collect(path.resolve(f)).filter(r => r.arm === arm).map(r => {
  // The worker's project is still in the scratch folder, with its commits.
  const board = path.join(JSON.parse(fs.readFileSync(path.join(f, r.id, 'run.json'), 'utf8')).folder, 'repo', 'task_list');
  const rows = fs.readFileSync(path.join(board, 'results.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l));
  return { ...r, id: path.basename(f) + '.' + r.id, pass: path.basename(f) + r.pass, arm: 'as sent', built: report(rows, board, 'task_list/SESSION.md').split('\n\n').slice(1).join('\n\n') };
}));
const reports = [...sent, ...sent.map(r => ({ ...r, id: r.id + '.built', arm: 'from records', text: r.built }))];
const words = a => { const own = reports.filter(r => r.arm === a); return (own.reduce((n, r) => n + measure(r.text).words, 0) / own.length).toFixed(1); };
console.log(sent[0].text + '\n\n----- from records -----\n\n' + sent[0].built + `\n\nWords: ${words('as sent')} as sent, ${words('from records')} from records. ${sent.length} sessions.\n`);
if (Number(readings)) readOpen(reports, Number(readings), prompt => ask(prompt, require('./worker.cjs').PYTHON), pool, cap * 1e6).then(({ stop, tokens }) => {
  const out = path.resolve(__dirname, '../../private/discern/replay-' + new Date().toISOString().slice(0, 16).replace(/[-:]/g, '') + '.json');
  fs.writeFileSync(out, JSON.stringify({ stop, tokens, arms: summarise(reports), reports }, null, 1) + '\n');
  console.log(table(summarise(reports)) + `\n\n${(tokens / 1e6).toFixed(2)} million tokens. ${stop || 'Complete'}. ${out}`);
}).catch(e => { console.error(e.message); process.exitCode = 1; });
