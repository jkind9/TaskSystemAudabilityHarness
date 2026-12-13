'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { files, publish, ref, git, sha } = require('./publish.cjs');
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(),'publisher-'));
  git(root,['init','-q','-b','work']);
  git(root,['config','user.name','Fixture']);
  git(root,['config','user.email','test@example.invalid']);
  const write = (name, bytes) => {
    fs.mkdirSync(path.dirname(path.join(root,name)), {recursive:true});
    fs.writeFileSync(path.join(root,name),bytes);
  };
  write('.gitignore','private/\n');
  write('private/start','sentinel');
  write('peer','peer work');
  git(root,['add','peer']);
  const output = 'sample 12\n';
  const rows = ['Done A. Next B.','A complete',output,JSON.stringify({item:'A',sha:sha(output)})];
  const expected = {};
  files.forEach((name,i) => { write(name,rows[i]); expected[name] = sha(rows[i]); });
  const plan = {authorized:true, item:'A', plan:'spruce', input:sha('v1'), expected, parent:null};
  return {root, write, plan, run:hook => publish(root,plan,hook)};
}

test('first publication, crash before update and lost acknowledgement release exactly one result', () => {
  const {root,plan,run} = fixture();
  const stop = when => phase => { if (phase === when) throw Error('interrupted'); };
  assert.throws(() => run(stop('before')), /interrupted/);
  assert.equal(git(root,['branch','--list','publication']),'');
  assert.throws(() => run(stop('after')), /interrupted/);
  const head = git(root,['rev-parse',ref]);
  assert.equal(run(),head);
  assert.equal(git(root,['rev-list','--count',ref]),'1');
  assert.equal(git(root,['ls-files']),'peer');
  const reader = fs.mkdtempSync(path.join(os.tmpdir(),'reader-'));
  const read = (...args) => git(reader,['--git-dir='+path.join(root,'.git'),...args]);
  assert.deepEqual(read('ls-tree','-r','--name-only',head).split('\n'),[...files].sort());
  assert.equal(read('show',head+':'+files[0]),'Done A. Next B.');
  assert.equal(JSON.parse(read('show',head+':'+files[3])).sha,plan.expected[files[2]]);
  assert.throws(() => publish(root,{...plan,input:sha('changed')}),/parent/);
});

test('a racing peer wins the ref and retains staged deletion, retry keeps their note', () => {
  const {root,run,plan,write} = fixture();
  git(root,['commit','-qm','peer']);
  git(root,['rm','--cached','peer']);
  write('note','concurrent note');
  const index = path.join(root,'.git','peer-index');
  git(root,['add','note'],{index});
  const tree = git(root,['write-tree'],{index});
  const peer = git(root,['commit-tree',tree,'-m','peer note']);
  assert.throws(() => run(() => git(root,['update-ref',ref,peer])), /update-ref/);
  assert.equal(git(root,['rev-parse',ref]),peer);
  plan.parent = peer;
  const id = run();
  assert.equal(git(root,['show',id+':note']),'concurrent note');
  assert.equal(git(root,['diff','--cached','--name-status']),'D\tpeer');
  assert.equal(run(),id);
});

test('refuse unsupported paths, ignored output, hook change or peer edit before release', () => {
  for (const change of [
    ({plan}) => plan.authorized = false,
    ({plan}) => plan.expected['private/start'] = sha('sentinel'),
    ({plan}) => plan.expected['docs/'] = sha('folder'),
    ({write}) => write('.gitignore',files[2]),
    ({write}) => write('.git/hooks/pre-commit','fixture'),
    ({write}) => write(files[0],'different decision'),
    ({write}) => write(files[2],'stale'),
  ]) {
    const f = fixture();
    assert.throws(() => f.run(phase => { if (phase === 'before') change(f); }));
    assert.equal(git(f.root,['branch','--list','publication']),'');
  }
});
