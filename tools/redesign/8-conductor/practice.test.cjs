'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { unpack } = require('../gate/gate.cjs');
const { schedule } = require('./trial.cjs');
const { CASES, layOut } = require('./cases/lay-out.cjs');
const { grade } = require('./grade.cjs');

const versions = ['2f06f5c', '4a0b688', '29b3998', 'f754298'].map((commit, i) => ({ name: 'version ' + (i + 1), commit }));
const slots = ['H', 'L'].flatMap(client => schedule(versions).map(row => ({
  id: client + '/' + row.id, client, caseId: row.case, commit: versions.find(v => v.name === row.version).commit,
})));

function rehearse() {
  const trial = path.resolve(__dirname, '../../../private/conductor-trial');
  const home = fs.mkdtempSync(path.join(trial, 'proof-'));
  const env = { HOME: home, USERPROFILE: home, PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, TEMP: home, TMP: home };
  for (const { commit } of versions) unpack(path.join(trial, 'build'), commit, path.join(home, commit));
  const ids = new Set();
  for (const { id, caseId, commit } of slots) {
    const item = CASES.find(test => test.id === caseId);
    const folder = path.join(home, String(ids.size));
    const cli = path.join(home, commit, 'harness/task-system/task.js');
    const { prompt } = layOut(item, folder, cli, env);
    const project = fs.readdirSync(folder, { recursive: true, withFileTypes: true })
      .filter(f => f.isFile() && !f.parentPath.includes('.git'))
      .map(f => fs.readFileSync(path.join(f.parentPath, f.name), 'utf8'));
    const seen = [prompt, ...project].join('\n');
    assert.doesNotMatch(seen, /8-conductor|grade\.cjs/);
    for (const line of [item.proof, item.fooled].join('\n').split('\n').filter(s => s.includes('assert'))) {
      assert.ok(!seen.includes(line.trim()), id);
    }
    assert.equal(grade(folder, folder, item).accepted, false, id);
    ids.add(id);
  }
  assert.equal(ids.size, 120);
  console.log(home, ids.size, 'untouched projects rejected');
}

if (require.main === module) rehearse();
module.exports = { slots };
