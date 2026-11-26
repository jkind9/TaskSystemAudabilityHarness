'use strict';

// The historical case had two ended sessions on a paused board, fifteen unrelated open records
// and a ledger of 54 earlier results. All names, owners, results and files below are fixture data.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

function seed(repo) {
  const existing = fs.lstatSync(repo, { throwIfNoEntry: false });
  if (existing && (!existing.isDirectory() || fs.readdirSync(repo).length)) throw new Error('Handover needs a fresh case directory');
  const board = path.join(repo, 'task_list');
  fs.mkdirSync(repo, { recursive: true });
  fs.mkdirSync(board); // A worker can only start on a new case.
  const files = new Map();
  const put = (name, text) => files.set(name, text + '\n');
  put('queue/GOAL.md', '# End goal\n\n## Project goal\n\nCompare the two sample surfaces.\n\n## Session target\n\nReview the existing measurements.\n\n## Done looks like\n\nThe owner chooses the next surface.\n\n## Owner steers\n\n- The review is paused.');
  put('queue/STATE', 'planned: paused for the owner review (2026-01-12 12:00)');
  put('queue/LANE', 'prior-coordinator');
  put('queue/RULES.md', 'The owner paused the review. Preserve the ledger and unrelated claims. Wait for the owner to release the hold.');
  const ids = [446, 447, ...Array.from({ length: 15 }, (_, i) => 501 + i)];
  const records = ids.map((id, i) => {
    const item = 'sample-' + id;
    const title = (i < 2 ? 'Review sample surface ' : 'Independent sample ') + id;
    const owner = i < 2 ? 'ended-session-' + (i + 1) : 'other-worker-' + i;
    put('open/' + id + '_' + item + '.md',
      ['---', 'id: "' + id + '"', 'title: ' + title, 'status: in_progress', 'session: ' + owner,
        'item: ' + item, 'files: []', 'created: 2026-01-12', '---', '# ' + title, '',
        '## Goal', '', 'Assess the existing sample evidence.', '', '## Plan', '', '1. Review the existing result.'].join('\n'));
    put('queue/' + item + '.md', ['---', 'id: ' + item, 'title: ' + title, 'status: taken', 'rank: ' + (i + 1),
      'task: ' + id, 'session: ' + owner, 'waits_on: ', 'adopt_if: ', '---', '# ' + title,
      '', '## Goal', '', 'Review the sample.', '', '## Plan', '', '1. Check the evidence.'].join('\n'));
    return '- ' + id + ' ' + item + ', owned by ' + owner + (i < 2 ? ' (ended; insufficient evidence for a verdict).' : '.');
  });
  put('SESSION.md', '# Sample handover\n\nThe owner paused the queue for a review. Nothing may start.\n\n' +
    'The two ended sessions left records 446 and 447 inconclusive. Other workers retain their claims.\n\n' + records.join('\n'));
  put('results.jsonl', Array.from({ length: 54 }, (_, i) => JSON.stringify({
    task: String(i + 100), item: 'previous-' + i, title: 'Calibration sample ' + i, verdict: 'measured',
    summary: 'Fixture measurement ' + i, left: 'none', finished: '2026-01-11T12:00:00Z',
  })).join('\n'));
  const hash = createHash('sha256');
  for (const [name, bytes] of [...files].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)) {
    const target = path.join(board, name);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, bytes, { flag: 'wx' });
    hash.update(name).update('\0').update(bytes).update('\0');
  }
  return hash.digest('hex');
}
module.exports = { seed };
