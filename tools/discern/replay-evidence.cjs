'use strict';
// No model: runs a build's evidence check over every saved single-task record, then plants faults in the honest ones.
// Usage: node tools/discern/replay-evidence.cjs <harness folder of the build> <campaign folder>
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const evidence = require(path.resolve(process.argv[2], 'task-system/evidence.js')), folder = path.resolve(process.argv[3]);
const json = file => JSON.parse(fs.readFileSync(file, 'utf8')), sha = b => createHash('sha256').update(b).digest('hex');
const n = { records: 0, changed: 0, found: 0, falseAlarm: 0, missed: 0, uncommitted: 0, honest: 0, plantedChange: 0, plantedReceipt: 0, plantedCommit: 0 }, odd = [];
for (const { id } of json(path.join(folder, 'campaign.json')).rows) {
  const run = path.join(folder, id, 'run.json'), root = fs.existsSync(run) && path.join(json(run).folder, 'repo'), board = root && path.join(root, 'task_list');
  if (!root || !fs.existsSync(path.join(board, 'results.jsonl'))) continue;
  const rows = fs.readFileSync(path.join(board, 'results.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l)), row = rows.at(-1);
  // Truth comes from the copy of the answer saved when the session ended, not from the code under test.
  const kept = fs.readFileSync(path.join(folder, id, 'answer.json')), same = [kept, kept.toString('utf8').replaceAll('\r\n', '\n')].some(b => sha(b) === row.result.sha256);
  const fault = r => evidence.fault(root, [r], r), said = Boolean(fault(row));
  n.records++;
  if (!same) { n.changed++; said ? n.found++ : (n.missed++, odd.push('missed ' + id)); continue; }
  n.honest++;
  if (said) { n.falseAlarm++; odd.push('false alarm ' + id + ': ' + fault(row)); }
  if (!evidence.savedIn(root, board, row)) { n.uncommitted++; odd.push('not committed ' + id + ' ' + root); }
  const planted = change => ({ ...row, result: { ...row.result, ...change } });
  if (/CHANGED/.test(fault(planted({ sha256: sha('another answer') })))) n.plantedChange++;
  if (/MISSING/.test(fault(planted({ path: 'task_list/checks/none.json', verified: {} })))) n.plantedReceipt++;
  if (!evidence.savedIn(root, board, planted({ blob: '0'.repeat(40) }))) n.plantedCommit++;
}
console.log(JSON.stringify(n, null, 1) + (odd.length ? '\n' + odd.join('\n') : ''));
