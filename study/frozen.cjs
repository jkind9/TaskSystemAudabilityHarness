'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {repo, writeGoal, as, ok} = require('../harness/task-system/tests/queue-fixture.js');

for (const tree of ['b274ab2d6148f3c4a2dc8ddd69624e7bd5b544b8','482b6f3748a499780488025ef537c9271d695c80']) {
  test('frozen ' + tree + ' omits an unchanged standing rule twice', t => {
    const copy = repo(t), root = repo(t);
    const opts = {timeout:15000, windowsHide:true, maxBuffer:64*1024*1024};
    const input = execFileSync('git',['-C','../..','archive',tree,'task-system','checks','core'],opts);
    execFileSync('tar',['-xf','-','-C',copy], {...opts,input});
    const old = require(path.join(copy,'task-system/board-context.js'));
    writeGoal(root);
    ok(as(root,'W','queue','add','Read','--id','A'));
    ok(as(root,'W','begin','--from','A','--files','a.py'));
    const board = path.join(root,'task_list'), rules = path.join(board,'queue/RULES.md');
    fs.writeFileSync(rules,'Leave review to Finch.');
    for (const read of [old.changes,old.attach]) {
      const note = read(board,'W');
      assert.match(note.text,/Queue state/);
      assert.doesNotMatch(note.text,/Finch/);
      note.commit();
      assert.equal(old.changes(board,'W').text,'');
    }
    fs.writeFileSync(rules,'Leave review to Reed.');
    assert.match(old.changes(board,'W').text,/Reed/);
  });
}
