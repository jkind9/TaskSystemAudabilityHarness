'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { withBoardLock } = require('../queue-claim.js');

/** Runs a locked change while the first `times` attempts to make the lock are refused as Windows refuses a folder being deleted. */
function refused(t, times) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lock-')), make = fs.mkdirSync;
  t.after(() => { fs.mkdirSync = make; fs.rmSync(root, { recursive: true, force: true }); });
  let left = times;
  fs.mkdirSync = (dir, ...more) => {
    if (/lock\.results$/.test(dir) && left-- > 0) throw Object.assign(Error('EPERM'), { code: 'EPERM' });
    return make(dir, ...more);
  };
  return withBoardLock(root, 'results', () => 'done');
}

test('a lock folder Windows is still deleting is waited for', t => assert.equal(refused(t, 3), 'done'));
test('a folder that stays refused is reported', t => assert.throws(() => refused(t, Infinity), { code: 'EPERM' }));
