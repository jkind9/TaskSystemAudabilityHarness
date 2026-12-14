'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { as, ok, repo, git } = require('../harness/task-system/tests/queue-fixture.js');

test('two sound repairs survive a new checkout without re-executing the original proof', t => {
  for (const expression of ['n ?? 1', 'n == null ? 1 : n']) {
    const root = repo(t), file = name => path.join(root, name);
    const run = () => as(root, 'author', 'finish', '--run', 'node', 'test.cjs');
    ok(as(root, 'author', 'begin', 'Keep both callers', '--files', 'api.cjs,test.cjs'));
    fs.writeFileSync(file('test.cjs'), [
      "const fn = require('./api.cjs');",
      "require('node:fs').appendFileSync('count', 'x');",
      "console.log(JSON.stringify([{claim:'display',actual:String(fn(null)),expected:'1'},",
      "{claim:'export',actual:[fn(0)],expected:[0]}]));",
    ].join('\n'));
    fs.writeFileSync(file('api.cjs'), 'module.exports=n=>n||1');
    assert.match(run().stderr, /assertion/);
    fs.writeFileSync(file('api.cjs'), 'module.exports=n=>' + expression);
    ok(run());
    assert.equal(fs.readFileSync(file('count'), 'utf8'), 'xx');
    const receipt = 'task_list/checks/00.json';
    const observed = JSON.parse(fs.readFileSync(file(receipt)));
    assert.deepEqual([observed.cwd, observed.exit, observed.assertions.length], ['.', 0, 2]);
    ok(git(root, 'add', 'test.cjs', 'api.cjs', receipt, 'task_list/done'));
    ok(git(root, 'commit', '-qm', 'deliver implementation and result'));
    const reader = fs.mkdtempSync(path.join(os.tmpdir(), 'proof-copy-'));
    ok(git(root, 'clone', '-q', '--no-local', root, reader));
    const verify = () => as(reader, 'reader', 'finish', '--verify', '00');
    assert.match(ok(verify()), /matches/);
    assert.ok(!fs.existsSync(path.join(reader, 'count')));
    fs.appendFileSync(path.join(reader, 'api.cjs'), '\nmodule.exports=n=>n||1');
    assert.match(verify().stderr, /stale/);
  }
  console.log('Two planted failures caught, two valid alternatives delivered, zero duplicate proof executions, two stale revisions rejected.');
});
