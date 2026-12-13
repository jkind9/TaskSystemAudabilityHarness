'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const {spawnSync, execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const {repo, env, writeGoal, ok} = require('../harness/task-system/tests/queue-fixture.js');
const dev = 'b274ab2d6148f3c4a2dc8ddd69624e7bd5b544b8';
const candidate = '482b6f3748a499780488025ef537c9271d695c80';
const parserTree = 'dcd03e7353240fee383033f796799b88f995638d';
const integrated = '630d761f6576bc27dcb75d4ed6ca20ab56cad06a';
const profile = {client:'offline Node', version:process.version, effort:'fixed', model:null,
  hooks:['board-context'], skills:[], memory:false, shell:false, private:false, timeout:12000};
const sha = value => createHash('sha256').update(value).digest('hex');
const opts = {env, timeout:profile.timeout, windowsHide:true, maxBuffer:32*1024*1024};
const source = (tree,name) => execFileSync('git',['show',tree+':'+name],opts).toString();

function materialize(t, tree, remove) {
  const copy = repo(t);
  const args = tree===candidate ? ['-C','../..'] : [];
  const input = execFileSync('git',[...args,'-c','core.autocrlf=false','archive',tree,'task-system','core','checks','scripts'],opts);
  execFileSync('tar',['-xf','-','-C',copy],{...opts,input});
  if (!remove) return copy;
  const file = name => path.join(copy,name);
  const restore = name => fs.writeFileSync(file(name),source(dev,name));
  const lean = file('task-system/lean.js');
  let text = fs.readFileSync(lean,'utf8');
  const old = source(dev,'task-system/lean.js');
  // Replace one feature at its source boundaries. The recovery exception belongs to closure.
  function replace(start,end,base=start) {
    const a = text.indexOf(start), b = text.indexOf(end,a);
    const c = old.indexOf(base), d = old.indexOf(end,c);
    assert.ok(a>=0 && b>a && c>=0 && d>c);
    text = text.slice(0,a)+old.slice(c,d)+text.slice(b);
  }
  if (remove==='parser only') {
    const patch = source(integrated,'task-system/lean.js');
    const start = 'function parse(', end = 'function begin(';
    text = text.slice(0,text.indexOf(start)) + patch.slice(patch.indexOf(start),patch.indexOf(end)) + text.slice(text.indexOf(end));
  }
  if (remove==='arguments') replace('function parse(', 'function begin(');
  if (remove==='closure') {
    replace('function begin(', 'function claimId(');
    replace('  const itemId = queue.checkVerdict','  const saveCheck');
    replace('  const c = runChecks','  // Journaled');
    replace('function checkedLines(', 'function finish(');
    restore('checks/deadcode.cjs');
    restore('checks/complexity.cjs');
  }
  if (remove==='ordinary') {
    restore('task-system/verified-check.js');
    replace('  const saveCheck','  if (itemId &&');
    replace('    a.verified = saveCheck','  const dest = path.join(taskRoot, "done"');
    replace('  if (cmd === "finish" && argv.length', '  if (cmd === "queue" && (argv');
  }
  if (remove==='recovery') {
    restore('task-system/board-context.js');
    replace('  const a = parse(cmd, argv)', 'function command(');
  }
  fs.writeFileSync(lean,text);
  return copy;
}

function probe(t,tree,remove) {
  const copy = materialize(t,tree,remove);
  const cli = path.join(copy,'task-system/task.js');
  const run = (cwd,...args) => spawnSync(process.execPath,[cli,...args],{...opts,cwd,
    env:{...env,CLAUDE_CODE_SESSION_ID:'W'},encoding:'utf8'});
  const first = repo(t);
  const conflict = run(first,'begin','Patch','--files','a.py','--goal','first','--goal','second');
  if (conflict.status) assert.match(conflict.stderr,/Conflicting/);
  else assert.match(conflict.stdout,/begun/);
  const second = repo(t);
  fs.writeFileSync(path.join(second,'proof.cjs'),'console.log(JSON.stringify([{claim:"sum",actual:2+3,expected:5}]))');
  ok(run(second,'begin','Sum','--files','proof.cjs'));
  const proof = run(second,'finish','--run','node','proof.cjs');
  if (proof.status) assert.match(proof.stderr,/--item/);
  else assert.match(proof.stdout,/checks[\\/]00.json/);

  const root = repo(t);
  writeGoal(root);
  const emptyWait = run(root,'queue','add','Empty','--id','Void','--waits-on','');
  assert.notEqual(emptyWait.status,0);
  if (tree!==candidate) assert.match(emptyWait.stderr,/confirm the dataset/);
  const board = path.join(root,'task_list');
  for (const id of ['A','B']) ok(run(root,'queue','add',id,'--id',id));
  ok(run(root,'queue','add','Review','--id','C','--waits-on','A:result','--waits-on','B:result'));
  const card = fs.readFileSync(path.join(board,'queue/C.md'),'utf8');
  assert.match(card,/waits_on: (A:result, )?B:result/);
  ok(run(root,'queue','pause','Do not start'));
  const refusal = run(root,'begin','--from','A','--files','a.py');
  assert.notEqual(refusal.status,0);
  assert.match(refusal.stderr,/paus|hold/i);
  ok(run(root,'queue','release'));
  ok(run(root,'begin','--from','A','--files','a.py'));
  fs.writeFileSync(path.join(board,'queue/RULES.md'),'Do not claim review.');
  const context = require(path.join(copy,'task-system/board-context.js'));
  const note = context.changes(board,'W');
  note.commit();
  assert.equal(context.changes(board,'W').text,'');
  const recovery = context.attach(board,'W').text;
  assert.match(recovery,/Queue state/);
  const file = path.join(copy,'task-system/lean.js');
  const code = fs.readFileSync(file,'utf8');
  const begin = code.indexOf(' begun: '), capture = code.indexOf('baseline.capture(');
  assert.ok(begin>0 && capture>0);
  return {arguments:conflict.status===1 && card.includes('A:result'), closure:capture<begin,
    ordinary:proof.status===0, recovery:recovery.includes('Do not claim review.')};
}

test('two dev slots first, then label swaps and the frozen comparator', t => {
  const profileId = sha(JSON.stringify(profile));
  console.log(JSON.stringify({profile,profileId,controller:sha(fs.readFileSync(__filename))}));
  const old = {arguments:false,closure:false,ordinary:false,recovery:false};
  const complete = {arguments:true,closure:true,ordinary:true,recovery:true};
  for (const pair of [[dev,dev],[dev,integrated],[integrated,dev],[candidate,dev]]) {
    for (const [slot,tree] of pair.entries()) {
      const result = probe(t,tree);
      console.log(JSON.stringify({slot,tree,profileId,result}));
      assert.deepEqual(result,tree===integrated?complete:old);
    }
  }
});
test('argument repair alone and one removal at a time', t => {
  const alone = probe(t,dev,'parser only');
  console.log(JSON.stringify({alone}));
  assert.deepEqual(alone,{arguments:true,closure:false,ordinary:false,recovery:false});
  for (const key of Object.keys(alone)) {
    const result = probe(t,integrated,key);
    console.log(JSON.stringify({remove:key,result}));
    assert.deepEqual(result,{arguments:true,closure:true,ordinary:true,recovery:true,[key]:false});
  }
});

test('rerun the parser suite with actual committed line endings', t => {
  const cwd = materialize(t,parserTree);
  const name = 'task-system/tests/test_lean_flow.js';
  for (const file of [name,'task-system/lean.js','task-system/queue.js']) {
    const digest = sha(fs.readFileSync(path.join(cwd,file)));
    assert.equal(digest,sha(source(parserTree,file)));
    console.log(parserTree,file,digest);
  }
  const childEnv = {...env, GIT_CEILING_DIRECTORIES:process.env.TEMP};
  delete childEnv.NODE_TEST_CONTEXT;
  const result = spawnSync(process.execPath,['--test','--test-timeout=90000',name],
    {...opts, env:childEnv, cwd, timeout:100000, encoding:'utf8'});
  console.log(result.stdout.split('1..37').at(-1).slice(-220));
  assert.equal(result.status,0,result.stdout.slice(-1000) + result.stderr);
  assert.match(result.stdout,/# pass 37\b/);
});
