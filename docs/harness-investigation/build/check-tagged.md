# Two version tests passed on tagged copies

Accept the two version tests on the [retained build](retry-reports.md). Both tests passed without skips in each of three copies per runtime. This covers the tested version transitions and refusals only. No live installation or board migration took place.

| Node | Routine | Original version tests on tagged copies | Optional |
|---|---|---|---|
| 22.21.0 | 364 of 366 passed, two history skips in [task 200](retry-reports.md) | 2 of 2 in all three runs | Outside this check |
| 24.13.1 | 364 of 366 passed, two history skips | 2 of 2 in all three repeated runs | 28 of 28 |

The combined Node 24 count is 394 distinct tests passed. Each skipped test counts once through the tagged run. The first Node 24 wrapper returned 1. Both tests passed but its default reporter printed an information symbol where the wrapper required a hash sign. We explicitly requested TAP for the three repeats. Neither the tests nor the assertions changed.

Each disposable clone had the exact harness tree `5decdbbc36df4445f5b09813a562f079f430fa9d`. The local history bundle SHA-256 was `60a4e454179e70173983108dd40a318673c389da8c113a05492ffdb1fdb5d465`. Its tags were v1 `80dce2ec2450db2c82450fc700991f8af1a349d7` and v2 `e3ccff009e2ffbd38a2bd89365dd2408ac080ec4`. The transition used the retained tree, v1 and the retained tree again. The second test refused an unknown tag and a dirty checkout.

All seven outer clones stayed clean. Their fallback homes stayed empty. Both live task links still pointed to the candidate checkout. The test expects an older personal rules link to be absent on return from v1. This run gives no assurance of restoring every personal link through v1. Keep the [separate rollback evidence](fix-style-upgrade.md) and all deployment holds.

[Request](../../../task_list/queue/check-tagged.md) · [Task 201](../../../task_list/done/201_check_both_skipped_version_tests_on_a_copy_with_th.md) · [Runtime and input hashes](build-setup.md)

Retained commit b7b0d04ec36208f6c281f6305c5dfccec21d6d77. No benchmark tokens used.

<details>
<summary>Reproduction and private logs</summary>

```powershell
$b='private/redesign-build'
$s='private/redesign-start'
@'
const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process'),assert=require('assert/strict');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'tagged-')),repo=path.resolve('private/redesign-build'),home=path.join(dir,'home');
const env={...process.env,HOME:home,USERPROFILE:home,CODEX_HOME:path.join(home,'.codex'),CLAUDE_CONFIG_DIR:path.join(home,'.claude')};
fs.mkdirSync(home);
const git=(...args)=>cp.execFileSync('git',args,{env,windowsHide:true,encoding:'utf8'}).trim();
const clone=path.join(dir,'harness');
git('clone','--quiet','--no-checkout','--config','core.autocrlf=false',path.resolve('harness-history.bundle'),clone);
const local=(...args)=>git('-C',clone,...args);
const src=git('-C',repo,'rev-parse','HEAD'),tree=git('-C',repo,'rev-parse','HEAD:harness');
local('fetch','-q','--no-tags',repo,src);
const exact=local('commit-tree',tree,'-p','HEAD','-m','Run tagged tests on exact isolated harness tree');
local('switch','-q','--detach',exact);
assert.equal(local('rev-parse','HEAD^{tree}'),tree);
assert.equal(local('status','--porcelain'),'');
console.log('source',src,'tree',tree,'v1',local('rev-parse','v1'),'v2',local('rev-parse','v2'),clone);
const r=cp.spawnSync(process.execPath,['--test','task-system/tests/test_install_version.js'],{cwd:clone,env,windowsHide:true,encoding:'utf8',timeout:1250000});
console.log(r.stdout,r.stderr);assert.equal(r.status,0);assert.match(r.stdout,/# pass 2/);assert.match(r.stdout,/# skipped 0/);
'@ | node
@'
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict');
const git=(dir,...args)=>cp.execFileSync('git',['-C',dir,...args],{encoding:'utf8'}).trim();
const seen=new Set();
for(let i=1;i<=3;i++){
 const text=fs.readFileSync('private/redesign-logs/check-tagged/tags'+i+'.log','utf8');
 const [,id,tree,one,two,dir]=text.match(/source (\w+) tree (\w+) v1 (\w+) v2 (\w+) ([^\r\n]+)/);
 assert.equal(id,git('private/redesign-build','rev-parse','HEAD'));
 assert.equal(tree,git('private/redesign-build','rev-parse','HEAD:harness'));
 assert.equal(tree,git(dir,'rev-parse','HEAD^{tree}'));
 assert.equal(one,'80dce2ec2450db2c82450fc700991f8af1a349d7');
 assert.equal(two,'e3ccff009e2ffbd38a2bd89365dd2408ac080ec4');
 assert.match(text,/# pass 2/);assert.match(text,/# skipped 0/);
 assert.equal(git(dir,'status','--porcelain'),'');
 assert.deepEqual(fs.readdirSync(path.join(dir,'../home')),[]);
 seen.add(dir);
}
assert.equal(seen.size,3);
for(const client of ['.claude','.codex'])assert.equal(fs.realpathSync(path.join(require('os').homedir(),client,'task-system')),fs.realpathSync('harness/task-system'));
console.log('Tagged roots clean, scratch fallback homes empty',seen.size,'live task-system links still on candidate',2);
'@ | node
$env:Path="C:\Program Files\nodejs;"+$env:Path
node tools/redesign/run-harness-tests.cjs private/redesign-build
$env:Path="C:\Program Files\nodejs;"+$env:Path
node --test "private/redesign-build/harness/optional/tests/*.js"
$env:Path="C:\Program Files\nodejs;"+$env:Path
@'
const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process'),assert=require('assert/strict');
console.log(process.version);
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'tagged-')),repo=path.resolve('private/redesign-build'),home=path.join(dir,'home');
const env={...process.env,HOME:home,USERPROFILE:home,CODEX_HOME:path.join(home,'.codex'),CLAUDE_CONFIG_DIR:path.join(home,'.claude')};
fs.mkdirSync(home);
const git=(...args)=>cp.execFileSync('git',args,{env,windowsHide:true,encoding:'utf8'}).trim();
const clone=path.join(dir,'harness');
git('clone','--quiet','--no-checkout','--config','core.autocrlf=false',path.resolve('harness-history.bundle'),clone);
const local=(...args)=>git('-C',clone,...args);
const src=git('-C',repo,'rev-parse','HEAD'),tree=git('-C',repo,'rev-parse','HEAD:harness');
local('fetch','-q','--no-tags',repo,src);
const exact=local('commit-tree',tree,'-p','HEAD','-m','Run tagged tests on exact isolated harness tree');
local('switch','-q','--detach',exact);
assert.equal(local('rev-parse','HEAD^{tree}'),tree);
assert.equal(local('status','--porcelain'),'');
console.log('source',src,'tree',tree,'v1',local('rev-parse','v1'),'v2',local('rev-parse','v2'),clone);
const r=cp.spawnSync(process.execPath,['--test','--test-reporter=tap','task-system/tests/test_install_version.js'],{cwd:clone,env,windowsHide:true,encoding:'utf8',timeout:1250000});
console.log(r.stdout,r.stderr);assert.equal(r.status,0);assert.match(r.stdout,/# pass 2/);assert.match(r.stdout,/# skipped 0/);
'@ | node
# Initial Node 24 wrapper omitted --test-reporter=tap. Recheck with the same isolation script using tap24- in place of tags. For tags24-1 use one iteration and match the information symbol in the two count lines.
```

Private logs under `private/redesign-logs/check-tagged/`. Times include concurrent checks.

File | Exit | Seconds | SHA-256
---|---:|---:|---
initial-paths.log | 0 | 0 | `4671fdf6ef5e04daa5d4c153037bf8e4758ae7d339d4d49167ab30ba943653a2`
isolation.log | 0 | 1 | `0b949cd935c70088301054d5d3dd5f8101f4edd88644f7997044509a9e587635`
isolation24.log | 0 | 1 | `0b949cd935c70088301054d5d3dd5f8101f4edd88644f7997044509a9e587635`
node24.log | 0 | 151 | `d1090d9d40c1e92c12c61c9b47dbfa6e51f8b48865f90cc3efa1dda688a85158`
optional24.log | 0 | 9 | `6f9d15fc22dc1d58a120313619ddf333db21429999e628390504ad9c64827a73`
tags1.log | 0 | 13 | `e57532574868fb59d6e92f95dd014859ef4ffdc059743de571c6c9280e32cb37`
tags2.log | 0 | 8 | `a8ea67b3aba702d32f81e8f092dd52bedc69a8d0e138b251a0ac5355d708d406`
tags24-1.log | 1 | 8 | `bb9f6ccc46fde4a22640041d8795b386f20f33a0f023a28228e735ea0f9f9653`
tags3.log | 0 | 9 | `ca0ca14b1e3e36d99d4ebe0a50b356faffecfb99b4e70507e9cc454ce2f998dd`
tap24-1.log | 0 | 8 | `0bbf94c96df1ab21267f352beaec3bbcbb4daa7bedd533a479eb74c5b9c4515a`
tap24-2.log | 0 | 8 | `b9927f52e640b1f4ec79aed3728b24f8b38ea60abd2aaa4467c1da5a33e4da10`
tap24-3.log | 0 | 8 | `e3fb9ea9ae11e3dac840b1413385781d9258b962a1423aa96450c54d6b1790e7`

</details>
