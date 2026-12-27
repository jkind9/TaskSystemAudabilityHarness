'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { audit, table } = require('./citations.cjs');
const { changes, hashPart } = require('./freeze.cjs');

/** A finished run whose answer was committed once, then changed and committed again. */
function campaign(t) {
  const top = fs.mkdtempSync(path.join(os.tmpdir(), 'citations-')), repo = path.join(top, 'work', 'repo');
  t.after(() => fs.rmSync(top, { recursive: true, force: true }));
  fs.mkdirSync(repo, { recursive: true });
  const git = (...args) => { const p = spawnSync('git', ['-c', 'user.name=T', '-c', 'user.email=t@example.invalid', '-c', 'core.autocrlf=false', ...args], { cwd: repo, encoding: 'utf8' }); assert.equal(p.status, 0, p.stderr); return p.stdout.trim(); };
  const save = text => { fs.writeFileSync(path.join(repo, 'answer.json'), text); git('add', '.'); git('commit', '-qm', 'answer'); return git('rev-parse', '--short', 'HEAD'); };
  git('init', '-q');
  const early = save('{"n": 1}\n'), final = save('{"n": 2}\n'), blob = git('rev-parse', 'HEAD:answer.json');
  const rows = [];
  const run = (id, message, answer = '{"n": 2}\r\n') => {
    const at = path.join(top, 'campaign', id);
    fs.mkdirSync(path.join(at, 'task_list'), { recursive: true });
    fs.writeFileSync(path.join(at, 'run.json'), JSON.stringify({ folder: path.join(top, 'work') }));
    fs.writeFileSync(path.join(at, 'answer.json'), answer);
    fs.writeFileSync(path.join(at, 'events.jsonl'), JSON.stringify({ type: 'result', result: message }) + '\n');
    fs.writeFileSync(path.join(at, 'task_list', 'results.jsonl'), JSON.stringify({ item: 'ANALYSIS', result: { path: 'answer.json', sha256: 'x', blob } }) + '\n');
    rows.push({ id, arm: 'new' });
  };
  return { run, early, final, audit: () => { fs.writeFileSync(path.join(top, 'campaign', 'campaign.json'), JSON.stringify({ rows })); return audit(path.join(top, 'campaign')); } };
}

test('a right commit opens the answer; an earlier, unknown or missing one is told apart', t => {
  const c = campaign(t);
  c.run('right', `Done. Record: task_list/done/00.md, commit ${c.final}.`);
  c.run('earlier version', `Done in commit ${c.early}.`);
  c.run('unknown', 'Done in commit abc1234.');
  c.run('unknown, digits only', 'Done in commit 1234567.');
  c.run('uncited', 'Done. The values are 600006e and 34765306 and the folder is C:\\runs\\b23df0395133\\repo.');
  c.run('changed after scoring', `Done in commit ${c.final}.`, '{"n": 3}\n');
  assert.deepEqual(c.audit().map(r => r.state), ['opens the scored answer', 'wrong link', 'wrong link', 'wrong link', 'uncited', 'wrong link']);
  assert.match(table(c.audit()), /\| wrong link \| 4 \|/);
});

test('a commit ID without a letter is still found', () => {
  const { cited } = require('./citations.cjs');
  assert.deepEqual(cited('Saved in commit 1234567, value 7654321.', os.tmpdir()), ['1234567']);
});

test('the freeze names whatever changed, and line endings alone are no change', t => {
  const top = fs.mkdtempSync(path.join(os.tmpdir(), 'freeze-'));
  t.after(() => fs.rmSync(top, { recursive: true, force: true }));
  fs.writeFileSync(path.join(top, 'a.cjs'), 'one\ntwo\n');
  const before = hashPart(top);
  fs.writeFileSync(path.join(top, 'a.cjs'), 'one\r\ntwo\r\n');
  assert.equal(hashPart(top), before);
  fs.writeFileSync(path.join(top, 'b.cjs'), '');
  assert.notEqual(hashPart(top), before, 'a new file counts');
  assert.deepEqual(changes({ dev: 'a', run: { workers: 4 } }, { dev: 'a', run: { workers: 3 } }), ['run.workers: was 4, now 3']);
});
