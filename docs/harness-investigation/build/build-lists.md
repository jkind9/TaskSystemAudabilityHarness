# Resume an interrupted queue list · build-lists

Keep the saved-list loader. It adds only missing steps and stops on conflicting instructions. It does not undo earlier additions. Inspect the queue before retrying a changed list.

- The parent lacked the loader. Three checks failed and the saved review recount passed. The supplied patch alone stopped at a duplicate ID after an interruption. We recorded that failure before completing the feature in one commit.
- On 3 of 3 runs the loader process ended with exit 77 after the second successful add. Restarting the full list produced exactly 5 items. The first 2 were unchanged. A second retry preserved all 5. Each run also rejected 3 conflicting instructions and 4 malformed rows.
- On 3 of 3 runs the board showed the failed second review. The third finished. The merge was available. A reload preserved the ledger and all four outcomes.
- All 4 supplied checks passed three times. The example added the sum action once from reviews one and three. It added the unit action once from review three. The test script chooses agreed actions. The loader does not judge reviews. The recount used historical data only.
- This step added 29 production lines. The scenario still flags one phrase against zero in [dev](build-setup.md). That would fail the final rule. Replay and owner timing are still on hold. No final comparison ran.

Input | SHA-256
---|---
[Patch](../redesign/patches/7-add-flow.patch) | `4c86e8ec402c3938125a7f65efc8b48e1b03f9991f9898a822657f166551019f`
[Check](../../../tools/redesign/7-flows/check.cjs) | `4b4a95daa8df821919bc36586e0b87c64670166cfdd6c9d21ed89edbe19292fe`
[Build](../../../tools/redesign/7-flows/build.json) | `64c7c7c942c0d7061e7199472af9515f953da02e29fad9bc2dbfb921be0bdb3a`
[Research](../../../tools/redesign/7-flows/research.json) | `09c1ba78849b704decd7b0837471c7107444930103bcfdaa02590132d3278c58`
[Review](../../../tools/redesign/7-flows/review.json) | `cdce780ac26ed4a03cccd880433803eb686eec8b7c2b2a83425cf8662f81311f`
[Saved review results](../../../kept-data/redesign/7-flows/results.txt) | `c3423571b1e55b37a1671ec2907776ed7bff34a840d0f3e1ce87726a54a09ae4`

The patch-only check ended at the first retry. The two dry checks used the completed source before committing. The remaining checks used the clean commit below.

[Request](../../../task_list/queue/build-lists.md) · [Task 194](../../../task_list/done/194_step_7_load_a_saved_list_as_queue_items.md) · [Owner direction](../../../task_list/queue/STEERS) · [Runtime, input hashes and history skips](build-setup.md)

Parent `62d7101d34acdaa6c465f0e53db1e9c0f18a0c94`

Change `8c2176d19c28802e7aaacd83799a7cf2aad12adc`

| | Parent | Change |
|---|---:|---:|
| Promised behaviours that held | 13 of 13 | 13 of 13 |
| Text to read, about tokens | 3171 | 3171 |
| ... working rules | 950 | 950 |
| ... queue guide | 0 | 0 |
| ... messages in the scenario | 2220 | 2220 |
| Words per sentence | 8.8 | 8.8 |
| Sentences over 25 words | 5 | 5 |
| Flagged phrases | 1 | 1 |
| Words in the records and page | 193 | 193 |
| Code lines, without tests | 18027 | 18056 |
| Functions nested over three levels | 0 | 0 |
| Deepest nesting | 3 | 3 |
| Copied lines | 402 | 402 |
| Files over 800 lines | 1 | 1 |

Suite on the change above · 363 tests, 361 passed, 0 failed, 2 skipped. No benchmark tokens used.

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
$patch=(Resolve-Path docs/harness-investigation/redesign/patches/7-add-flow.patch).Path
git -C $b apply --check $patch
git -C $b apply $patch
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
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),{execFileSync}=require("node:child_process");
const q=require("./private/redesign-build/harness/task-system/tests/queue-fixture.js");
const root=q.repo({after(){}}),list=path.resolve("tools/redesign/7-flows/review.json"),steps=require(list);
q.writeGoal(root);
const load=()=>execFileSync(process.execPath,[path.join(path.dirname(q.CLI),"add-flow.js"),list],{cwd:root,env:{...q.env,CLAUDE_CODE_SESSION_ID:'runner'},windowsHide:true});
const run=(...args)=>q.ok(q.as(root,'runner',...args));
load();
for(const {id,model} of steps.slice(0,4)){
 const file=id+'.json';
 run('begin','--from',id,'--model',model,'--files',file);
 const flags=id==='second'?['--verdict','failed']:q.measured(root,file,{id});
 run('finish','--item',id,...flags,'--checked','fixture -> '+id,'--summary',id==='second'?'Missing review.':'Saved.','--commit',id);
}
const listing=run('queue');
assert.match(listing,/^second\s+\|\s+done\s+\|\s+failed/m);
assert.match(listing,/^third\s+\|\s+done\s+\|\s+measured/m);
assert.match(run('next','merge','--model','luna'),/begin --from merge/);
const ledger=()=>fs.readFileSync(path.join(root,'task_list/results.jsonl'),'utf8');
const before=ledger();
load();
assert.equal(ledger(),before);
assert.equal(run('queue'),listing);
console.log(listing);
console.log('Merge offered. Reload preserved all four outcomes and the queue.');
'@ | node
```

Private logs under `private/redesign-logs/build-lists/`. Wall time includes any interruption.

File | Exit | Seconds | SHA-256
---|---:|---:|---
before.log | 1 | 1 | `785e2f456e75073d6bc883208640152c3be9362f00d7ccaa757a24b77f617937`
dry.log | 0 | 3 | `bca4580add433681db7705a41aed41c795984fd5694e91157587324745143168`
gap-dry.log | 0 | 7 | `adf2a678fa743612cafbf10a646cc477c873db7ba427f4f48b7bcb80662149aa`
load-depth.log | 0 | 3 | `7171caffe519ebca4c58a0ac50a0957753f49a1099be296c03b5b44ba81aca83`
load-focus1.log | 0 | 34 | `71f4187f97cddfe41b07a99b8c2287db7835c8dcd4e5eacad8524b6f2097e87a`
load-focus2.log | 0 | 25 | `d1b7218762046bd43b7ce27cbf2c103dcc10352cc748ab6f67771c8ec5a3b2dc`
load-focus3.log | 0 | 29 | `e1346c399314539e7985b0bda50cb66e7304360e6fd8dbb236f07dbe5b7511c2`
load-gap1.log | 0 | 12 | `adf2a678fa743612cafbf10a646cc477c873db7ba427f4f48b7bcb80662149aa`
load-gap2.log | 0 | 22 | `adf2a678fa743612cafbf10a646cc477c873db7ba427f4f48b7bcb80662149aa`
load-gap3.log | 0 | 12 | `adf2a678fa743612cafbf10a646cc477c873db7ba427f4f48b7bcb80662149aa`
load-gate.log | 0 | 46 | `2fd3579949fa521605bfcfbf0cfc9fa08ba16e60d93bbfb34f6c479167ad3b99`
load-interrupt1.log | 0 | 3 | `e45e36a45e9c498dbc1998642c7ba2cc51ef200ed33bcd714cdb4cea529fb3b7`
load-interrupt2.log | 0 | 4 | `98ecb3fe0b6ed45316f76bde91bdb1ad6d9cafa06b1abc6000a297870a58d204`
load-interrupt3.log | 0 | 4 | `a9a552da108b8241323cceefe8a89f090ffa4260b686e363edb9ee10bf2bf3dd`
load-suite.log | 0 | 261 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
patch-only.log | 1 | 1 | `5f850d862d3f373e8542ba79076a99b4297e035ddffce017f4158fe5d9afc266`

</details>
