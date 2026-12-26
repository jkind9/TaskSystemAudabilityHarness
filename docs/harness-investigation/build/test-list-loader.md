# Resume lists and detect a changed prerequisite · test-list-loader

Keep the command in help and the new built-in regression test. Use a fresh ID for a new run. A retry can match active or archived items.

The new test first failed because the parent help omitted the command. It then passed before committing and on three clean runs. It reloads A as a, preserves the original, checks B's model and refuses a change to B's prerequisite. The installed command test ran the path printed by help in a disposable home. It verified the specific conflict message.

All four external workflow checks passed on each of three runs. Three forced interruptions after two of five additions preserved the first two records. The review script still supplies the decisions. Adding the help cost about 54 estimated tokens in the scenario. The diagnostic comparison with dev passed.

[Request](../../../task_list/queue/test-list-loader.md) · [Task 197](../../../task_list/done/197_document_and_test_the_saved_list_loader.md) · [Owner direction](../../../task_list/queue/STEERS) · [Runtime, input hashes and history skips](build-setup.md)

Parent `f9085988a77f07e8dfd03b2e93e219f8150a2d52`

Change `c29a7a30b27e5d5353cf99a28a176adb54ff5dd3`

| | Parent | Change |
|---|---:|---:|
| Promised behaviours that held | 13 of 13 | 13 of 13 |
| Text to read, about tokens | 3181 | 3235 |
| ... working rules | 950 | 950 |
| ... queue guide | 0 | 0 |
| ... messages in the scenario | 2230 | 2284 |
| Words per sentence | 8.8 | 8.8 |
| Sentences over 25 words | 5 | 5 |
| Flagged phrases | 0 | 0 |
| Words in the records and page | 193 | 193 |
| Code lines, without tests | 18056 | 18058 |
| Functions nested over three levels | 0 | 0 |
| Deepest nesting | 3 | 3 |
| Copied lines | 402 | 402 |
| Files over 800 lines | 1 | 1 |

Suite on the change above · 364 tests, 362 passed, 0 failed, 2 skipped. No benchmark tokens used.

<details>
<summary>Commands and private evidence</summary>

```powershell
$b='private/redesign-build'
node tools/redesign/gate/gate.cjs (git -C $b rev-parse HEAD^) (git -C $b rev-parse HEAD) --repo private/redesign-build
node tools/redesign/run-harness-tests.cjs private/redesign-build
@'
const fs=require('node:fs'),exec=require('node:child_process').execFileSync;
for (const folder of ['task-system','checks','scripts','tools']){
 const dir='private/redesign-build/harness/'+folder;
 for(const [tool,args] of [[process.execPath,['--expose-internals','tools/redesign/gate/depth.cjs']],['python',['tools/redesign/gate/depth.py']]]){
 const rows=JSON.parse(exec(tool,[...args,dir],{encoding:'utf8',windowsHide:true})).filter(r=>!/(^|[\\/])tests?[\\/]|(^|[\\/])test_|\.test\./.test(r.file));
 const deep=rows.filter(r=>r.depth>3);
 console.log(folder,args.at(-1),rows.length,'functions',deep.length,'above 3');
 for(const row of deep) console.log(row.file,row.line,row.depth,fs.readFileSync(dir+'/'+row.file,'utf8').split('\n')[row.line-1].trim().slice(0,100));
 }
}
'@ | node
node --test --test-name-pattern="queue help gives a list command" private/redesign-build/harness/task-system/tests/test_queue_routing.js
node tools/redesign/7-flows/check.cjs private/redesign-build
@'
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),{spawnSync}=require("node:child_process");
const base=path.resolve("private/redesign-build/harness/task-system");
const q=require(path.join(base,"tests/queue-fixture.js"));
const root=q.repo({after(){}}),board=path.join(root,'task_list/queue'),script=path.join(base,'add-flow.js');
const source=path.resolve('tools/redesign/7-flows/review.json'),rows=require(source);
q.writeGoal(root);
const shim=path.join(root,'interrupt.cjs');
fs.writeFileSync(shim,[
"const child=require('node:child_process'),run=child.execFileSync;",
"let count=0;",
"child.execFileSync=(...args)=>{const output=run(...args);if(++count===2)process.exit(77);return output;};"
].join('\n'));
const run=(...args)=>spawnSync(process.execPath,args,{cwd:root,env:{...q.env,CLAUDE_CODE_SESSION_ID:'list'},encoding:'utf8',windowsHide:true});
const read=id=>fs.readFileSync(path.join(board,id+'.md'),'utf8');
const ids=()=>fs.readdirSync(board).filter(n=>n.endsWith('.md')&&n!=='GOAL.md').sort();
assert.equal(run('-r',shim,script,source).status,77);
assert.deepEqual(ids(),['first.md','plan.md']);
const before=[read('plan'),read('first')];
console.log('Stopped loader with exit 77 after two adds of five.',root);
q.ok(run(script,source));
assert.deepEqual(ids(),rows.map(row=>row.id+'.md').sort());
assert.deepEqual([read('plan'),read('first')],before);
const saved=rows.map(row=>read(row.id));
q.ok(run(script,source));
assert.deepEqual(rows.map(row=>read(row.id)),saved);
console.log('All five present. Original two records unchanged. Second retry unchanged.');
const variant=path.join(root,'changed.json');
for(const change of [{model:'different'},{title:'Different'},{after:'new:result'}]){
 fs.writeFileSync(variant,JSON.stringify([{...rows[0],...change}, {...rows[1],id:'more'}]));
 assert.notEqual(run(script,variant).status,0);
 assert.deepEqual(rows.map(row=>read(row.id)),saved);
 assert.equal(ids().length,5);
}
for(const invalid of [{title:'bad\nstatus: done'},{model:''},{id:33},{after:[]}]) {
 fs.writeFileSync(variant,JSON.stringify([{...rows[0],id:'invalid',...invalid}]));
 assert.notEqual(run(script,variant).status,0);
 assert.equal(ids().length,5);
}
console.log('Four invalid rows rejected.');
console.log('Refused a changed model, title and dependency without adding more work.');
'@ | node
@'
const fs=require('fs'),cp=require('child_process'),assert=require('assert/strict'),path=require('path');
const q=require('./private/redesign-build/harness/task-system/tests/queue-fixture.js'),root=q.repo({after(){}}),dir=fs.mkdtempSync(path.join(require('os').tmpdir(),'loader-doc-'));
q.writeGoal(root);
const home=path.join(dir,'home'),env={...q.env,HOME:home,USERPROFILE:home,CODEX_HOME:path.join(home,'.codex'),CLAUDE_CONFIG_DIR:path.join(home,'.claude'),CLAUDE_CODE_SESSION_ID:'trial'};
fs.mkdirSync(home);
cp.execFileSync('git',['-C','private/redesign-build','archive','--output='+dir+'/app.tar','HEAD:harness']);
cp.execFileSync('tar',['-xf',dir+'/app.tar','-C',dir]);
cp.execFileSync(process.execPath,['tools/install.cjs'],{cwd:dir,env,windowsHide:true});
const run=(...args)=>cp.spawnSync(process.execPath,args,{cwd:root,env,windowsHide:true,encoding:'utf8'});
const help=q.ok(run(home+'/.claude/task-system/task.js','queue','--help'));
const command=help.match(/node "(\$HOME\/[^"]+add-flow\.js)" <list\.json>/)[1].replace('$HOME',home);
const file=path.join(root,'list.json');
const write=title=>fs.writeFileSync(file,JSON.stringify([{id:'A',model:'luna',title}]));
write('First'); q.ok(run(command,file));q.ok(run(command,file));
write('Conflict');const r=run(command,file);
assert.equal(r.status,1);assert.match(r.stderr,/Queue item A differs from the list/);
console.log('Installed help resolves, two loads succeeded, expected conflict message:',r.stderr);
'@ | node
node tools/redesign/gate/gate.cjs c423e6b (git -C $b rev-parse HEAD) --repo private/redesign-build --final
```

Private logs under `private/redesign-logs/test-list-loader/`. Wall time includes any interruption.

File | Exit | Seconds | SHA-256
---|---:|---:|---
before.log | 1 | 0 | `bc7c69e6b880fc42fe9c749cfdbeec92592ac95d5afd1babdb95f00b1aeee464`
change-depth.log | 0 | 3 | `7171caffe519ebca4c58a0ac50a0957753f49a1099be296c03b5b44ba81aca83`
change-final.log | 0 | 34 | `d6c424c267635df4e9a67fe616b830a6f34c8176f5896dd2793e88fb28d31d41`
change-flow1.log | 0 | 21 | `6bc6a193df79f156e49c763c969d085892dc689c8a583fcd5ada7a0b41f80fab`
change-flow2.log | 0 | 17 | `8d48cbc6240cad3accc1b765136e6b47bea1b810d6fb4a09cd61d5c347b3c217`
change-flow3.log | 0 | 17 | `f7bf7d0c755e784ccf2ed10a35d093d26f8e32e462283df402ef78b9e4e3b518`
change-focus1.log | 0 | 2 | `b42d51d8acce6b49052639011d78e94a7fc9b5b5ac7cafe52aeafcc053a3eee0`
change-focus2.log | 0 | 2 | `2a6a39ee6b4dbce05ad6570ac4eeb7a6bbf01f013a597b310cb2b6b4cb217415`
change-focus3.log | 0 | 2 | `215f1904863cac12814dcc7452767d42a0a6b5c720301942262ee8d3f48da955`
change-gate.log | 0 | 34 | `d64759f2caa827ec2eab8d970bd5b4832f0a79ed2e7aa56b3418c1a672263573`
change-interrupt1.log | 0 | 3 | `d2646f198fa1d1165aa7a39035eddb3e0f11a29f16fc07bd3f9b8ad84728c77d`
change-interrupt2.log | 0 | 3 | `a2bd96e02dd64c997b23f3705ea60ad69fbaff3957e510a353c4233b60b7f1fd`
change-interrupt3.log | 0 | 3 | `4cb2c50edd4a8255384241f7e62a75d4f1c6bd8b549d5db333c564c60cc3d6bd`
change-suite.log | 0 | 163 | `7a5b0ef048b87cdd5d3a157662dc6d8d641cf0f76e869e6a415b0e29ba833bd4`
direct.log | 0 | 1 | `434e053ae278b9be96ded39b40e7f81d2db5d1ece87127b3b4d269854effdf75`
installed.log | 0 | 2 | `47cfd4b77ae4d3db0cfe9ef5e1b508c25d2ceb5179540355a145a3f0d32aa1c6`

</details>
