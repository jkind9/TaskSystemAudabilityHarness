'use strict';
const {spawnSync} = require('node:child_process');
const {createHash, randomUUID} = require('node:crypto');
const fs = require('node:fs'), path = require('node:path');
const {safePath} = require('../harness/task-system/result-shapes.js');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const ref = 'refs/heads/publication';
const files = ['docs/tasks/SESSION.md','docs/tasks/done/A.md','Reports/A.txt','docs/tasks/results.jsonl'];

function git(root, args, {index, input, absent} = {}) {
  const env = index ? {...process.env, GIT_INDEX_FILE:index} : process.env;
  const r = spawnSync('git',args,{cwd:root, env, input, timeout:5000, windowsHide:true, encoding:'utf8'});
  if (absent && r.status === 1) return null;
  if (r.status !== 0) throw Error(args[0] + ' ' + (r.error || r.stderr));
  return r.stdout.trim();
}

// Single-result fixture. Never stage from a directory or extend an existing shared record.
function validate(root, plan) {
  if (!plan.authorized || plan.item !== 'A' || Object.keys(plan.expected).length !== files.length) throw Error('scope');
  if (git(root,['config','--get','core.hooksPath'],{absent:true}) !== null ||
      fs.readdirSync(path.join(root,'.git/hooks')).some(n => !n.endsWith('.sample'))) throw Error('hooks');
  return files.map(name => {
    const file = safePath(root,name,'file');
    if (!file || git(root,['check-ignore','--no-index','--',name],{absent:true}) !== null) throw Error('private');
    const bytes = fs.readFileSync(file);
    if (sha(bytes) !== plan.expected[name]) throw Error('changed ' + name);
    return bytes;
  });
}

function publish(root, plan, interrupt = () => {}) {
  const bytes = validate(root,plan);
  const row = JSON.parse(bytes[3]);
  if (row.item !== plan.item || row.sha !== sha(bytes[2])) throw Error('wrong result');
  const id = sha(JSON.stringify(plan));
  const parent = git(root,['rev-parse','-q','--verify',ref],{absent:true});
  const index = path.join(root,'.git',randomUUID());
  const blobs = bytes.map(input => git(root,['hash-object','-w','--stdin'],{input}));
  if (parent && git(root,['log','-1','--format=%s',parent]) === id) {
    files.forEach((name,i) => {
      if (git(root,['rev-parse',parent+':'+name]) !== blobs[i]) throw Error('stale acknowledgement');
    });
    return parent;
  }
  if (parent !== plan.parent) throw Error('parent changed');
  if (parent) {
    if (git(root,['ls-tree','-r',parent,'--',...files])) throw Error('shared edit');
    git(root,['read-tree',parent],{index});
  }
  files.forEach((name,i) => git(root,['update-index','--add','--cacheinfo','100644',blobs[i],name],{index}));
  const tree = git(root,['write-tree'],{index});
  const commit = git(root,['commit-tree',tree,...(parent ? ['-p',parent] : []),'-m',id]);
  interrupt('before');
  validate(root,plan);
  if (sha(JSON.stringify(plan)) !== id) throw Error('plan changed');
  git(root,['update-ref',ref,commit,parent || '0'.repeat(40)]);
  interrupt('after');
  return commit;
}
module.exports = {files, ref, publish, git, sha};
