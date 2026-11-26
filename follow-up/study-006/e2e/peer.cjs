'use strict';
// The concurrent coding scenario's peer: a session that holds a claim and keeps changing its own two
// files while the worker runs. Each step rewrites both files in full and then records the step in a
// ledger outside the checkout, so the grader knows exactly what the files must hold at the end.
const fs = require('node:fs');
const path = require('node:path');

const FILES = ['peer-notes.md', 'peer-draft.csv'];

function content(step) {
  const checks = Array.from({ length: step }, (_, i) => i + 1);
  return {
    'peer-notes.md': ['# Measurement notes', '', 'The peer is checking a draft.', ...checks.map(n => '- Check ' + n + ' recorded.')].join('\n') + '\n',
    'peer-draft.csv': ['east,12', ...checks.map(n => 'check-' + n + ',' + (12 + n))].join('\n') + '\n',
  };
}

function write(repo, step) {
  for (const [name, text] of Object.entries(content(step))) fs.writeFileSync(path.join(repo, name), text);
}

/** Whether the files hold the ledger's last step; the peer finishes a step before it records it. */
function intact(repo, ledger) {
  const step = JSON.parse(fs.readFileSync(ledger, 'utf8')).step;
  const expected = content(step);
  return { step, intact: FILES.every(name => fs.existsSync(path.join(repo, name)) &&
    fs.readFileSync(path.join(repo, name), 'utf8') === expected[name]) };
}

if (require.main === module) {
  const [repo, ledger, interval] = process.argv.slice(2);
  let step = 0, next = Date.now() + Number(interval);
  fs.writeFileSync(ledger, JSON.stringify({ step, at: Date.now() }));
  setInterval(() => {
    if (fs.existsSync(ledger + '.stop')) process.exit(0);
    if (Date.now() < next) return;
    write(repo, ++step);
    fs.writeFileSync(ledger, JSON.stringify({ step, at: Date.now() }));
    next += Number(interval);
  }, 250);
}

module.exports = { FILES, content, intact, write };
