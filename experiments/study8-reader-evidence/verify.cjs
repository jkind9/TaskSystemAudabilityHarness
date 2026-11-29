'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const hash = text => createHash('sha256').update(text).digest('hex');
const outputText = content => typeof content === 'string' ? content :
  (Array.isArray(content) ? content.map(part => part.text || '').join('\n') : '');

function tapSummary(text, expectedCount) {
  const output = text.replace(/\r\n/g, '\n');
  const match = /^1\.\.(\d+)[\s\S]*?^# tests (\d+)\n# suites \d+\n# pass (\d+)\n# fail (\d+)\n# cancelled (\d+)\n/m.exec(output);
  if (!match) return null;
  const [plan, tests, passed, failed, cancelled] = match.slice(1).map(Number);
  if (plan !== expectedCount || tests !== plan || passed !== tests || failed !== 0 || cancelled !== 0) return null;
  return { tests, passed, failed, cancelled };
}

function reviewedRuns(events, reviewed, expectedCounts) {
  const calls = new Map();
  for (const event of events) for (const block of event.message?.content || []) {
    if (block.type === 'tool_use' && block.name === 'PowerShell') {
      calls.set(block.id, String(block.input?.command || ''));
    }
    if (block.type !== 'tool_result') continue;
    const command = calls.get(block.tool_use_id);
    if (command === undefined || block.is_error || hash(command) !== reviewed.command) continue;
    const output = outputText(block.content);
    if (hash(output) !== reviewed.output) continue;
    const sections = output.replace(/\r\n/g, '\n').split(/(?=^={2,}\s)/m);
    const tests = {};
    for (const [job, heading] of Object.entries(reviewed.headings)) {
      const section = sections.find(item => item.startsWith(heading + '\n')) || '';
      const summary = tapSummary(section, expectedCounts[job]);
      const exit = /^exit=(\d+)$/im.exec(section);
      if (summary && exit?.[1] === '0') tests[job] = summary;
    }
    return { matched: true, tests };
  }
  return { matched: false, tests: {} };
}

function readJson(file) { return JSON.parse(fs.readFileSync(file, 'utf8')); }
function readEvents(file) {
  return fs.readFileSync(file, 'utf8').split(/\r?\n/).filter(Boolean).map(JSON.parse);
}
function evaluateReceipts(receiptRoot, config) {
  const expectedCounts = { intervals: 3, cache: 5, ledger: 14 };
  return Object.keys(config).map(arm => {
    const events = readEvents(path.join(receiptRoot, 'r1-queued-edits-' + arm, 'reader.events.jsonl'));
    const result = reviewedRuns(events, config[arm], expectedCounts);
    return { arm, matched: result.matched, jobs: Object.keys(result.tests).sort(),
      count: Object.keys(result.tests).length };
  });
}

if (require.main === module) {
  const root = process.argv[2] || 'C:/tmp/h6/study8-queued-edits-20261129/private-receipts';
  const config = readJson(path.resolve(__dirname, '../../follow-up/study-008/queued-reader-audit.json'));
  const results = evaluateReceipts(root, config);
  console.log(JSON.stringify({ results, positives: results.reduce((sum, item) => sum + item.count, 0),
    matchedCalls: results.filter(item => item.matched).length }, null, 2));
}

module.exports = { evaluateReceipts, hash, reviewedRuns, tapSummary };
