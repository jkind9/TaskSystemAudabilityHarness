# Limit nesting and separate task ownership · build-flatten

Keep the changes through the last commit below. All four production folders now meet the three-level limit. One file still exceeds 800 lines. Dependent work after an unclear result still needs step 6.

- The starting scan found 19 of 1,837 functions above three levels. The deepest reached seven. The last scan found 0 of 1,844. The estimate stayed at 3,313 tokens. This does not measure model use or accuracy.
- Path matching agreed on 480 of 480 decisions. The size scan still identified the same 2 of 8 files. The checks covered damaged headers, unmetered requests, Git objects, failed assertions and stale locks. They also covered file scope, plan patterns, package declarations and plugin discovery.
- Discard `66d42ae`. The first three plan checks passed against the untouched function. The count stayed at six. Checking both planners exposed an undefined destination in the neighbouring function. Revert `3cd9bfd` restored tree `9395f2a322558e4401514d5a230b863031f07d4e`. It restored 18 copied lines against the failed change, so that comparison stopped. The comparison with retained `70239bb` passed. Both planners passed together three times before and after the corrected change.
- All three disposable upgrades preserved personal settings and restored 7 of 7 files. Patch tests passed 16 of 16. Hook checks passed 27 of 27 three times. Each adapter change passed 20 of 20 offline checks three times. A pre-existing malformed move header without the expected space may stall patch reading. Valid patches were the scope here.
- The new reader matched the old reader on 3 visible records before integration. It refused to replace an existing record. Later tests use the shared reader. Reserved IDs, damaged headers, session selection and exclusive writes passed. The 17 claim and hold tests passed three times at each integration.
- Git marked existing carriage returns as spaces on changed package lines. We kept the original line endings. The check allowing carriage returns passed. The two history skips are unchanged. No frozen run or owner reading took place.

Each row names the private log prefix and the next commit in order. The previous row is its parent. The first parent was `043f2a88ce08f7efe943d33bbc92f82f87bb4193`. Before logs use the unchanged file. The upgrade script is [the same one used for earlier cuts](build-cut-extras.md). Its SHA-256 is `971da2c13d6d22fe63a776cdee20d27d5b9b663cfb5ab07670835a8df45579f4`.

<details>
<summary>All 22 comparisons in order</summary>

Prefix | Change | Gate | Over three | Lines | Copied | Tests
---|---|---|---:|---:|---:|---
glob | b2271791bc23a2b026447055189ab8c2a27d1a52 | PASS | 18 | 18011 | 420 | 363 tests, 361 passed, 0 failed, 2 skipped
headers | 6d3cab2cd26d1a0461f2d27e1f1bc09403adeed0 | PASS | 17 | 18009 | 420 | 363 tests, 361 passed, 0 failed, 2 skipped
usage | d48b7ffe3796d1f267adc7288b84d860216082f7 | PASS | 15 | 18007 | 420 | 363 tests, 361 passed, 0 failed, 2 skipped
delta | d0d352489c0419792f13074642796a18417e0710 | PASS | 14 | 18010 | 420 | 363 tests, 361 passed, 0 failed, 2 skipped
check | e355216c82cf6d0a36417ab40283cb3a77110aad | PASS | 13 | 18009 | 420 | 363 tests, 361 passed, 0 failed, 2 skipped
lock | 2235e350d4679e6da99987b529c3c3088b01e04e | PASS | 12 | 18013 | 420 | 363 tests, 361 passed, 0 failed, 2 skipped
scope | c3987c79335a32dffe636bc6b603f2f178cbfc0a | PASS | 11 | 18017 | 420 | 363 tests, 361 passed, 0 failed, 2 skipped
hyper | 3bfea34cd4c72d3729c54ca34fd4a3b49f0c986e | PASS | 10 | 18017 | 420 | 363 tests, 361 passed, 0 failed, 2 skipped
plan | 63ca53f99293174696f9bac664f5854af2f521fb | PASS | 9 | 18016 | 420 | 363 tests, 361 passed, 0 failed, 2 skipped
package | d4041ed4de25a82a3ee775bd1def9bbd71a6ceda | PASS | 8 | 18010 | 420 | 363 tests, 361 passed, 0 failed, 2 skipped
files | a7a3aa66cb6466e7da3efe8ac6d99090bac8a66e | PASS | 7 | 18004 | 420 | 363 tests, 361 passed, 0 failed, 2 skipped
resolve | 70239bb778e642c111c3d39578327aa1a950be20 | PASS | 6 | 18005 | 420 | 363 tests, 361 passed, 0 failed, 2 skipped
rules | 66d42ae41414809e0794024bd5dcc7bec681fa50 | PASS | 6 | 18002 | 402 | 363 tests, 361 passed, 0 failed, 2 skipped
undoRules | 3cd9bfdc6fb691d0f23f82aa68b8688d973e76ee | STOP | 6 | 18005 | 420 | 363 tests, 361 passed, 0 failed, 2 skipped
rulesOk | 15d9678efbff7fbeb798532bd0b40d2c9c3f2d04 | PASS | 5 | 17989 | 402 | 363 tests, 361 passed, 0 failed, 2 skipped
subset | 6321ae41ff83681f3ce818bdd67d41c0e851120a | PASS | 4 | 17972 | 402 | 363 tests, 361 passed, 0 failed, 2 skipped
patch | 7bd144f7e1e74022aa97d4447c8fcdf0610b4da0 | PASS | 3 | 17985 | 402 | 363 tests, 361 passed, 0 failed, 2 skipped
dispatch | 703a9d4c151f769b34640db3f2f7cbf62329dc31 | PASS | 0 | 17989 | 402 | 363 tests, 361 passed, 0 failed, 2 skipped
board | dd0463e82943edf65b43dd886cc289e4bf498882 | PASS | 0 | 18038 | 402 | 363 tests, 361 passed, 0 failed, 2 skipped
claim | 0aec47152c12f4a8458f4e3311da79630d9154f1 | PASS | 0 | 18065 | 402 | 363 tests, 361 passed, 0 failed, 2 skipped
storage | 6d80a3cfb4cfb1c5663cf24785ba367a23d0c474 | PASS | 0 | 18044 | 402 | 363 tests, 361 passed, 0 failed, 2 skipped
begin | fa2831ada6acb06f960ee9e11b3ecdf7b48c3a23 | PASS | 0 | 18025 | 402 | 363 tests, 361 passed, 0 failed, 2 skipped

</details>

[Request](../../../task_list/queue/build-flatten.md) · [Task 191](../../../task_list/done/191_limit_every_function_to_three_nested_levels.md) · [Owner direction](../../../task_list/queue/STEERS) · [Runtime, input hashes and history skips](build-setup.md)

Parent `6d80a3cfb4cfb1c5663cf24785ba367a23d0c474`

Change `fa2831ada6acb06f960ee9e11b3ecdf7b48c3a23`

| | Parent | Change |
|---|---:|---:|
| Promised behaviours that held | 12 of 13 | 12 of 13 |
| Text to read, about tokens | 3313 | 3313 |
| ... working rules | 950 | 950 |
| ... queue guide | 0 | 0 |
| ... messages in the scenario | 2362 | 2362 |
| Words per sentence | 8.8 | 8.8 |
| Sentences over 25 words | 5 | 5 |
| Flagged phrases | 1 | 1 |
| Words in the records and page | 184 | 184 |
| Code lines, without tests | 18044 | 18025 |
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
# depthCmd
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
# globProof
@'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=path.resolve('private/redesign-build/harness/task-system');
const size=require(path.join(base,'file-size.js'));
const board=require(path.join(base,'lean-board.js'));
const paths=['','src/a.js','src/a.py','src/deep/a.js','src/deep/a.py','deep/a.js','src','A.JS','a.js','a+b[2].py',' *.js ','?','ab','a\\b','a.b','x/y/z.js'];
const patterns=[...paths,'*','**','*.js','src/**','src/*.js','**/a.js','src/**/*.js','**/*','a*b','a?b','a.b','**/*.py','src\\**\\a.js','a***b'];
let count=0;
for (const name of paths) for(const glob of patterns) {
 assert.equal(size.globMatch(glob,name),board.globMatch(glob,name),glob+' '+name);
 count++;
}
assert(size.globMatch('src/**/*.js','src/one/two/a.js'));
assert(!size.globMatch('src/*.js','src/one/a.js'));
console.log(count,'matched decisions and 2 expected answers');
'@ | node
# scanProof
node --expose-internals tools/redesign/3-code/measure.cjs private/redesign-build
# sizeProof
node --test private/redesign-build/harness/task-system/tests/test_size_gate_scope.js
# fmProof
@'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),exec=require('node:child_process').execFileSync;
const cwd=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'headers-'));
exec('git',['init','-q'],{cwd});
const folder=path.join(cwd,'task_list/open');
fs.mkdirSync(folder,{recursive:true});
const cli=path.resolve('private/redesign-build/harness/task-system/task.js');
const run=(...args)=>exec(process.execPath,[cli,...args],{cwd,env:{...process.env,HOME:cwd,USERPROFILE:cwd,CLAUDE_PROJECT_DIR:''},windowsHide:true,encoding:'utf8'});
for(const [id,data] of [['01','title: Fake'],['02','---\ntitle: Fake'],['03','---\r\nbad row\r\ntitle: "Real"\r\n---\r\ntitle: Fake']]){
 fs.writeFileSync(path.join(folder,id+'_fallback.md'),data);
}
const result=run('list');
assert.doesNotMatch(result,/Fake/);
assert.equal(result.match(/fallback/g).length,2);
assert.match(result,/Real/);
console.log('3/3 header fixtures passed');
'@ | node
# fmFocus
node --test private/redesign-build/harness/task-system/tests/test_board_scope.js private/redesign-build/harness/task-system/tests/test_transition_guards.js
# invariantTest
node private/redesign-build/harness/task-system/tests/test_harness_invariants.js
# usageProof
node --test private/redesign-build/harness/task-system/tests/test_usage.js private/redesign-build/harness/optional/tests/test_usage_totals.js
# deltaProof
node --test --test-name-pattern="packed objects" private/redesign-build/harness/task-system/tests/test_lean_nospawn.js
# checkProof
node --test private/redesign-build/harness/task-system/tests/test_verified_check.js private/redesign-build/harness/task-system/tests/test_delivery.js
# lockProof
node --test private/redesign-build/harness/task-system/tests/test_queue_claims.js private/redesign-build/harness/task-system/tests/test_queue_hold.js
# staleProof
@'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {withBoardLock}=require('./private/redesign-build/harness/task-system/queue-claim.js');
const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'lock-')),lock=path.join(dir,'.ids','lock.begin');
fs.mkdirSync(lock,{recursive:true});
const old=new Date(Date.now()-60000);
fs.utimesSync(lock,old,old);
let count=0;
assert.equal(withBoardLock(dir,'begin',()=>{count++;assert(fs.statSync(lock).mtimeMs>old.getTime());return 7}),7);
assert(!fs.existsSync(lock));
assert.throws(()=>withBoardLock(dir,'begin',()=>{count++;throw new Error('interrupted')}),/interrupted/);
assert(!fs.existsSync(lock));
assert.equal(count,2);
console.log('Stale lock replaced. Both success and failure released it.');
'@ | node
# scopeProof
node --test private/redesign-build/harness/task-system/tests/test_hook_scope.js private/redesign-build/harness/task-system/tests/test_lean_hooks.js private/redesign-build/harness/task-system/tests/test_lean_owner.js
# hyperProof
@'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const scripts=path.resolve('private/redesign-build/harness/scripts');
const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'nest-'));
const file=p=>path.join(root,p);
const write=(name,data)=>{fs.mkdirSync(path.dirname(file(name)),{recursive:true});fs.writeFileSync(file(name),data)};
const py='HYPERPARAMETERS = {\n "stride": 4,\n "alpha": 2,\n}\n';
write('train.py',py);
write('other/params.json',JSON.stringify({hyperparameters:{stride:5,alpha:2}}));
write('build/fake.py',py);
write('deep/large.py',py+' '.repeat(2*1024*1024));
const report=JSON.parse(require('node:child_process').execFileSync(process.execPath,[path.join(scripts,'hyperparam-audit.js'),root,'--json']));
assert.equal(report.sources,2);
assert.deepEqual(report.consistent.map(k=>k.key),['alpha']);
assert.deepEqual(report.divergent.map(k=>k.key),['stride']);
console.log('Two sources, one agreement, one conflict, two exclusions');
'@ | node
# packageProof
@'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const scripts=path.resolve('private/redesign-build/harness/scripts');
const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'nest-'));
const file=p=>path.join(root,p);
const write=(name,data)=>{fs.mkdirSync(path.dirname(file(name)),{recursive:true});fs.writeFileSync(file(name),data)};
const {detectFromPackageJson:detect}=require(path.join(scripts,'lib/package-manager.js'));
assert.equal(detect(root),null);
for(const [json,expected] of [['{',null],['{}',null],['{"packageManager":15}',null],['{"packageManager":"other"}',null],['{"packageManager":"pnpm@8.6.0"}','pnpm'],['{"packageManager":"npm"}','npm']]){
 write('package.json',json);assert.equal(detect(root),expected);
}
console.log('7/7 package settings');
'@ | node
# subsetProof
@'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const scripts=path.resolve('private/redesign-build/harness/scripts');
const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'nest-'));
const file=p=>path.join(root,p);
const write=(name,data)=>{fs.mkdirSync(path.dirname(file(name)),{recursive:true});fs.writeFileSync(file(name),data)};
const Module=require('node:module'),source=path.join(scripts,'lib/install-lifecycle.js');
const test=new Module(source,module);test.filename=source;test.paths=Module._nodeModulePaths(path.dirname(source));
test._compile(fs.readFileSync(source,'utf8')+'\nmodule.exports = {deepRemoveJsonSubset,JSON_REMOVE_SENTINEL};',source);
const {deepRemoveJsonSubset:remove,JSON_REMOVE_SENTINEL:empty}=test.exports;
const current={personal:2,owned:{a:1,b:2,c:[1,2]},shared:[1,3],other:false};
const before=JSON.stringify(current);
assert.deepEqual(remove(current,{other:{x:2},absent:1,owned:{a:1,c:[1,2]},shared:[1,2]}),{personal:2,owned:{b:2},shared:[1,3],other:false});
assert.equal(remove(current,current),empty);
assert.equal(JSON.stringify(current),before);
assert.deepEqual(remove({a:null},{a:[1]}),{a:null});
console.log('Four checks passed in memory including preservation of unrelated settings');
'@ | node
# stylesPolicy
Get-Content private/redesign-logs/build-cut-catalogue/styles.txt | Select-Object -Skip 1 | Select-Object -SkipLast 1 | node
# planProof
@'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const scripts=path.resolve('private/redesign-build/harness/scripts');
const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'nest-'));
const file=p=>path.join(root,p);
const write=(name,data)=>{fs.mkdirSync(path.dirname(file(name)),{recursive:true});fs.writeFileSync(file(name),data)};
const {spawnSync}=require('node:child_process');
for(const [glob,name,allowed] of [['src/*.js','src/a.js',true],['src/*.js','src/lib/a.js',false],['src/**/*.js','src/lib/a.js',true],['src/**/*.js','src/a.js',true],['src/a?.js','src/a.js',false],['src/a+.js','src/a+.js',true],['SRC/*.js','src/A.js',true]]){
 write('plan.md','---\nid: 12\nstatus: open\npriority: MED\nfiles:\n  - '+glob+'\nverification_test: '+name+'\n---\n# Task\n');
 const r=spawnSync(process.execPath,[path.join(scripts,'task-plan-lint.js'),file('plan.md')],{cwd:root,windowsHide:true,encoding:'utf8'});
 assert.equal(r.status,allowed?0:1,r.stdout+r.stderr);
 assert.equal(r.stdout.includes('E2 '),!allowed);
}
console.log('7/7 filename patterns under the plan checker');
'@ | node
# hyperTest
node private/redesign-build/harness/scripts/hooks/tests/test_hyperparam_gate.js
# filesProof
@'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const scripts=path.resolve('private/redesign-build/harness/scripts');
const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'nest-'));
const file=p=>path.join(root,p);
const write=(name,data)=>{fs.mkdirSync(path.dirname(file(name)),{recursive:true});fs.writeFileSync(file(name),data)};
const {findFiles}=require(path.join(scripts,'lib/utils.js'));
write('today.txt','a');write('src/old.txt','b');write('src/ignore.js','c');
fs.utimesSync(file('src/old.txt'),1000,1000);
const names=opts=>findFiles(root,'*.txt',opts).map(e=>path.basename(e.path));
assert.deepEqual(names({}),['today.txt']);
assert.deepEqual(names({recursive:true}),['today.txt','old.txt']);
assert.deepEqual(names({recursive:true,maxAge:1}),['today.txt']);
assert.deepEqual(findFiles(file('gone'),'*.txt'),[]);
console.log('4/4 directory searches');
'@ | node
# resolveProof
@'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const scripts=path.resolve('private/redesign-build/harness/scripts');
const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'nest-'));
const file=p=>path.join(root,p);
const write=(name,data)=>{fs.mkdirSync(path.dirname(file(name)),{recursive:true});fs.writeFileSync(file(name),data)};
const {resolveEccRoot:resolve}=require(path.join(scripts,'lib/resolve-ecc-root.js'));
const get=()=>resolve({envRoot:'',homeDir:root,probe:'check'});
const claude=file('.claude'),cache='.claude/plugins/cache/ecc/team/v2';
assert.equal(get(),claude);
write('.claude/plugins/cache/ecc/file','');write(cache+'/check','');
assert.equal(get(),file(cache));
write('.claude/plugins/ecc/check','');assert.equal(get(),file('.claude/plugins/ecc'));
write('.claude/check','');assert.equal(get(),claude);
assert.equal(resolve({envRoot:' custom ',homeDir:root}),'custom');
console.log('5/5 path choices');
'@ | node
# rulesProof
@'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const scripts=path.resolve('private/redesign-build/harness/scripts');
const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'nest-'));
const file=p=>path.join(root,p);
const write=(name,data)=>{fs.mkdirSync(path.dirname(file(name)),{recursive:true});fs.writeFileSync(file(name),data)};
const {createFlatRuleOperations:plan}=require(path.join(scripts,'lib/install-targets/helpers.js'));
const args={repoRoot:root,moduleId:'test',sourceRelativePath:'rules',destinationDir:file('out')};
assert.deepEqual(plan(args),[]);
write('rules/top.md','');write('rules/web/deep/b.md','');write('rules/web/a.md','');
const names=operations=>operations.map(op=>path.basename(op.destinationPath));
assert.deepEqual(names(plan(args)),['top.md','web-a.md','web-deep-b.md']);
const mapped=plan({...args,destinationNameTransform:(name,source)=>source.endsWith('b.md')?'custom.md':''});
assert.deepEqual(names(mapped),['custom.md']);
assert.equal(mapped[0].sourceRelativePath,'rules/web/deep/b.md');
assert(!fs.existsSync(file('out')));
console.log('Empty, mixed, filtered plans passed. No destination written.');
'@ | node
# patchProof
node --test private/redesign-build/harness/task-system/tests/test_patch_rebuild.js private/redesign-build/harness/task-system/tests/test_hook_scope.js
# validateRun
@'
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const exec = require('node:child_process').execFileSync;
const scratch = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'cut-'));
const home = path.join(scratch,'home'), record = path.join(scratch,'record.json');
const env = {...process.env, USERPROFILE:home, HOME:home, CODEX_HOME:path.join(home,'.codex'), CLAUDE_CONFIG_DIR:path.join(home,'.claude')};
fs.mkdirSync(home);
const archive = path.join(scratch,'source.tar');
exec('git',['-C','private/redesign-build','archive','--output='+archive,'HEAD:harness']);
exec('tar',['-xf',archive,'-C',scratch]);
const folder = fs.existsSync(path.join(scratch,'optional/validate.cjs'))?'optional':'tools';
console.log(scratch,folder);
const run = (...args)=>exec(process.execPath,args,{cwd:scratch,env,stdio:'inherit',windowsHide:true});
for (const file of ['propagation','live-probe','native-check']) run('--check',folder+'/'+file+'.cjs');
run(folder+'/propagation-recovery-test.cjs');
run(folder+'/validate.cjs');
'@ | node
# dispatchProof
node --test private/redesign-build/harness/task-system/tests/test_stop_once.js private/redesign-build/harness/task-system/tests/test_review_regressions.js private/redesign-build/harness/task-system/tests/test_hook_scope.js private/redesign-build/harness/task-system/tests/test_patch_rebuild.js
# boardProof
@'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const scripts=path.resolve('private/redesign-build/harness/scripts');
const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'nest-'));
const file=p=>path.join(root,p);
const write=(name,data)=>{fs.mkdirSync(path.dirname(file(name)),{recursive:true});fs.writeFileSync(file(name),data)};
const base=path.resolve(scripts,'../task-system');
const old=require(path.join(base,'lean-board.js'));
const board=require(path.join(base,'board.js'));
write('task_list/open/09_a.md','\uFEFF---\r\nid: "09"\r\nsession: A\r\n---\r\n# A');
write('task_list/done/07_old.md','done');
write('task_list/open/README.md','not a task');
write('task_list/.ids/12.md','hidden');
write('task_list/queue/stage.md','record');
const folder=file('task_list'),records=board.tasks(folder);
assert.deepEqual(records,old.tasks(folder));
assert.equal(records.length,3);
for(const t of records)assert.deepEqual(board.readRecord(t),old.readRecord(t));
assert.equal(board.readRecord({path:file('gone')}),null);
assert.equal(board.field('---\nsession: A\n','session'),'A');
const fields={ID:'10',TITLE:'Review $&',SESSION:'S',FILES:'  - a.js',ENGLISH:'',GOAL:'Keep $&',PLAN:'Review',CREATED:'2026-12-25'};
const record=board.prepareRecord(folder,fields,{id:'sample'});
assert(!fs.existsSync(record.dest));
record.writeRecord();
assert.throws(record.writeRecord,{code:'EEXIST'});
const text=board.readText(record.dest);
assert.match(text,/Keep \$&/);
assert.equal(board.field(text,'item'),'sample');
assert.equal(board.field(text,'session'),'S');
console.log('3 visible records, a missing record, BOM, damaged header, deferred write, duplicate refusal, fields and literal markers passed');
'@ | node
# claimProof
@'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const scripts=path.resolve('private/redesign-build/harness/scripts');
const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'nest-'));
const file=p=>path.join(root,p);
const write=(name,data)=>{fs.mkdirSync(path.dirname(file(name)),{recursive:true});fs.writeFileSync(file(name),data)};
const base=path.resolve(scripts,'../task-system');
const {claimId,sessionId,ownerOf,owns}=require(path.join(base,'claim.js'));
const folder=file('task_list');
assert.equal(claimId(folder),'00');
assert.equal(claimId(folder),'01');
write('task_list/done/08_task.md','done');
write('task_list/.ids/09/marker','claimed');
assert.equal(claimId(folder),'10');
assert.equal(sessionId({CLAUDE_CODE_SESSION_ID:'C',CODEX_THREAD_ID:'T',CODEX_SESSION_ID:'S'}),'S');
assert.equal(ownerOf('---\nsession: "A"\n'),'A');
assert(owns('A','A') && !owns('A','B') && owns('A','') && owns('','B'));
console.log('Unused and reserved IDs, session precedence, damaged headers and ownership passed');
'@ | node
# beginProof
node --test private/redesign-build/harness/task-system/tests/test_lean_flow.js private/redesign-build/harness/task-system/tests/test_lean_owner.js
# ruleBoth
@'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const scripts=path.resolve('private/redesign-build/harness/scripts');
const root=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'nest-'));
const file=p=>path.join(root,p);
const write=(name,data)=>{fs.mkdirSync(path.dirname(file(name)),{recursive:true});fs.writeFileSync(file(name),data)};
const {createFlatRuleOperations:plan}=require(path.join(scripts,'lib/install-targets/helpers.js'));
const args={repoRoot:root,moduleId:'test',sourceRelativePath:'rules',destinationDir:file('out')};
assert.deepEqual(plan(args),[]);
write('rules/top.md','');write('rules/web/deep/b.md','');write('rules/web/a.md','');
const names=operations=>operations.map(op=>path.basename(op.destinationPath));
assert.deepEqual(names(plan(args)),['top.md','web-a.md','web-deep-b.md']);
const mapped=plan({...args,destinationNameTransform:(name,source)=>source.endsWith('b.md')?'custom.md':''});
assert.deepEqual(names(mapped),['custom.md']);
assert.equal(mapped[0].sourceRelativePath,'rules/web/deep/b.md');
assert(!fs.existsSync(file('out')));
const {createNamespacedFlatRuleOperations:other}=require(path.join(scripts,'lib/install-targets/helpers.js'));
const alternate=other({resolveRoot:()=>file('out')},'test','rules',{repoRoot:root});
assert.deepEqual(alternate,plan({...args,destinationDir:file('out/rules')}));
assert(!fs.existsSync(file('out')));
console.log('The namespaced planner agrees with the flat planner.');
console.log('Empty, mixed, filtered plans passed. No destination written.');
'@ | node
git -C $b diff --check HEAD
git -C $b -c core.whitespace=cr-at-eol diff --check HEAD
git -C $b revert --no-edit 66d42ae
git -C $b rev-parse "HEAD^{tree}" "70239bb^{tree}"
node tools/redesign/gate/gate.cjs (git -C $b rev-parse 70239bb) (git -C $b rev-parse HEAD) --repo private/redesign-build
```

Private logs under `private/redesign-logs/build-flatten/`. Wall time includes any interruption.

File | Exit | Seconds | SHA-256
---|---:|---:|---
baseline.log | 0 | 1 | `9f072915fb71352102850dd4a93b5b2b98be04805143f618c77bf66f5ff69a53`
begin-beginProof.log | 0 | 91 | `d199c1328c46ac0c6a282248bd5bad0c514d9927961096dd561fd3c359e5fdac`
begin-boardProof.log | 0 | 0 | `93d779972d07d6a31e3c80c53404a3daec19c39660fa388116db01072a3e1d01`
begin-claimProof.log | 0 | 0 | `4502eb4c9183ab1a4eab0336a713d064b1f7dc5d817ed70a1857e33e61cc102e`
begin-depth.log | 0 | 2 | `a29cba6c38ac3a897c023e355c38b02ef687c4deabd0618f3ecb8d8ac2840755`
begin-focus1.log | 0 | 31 | `372b14a8f5a76b690c656a7950286815826942f75005ff439d847b80d7bd180c`
begin-focus2.log | 0 | 26 | `9a8d6c284e3d5c1416e582ebcb1fa93d06f22689b52e7a5bc1e430003fd2196b`
begin-focus3.log | 0 | 25 | `a99dd0d196f3e5df0b5cc4782e55e203c361887e0e4a59b85ce458a60fcdedff`
begin-gate.log | 0 | 31 | `edd9903fbe468ce7fbafd6076be3cf76139fbdd0a0831189919c5009d829c5c3`
begin-suite.log | 0 | 146 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
board-depth.log | 0 | 2 | `8f90859a58abe14032900f810f54401fbe8aeb9dbea6e219e1fd0b7ce2ab5dfd`
board-focus.log | 0 | 0 | `93d779972d07d6a31e3c80c53404a3daec19c39660fa388116db01072a3e1d01`
board-gate.log | 0 | 25 | `5a16a0e0b83afd3743997297fe5483c32e6a5f274126c8d012b88212e37b1154`
board-suite.log | 0 | 127 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
check-before.log | 0 | 30 | `f94be0f011ffc1b7e0c6cc0aa618059837558806e3b461281e4c6ed1c63c1994`
check-depth.log | 0 | 2 | `6e3a6a44a8dee9cb3d46b30911ff439d8d4094fea16e3526168fa37f2f5a8420`
check-focus1.log | 0 | 32 | `647d9bd1633ee5afce2cf1ec0f167d3c7aa618d1698564d5cdb79cccea467ced`
check-focus2.log | 0 | 32 | `fa078a2855f4c7d92cdc6c216a1aa5e5882754527639a7d82f2d00307f4ce09b`
check-focus3.log | 0 | 29 | `a5a49d72a8b441ce3dfb79b46fb9d270ce6a5875049c50814f7f27b4e2c76dcf`
check-gate.log | 0 | 27 | `39dc78c05e326404623ee13800ce7dc70dffb7ffc78dfad5231fe8d130214783`
check-suite.log | 0 | 142 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
claim-boardProof.log | 0 | 0 | `93d779972d07d6a31e3c80c53404a3daec19c39660fa388116db01072a3e1d01`
claim-depth.log | 0 | 2 | `79aa859114fd7a0383694d87dcb6ca88ec798472b18dba6abd553b3dfae76367`
claim-focus1.log | 0 | 0 | `4502eb4c9183ab1a4eab0336a713d064b1f7dc5d817ed70a1857e33e61cc102e`
claim-focus2.log | 0 | 0 | `4502eb4c9183ab1a4eab0336a713d064b1f7dc5d817ed70a1857e33e61cc102e`
claim-focus3.log | 0 | 0 | `4502eb4c9183ab1a4eab0336a713d064b1f7dc5d817ed70a1857e33e61cc102e`
claim-gate.log | 0 | 24 | `113b0cd16a9aa90eda270438ab85a910c2f927a1999331a1a9ccb5e79b20cff7`
claim-suite.log | 0 | 125 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
delta-before.log | 0 | 2 | `510508ca472030b2d43c70099a9e0740e50c3bcfde00a207b0a5640b483e15bb`
delta-depth.log | 0 | 2 | `24b2afeb470aecbf0247f24cfefa7072564d846dda06d7d9ea627c0f3d2d4624`
delta-focus.log | 0 | 2 | `fc61a4b0c9de0ac1ba13acc3389e971b6e7b533c04b0f185e79f9b4fc2b92655`
delta-gate.log | 0 | 26 | `583e9506a83bd25c0f02f81deb043fc236fd909e3e3276e1281a7359a0ab9387`
delta-suite.log | 0 | 125 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
dispatch-before.log | 0 | 8 | `713dba6f459f6904f1876fbbe0f5998ea0d930a79286b49b35f5f44664b12da5`
dispatch-depth.log | 0 | 3 | `7171caffe519ebca4c58a0ac50a0957753f49a1099be296c03b5b44ba81aca83`
dispatch-focus1.log | 0 | 10 | `db8cb3247f434cbc4e5dd58584417991e7af572b6b5414aeb39a74a1adb37136`
dispatch-focus2.log | 0 | 9 | `d320f918d4d9e3eeafd9b3d9f864a278279e47c2b07c6c4b05a74b59a2d55dba`
dispatch-focus3.log | 0 | 9 | `a069304631fcf8d2e1a1917b7e276d36ee4dad31ed6e6d55fe9af8f624047d4a`
dispatch-gate.log | 0 | 34 | `f7a488189ff61c2c511d216e9776b022a2d2523827f23454aa1f8274463b1db8`
dispatch-suite.log | 0 | 146 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
dispatch-validateRun1.log | 0 | 20 | `386ecac53868c6a5087837e8dc5650c645be70ce090e4140e5af055166c95b1c`
dispatch-validateRun2.log | 0 | 16 | `b0e725cb096733508649c931f7ad0c47732dc8c03febada11c8063ddd4220670`
dispatch-validateRun3.log | 0 | 13 | `d3d0cc8ac984dbe391fe7751b58aaba5716c00c413dcb19885eeb6607504c8f7`
files-before.log | 0 | 0 | `e161da23d54ecd6c00ee04d220b0b468d3ebc2584f41cbb7cd7dedbf707184c9`
files-depth.log | 0 | 2 | `4fa581cb28797e8af8ae86402710518a105fd5e9374d5e6bdaff1f4a1f890e4c`
files-focus1.log | 0 | 0 | `e161da23d54ecd6c00ee04d220b0b468d3ebc2584f41cbb7cd7dedbf707184c9`
files-focus2.log | 0 | 0 | `e161da23d54ecd6c00ee04d220b0b468d3ebc2584f41cbb7cd7dedbf707184c9`
files-focus3.log | 0 | 0 | `e161da23d54ecd6c00ee04d220b0b468d3ebc2584f41cbb7cd7dedbf707184c9`
files-gate.log | 0 | 22 | `add3cebe3770de5e94c4c8668b9fde779d422fd466781a39935c07739ce231d1`
files-suite.log | 0 | 122 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
glob-before.log | 0 | 0 | `febd78c1842a95619db794ca4d0de8a4104af1fc08a9a5a1e0fd630fca0ac238`
glob-depth.log | 0 | 2 | `c6022be37c5a8551c4e6f056e42e0cf9b411b661a0c0d7ab6cd047a38bc1e3bd`
glob-focus.log | 0 | 0 | `febd78c1842a95619db794ca4d0de8a4104af1fc08a9a5a1e0fd630fca0ac238`
glob-gate.log | 0 | 25 | `81a0b7dc4fe1267a4854eb1f9d1d52836e8d0a0ede04bed7a5959c6b1ab93d10`
glob-scan.log | 0 | 0 | `e9fd738d278143b34faa19ba2ef51bbe6aaa4d6330efab7ed26d13eceff0503d`
glob-size.log | 0 | 3 | `441246f7d881cc51df9664b4021cbb94f7cb77be0715afacb8064d11d7a4c5d0`
glob-suite.log | 0 | 130 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
headers-before.log | 0 | 0 | `6f971f0e3c11774120437242f60d600e994aad32ed01755cfe7905e83b2b2dbd`
headers-board.log | 0 | 2 | `5641d9bce09169243633f21b0e742070501030001d4ad053743608341755b874`
headers-depth.log | 0 | 2 | `ed7ea2310bf8b45f74e6a23af505a97fcb98be2c75cccb51cb5bec0e6a920578`
headers-focus.log | 0 | 0 | `6f971f0e3c11774120437242f60d600e994aad32ed01755cfe7905e83b2b2dbd`
headers-gate.log | 0 | 27 | `323ba635e67a701221862f86593dad1cc9936deb9b6ffccff7dca2493d69592a`
headers-invariants.log | 0 | 1 | `f83dd2ba9350b69977b03f3b0e5eab37886b830eee8881de8c9140e940b86b92`
headers-suite.log | 0 | 139 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
hyper-before.log | 0 | 0 | `439dc928aa1d1e7a31b1c4e6905e243bed3ae9e79efc512a692b4a041cf07930`
hyper-depth.log | 0 | 2 | `0d5ce0d918b6be3c514f62e0363a1262b756af826d01f39beae712b2693ab5c9`
hyper-focus.log | 0 | 0 | `439dc928aa1d1e7a31b1c4e6905e243bed3ae9e79efc512a692b4a041cf07930`
hyper-gate.log | 0 | 23 | `698c67e10f50f52b3c88423db1ea694d9797637fcca19ee9cc3ac47e9957305c`
hyper-suite.log | 0 | 122 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
lock-before.log | 0 | 24 | `714df616f6238c3b1f35d212687dc368fe5344a9cc918ecfdc9c2de01e2ee07e`
lock-depth.log | 0 | 2 | `4d8ada70e0e11a851264c7208c84b73dd09c4b4b71fff6c586c78a7a975eb13a`
lock-focus1.log | 0 | 31 | `4d9522d9153263e5bba389a09493c42510675d95961fb8a26402ee4d88517940`
lock-focus2.log | 0 | 26 | `4acaddc4cdc2da6eafce457cd25f2dc91406a6c3ef786164d42696b713ee6ffb`
lock-focus3.log | 0 | 25 | `747bedb2894670b8c2c9f98816dee5a8386527eca43cc1e7a1c2613e4dded66e`
lock-gate.log | 0 | 30 | `a0a42c098e7bfac51591a7042e1055ac6681850f2f7d76af308f2264c6e4a753`
lock-stale-before.log | 0 | 0 | `c66fe43933d31be4755833d2c421ef04a4bfcd6938752c651356c0090b16ad1b`
lock-staleProof1.log | 0 | 0 | `c66fe43933d31be4755833d2c421ef04a4bfcd6938752c651356c0090b16ad1b`
lock-staleProof2.log | 0 | 0 | `c66fe43933d31be4755833d2c421ef04a4bfcd6938752c651356c0090b16ad1b`
lock-staleProof3.log | 0 | 0 | `c66fe43933d31be4755833d2c421ef04a4bfcd6938752c651356c0090b16ad1b`
lock-suite.log | 0 | 148 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
package-before.log | 0 | 0 | `649f58b000c1eeba0d3947ba6f46d52194fa8ee381746e9220944e840f7231b2`
package-depth.log | 0 | 2 | `8d11cb7b0b0358631e0c2c5951ee3825d517faf1a6da4caab3aa7bd0f984d71e`
package-eol.log | 2 | 0 | `7b02a209fd094d1220c1db0984e14a359e54831cac1fa69cc31d2a5dc44e5627`
package-focus.log | 0 | 0 | `649f58b000c1eeba0d3947ba6f46d52194fa8ee381746e9220944e840f7231b2`
package-gate.log | 0 | 25 | `cf0e50d285a8ffa8f764a300493ecefd47f7dc92d1c85e2f3c970c09de6f1ea5`
package-suite.log | 0 | 125 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
patch-before.log | 0 | 7 | `7563cfee22dc9d6ecf54287729e8fa41c12b37186cf9c6184f2e93b383c62692`
patch-depth.log | 0 | 2 | `941c290141efc47ca54410ebaddd59242bf7d03bd1b47bcaeef5d904d8234e79`
patch-focus.log | 0 | 3 | `9296447820aec274aaf90453dd5fcdde0e78ac11259510296b16f5ec9c985ef5`
patch-gate.log | 0 | 29 | `c51b2184e6afef7f5c5e2b51eee5c13a1ae5fd8e59a7e6242ff50506001271ad`
patch-suite.log | 0 | 174 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
patch-validateRun1.log | 0 | 15 | `0357488aca88d48ead8c78c771b93ad4264edc8858596ddffe461655991922db`
patch-validateRun2.log | 0 | 15 | `8d596ec80f3b6678aa08ae894a96151616361e3127188fb861c0b30701fa3cf3`
patch-validateRun3.log | 0 | 17 | `5e3ab17ab8ef222cb7255b1b9f2525008eb1884980f747ac77745a3858312f12`
plan-before.log | 0 | 1 | `5064ee0d0b279fcf4fd9d3deec8551d0cc2201f6126ab52b810a2db0bd40e943`
plan-depth.log | 0 | 2 | `a2c69e5096808ce426730e049d0ef67e201c5197c360e6da72ac1b1fac7882d1`
plan-focus.log | 0 | 1 | `5064ee0d0b279fcf4fd9d3deec8551d0cc2201f6126ab52b810a2db0bd40e943`
plan-gate.log | 0 | 24 | `6946caf39588ed8eaf59414f8066f1a58f9bd5d24114fb1c3d8208ae145ca6b9`
plan-hyperTest.log | 0 | 1 | `82d4090a034d7005a9469640f32ba56dd223b9ed3f81341de3450e41698f4823`
plan-invariantTest.log | 0 | 1 | `f83dd2ba9350b69977b03f3b0e5eab37886b830eee8881de8c9140e940b86b92`
plan-suite.log | 0 | 128 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
resolve-before.log | 0 | 0 | `6cddce564af6e1bec9c5604aed6f3517cac714f85e7a45c8a548e93a7d4f8bc8`
resolve-depth.log | 0 | 2 | `d8448bf8df4cca7cb8a98157c7e9c6d829d09a445bd417b7a5b24e9e09e6a102`
resolve-focus1.log | 0 | 0 | `6cddce564af6e1bec9c5604aed6f3517cac714f85e7a45c8a548e93a7d4f8bc8`
resolve-focus2.log | 0 | 0 | `6cddce564af6e1bec9c5604aed6f3517cac714f85e7a45c8a548e93a7d4f8bc8`
resolve-focus3.log | 0 | 0 | `6cddce564af6e1bec9c5604aed6f3517cac714f85e7a45c8a548e93a7d4f8bc8`
resolve-gate.log | 0 | 24 | `d0db53ab6045bcf01f1416dd69d5230508aee51ce23e50cc690819dbe0facab8`
resolve-suite.log | 0 | 130 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
rules-before.log | 0 | 0 | `a2883b730935f116f87567e6167742515422228260bd31473d0447c3faf70a5d`
rules-both.log | 1 | 0 | `016a1e1d853289ad9a859dcf04348447d969a6161767930f658c52be0dd50dca`
rules-depth.log | 0 | 2 | `7a6fe9cec69225a0b4c543b339e8d3476dc8fee57dcefd5dd296fd90fee0ee89`
rules-focus1.log | 0 | 0 | `a2883b730935f116f87567e6167742515422228260bd31473d0447c3faf70a5d`
rules-focus2.log | 0 | 0 | `a2883b730935f116f87567e6167742515422228260bd31473d0447c3faf70a5d`
rules-focus3.log | 0 | 0 | `a2883b730935f116f87567e6167742515422228260bd31473d0447c3faf70a5d`
rules-gate.log | 0 | 24 | `40105c52cd88c702aff2fcccb9f6266e3b5e73c9585b3aaf1259e094b4cee3c1`
rules-suite.log | 0 | 125 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
rulesOk-depth.log | 0 | 2 | `bdb65a02cac00ab97a9adaf83d260c35579c8abab29a869da16f6fa690a5ebea`
rulesOk-focus1.log | 0 | 0 | `9a1b3b8b1a0abc071a937924d270d850d075729c8aca83f8bd5dbe9975cc8f07`
rulesOk-focus2.log | 0 | 0 | `9a1b3b8b1a0abc071a937924d270d850d075729c8aca83f8bd5dbe9975cc8f07`
rulesOk-focus3.log | 0 | 0 | `9a1b3b8b1a0abc071a937924d270d850d075729c8aca83f8bd5dbe9975cc8f07`
rulesOk-gate.log | 0 | 26 | `5c36a823177e812ebe555f135e920631f469674d2248c98439fa520559998ffc`
rulesOk-suite.log | 0 | 152 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
scope-before.log | 0 | 24 | `6645bc6fd45dff804c56dd3229e31967f569f3393a0edd1a79e41d9ee22203ee`
scope-depth.log | 0 | 2 | `392076b728ba70c37c399085fa1943a7d50169178c68ad2cba885fe5107c4d30`
scope-focus1.log | 0 | 24 | `fc2ef05d12e9116c325d92e225dc030807cd6d6c96ef61433218da61e7fa872c`
scope-focus2.log | 0 | 25 | `5414181df35cccda9fc23f030879d1a53bff85a0e2e44c6780d9ff83e34cbf37`
scope-focus3.log | 0 | 20 | `883dc051e2d98c72bd535f363e3d5d952a5cca3abaf6b99183bdaa7d10a8b599`
scope-gate.log | 0 | 34 | `9d142a024d1c7efdd36feca5dec30b4f4c6944fdaf33ecfcb05359ac710ebce3`
scope-suite.log | 0 | 147 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
storage-boardProof.log | 0 | 0 | `93d779972d07d6a31e3c80c53404a3daec19c39660fa388116db01072a3e1d01`
storage-claimProof.log | 0 | 0 | `4502eb4c9183ab1a4eab0336a713d064b1f7dc5d817ed70a1857e33e61cc102e`
storage-depth.log | 0 | 2 | `e001d5bb5c445d6713fd971792fa372f937a17a2bd8fdbff508b29cfdb8e910f`
storage-focus1.log | 0 | 29 | `7c83b9f03221fea98f9a3dae1b77bfc8239da3929d0aca45b09ada26060e797f`
storage-focus2.log | 0 | 25 | `5ff8aaa728e52db967d9a6b7779a8fd86888177d8ad2a15e67e4d73f184fe5db`
storage-focus3.log | 0 | 26 | `a2b43e5d7e4db503479a0ed68936817080e4b7ef239da73417932185cb3bda86`
storage-gate.log | 0 | 29 | `9032643161f892c696c4a8e068335d4c18bb2b6fcaa095b1442038c563186ec9`
storage-suite.log | 0 | 159 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
subset-before.log | 0 | 0 | `cdbe92f61f2fbc93f9e1f5049597218decfb2cf6a17e7282119f10d71f6d7489`
subset-depth.log | 0 | 3 | `2550e1055839186c2e46e701e2517a6ffaefca4e5ff31311322dc79926b151a3`
subset-focus.log | 0 | 0 | `cdbe92f61f2fbc93f9e1f5049597218decfb2cf6a17e7282119f10d71f6d7489`
subset-gate.log | 0 | 36 | `5162edbae695c8a2a10aaaa96c7982753607382412e44f5d69a66aeafa6468e1`
subset-stylesPolicy1.log | 0 | 6 | `c9018e8e7aba00f066e96dee1555699b329cfd0346e1af30ea73e30465f6f1db`
subset-stylesPolicy2.log | 0 | 3 | `3eec3d4657990f722a3127a4280c42c91e5b728b03fc7e3ba1d21033209b1fe0`
subset-stylesPolicy3.log | 0 | 4 | `fc979260a8d454a84dc9963d0c9fc18b631c16601b8190b347f3f68be78193a4`
subset-suite.log | 0 | 170 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
undoRules-depth.log | 0 | 2 | `d8448bf8df4cca7cb8a98157c7e9c6d829d09a445bd417b7a5b24e9e09e6a102`
undoRules-focus1.log | 0 | 0 | `9a1b3b8b1a0abc071a937924d270d850d075729c8aca83f8bd5dbe9975cc8f07`
undoRules-focus2.log | 0 | 0 | `9a1b3b8b1a0abc071a937924d270d850d075729c8aca83f8bd5dbe9975cc8f07`
undoRules-focus3.log | 0 | 0 | `9a1b3b8b1a0abc071a937924d270d850d075729c8aca83f8bd5dbe9975cc8f07`
undoRules-gate.log | 1 | 26 | `b2b7669cc903af19a8881e85174ef8dca298a66bb58041824c48f5b5fdc2d368`
undoRules-retained.log | 0 | 26 | `c16a78c0d096db974b92ebee0304734de7aaceca474b7734397986a1256f1adf`
undoRules-suite.log | 0 | 135 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
usage-before.log | 0 | 7 | `8653130d8a4650352b55953049e284ab681aa25ae8dea40173e1e7f6d31d9f1c`
usage-depth.log | 0 | 2 | `e7a3768fbb1821c7aa4c4c6de5503bb17787f5e6de5c612010397d1d1e3ebdc8`
usage-focus1.log | 0 | 7 | `dc3ef54923f7600555c986536dff8de1fbbf4dbb9e9962234f2c6c8bd16b876a`
usage-focus2.log | 0 | 6 | `2b12abd6701fb16505a2de8bfdfbb747ed67984da33208776a27ce97b67ab69e`
usage-focus3.log | 0 | 7 | `218aa414b61a0e3fb1431b25014a6ee7f47807785c0d983c45d59f36135f7e88`
usage-gate.log | 0 | 26 | `342afe4d11f44840b16469aa1aa162afafa6693135c19dd9fa199aeb256775fb`
usage-suite.log | 0 | 132 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`

</details>
