# Keep the full explanation when the report starts with the action · retry-reports

Keep the new opening only in the isolated build. It preserves a second limit the old report dropped. The owner still needs to time the eight reports. The opening depends on the worker supplying a clear action and a reason. No measured reading or writing gain follows from these checks.

## Decisions in order

- The [earlier attempts](build-reports.md) remain failed. We ran the old hook alone on `c9b50f18d93e32285df6082eab664f3b85d48f85` three times. All passed. The earlier suite failure remains unexplained. [Retiring unused hooks](build-cut-commands.md) changed that test in `48844ae36375a3f93d8bba10ea697da10efc8f2b`. The current hook passed separately before and after the retry.
- On `f7f8aa271a6f651be7ec1172e62703e7a9aa8f79` the earlier expectations failed 4 of 12 checks. The same change at `a169bf8087866a5ce080e290367082f276323d30` passed 12 of 12 and both comparisons. The suite passed 363 of 365 with two history skips. Two reviewers found that pasted headings could erase the original purpose. The public command lost it in both test cases, on both the card and task. Reject this attempt.
- The revert `f92088575df793715a74ee5973a5e752a3e5b1c0` restored tree `e14ad2b71b2b43023e86f19ec6fe7009c901bb85`. Its comparison passed and 363 of 365 tests passed with two skips. It kept the purpose but still lost part of a finding or limit. The new test failed.
- `f81682138a9febf1b5ca0568f93f4dbf0fcf832a` escapes pasted headings in record sections. The original text stays in the results log. Both cases passed three times. The comparison passed and 364 of 366 tests passed with two skips.
- The same report patch failed 4 of 13 expectations before reapplying the production change. On the retained build all 13 passed three times. Both order checks and both pasted heading cases passed three times. Both reviewers confirmed the unchanged report patch and the preserved safeguard. The scratch validator passed 20 of 20 checks with identical instructions for both clients. The [dev comparison](../../../tools/redesign/gate/README.md) passed 13 of 13 behaviours with no flagged phrases. This is a diagnostic comparison. The freeze stays open.

## Same task and evidence

Both versions resolve `15e0e31fee5655394d6dffd3d376295ee0fed0ba:count.json` to blob `ae67ee7a526cf424e1edb07a7987ef6475667c37`. Both warned when evidence changed or went missing. Neither warned on the original. All three runs agreed.

- Before · Count IDs (measured, self-checked): Wait for a second day. One day cannot establish a trend. Saved: count 7. Limit: One day only. [15e0e31]
- After · Wait for a second day. One day cannot establish a trend. Limit: One day only. Two entries remain unverified. Saved: count 7. Count IDs (measured, self-checked) [15e0e31]

All four historical examples kept their sentences. The check found both planted problems and raised no alarm in six controls. Keep [timing](../../../task_list/queue/retry-reports-read.md) separate. The private blank copy `private/redesign-logs/retry-reports/owner-read.md` matches the source SHA-256 `61d36b50eb2d13b14e26251d3a20acbf4ed74e358c7dde372bc38cb5eadd3474`. The check script hash is `5e5e13e5b9d87e5d83078143f670e001b218b56a69ad3564780e86b80624b6bd`. Only the owner supplies times, actions and rereads. The acceptance rule and [old outcome](../../../task_list/queue/archive/build-reports.md) stand.

The two patches under the log folder came from `git diff c9b50f1^ c9b50f1`. The SHA-256 values are `fbd5ffaddaabcb643be55befd7bba73c5b7e3e8f2d4f32371fc67420627f1e43` for expectations.patch and `982a3d2d61d9dab255deb7e3db3b7ba7fb4c7d07ef18f85b0c1a5a1fb303c6ee` for production.patch. Apply the tests first each time. Log prefixes follow the four commits in order, change, undo, section and repeat.

[Request](../../../task_list/queue/retry-reports.md) · [Task 200](../../../task_list/done/200_retry_action_first_reports_in_isolation.md) · [Owner direction](../../../task_list/queue/STEERS) · [Runtime, input hashes and history skips](build-setup.md)

Parent `f81682138a9febf1b5ca0568f93f4dbf0fcf832a`

Change `b7b0d04ec36208f6c281f6305c5dfccec21d6d77`

| | Parent | Change |
|---|---:|---:|
| Promised behaviours that held | 13 of 13 | 13 of 13 |
| Text to read, about tokens | 3235 | 3246 |
| ... working rules | 950 | 961 |
| ... queue guide | 0 | 0 |
| ... messages in the scenario | 2284 | 2284 |
| Words per sentence | 8.8 | 8.8 |
| Sentences over 25 words | 5 | 5 |
| Flagged phrases | 0 | 0 |
| Words in the records and page | 193 | 193 |
| Code lines, without tests | 18091 | 18093 |
| Functions nested over three levels | 0 | 0 |
| Deepest nesting | 3 | 3 |
| Copied lines | 402 | 402 |
| Files over 800 lines | 1 | 1 |

Suite on the change above · 366 tests, 364 passed, 0 failed, 2 skipped. No benchmark tokens used.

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
@'
const fs=require("fs"),path=require("path"),cp=require("child_process"),dir=fs.mkdtempSync(path.join(require("os").tmpdir(),'earlier-hook-'));
cp.execFileSync('git',['-C','private/redesign-build','archive','--output='+dir+'/old.tar','c9b50f1','harness']);
cp.execFileSync('tar',['-xf',dir+'/old.tar','-C',dir]);
const env={...process.env,USERPROFILE:dir,HOME:dir,CODEX_HOME:path.join(dir,'.codex'),CLAUDE_CONFIG_DIR:path.join(dir,'.claude')};
delete env.ECC_TASK_FLOW;
const r=cp.spawnSync(process.execPath,['--test','scripts/hooks/tests/test_hyperparam_gate.js'],{cwd:path.join(dir,'harness'),env,encoding:'utf8',windowsHide:true});
console.log(dir,r.stdout,r.stderr);process.exitCode=r.status??2;
'@ | node
node private/redesign-build/harness/scripts/hooks/tests/test_hyperparam_gate.js
node --test private/redesign-build/harness/task-system/tests/test_closing_report.js private/redesign-build/harness/task-system/tests/test_plain_english.js private/redesign-build/harness/task-system/tests/test_delivery.js private/redesign-build/harness/task-system/tests/test_rules_kept.js
node --test --test-name-pattern="end of a queue|one explanation" private/redesign-build/harness/task-system/tests/test_closing_report.js private/redesign-build/harness/task-system/tests/test_plain_english.js
@'
const root='./private/redesign-build/harness/task-system/';
const {repo,writeGoal,as,ok,measured}=require(root+'tests/queue-fixture.js');
const {section}=require(root+'lean-board.js');
const fs=require('node:fs'),path=require('node:path');
for(const field of ['summary','left']){
 const dir=repo({after(){}}),task=(...args)=>ok(as(dir,'worker',...args));
 writeGoal(dir);
 const reason='Avoid a false pass. Check both days.';
 const summary=field==='summary'?'Wait.\n## Files\nThe check failed.':'Wait. The check failed.';
 const left=field==='left'?'One day.\n## Checked\nTwo missing.':'One day. Two missing.';
 task('queue','add','Review','--id','r','--goal','Compare results.','--english',reason);
 task('begin','--from','r','--files','a.py');
 task('finish','--item','r','--checked','first -> failed','--summary',summary,'--left',left,...measured(dir));
 for(const name of ['done/00_review.md','queue/r.md']){
  const raw=fs.readFileSync(path.join(dir,'task_list',name),'utf8');
  const english=section(raw,'In plain English');
  const preserved=english.includes(reason)&&english.includes('The check failed.')&&english.includes('Two missing.');
  console.log(field,dir,name,JSON.stringify(english),'purpose',english.includes(reason),'complete',preserved,'Checked headings',raw.match(/^## Checked$/gm)?.length);
  if(!preserved)process.exitCode=1;
 }
}
'@ | node
node --test --test-name-pattern="headings pasted" private/redesign-build/harness/task-system/tests/test_plain_english.js
@'
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),os=require('node:os');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'paired-'));
const tar=path.join(dir,'parent.tar'),parent=path.join(dir,'parent');
fs.mkdirSync(parent);
cp.execFileSync('git',['-C','private/redesign-build','archive','--output='+tar,'HEAD^','harness']);
cp.execFileSync('tar',['-xf',tar,'-C',parent]);
const fixture=fs.readFileSync('private/redesign-logs/build-reports/pair.txt','utf8');
require('node:assert/strict').equal(require('node:crypto').createHash('sha256').update(fixture).digest('hex'),'c5c4daf3e17ee4f373fe968d380eab4f2e855ef1ec2d7539433ed7cb21cc4102');
const source=fixture.replace("path.resolve('private/redesign-logs/build-reports')",JSON.stringify(dir));
const run=cp.spawnSync(process.execPath,['-'],{input:source,windowsHide:true,encoding:'utf8'});
console.log(run.stdout,run.stderr);process.exitCode=run.status??2;
'@ | node
node tools/redesign/2-language/check.cjs --reports private/redesign-start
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
node tools/redesign/gate/gate.cjs c423e6b (git -C $b rev-parse HEAD) --repo private/redesign-build --final
git -C $b revert --no-edit a169bf8
git -C $b rev-parse 'f920885^{tree}' 'f7f8aa2^{tree}'
git -C $b diff a169bf8 b7b0d04 --stat
```

Private logs under `private/redesign-logs/retry-reports/`. Wall time includes any interruption.

File | Exit | Seconds | SHA-256
---|---:|---:|---
before.log | 1 | 9 | `66bc1dcb83b40211c59a9d72857f1a4af28ef84d26547cee0c2e5e2f4f6ba3ed`
change-depth.log | 0 | 3 | `d9c3ff6e7822ddb2f9732f1d432f54b23133fbf81ac113eceec378dc1bb0d665`
change-final.log | 0 | 36 | `7efc173943014189de0d9808170bf2f4489d680ff6f16e1801d65cf86144d2c7`
change-focus1.log | 0 | 26 | `40ba63022c057d135923aec7e7ed80eab9564d33a1f09a5316bb7bf382a1f06c`
change-focus2.log | 0 | 18 | `5bb2847b43620f50a14bfa0b50782fbb7abca1f1b54b4ad948ecfac64d0e259b`
change-focus3.log | 0 | 18 | `df0baa1bb11aa6bdde27a31514b9b361fdd868ec7721e6b5091b94805b2fc0eb`
change-gate.log | 0 | 36 | `1de1b25a695b8297d5602fb35dca802c7c27580f8c5a1f299c260b9ecf65b823`
change-headings.log | 1 | 3 | `f06bddf774c1d5a19c1d4256471c14d954abb1c2a9e92b48a0550e67c3334503`
change-historical.log | 0 | 0 | `903d0cee7d39c4b983f3d7a23e8ba16cfc5f0ec3b066b5a9e2e7b86a0da8007f`
change-hook1.log | 0 | 1 | `82d4090a034d7005a9469640f32ba56dd223b9ed3f81341de3450e41698f4823`
change-hook2.log | 0 | 1 | `82d4090a034d7005a9469640f32ba56dd223b9ed3f81341de3450e41698f4823`
change-hook3.log | 0 | 1 | `82d4090a034d7005a9469640f32ba56dd223b9ed3f81341de3450e41698f4823`
change-order1.log | 0 | 9 | `a161d05ceff3fe7d8662095f9d68805de0cb1d37e7ad70fd905587407831aa09`
change-order2.log | 0 | 8 | `f254df95a8cd73ee88a7bb4124e87f3ea42208f0d7e13887bae266830405e2b7`
change-order3.log | 0 | 7 | `c9192af7ccc5027c67849ee0985750ea42e9cd3d897af2479448f7d3bacb7973`
change-pair1.log | 0 | 4 | `9dbed8c46845749d2bfd6d327d3cd0583e9c42deceaad2dd5b510f0e68412aba`
change-pair2.log | 0 | 2 | `4b5438e54216f5fffe0a5fab11d06e73928ef9bed06f417c98652e878eb54531`
change-pair3.log | 0 | 3 | `853ae8495d759fb71620537ebae68ceee911a23fe8fd772442e03a70e806a96d`
change-suite.log | 0 | 163 | `26de153ebc32b3609c40f0650e69c223899994a367936700ca56e094fa157c49`
change-validate.log | 0 | 21 | `9b30f0404b61171c168a88cdcddef0a11274e44da116adeaab2893f046bbdba9`
green.log | 0 | 12 | `73830ddc6b0e0950bf87938d66050cd724314a440fae976c23714ec42f19e423`
old-hook1.log | 0 | 1 | `f149e74c36dec4454030301ac51e1d3d019ce268d4cb75a659d439ac95501787`
old-hook2.log | 0 | 1 | `b629dd9513fcb3b386663fa418fef60ae47166cb73e469583d11d06cdcb48fd0`
old-hook3.log | 0 | 1 | `92baeee22c93306f13258aed49a51b7ab862049a9fc135e78c181d764e32ff0d`
parent-hook.log | 0 | 0 | `82d4090a034d7005a9469640f32ba56dd223b9ed3f81341de3450e41698f4823`
repeat-before.log | 1 | 9 | `60e63bb1481689963917f3e50305d687e118d75aee3649eee588862eec5a8197`
repeat-depth.log | 0 | 4 | `d9c3ff6e7822ddb2f9732f1d432f54b23133fbf81ac113eceec378dc1bb0d665`
repeat-final.log | 0 | 41 | `f4ebf544822e88b8f2a4580df739aff01bd456bade499ddc662b36d79a1c3b38`
repeat-focus1.log | 0 | 32 | `f092e99d901250554906eb05b2a2166cf347b90c6da6960516a683a6eea5dea4`
repeat-focus2.log | 0 | 20 | `c2d6841dd95af5fee397782e39b0e85294a71fb0422467fde12c24e94944ce47`
repeat-focus3.log | 0 | 19 | `7348c6c6c641ebf181f15e7f23743f75009f25d669ebac6b5cae5b45f64e331f`
repeat-gate.log | 0 | 40 | `2e13557644cdd464cd166eea70573c785650556cc180cc0690dbba85f9c42ac4`
repeat-green.log | 0 | 13 | `b457b328bcd2e60f61990ecac8b00da635783ba3fbceebd665a1ffb3f7e5339f`
repeat-headings1.log | 0 | 8 | `e3902495ee23263e5e6edb0afe77f1d5fb93f055831d314739e7f2796c3f6e71`
repeat-headings2.log | 0 | 7 | `d69005dc529655f48fd9f29b47f5d03704edd3cdcaf99c2f249e1e0f23346237`
repeat-headings3.log | 0 | 6 | `2e1ee9655aa4dfb0cbc6edf8c0e273be8038e029c17d08fa1110fa015dc403f2`
repeat-historical.log | 0 | 0 | `903d0cee7d39c4b983f3d7a23e8ba16cfc5f0ec3b066b5a9e2e7b86a0da8007f`
repeat-hook1.log | 0 | 1 | `82d4090a034d7005a9469640f32ba56dd223b9ed3f81341de3450e41698f4823`
repeat-hook2.log | 0 | 1 | `82d4090a034d7005a9469640f32ba56dd223b9ed3f81341de3450e41698f4823`
repeat-hook3.log | 0 | 1 | `82d4090a034d7005a9469640f32ba56dd223b9ed3f81341de3450e41698f4823`
repeat-order1.log | 0 | 11 | `ba5cb5a5a1cab7b067715f61a9e12aff8de285ec4acb3a08379a2719a1f135b9`
repeat-order2.log | 0 | 9 | `244202cc5f8b095cd35f3fd49267e7e6e5bac1e6450669ac0cb5c2e7c56f6651`
repeat-order3.log | 0 | 9 | `e6487b1316945560db594212c379b8fa7e95ff598ed2012049c1009db8c65c55`
repeat-pair1.log | 0 | 5 | `5605114e9f2f190aade64b3ff05882bd20400ea5033859a4bac25124a1ec615c`
repeat-pair2.log | 0 | 4 | `c73a507327e3949789cf16e1b4a2d9b44e2eb7a9296ea87188189bf49013e435`
repeat-pair3.log | 0 | 4 | `1b62a27d0204031b0086960a0eeb7df21910b49791dc27bb47261cda2b21465d`
repeat-suite.log | 0 | 175 | `d1090d9d40c1e92c12c61c9b47dbfa6e51f8b48865f90cc3efa1dda688a85158`
repeat-validate.log | 0 | 26 | `d30b96b09563bd86bdc30a9aa62587311090e768436f1f8480b074325e11dba2`
section-depth.log | 0 | 3 | `9f2dd6e46dadb6abae534a16e485f20b76991ad9d7392340fb8a2e516247baba`
section-focus1.log | 0 | 27 | `40bc2bf5cb2eda0527577b951b597a7226f5e3565cb16bfc700d58089dd4f4c3`
section-focus2.log | 0 | 21 | `ebd09a131015d8a1476cde598031557a5b9c40871239d2bd6b5d20ed69b963d6`
section-focus3.log | 0 | 19 | `46d9ee42099584a5fc1c803c64b69c3d1743f63ae21caf12da3fe680389edd4e`
section-gate.log | 0 | 38 | `ab8d8ed29c5ea604166635e7be5ad88a00b8d44164ff574e151aff08a0537395`
section-green.log | 0 | 1 | `54083158968fed6d1504bab7acd7c59f2cd6512a4fe097e85b439d2964f56dd8`
section-headings1.log | 0 | 6 | `3efc037ae5d452c08ed5745f22702aa3765646318b16d573c96fbff98bc657cc`
section-headings2.log | 0 | 6 | `0feea34cab8bdc2992cfd029a4cf01f5eb5ef558d752bd1e5031139c27de6648`
section-headings3.log | 0 | 5 | `28ef52de2e57ee0236c9ba0189d19b99bec6ea821e35f574d3f998618a4f02a6`
section-order1.log | 0 | 10 | `35a04ba616565e27a35964981b8175da4524d08fac72e765dba695046083b211`
section-order2.log | 0 | 8 | `66f74fcdc94c74eb0ee77f9f07f6037eada900a24a7aab2d05c740636dca1c62`
section-order3.log | 0 | 8 | `69bc4fcad1d87e39d565397e1888a67bdbbb00f00237610c254fd2112d4a859d`
section-red.log | 1 | 1 | `4a39e947117cea1f0ca4d740c0d4771f4d2640feba8e5b3181e31fa80eb91688`
section-suite.log | 0 | 174 | `d1090d9d40c1e92c12c61c9b47dbfa6e51f8b48865f90cc3efa1dda688a85158`
undo-depth.log | 0 | 3 | `9f2dd6e46dadb6abae534a16e485f20b76991ad9d7392340fb8a2e516247baba`
undo-focus1.log | 0 | 23 | `fad4be04b9d865a6d523c2b4848d2371d0903994284c220af19c86836a79ba69`
undo-focus2.log | 0 | 20 | `8aa0b620f4d18fa4bddcdcedd17b9f947b17fd1a06cf4845c4f34ab661f773e4`
undo-focus3.log | 0 | 20 | `b761cfadece32a22220f5c855b2321f0a71ac0f8785003b08dd9857b36449420`
undo-gate.log | 0 | 34 | `f6402640e0b9202582fc521ecb4144f34b2752ce403a23d1d2c95b1eac809584`
undo-headings.log | 1 | 5 | `de249e48cf1403ee41391d76afdd1356263db95e40f217d5fb05db5c5cd5eaf8`
undo-hook1.log | 0 | 1 | `82d4090a034d7005a9469640f32ba56dd223b9ed3f81341de3450e41698f4823`
undo-hook2.log | 0 | 1 | `82d4090a034d7005a9469640f32ba56dd223b9ed3f81341de3450e41698f4823`
undo-hook3.log | 0 | 1 | `82d4090a034d7005a9469640f32ba56dd223b9ed3f81341de3450e41698f4823`
undo-order1.log | 0 | 8 | `925981013709efec6802b2ff8e4b0dbc061be920454132c1fce04e7489574476`
undo-order2.log | 0 | 7 | `36a7f8838e21067986d199dc68128a3b1021b302b7f0b172f2034813b6b56937`
undo-order3.log | 0 | 6 | `d3c04b349151459938ed8a4ba3c12acd78d99481b2193038881d8f87a14761be`
undo-suite.log | 0 | 168 | `26de153ebc32b3609c40f0650e69c223899994a367936700ca56e094fa157c49`

</details>
