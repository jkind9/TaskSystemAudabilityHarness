'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { withBoardLock } = require('../queue-claim.js');

/** Runs a locked change while the first `times` attempts to make the lock are refused as Windows refuses a folder being deleted.
 *  Another command holds the lock for the first `held` of them. */
function refused(t, times, held = 0) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lock-')), make = fs.mkdirSync;
  t.after(() => { fs.mkdirSync = make; fs.rmSync(root, { recursive: true, force: true }); });
  let left = times, busy = held;
  fs.mkdirSync = (dir, ...more) => {
    if (/lock\.results$/.test(dir) && busy-- > 0) throw Object.assign(Error('EEXIST'), { code: 'EEXIST' });
    if (/lock\.results$/.test(dir) && left-- > 0) throw Object.assign(Error('EPERM'), { code: 'EPERM' });
    return make(dir, ...more);
  };
  return withBoardLock(root, 'results', () => 'done');
}

test('a lock folder Windows is still deleting is waited for', t => assert.equal(refused(t, 3), 'done'));
test('a long wait for another command does not use up the patience for that', t => assert.equal(refused(t, 3, 60), 'done'));
test('a folder that stays refused is reported in plain words', t => assert.throws(() => refused(t, Infinity),
  { code: 'EPERM', expected: true, message: /^The board stayed locked \(results, EPERM\)\. Another claim may have stopped midway\./ }));
