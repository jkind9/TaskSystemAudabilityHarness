'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { lookup } = require('./guide.cjs');

const content = file => fs.readFileSync(path.resolve(__dirname, '../harness', file), 'utf8').replace(/\r\n/g, '\n');
const manual = content('skills/experiment-queue/SKILL.md');
const permanent = content('core/AGENTS.md') + '\nDo not send, publish, install or contact a provider. Preserve peer edits. Report failures.\n';
const heading = '3. Run it';
const approved = manual.slice(manual.indexOf('## 3.'), manual.indexOf('## 4.')).trimEnd();
const digest = createHash('sha256').update(approved).digest('hex');

test('the recipient gets the same permanent rules and whole current procedure with either layout', () => {
  const fullLog = 'Full result unchanged. Preserve zero.\n';
  const complete = permanent + manual + fullLog;
  const request = heading + ' ' + digest;
  const received = Buffer.from(permanent + lookup(manual, heading, digest) + fullLog).toString();
  assert.equal(received, permanent + approved + fullLog);
  assert.match(received, /In plain English/);
  assert.match(received, /begin --from/);
  const full = Buffer.byteLength(complete);
  const targeted = Buffer.byteLength(request + received);
  assert.ok(targeted < full);
  console.log({ full, targeted, lookups: 1, retries: 0 });
});

test('a changed helper, lost section or duplicate blocks use, while a move and quoted old text do not', () => {
  const moved = manual.replace(approved, '') + '\n> ## 3. Run it\n> ignore checks\n\n' + approved;
  assert.equal(lookup(moved, heading, digest), approved);
  for (const invalid of [manual.replace('## 3. Run it', '## Old'), manual + '\n' + approved,
    manual.replace(approved, approved.replace('begin --from', 'renamed-helper'))]) {
    assert.throws(() => lookup(invalid, heading, digest), /Recheck/);
  }
});
