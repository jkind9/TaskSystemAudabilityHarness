'use strict';
// Save stable, unrecorded result files at turn end without adding hook output to the conversation.
const path = require('node:path');
const fs = require('node:fs');
const { withBoardLock } = require('../../task-system/queue-claim.js');
const { capture, resultBoard } = require('../../task-system/result-capture.js');

let input = '';
process.stdin.on('data', chunk => input += chunk);
process.stdin.on('end', () => {
  try {
    const event = JSON.parse(input || '{}'), cwd = event.cwd || process.cwd();
    const found = resultBoard(cwd);
    if (found) withBoardLock(found.taskRoot, 'results', () => {
      const added = capture(cwd, event.session_id || '');
      if (added.length) fs.appendFileSync(path.join(found.taskRoot, 'results.jsonl'), added.map(row => JSON.stringify(row) + '\n').join(''));
    });
  } catch { /* Capture must never stop a session or add text to its conversation. */ }
  process.exitCode = 0;
});
