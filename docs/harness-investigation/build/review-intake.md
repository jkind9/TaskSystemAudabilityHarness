# Parallel review of the isolated redesign

Keep dev as the reference. Do not deploy the reviewed build. Correct the stale help first. The [original rules](../../../tools/redesign/gate/rules.json) and all owner holds still apply. This item accepts the review record only.

The owner supplied a parallel review on 26 December. We checked its claims on the exact private build `8c2176d19c28802e7aaacd83799a7cf2aad12adc`. The [queue instructions](../../../task_list/queue/STEERS) and [work order](../../../task_list/SESSION.md) record the response. Changes to the live checkout, moving boards, spending, pushing and merging remain outside this work.

## Reproduction

| Claim | Finding and evidence |
|---|---|
| Tests and logs | The [previous Node 22 suite](build-lists.md) passed 361 of 363. The new Node 24.13.1 run matched. Optional tools passed 28 of 28. Combined, 389 passed, none failed and two skipped. All 608 log hashes matched 14 committed reports and their ledger entries. This checks file identity. It cannot certify the underlying findings. |
| Skipped tests | Both passed on the exact harness tree `89d56e4c2ac9b6dcff582ef9e13df65bf7db2054` in a clone of the local history bundle. Check the retained version again after the fixes. |
| Previous tests | Reproduced 112 failures, 301 passes and 2 skips when substituting the starting suite. Examples include the retired move command, web rules and the former size block. The runner truncates failure output. The count cannot establish that every failure is intentional. |
| Final check | Confirmed STOP. The new build passed 13 of 13 behaviours. Dev passed 12. The phrase count rose from zero to one. Queue help line 682 and the harness README still permit an inconclusive result in their wording. The code excludes it. Check the cause by changing only that rule and rerunning the comparison. |
| Reading estimate | Confirmed 5,952 for dev, [4,530 at the start](build-setup.md) and 3,171 here. Of the 2,781 estimated tokens saved, 1,422 preceded this work. The rest is 1,359. This is a character count from a scripted run. |
| Code count | Confirmed 28,366 to 18,056 routine production lines. Add 2,401 in 15 optional files for 20,457 lines. The inclusive reduction is 27.9%. Neither measure counts the tests. |
| Losses | Verified the [inventory](review-inventory.md) from both earlier trees. The [800-line warning](build-warnings.md) replaced a block. Copies involving production code still block. The owner will review the inventory before deciding. |
| Installation | The main README named a missing validator twice. The program moved to `optional/validate.cjs`. In separate scratch homes, both dev and the older trial upgraded. Removal restored all 18 top-level entries examined per home. Neither upgrade cleared the stale style. Both retained 316 overrides and a link to the previous approval rules. Preserve personal choices. Do not retire the earlier folder or automatically activate older rules. |
| This PC | The live task-system junction targets candidate. The last committed harness change was `1ab06c4`. Its archived code passed 10 of 13. Local files differ. A switch to dev requires separate approval. |
| Writing | The writing section matched the starting build byte for byte after line ending normalisation. Dev's example and named style are absent. Both [earlier attempts](build-reports.md) failed and were reverted before the review. The proposed instruction was absent. No attributable savings or measured writing gains. |
| Sources | An independent reader checked five studies and four guidance sources in the [research note](../redesign/plain-english-review.md). We corrected the trial denominator, the SEC page and the human comparison in `3f7f11e`. The [trial methods](https://www.researchgate.net/publication/263931197_A_summary_to_communicate_evidence_from_systematic_reviews_to_the_public_improved_understanding_and_accessibility_of_information_A_randomized_controlled_trial) average accuracy across five questions. No study tested this harness. |
| Queue | The standard hold test used a flag unavailable in the older trial. A separate public CLI fixture confirmed that trial offered and claimed B after A was inconclusive. The [redesign result](build-hold.md) blocks it. A false measured label can still pass. |
| Review automation | [The script](../../../tools/redesign/7-flows/check.cjs) supplies agreed actions and removes duplicates. Routing checks typed labels. It cannot prove which model ran. The loader had [external checks](build-lists.md) only. Its command was absent from help. Keep panel automation for an approved project after adoption. |

## What remains

- The owner authorised a separate report retry. Keep the original failed task and timing dependency intact. The new timed read requires a successful retry and the owner's own results. Require [all review checks](../../../task_list/queue/review-ready.md) before resolving the obsolete wait.
- The first PC must replay 85 records. Require 74 preserved links, 5 corrected and 6 uncited. The files are absent here. No evidence of a model benchmark on this build was available. Accuracy and actual spend are unknown.
- Follow the [comparison protocol](../../../tools/redesign/gate/README.md). Require the paired 95% lower bound above −0.3 on 32 tasks run twice per build. Require at least 10% fewer tokens and the 5% sign test. Allow a drop of at most five percentage points across eight coding problems. Check generated code quality too. Account for all 128 analysis runs and verify candidate citations before asking for seven of eight blind preferences.
- The estimate is 102 million tokens. Both launch thresholds, 60 million and 55 million, plus in-flight use need explicit approval. The estimate is not a cap. Rehearse on a copy only after adoption and approval. Installation in a separate folder needs further permission.

[Request](../../../task_list/queue/review-intake.md) · [Task 195](../../../task_list/done/195_validate_the_parallel_review_of_the_isolated_build.md) · [Runtime and input hashes](build-setup.md)

Retained commit 8c2176d19c28802e7aaacd83799a7cf2aad12adc. No benchmark tokens used.

<details>
<summary>Reproduction and private logs</summary>

```powershell
$b='private/redesign-build'
$s='private/redesign-start'
# finalCheck
node tools/redesign/gate/gate.cjs c423e6b (git -C $b rev-parse HEAD) --repo private/redesign-build --final
# trialCheck
node tools/redesign/gate/gate.cjs c423e6b 1ab06c4 --repo private/redesign-build --final
# boardAudit
@'
const fs=require('node:fs'),cp=require('node:child_process'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const git=(...args)=>cp.execFileSync('git',args,{maxBuffer:32*1024*1024}),sha=data=>crypto.createHash('sha256').update(data).digest('hex');
const rows=git('show','HEAD:task_list/results.jsonl').toString().trim().split('\n').map(l=>JSON.parse(l)).filter(r=>Number(r.task)>=180&&Number(r.task)<=194&&r.item.startsWith('build-'));
let count=0;
for (const {item,task,result,verdict} of rows){
 const report=git('show','HEAD:'+result.path);
 assert.equal(sha(report),result.sha256,item);
 assert.equal(git('rev-parse','HEAD:'+result.path).toString().trim(),result.blob,item);
 const state=git('show','HEAD:task_list/queue/'+item+'.md').toString();
 assert(state.includes('verdict: '+verdict),item);
 const files=fs.readdirSync('private/redesign-logs/'+item).filter(n=>n.endsWith('.log'));
 const missing=files.filter(name=>!report.includes(sha(fs.readFileSync('private/redesign-logs/'+item+'/'+name))));
 console.log(task,item,verdict,files.length,'logs',missing.length?'unmatched: '+missing.join(', '):'hashes OK');
 count+=files.length-missing.length;
}
console.log(rows.length,'committed reports,',count,'matched log hashes');
'@ | node
# tagged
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
# inventoryCmd
@'
const fs=require("node:fs"), cp=require("node:child_process"), assert=require('node:assert/strict');
const git=(...a)=>cp.execFileSync('git',['-C','private/redesign-build',...a],{encoding:'utf8'}).trim();
const names=(ref,dir)=>git('ls-tree','--name-only',ref+':harness/'+dir).split('\n');
const set={};
for(const ref of ['c423e6b','1c82b25','8c2176d']){
 const dirs=git('ls-tree','--name-only',ref+':harness').split('\n');
 for(const dir of ['skills','agents','commands','output-styles']){
 const files=dirs.includes(dir)?names(ref,dir):[];
 console.log(ref,dir,files.length);
 if(ref==='c423e6b')set[dir]=files;
 if(ref==='1c82b25')assert.deepEqual(files,set[dir]);
 }
 const doc=git('show',ref+':harness/core/AGENTS.md');
 console.log('Writing',require('node:crypto').createHash('sha256').update(doc.slice(doc.indexOf('## Writing'))).digest('hex'));
}
const namesOpt=git('ls-tree','-r','--name-only','8c2176d:harness/optional').split('\n').filter(f=>/\.(c?js|py)$/.test(f)&&!/(^|\/)tests?\/|(^|\/)test_|\.test\./.test(f));
const lines=namesOpt.map(f=>cp.execFileSync('git',['-C','private/redesign-build','show','8c2176d:harness/optional/'+f],{encoding:'utf8'}).split('\n').filter((l,i,all)=>i<all.length-1||l.length>0).length);
console.log('optional',namesOpt.length,lines.reduce((a,b)=>a+b,0));
console.log(JSON.stringify(set));console.log("End");console.log("OK");
'@ | node
# nativeOpt
$env:Path="C:\Program Files\nodejs;"+$env:Path
node --test "private/redesign-build/harness/optional/tests/*.js"
# oldSuite
@'
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const scratch=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'older-suite-')),home=path.join(scratch,'home');
const env={...process.env,USERPROFILE:home,HOME:home,CODEX_HOME:path.join(home,'.codex'),CLAUDE_CONFIG_DIR:path.join(home,'.claude')};
fs.mkdirSync(home);
const unpack=(rev,files=[])=>{
 const dir=path.join(scratch,rev),tar=dir+'.tar';
 fs.mkdirSync(dir);
 cp.execFileSync('git',['-C','private/redesign-build','archive','--output='+tar,rev+':harness',...files]);
 cp.execFileSync('tar',['-xf',tar,'-C',dir]);
 return dir;
};
const tests=['task-system/tests','scripts/hooks/tests'],base=unpack('1c82b25',tests),candidate=unpack('8c2176d'),target=path.join(scratch,'harness');
fs.cpSync(candidate,target,{recursive:true,filter:src=>!tests.includes(path.relative(candidate,src).replaceAll('\\','/'))});
fs.cpSync(base,target,{recursive:true});
console.log(process.version,scratch,tests.map(name=>fs.readdirSync(path.join(target,name)).length));
const run=cp.spawnSync(process.execPath,['tools/redesign/run-harness-tests.cjs',scratch],{env,encoding:'utf8',windowsHide:true,maxBuffer:32000000});
console.log(run.stdout,run.stderr);process.exitCode=run.status??2;
'@ | node
# liveHold
@'
const fs=require('fs'),cp=require('child_process'),path=require('path'),tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'trial-hold-'));
cp.execFileSync('git',['archive','--output='+tmp+'/trial.tar','1ab06c4','harness']);
cp.execFileSync('tar',['-xf',tmp+'/trial.tar','-C',tmp]);
const r=cp.spawnSync(process.execPath,['tools/redesign/6-changing-queue/check.cjs',tmp],{encoding:'utf8'});
console.log(tmp,r.stdout,r.stderr);process.exitCode=r.status;
'@ | node
# realHold
@'
const fs=require('fs'),cp=require('child_process'),path=require('path'),tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'trial-hold-'));
cp.execFileSync('git',['archive','--output='+tmp+'/trial.tar','1ab06c4','harness']);
cp.execFileSync('tar',['-xf',tmp+'/trial.tar','-C',tmp]);
const q=require(path.join(tmp,'harness/task-system/tests/queue-fixture.js'));
const root=q.repo({after(){}});q.writeGoal(root);
const run=(...args)=>q.ok(q.as(root,'reviewer',...args));
run('queue','add','Count','--id','A');
run('queue','add','Use count','--id','B','--waits-on','A:result');
run('begin','--from','A','--files','count.json');
fs.writeFileSync(path.join(root,'count.json'),'{"claimed":3,"repeat":9}');
run('finish','--item','A','--checked','count -> disagreement','--verdict','inconclusive','--summary','Counts disagree','--result','count.json','--commit','record disagreement');
console.log(root,run('next','B').slice(0,120));
console.log(run('begin','--from','B','--files','result.json').slice(0,190));
'@ | node
# twoRoots
@'
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict');
const base=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'two-roots-'));
console.log('Scratch',base);
let failed=0;
for(const ref of ['c423e6b','1ab06c4']){
 const root=path.join(base,ref),home=path.join(root,'home');
 const env={...process.env,HOME:home,USERPROFILE:home,CLAUDE_CONFIG_DIR:path.join(home,'.claude'),CODEX_HOME:path.join(home,'.codex')};
 const file=p=>path.join(home,p);
 const read=p=>fs.readFileSync(file(p),'utf8');
 const settings=()=>JSON.parse(read('.claude/settings.json'));
 fs.mkdirSync(file('.claude'),{recursive:true});fs.mkdirSync(file('.codex'));
 fs.writeFileSync(file('.claude/settings.json'),'{"ownerSetting":true}');
 const deploy=(rev,tool='install')=>{
  const dest=path.join(root,rev),archive=dest+'.tar';
  if(!fs.existsSync(dest)){
   fs.mkdirSync(dest);
   cp.execFileSync('git',['-C','private/redesign-build','archive','--output='+archive,rev+':harness']);
   cp.execFileSync('tar',['-xf',archive,'-C',dest]);
  }
  const r=cp.spawnSync(process.execPath,['tools/'+tool+'.cjs'],{env,cwd:dest,encoding:'utf8',windowsHide:true});
  assert.equal(r.status,0,r.stderr);
 };
 const capture=()=>Object.fromEntries(['.claude','.codex','.agents'].flatMap(dir=>fs.readdirSync(file(dir)).filter(n=>n!=='harness-backups').map(n=>{
  const key=dir+'/'+n,p=file(key),stat=fs.lstatSync(p);
  return [key,stat.isSymbolicLink()?fs.readlinkSync(p):stat.isFile()?require('crypto').createHash('sha256').update(fs.readFileSync(p)).digest('hex'):'folder'];
 })));
 deploy(ref);
 const before=capture();assert.equal(settings().outputStyle,'plain-language');
 deploy('HEAD');
 const s=settings(),missing=s.outputStyle==='plain-language'&&!fs.existsSync(file('.claude/output-styles/plain-language.md'));
 console.log(ref,'managed style unresolved',missing,'settings retained',s.ownerSetting,'prior rule link',Boolean(fs.lstatSync(file('.codex/rules'),{throwIfNoEntry:false})?.isSymbolicLink()),'overrides',Object.keys(s.skillOverrides||{}).length);
 if(missing)failed++;
 assert.equal(s.ownerSetting,true);
 deploy('HEAD');
 assert.equal(settings().outputStyle,s.outputStyle);
 deploy('HEAD','uninstall');
 const after=capture();
 console.log('Differences',Object.keys({...before,...after}).filter(k=>before[k]!==after[k]));
 assert.deepEqual(after,before);
 console.log('Restored',Object.keys(before).length,'top-level entries for',ref);
}
console.log('Missing active styles',failed);
assert.equal(failed,0);
'@ | node
# nativeSuite
$env:Path="C:\Program Files\nodejs;"+$env:Path
node tools/redesign/run-harness-tests.cjs private/redesign-build
```

Private logs under `private/redesign-logs/review-intake/`. Times include concurrent checks.

File | Exit | Seconds | SHA-256
---|---:|---:|---
dev-final.log | 1 | 28 | `73a394254d218d2255710bef016f81663d2d1d89d506f1cb8207ec9a309e6403`
inventory.log | 0 | 2 | `ec3c56c8b71143a24fb84989ecff916875238e1f21cd914d750777d5df29a052`
ledger.log | 0 | 3 | `b2e357d9445d5bd08ffd50c1afde3a09b4c83f1d3d653ffb1ba6985adcdccc80`
live-claim.log | 0 | 8 | `1e0b0608760941420c2ed6b2483fb04ba6efa5dfa5201f8c720af6b47bb8f066`
live-hold.log | 1 | 2 | `f80172860eb8d7fc7b897be547cbe7f91f5b6be31ebd2cb592af71d9649fb526`
node24.log | 0 | 160 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
optional24.log | 0 | 9 | `90e7fcf6d81b33284a99041215c4248d1b6b28f40aa5bba19693040ce778e65d`
start-tests.log | 1 | 156 | `66391d58c3faf15de2e652048d65deb62103d0c2a9fb0b7da35d4dc2174ca1fd`
tagged.log | 0 | 10 | `826cd8d0f7134318003e5c57f82b3f9833cf0b4397c91b0538eaa047546236ef`
trial.log | 1 | 28 | `8295c99e2f605ca30b76745c1835e09308c93e241f4b1be617303e0f6ac5ecc4`
two-roots.log | 1 | 7 | `0f6ecb3d403bf53e0730ef61c7cfc814d95f7bf6f4e06ff6f5e456e2bf7ef940`

</details>
