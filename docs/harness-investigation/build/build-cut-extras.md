# Move optional tools out of routine work · build-cut-extras

Keep the moves in the private build. The routine checks still block production copies. Optional tools now handle the slower or specialised reports. Moving a file outside the measured folders reduces the routine count. Routine lines fell from 28,770 to 26,366. Git counted 1,039 insertions and 958 deletions overall. The text estimate fell from 3,432 tokens to 3,313.

Each row compares with the previous commit, starting at `9ef56f6bc7d9044908d90ab643cc403fb35be5b1`. The routine counts include two history skips each. The optional counts are passes per run in three runs. Every step held 12/13 behaviours. Unclear results can still release dependent work.

Change | Commit | Routine passed | Optional passed
---|---|---:|---:
Diagram | `e3a85f2bf8e31beed9642d064106cbcdfc7ad2ee` | 449/451 | 3/3
Usage totals | `77f1ff05833f3022257d706d870e059dc3975c66` | 441/443 | 11/11
Project scan failed | `e0590548bb32399b35ffcdb4fbdd69ee3500ad05` | 434/437 | 17/17
Revert | `3ce483f61256e39fa849ea70c4cf2a48f57d3f01` | 441/443 | 11/11
Project scan retry | `19e03a46297e834b9fc23a5c0d4452a43000b26f` | 435/437 | 18/18
Worktree plans | `7c5b8cc2e4c52fa6249068a8c4f753d62f819d0a` | 434/436 | 19/19
Prose | `b344025bb1333b0d85a2325dc78b7b3ba8dbbfba` | 431/433 | 23/23
Unused code | `1d1740b595c0edf973e426ff318ad610e0bb80c2` | 429/431 | 27/27
Release warning test | `8a785082b4559ab1396aeb9c3248dbe27bf8d914` | 429/431 | 27/27
Release tools | `7e1e72e86d1f107f81ada4d06dc7385e86a5cddc` | 428/430 | 28/28

The initial project check counted missing data as zero. The first move missed a test for 12 repeated lines. The revert restored tree `e3c29b6b1f882dfe85f7c67c1e6ae1e86c2c132d`. Its gate stopped against the failed change because one long sentence and one deep function returned. It passed against the retained tree. All other gates passed. The retry checks both the optional count and the routine decision on a one-line edit.

The 24 transferred tests cover diagrams (3), totals (8), structure (6), worktrees (1), prose (3), unused code (2) and client hashes (1). Four more cover the repeated lines, prose command and unused-code command. Missing analysis remains visible. A dry run checked the planner. Task receipts stay in the routine path.

The old release check expected refusal at 802 lines. [Step 3](../../../PROJECT_PLAN.md#build-order) requires a warning. Both clients had to warn and allow that edit. Before and after moving the release tools, 20/20 offline checks passed three times. Recovery kept concurrent edits. The dispatcher and renderer still need it. Native and paid probes had syntax checks only. The benchmark and its test already sit outside the harness in `follow-up/fyld-queue`. No benchmark ran.

All 30 disposable upgrades checked both clients. Removal restored 7/7 personal files each time. See the [catalogue limits](build-cut-catalogue.md). The upgrade script has SHA-256 `971da2c13d6d22fe63a776cdee20d27d5b9b663cfb5ab07670835a8df45579f4`. The comparison below covers the last pair.

[Request](../../../task_list/queue/build-cut-extras.md) · [Task 189](../../../task_list/done/189_step_4_move_optional_tools_out_of_routine_use.md) · [Owner direction](../../../task_list/queue/STEERS) · [Runtime, input hashes and history skips](build-setup.md)

Parent `8a785082b4559ab1396aeb9c3248dbe27bf8d914`

Change `7e1e72e86d1f107f81ada4d06dc7385e86a5cddc`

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
| Code lines, without tests | 26738 | 26366 |
| Functions nested over three levels | 41 | 39 |
| Deepest nesting | 7 | 7 |
| Copied lines | 919 | 919 |
| Files over 800 lines | 2 | 2 |

Suite on the change above · 430 tests, 428 passed, 0 failed, 2 skipped. No benchmark tokens used.

<details>
<summary>Commands and private evidence</summary>

```powershell
$b='private/redesign-build'
node tools/redesign/gate/gate.cjs (git -C $b rev-parse HEAD^) (git -C $b rev-parse HEAD) --repo private/redesign-build
node tools/redesign/run-harness-tests.cjs private/redesign-build
node --test private/redesign-build/harness/task-system/tests/test_queue_flow.js
node --test private/redesign-build/harness/optional/tests/test_queue_flow.js
node --test private/redesign-build/harness/task-system/tests/test_report.js private/redesign-build/harness/task-system/tests/test_usage_totals.js
node --test private/redesign-build/harness/task-system/tests/test_structure.js private/redesign-build/harness/optional/tests/test_report.js
node --test --test-name-pattern="a queue item keeps|finish records the check|repo structure|duplicate block|compared with" private/redesign-build/harness/task-system/tests/test_lean_flow.js
node --test --test-name-pattern="matching window" private/redesign-build/harness/task-system/tests/test_live_queue_regressions.js
if ((git -C $b rev-parse 'HEAD^{tree}') -ne 'e3c29b6b1f882dfe85f7c67c1e6ae1e86c2c132d'){throw 'Tree mismatch'}
git -C $b diff --exit-code 77f1ff05833f3022257d706d870e059dc3975c66 HEAD
node tools/redesign/gate/gate.cjs 77f1ff05833f3022257d706d870e059dc3975c66 (git -C $b rev-parse HEAD) --repo private/redesign-build
node private/redesign-build/harness/scripts/hooks/tests/test_worktree_fleet.js
node private/redesign-build/harness/optional/tests/test_worktree_fleet.js
node --test --test-name-pattern="prose:" private/redesign-build/harness/task-system/tests/test_lean_checks.js
node --test --test-name-pattern="dead code" private/redesign-build/harness/task-system/tests/test_lean_checks.js
node --test "private/redesign-build/harness/optional/tests/*.js"
Get-Content private/redesign-logs/build-cut-catalogue/styles.txt | Select-Object -Skip 1 | Select-Object -SkipLast 1 | node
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
git -C $b ls-files 'harness/*bench*' '*benchmark*.cjs'
```

Private logs under `private/redesign-logs/build-cut-extras/`. Wall time includes any interruption.

File | Exit | Seconds | SHA-256
---|---:|---:|---
dead-before.log | 0 | 0 | `e84636ba248daf1475e997e4d5a2f77138652d6aafb990a3a88dfda711d0b9ab`
dead-check.log | 0 | 5 | `835d0285f74308a4a1a6141931b3c4b92035148b058f93700436a4a4eefc27a7`
dead-direct1.log | 0 | 9 | `1ef4afb0dc4f0925265ecb3322fb68e3790b01fd7805f6d7ec091be340206265`
dead-direct2.log | 0 | 7 | `68519ecaeff0c86b13155fe0199261fa643a9cd099654f97c1bace9c941366f3`
dead-direct3.log | 0 | 7 | `725c75858fbc1cd6a2768bd42ffbc058c14a4592cd2e099c4c0932e8cff639ee`
dead-gate.log | 0 | 30 | `4c2ff48f63f7900c309f6d838d145273551603a2f67934b74b86adc8597a4087`
dead-suite.log | 0 | 137 | `d1d2aec21d2828c06482f1fec9d559f233790044e93ed3cebb99ec3d65ee6765`
dead-upgrade1.log | 0 | 5 | `e511bf2ec174ffddcefddbbe3f65e60856964df9d710aead8ddc193836e9b377`
dead-upgrade2.log | 0 | 3 | `0b3dd5da37180e9140b5b25e37d9fc7185fe9d22d3ebce41d946cb94802fb310`
dead-upgrade3.log | 0 | 3 | `028439a546cd2e6409570733f5fc442a213211deb1556733004c5101a2164319`
diagram-before.log | 0 | 2 | `4ae99ecd567743bbc8cc5dc9d8c23df7afbb95dca965470d0b261e94f1c1b99d`
diagram-check.log | 0 | 7 | `1b1884f40403714cf7fceb44a6ecb8648d1439dba97d0783ba311d9a6a80b90d`
diagram-direct1.log | 0 | 6 | `846f006e15626c967087df9da5c3d7274d5e566254f1c1308eb72d1c83ddb44d`
diagram-direct2.log | 0 | 3 | `fa4f9401a5352472e2dd7ea97d7bebe9ffd5b77cc3d51fdb3e7b15251eaac007`
diagram-direct3.log | 0 | 3 | `8827a462ef075f86f328d7bf642ea4ef7cb4500d3e1f2cbfdcaf4fd48cc3147a`
diagram-gate.log | 0 | 72 | `08a5f41eac6ddebb7c636b9e0386d0cfc66aaee9c2edf920ec5feddd79dbcec7`
diagram-suite.log | 0 | 208 | `b9bab7f27d9960dab0163f6d51ef5e5c8930aaf359356673f998e8f30cfa7a6c`
diagram-upgrade1.log | 0 | 4 | `23db3183ce958333dacfc693fdf6f817fc32d352a50fab5cdbfaf59f1c33b0aa`
diagram-upgrade2.log | 0 | 3 | `f4157f3837272648c850aaba48f7d405693566178def358f956c3e69edd3ee4d`
diagram-upgrade3.log | 0 | 3 | `db1ea5cfa51e3b8f1c163ad59deaab44f148da0666d1d7c770054f0595bb02d6`
project-before.log | 1 | 1 | `06ea40136ed6a07c1b356759a07e84f32ab93cd5d2b37324601ee311969ba8cb`
project-check.log | 0 | 4 | `efe62b48ff07720136d45bebd3052a4dcc2629231bf34180764accec300f0302`
project-direct.log | 0 | 5 | `202035e94c1f680792b4e0d38d4e5a6af0a7a47f9e66380a9b861f361cfae302`
project-direct1.log | 0 | 6 | `1e9a5531ba87805ec7108ef522efa193ab877619e9dc1d0fb6b20f9c3f7bef92`
project-direct2.log | 0 | 6 | `bdb2bd01302fdbadc453dd288a84b7af82a19d8bee00bc4da67dfd907a35e542`
project-direct3.log | 0 | 6 | `5e6c8d9dd0866d190a7962e0d696d124d33f56b4e1ecf433ec168059275d8fdc`
project-flow.log | 0 | 4 | `fc40043acf76beef0c46fa7ddc80776fc14098c5f78b09e1b35bd2f3943ed18d`
project-gate.log | 0 | 26 | `1f81d54c8b03696a2e1d8ce4c8c0c83fb093811240160aff85d785f7b7787654`
project-retained.log | 0 | 27 | `aa1779162bba8b321d496e3ac970e5cc54f00f39c4fc3a1e576595b78b2f2d54`
project-retry-check.log | 0 | 5 | `035eb85d565ed2d3b6af541d3998d4165ab968998eb445548499e2579beaa3e2`
project-retry-direct1.log | 0 | 7 | `1e16cb501321cee53e5fcccd770d37d483fb7a1cd96e23c8e03900fb25512748`
project-retry-direct2.log | 0 | 7 | `18e3fb5f325b1d5ef65a8fb04974cd1a5bcf8ce66eb83c3d446f0f115d312dbd`
project-retry-direct3.log | 0 | 7 | `07522c76fb6312cd398441a53c44eb1dcfdb41b0af5ea378d41890e2f6eb6855`
project-retry-duplicate.log | 0 | 2 | `982a27ae7ba866c6bc7b44cca33cce47d29c9e198e325f9321fb80a5fcc506bf`
project-retry-gate.log | 0 | 27 | `e819aee0bb668f02cf1ff2955dafdfcdc9c0849dfe1e7c8b589faf27559ecc8c`
project-retry-match.log | 0 | 1 | `5c32d8a45de2ad2148d4ba1c225fb6439a56551a5d23972a4c6f79c98efecbcb`
project-retry-suite.log | 0 | 139 | `3a2d1f9d86cf0463ccb3d210ff7e21549c4c55238748f58ac1aceb7419183436`
project-retry-upgrade1.log | 0 | 4 | `b5397524792fb54dbfd97eec0b3f7f4935b87bac99aa57eef1e3d11c71ada6d9`
project-retry-upgrade2.log | 0 | 3 | `216289a3c6916ab5e39e9d179c6f5f106be45a82784ee316a7da5908a1e2548a`
project-retry-upgrade3.log | 0 | 3 | `402acde11553b8acb1fbb1918f373826cfda960ccf732c7d957bef523885d6d0`
project-revert-direct1.log | 0 | 7 | `f4784fbea600a14721b8592383a7d1c3dcbb6020de9e5836ed4ef5ee5e4dd034`
project-revert-direct2.log | 0 | 7 | `2277a05f9953e50fe5a87ba005c1296eb34303f2df767f5a66efc63b0993b963`
project-revert-direct3.log | 0 | 7 | `c2f812cb04c3862759048682f24e87cfbc6c703d1e868d08565db2be644d2b7d`
project-revert-gate.log | 1 | 27 | `d0ba86337a99dbcb6d76e12d8490505dc9e7b269f9ff9424c336c9bde299a158`
project-revert-match.log | 0 | 2 | `316ebba9b0978d13fbee6ccad307edbaa4af59a636eca16ff27244478e4241ef`
project-revert-suite.log | 0 | 139 | `ba058ae9fec83ddc8eaf3a934d2523e961728e4dac19533ec7adfdf50d8a8465`
project-revert-upgrade1.log | 0 | 4 | `1c04b6e453e73be48c5d581b42f282b727c8b32e84883eacaab726afea7eca4e`
project-revert-upgrade2.log | 0 | 3 | `578545d02b521bbfbe281cf0611dcd8b4a7065f8f2bc1cd404917ef63dfb23fe`
project-revert-upgrade3.log | 0 | 3 | `011c0e209421f8bc407a9318548bb47d9406fe0db70e12a7b542c709bb0568cb`
project-revert.log | 0 | 0 | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`
project-suite.log | 1 | 125 | `3b29489fe7c23495abd26860f144227f4f3c275a1deb2d0908474202b27bc941`
project-upgrade1.log | 0 | 4 | `084dd08f31a5c5d917d2a72743a0b3c7e70858e42bf1dcf5b545ad0504bfbe1b`
project-upgrade2.log | 0 | 3 | `7750bc93189d3bc011922910c3b90b732c5fd91a6022b105e7969b21489e96e5`
project-upgrade3.log | 0 | 3 | `76ef81ee61e5faf81a3fc518582077bd828b5138062c43de360b12629a4a023e`
prose-before.log | 0 | 0 | `8d55f75e6340bfea6d268f288fcfae29535b354269a02ac5024d090be9741a19`
prose-check.log | 0 | 4 | `0072f7cb1aeceacbfafb13aced0fe792f329f381f7ec82ebd5fcaf836131648f`
prose-direct1.log | 0 | 6 | `bd07708e22d57544004c854aba672bc02662230b01d3934b5a850ad316adb261`
prose-direct2.log | 0 | 6 | `eb844598d27e3f2eedeed8cd9557648d1f2c6b16106dd728a1173d351025dc91`
prose-direct3.log | 0 | 6 | `16391816a609fe224e0b694446a4eafbce588cfbbd097aeccb6c4b98cf0d8216`
prose-gate.log | 0 | 26 | `a4993e384f427e1367716d5d8c4a8ad9265dd88e5e958e7b54ff676b9751eca6`
prose-suite.log | 0 | 122 | `f4baefb827aebe9a6a7c9f5f193d09af335f1ae653ae506f64b55c3751201d04`
prose-upgrade1.log | 0 | 4 | `516ef1813319809b603958956bd4afb1a707ba38206181ba57db55707accf7cc`
prose-upgrade2.log | 0 | 3 | `76551802ac5363136a1c04dd2e179b09c4b1c1c29d63f933fa4b9f282da3afa3`
prose-upgrade3.log | 0 | 3 | `2b9775a5d8966cf9c35c3729c84f2f77476e602058cd7a9b41497cc088bf4817`
release-before.log | 1 | 7 | `1c5b057533ff26f7ec8005475b0b384d23f451eb6fda5deb11a7762aaefa1188`
release-direct1.log | 0 | 8 | `3054208741168b5d76f446915338846c6cfaaa8e2ad9640d89e27e52807ad723`
release-direct2.log | 0 | 8 | `bd6290ec53ab0711680f88dd135f92c2fe482f132c570c741e43ffcf6be80ddb`
release-direct3.log | 0 | 7 | `82af1cf899a2193ecd05116a9258799625e4f03ffdfd421619bae3dd4e9181c4`
release-gate.log | 0 | 30 | `e163437c23e20132adbf9d1934ec1c2a46aacdf5e488045b77d58366ac5c71ad`
release-suite.log | 0 | 132 | `bffed9f36bf27be04e7fc07a0bbfa82c0e58baaf2b7dfd72420e29b56799ae93`
release-upgrade1.log | 0 | 5 | `f3052bc54098f252943b3ff9a949e42838ac7c51610dc1962d24d0087a845cd8`
release-upgrade2.log | 0 | 4 | `05cf2c214e0ae644e09dd165f152204b47f2c3af8df6844a4e231ff47dbdc30d`
release-upgrade3.log | 0 | 4 | `230a58224042002e93443a5440649de266cd1bdc168367faf5351df9a42e2c54`
release-validate1.log | 0 | 13 | `8c7c9a2481b08647c51770be7bd4942b348c1ce9d76121ccb2597f97628e5550`
release-validate2.log | 0 | 14 | `62a55400809625b4e31174bf6c3aa4c0ca6cb3c052426d64c452a4d0c3e1f52f`
release-validate3.log | 0 | 12 | `0532ab8d3e1eab0d17e4fe3af5e3d3c2db79e37330ff8f44ed824d643f276ca4`
usage-before.log | 0 | 5 | `4e55ef150525bd8380206609a4bdb64c58e7c9e5a67638f2fc9a26b50d92ccc9`
usage-check.log | 0 | 5 | `7176a3729af85f840010d0b8974a4a19883c5073c0ed6d74585b32f768b9b853`
usage-direct1.log | 0 | 7 | `39df1a3683c15d390123bcef2fdd102f34dce36bc250a231df2079fa79341d92`
usage-direct2.log | 0 | 7 | `4b62a608f298df76aed80fa3c2d9765866e08ea0c8da8a4b3948fab53760815b`
usage-direct3.log | 0 | 6 | `5d5844e5483fa033f9d45cf6faf0dca13fbd0a00df62aa4270e1e341a62ae699`
usage-gate.log | 0 | 29 | `c9108125d9737dd26f8bfa2e7993bf16543d98fc944ce071f661ca9144fcfba8`
usage-suite.log | 0 | 133 | `ba058ae9fec83ddc8eaf3a934d2523e961728e4dac19533ec7adfdf50d8a8465`
usage-upgrade1.log | 0 | 5 | `af0a1f9cfa75c3eeb001a4f8fd00497fdf254f5b14baaaf6caa0fa87f895e00a`
usage-upgrade2.log | 0 | 3 | `3b19db0fc526630b1055895ed5b6e7850833efeff93ed6fc33fe0ff952f1acda`
usage-upgrade3.log | 0 | 3 | `3859d9542e17999b052fde226dbf376045607d4940a7882536bcb0fafa3b2e12`
warning-direct1.log | 0 | 8 | `cf845e6dc6ab40723ab1afc38e66362b596b22f451a3ad5b1f0d3596ffd7fc4e`
warning-direct2.log | 0 | 9 | `10391b9bdc783db6bc3ca445f89f7c26231a5d4bae4b347d58ee4495af24bf54`
warning-direct3.log | 0 | 8 | `3b58efa2bbd5b99c0bfdaf2a724bd3815a6d83fd3a361c21cfd00df6f5f57399`
warning-gate.log | 0 | 32 | `871ffff5d0e4e519328a511ce0a5c2b024e934d8442150d6906a3229371038a4`
warning-suite.log | 0 | 150 | `d1d2aec21d2828c06482f1fec9d559f233790044e93ed3cebb99ec3d65ee6765`
warning-upgrade1.log | 0 | 5 | `de0ff07cf4f674ed7425b693aab9a32753f0e2632cf2ecf2d7c3e4d834159f5b`
warning-upgrade2.log | 0 | 4 | `2a07d49c94068857ba3aaa366ee86cdfdba96541db363d4a9a5aaab76d79ce62`
warning-upgrade3.log | 0 | 4 | `b8d74cde203415fef9c7b40fdcdd0cc60752a19d9450c1fe12b42a7a3e9dbc76`
warning-validate1.log | 0 | 15 | `2766b2b606e35470eec86d7d47620b61bfdcf8a96d40afd88890d5094d1f837a`
warning-validate2.log | 0 | 15 | `14ea9ff9d11355c554b184f2dbe1483f824e197fdd59d95836fa9e38120f9984`
warning-validate3.log | 0 | 13 | `31e5f3783ef63fe31b49a62917b861df3d1dba182bae4d8883a64cbf24e2b7be`
worktree-before.log | 0 | 2 | `300291f22f3db862401b775f6c42f88ab2dd91bd90f0304dfdb1128a06a80114`
worktree-check.log | 0 | 2 | `62e17eb19f4eebd55121b2430c10570673ad959990f1f36d57e1d65476198ce3`
worktree-direct1.log | 0 | 6 | `8bbe67f16f3947b4cf488e709e5fd5301295a4191530ca1d58713289168d345f`
worktree-direct2.log | 0 | 6 | `10675da56043450fa8d1352d6dafe362f3712683e8249421557bcb05027b906e`
worktree-direct3.log | 0 | 6 | `96ac1782d4d74b44cb23785f2e88794078137d47b62cb12bca770739d61b0a4a`
worktree-gate.log | 0 | 26 | `4fc995836f8dfde516e1051e296b7fad2ae3cb8e6c5bc75ffe07f0e26653ab69`
worktree-suite.log | 0 | 123 | `692e5b9dfc7b0c60862a9512b16647532f971410da598451848bca72e810f5a9`
worktree-upgrade1.log | 0 | 4 | `e23b94c929ce3a7c8784c59b520c3ead7533ae4224d55186797743d9319896f4`
worktree-upgrade2.log | 0 | 3 | `0b20d679a6f25465f2bedb57a7022d880fe6140db517eb6ac626e9feab636fa5`
worktree-upgrade3.log | 0 | 3 | `2ca0e7fab50844736dd37a5d76b7658c636c7c13c89a15d1b74f825489359042`

</details>
