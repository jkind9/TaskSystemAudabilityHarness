# Retire eight commands and unused hooks · build-cut-commands

Keep these cuts in the isolated build. Production code in the measured folders fell from 26,366 to 18,028 lines. Git counted 114 insertions and 9,875 deletions across 74 files. All 11 comparisons passed. Reading stayed at 3,313 estimated tokens. The same 12/13 behaviours passed. An unclear result can still release dependent work.

Each row compares with the row above. Every suite skipped two history checks. The [previous item](build-cut-extras.md) explains the starting point.

Change | Private commit | Passed
---|---|---:
Start | `7e1e72e86d1f107f81ada4d06dc7385e86a5cddc` | 428/430
Transfer tests | `1bdc84eec6988af28ebe43c3d0741523646a2b61` | 429/431
Unused hooks | `48844ae36375a3f93d8bba10ea697da10efc8f2b` | 407/409
Retire guides | `9847b7d4b3a679dab6ec30f05f9d35a6cec5047a` | 407/409
audit | `99316407a5211f582bd41da11c3451ef142a0c56` | 407/409
verify | `3e7d7243ba3c24ccaccbb52be90d8eae2aa5dd61` | 407/409
ready | `3fa232f431b0cebb37318fa4102a7a83f5c7e77d` | 407/409
renumber | `ea9463dd70281bc2de8ad7f448625377390cfa7a` | 407/409
lint | `e91de39e0c1c2d8b4fea869bac98f936643f9e32` | 407/409
new | `f38b34d3a1b540d6f9d9a7acce3b7f594af22336` | 405/407
start | `080da8413e0437165a22ff419977a27d5998c726` | 399/401
move | `043f2a88ce08f7efe943d33bbc92f82f87bb4193` | 361/363

**Safeguards.** Tests now exercise scope and a mistyped option through begin and finish. A refused commit leaves HEAD unchanged. A staged addition and deletion stay staged. Existing checks cover missing Git and personal settings. The [upgrade check and limits](build-cut-extras.md) are unchanged. All 33 disposable upgrades preserved settings in both clients. Removal restored 7/7 files each time. All 33 validators passed 20/20 checks. The optional suite passed 28/28 after removing hooks and again at the end.

**Coverage.** The 48 hooks outside the policy went with two private helpers. All eight registrations still resolve to seven scripts. Removing the old session writer retired 21 tests. Its separate prose gate lost one test file. The mixed checks dropped five completion assertions and 11 hook cases. Seven checks for sources of experiment settings remain. New boards use a 578-byte guide instead of 6,775 bytes. A personal note survived both initialisation and the first task.

The mixed command test went from 33 to 15 assertions. Besides the five completion cases it lost seven audit checks, two renumber checks, three lint checks and one start check. The old creation and activation paths lost eight tests for review overrides and worktree setup. Four session ownership tests passed before and after removing start. The current evidence check still rejects missing or altered proof. Production copies still block closure.

I retained `close` for older boards. It has a separate checkpoint contract. The focused suite went from 82/82 to 44/44. The dry-run and actual move matrix and five overlapping close cases became eight cases for closure from four folders. The unknown destination case went with free choice of destination. Both Git preview cases still check the index. The old journal vocabulary remains readable.

**Limits.** No calls remained in the search of 192 harness files outside task history. A second search found 13 literal matches in 179 source files. They were labels, journal terms, session and item IDs, and a GitHub subcommand. These checks cannot rule out external or dynamically constructed calls. The [earlier survey](../next-version/next-retire.md) covered one PC. No live settings changed. The final pair follows.

[Request](../../../task_list/queue/build-cut-commands.md) · [Task 190](../../../task_list/done/190_step_4_retire_the_eight_old_commands.md) · [Owner direction](../../../task_list/queue/STEERS) · [Runtime, input hashes and history skips](build-setup.md)

Parent `080da8413e0437165a22ff419977a27d5998c726`

Change `043f2a88ce08f7efe943d33bbc92f82f87bb4193`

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
| Code lines, without tests | 18038 | 18028 |
| Functions nested over three levels | 19 | 19 |
| Deepest nesting | 7 | 7 |
| Copied lines | 420 | 420 |
| Files over 800 lines | 1 | 1 |

Suite on the change above · 363 tests, 361 passed, 0 failed, 2 skipped. No benchmark tokens used.

<details>
<summary>Commands and private evidence</summary>

```powershell
$b='private/redesign-build'
node tools/redesign/gate/gate.cjs (git -C $b rev-parse HEAD^) (git -C $b rev-parse HEAD) --repo private/redesign-build
node tools/redesign/run-harness-tests.cjs private/redesign-build
node --test --test-name-pattern="nested under|repository top|worktree checkout|outside any repository|staged|commit git refuses|unknown flag|mistyped|unreachable|personal|exact command" private/redesign-build/harness/task-system/tests/test_board_scope.js private/redesign-build/harness/task-system/tests/test_overnight_calls.js private/redesign-build/harness/task-system/tests/test_transition_guards.js private/redesign-build/harness/task-system/tests/test_lean_flow.js private/redesign-build/harness/task-system/tests/test_lean_nospawn.js private/redesign-build/harness/task-system/tests/test_install_profile.js private/redesign-build/harness/task-system/tests/test_stop_once.js private/redesign-build/harness/task-system/tests/test_delivery.js
node --test --test-name-pattern="nested under|repository top|worktree checkout|outside any repository|staged|commit git refuses|unknown flag|mistyped|unreachable|personal|exact command" private/redesign-build/harness/task-system/tests/test_board_scope.js private/redesign-build/harness/task-system/tests/test_overnight_calls.js private/redesign-build/harness/task-system/tests/test_transition_guards.js private/redesign-build/harness/task-system/tests/test_lean_nospawn.js private/redesign-build/harness/task-system/tests/test_install_profile.js private/redesign-build/harness/task-system/tests/test_stop_once.js private/redesign-build/harness/task-system/tests/test_delivery.js
@'
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
process.chdir('private/redesign-build/harness');
const policy=JSON.parse(fs.readFileSync('core/policy.json'));
const registered=new Set(policy.hooks.map(h=>h.args[1]));
const files=fs.readdirSync('scripts/hooks',{withFileTypes:true}).filter(e=>e.isFile()).map(e=>'scripts/hooks/'+e.name);
for(const name of registered) assert(files.includes(name),name);
console.log(policy.hooks.length,'registrations',registered.size,'files',files.length,'on disk');
console.log('Active', [...registered].sort().join(' '));
console.log('Unregistered',files.filter(f=>!registered.has(f)).sort().join(' '));
'@ | node
node private/redesign-build/harness/task-system/tests/test_harness_invariants.js
node private/redesign-build/harness/scripts/hooks/tests/test_hyperparam_gate.js
@'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const exec=require('node:child_process').execFileSync;
const cli=path.resolve('private/redesign-build/harness/task-system/task.js');
const cwd=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'init-'));
const run=(...args)=>exec(process.execPath,[cli,...args],{cwd,env:{...process.env,HOME:cwd,USERPROFILE:cwd,CLAUDE_PROJECT_DIR:''},windowsHide:true,encoding:'utf8'});
exec('git',['init','-q'],{cwd});
run('init');
const file=path.join(cwd,'task_list/README.md');
const guide=fs.readFileSync(file,'utf8');
console.log('README bytes',Buffer.byteLength(guide),'old command examples',guide.match(/task\.js (new|start|move|ready|verify|audit|renumber|lint)\b/g)?.length||0);
fs.appendFileSync(file,'Personal note.\n');
run('init');
assert.equal(fs.readFileSync(file,'utf8'),guide+'Personal note.\n');
run('begin','Check the board','--files','example.py');
assert(fs.readFileSync(file,'utf8').includes('Personal note.'));
console.log('init and begin preserved the personal note');
'@ | node
@'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const exec=require('node:child_process').execFileSync;
const cli=path.resolve('private/redesign-build/harness/task-system/task.js');
const cwd=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'init-'));
const run=(...args)=>exec(process.execPath,[cli,...args],{cwd,env:{...process.env,HOME:cwd,USERPROFILE:cwd,CLAUDE_PROJECT_DIR:''},windowsHide:true,encoding:'utf8'});
exec('git',['init','-q'],{cwd});
run('init');
const file=path.join(cwd,'task_list/README.md');
const guide=fs.readFileSync(file,'utf8');
console.log('README bytes',Buffer.byteLength(guide),'old command examples',guide.match(/task\.js (new|start|move|ready|verify|audit|renumber|lint)\b/g)?.length||0);
assert.doesNotMatch(guide,/task\.js (new|start|move|ready|verify|audit|renumber|lint)\b/);
fs.appendFileSync(file,'Personal note.\n');
run('init');
assert.equal(fs.readFileSync(file,'utf8'),guide+'Personal note.\n');
run('begin','Check the board','--files','example.py');
assert(fs.readFileSync(file,'utf8').includes('Personal note.'));
console.log('init and begin preserved the personal note');
'@ | node
node --test --test-name-pattern="both caller results travel" private/redesign-build/harness/task-system/tests/test_verified_check.js
node --test --test-name-pattern="with nothing ready|prerequisites before offering" private/redesign-build/harness/task-system/tests/test_queue_integrity.js private/redesign-build/harness/task-system/tests/test_queue_routing.js
node --test --test-name-pattern="matching window|duplicate block|blocks.*cop|finish.*production|size gate" private/redesign-build/harness/task-system/tests/test_live_queue_regressions.js private/redesign-build/harness/task-system/tests/test_lean_flow.js private/redesign-build/harness/task-system/tests/test_size_gate_scope.js
node --test --test-name-pattern="begin writes goal|begin refuses|nested under|repository top|worktree checkout|outside any repository|mistyped finish flag" private/redesign-build/harness/task-system/tests/test_board_scope.js private/redesign-build/harness/task-system/tests/test_lean_flow.js
node --test --test-name-pattern="two sessions each|begin and files add|finish and files add name|adopt moves" private/redesign-build/harness/task-system/tests/test_lean_owner.js
node --test "private/redesign-build/harness/task-system/tests/test_dry_run.js" "private/redesign-build/harness/task-system/tests/test_transition_guards.js" "private/redesign-build/harness/task-system/tests/test_no_git.js" "private/redesign-build/harness/task-system/tests/test_close_checkpoint.js"
node --test "private/redesign-build/harness/optional/tests/*.js"
@'
const exec=require('node:child_process').execFileSync,fs=require('node:fs');
process.chdir('private/redesign-build');
const names=exec('git',['ls-files','-z','harness']).toString().split('\0').filter(f=>f&&!f.startsWith('harness/task_list/')&&fs.existsSync(f));
const calls=/task\.js["']?\s+(?:new|start|move|ready|verify|audit|renumber|lint)\b|(?:case |cli\([^\n]*?,\s*|taskJs\([^\n]*?,\s*|(?:TASK_JS|TASKJS|task\.js['"]\)),\s*)\[?['"](?:new|start|move|ready|verify|audit|renumber|lint)['"]/;
const hits=[];
for (const name of names) fs.readFileSync(name,'utf8').split('\n').forEach((line,i)=>{ if(calls.test(line)) hits.push([name,i+1,line.trim().slice(0,140)]); });
console.log(names.length,'files outside task history',hits.length,'matches');
for(const row of hits)console.log(...row);
'@ | node
@'
const exec=require('node:child_process').execFileSync,fs=require('node:fs');
process.chdir('private/redesign-build');
const files=exec('git',['ls-files','-z','harness']).toString().split('\0').filter(f=>/\.(?:[cm]?js|sh|py)$/.test(f)&&!f.startsWith('harness/task_list/')&&fs.existsSync(f));
const calls=/['"](?:new|start|move|ready|verify|audit|renumber|lint)['"]/;
let count=0;
for(const f of files)fs.readFileSync(f,'utf8').split('\n').forEach((l,i)=>{if(calls.test(l)){ console.log(f,i+1,l.trim().slice(0,170));count++; }});
console.log(files.length,'source files',count,'strings to inspect');
'@ | node
# For each comparison use the number of retired commands, 0 on guides through 8 on move.
@'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const spawn=require('node:child_process').spawnSync;
const cli=path.resolve('private/redesign-build/harness/task-system/task.js');
const cwd=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'retire-'));
const env={...process.env,HOME:cwd,USERPROFILE:cwd,CLAUDE_PROJECT_DIR:''};
const run=(...args)=>spawn(process.execPath,[cli,...args],{cwd,env,windowsHide:true,encoding:'utf8'});
assert.equal(spawn('git',['init','-q'],{cwd,env}).status,0);
const help=run('help');
assert.equal(help.status,0);
const old=['audit','verify','ready','renumber','lint','new','start','move'];
const removed=Number(process.argv[2]);
for (const [i,name] of old.entries()) {
  const probe=run(name);
  console.log(name,probe.status,probe.stderr.split('\n')[0]);
  assert.equal(probe.stderr.includes("unknown command '"+name+"'"),i<removed,name);
  assert.equal(new RegExp('^  '+name+'\\b','m').test(help.stdout),i>=removed,name);
}
assert(!fs.existsSync(path.join(cwd,'task_list')));
const started=run('begin','Check','--files','sample.js');
assert.equal(started.status,0,started.stderr);
assert.match(run('list').stdout,/Check/);
const finished=run('finish','--checked','node test.js -> passed');
assert.equal(finished.status,0,finished.stderr);
console.log(removed,'retired, begin/list/finish passed');
'@ | node - 8
Get-Content private/redesign-logs/build-cut-catalogue/styles.txt | Select-Object -Skip 1 | Select-Object -SkipLast 1 | node
node --expose-internals tools/redesign/3-code/measure.cjs private/redesign-build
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
```

Private logs under `private/redesign-logs/build-cut-commands/`. Wall time includes any interruption.

File | Exit | Seconds | SHA-256
---|---:|---:|---
audit-direct1.log | 0 | 2 | `b50e1a6f3a67e0c4a5e247bae26dae133b843ed5161d3f1167944e2fa3ad8712`
audit-direct2.log | 0 | 2 | `b50e1a6f3a67e0c4a5e247bae26dae133b843ed5161d3f1167944e2fa3ad8712`
audit-direct3.log | 0 | 2 | `b50e1a6f3a67e0c4a5e247bae26dae133b843ed5161d3f1167944e2fa3ad8712`
audit-gate.log | 0 | 27 | `a0cfecf0cb8e79851ddf88e0c5d9484300dc4523aaa2fd7c575140ed324ddba4`
audit-invariants.log | 0 | 1 | `bcaf377f0a9dbbd9976876cd1492dda4a6c270a3ebdd3ebcf247d305892b88cc`
audit-probe.log | 0 | 1 | `b50e1a6f3a67e0c4a5e247bae26dae133b843ed5161d3f1167944e2fa3ad8712`
audit-suite.log | 0 | 125 | `fa8f5258e715427f8aaf460dade789eb271efa04e92076f42fb0c987c2425d9f`
audit-upgrade1.log | 0 | 4 | `91d5bb6b9d45e69dc30ec58589a900fb837988a18920d4cce0e6f41f5113c22d`
audit-upgrade2.log | 0 | 3 | `5309d31c07625f6c2878d3f8c0be93b2bbef113396f87be839c9e8048dafb256`
audit-upgrade3.log | 0 | 3 | `84337f7f3f0d9bcc7119d7bb60cf6cd14edeae50645cc3fe9fff4a892f3f7694`
audit-validate1.log | 0 | 12 | `7f6bfac806100cf4796acd6178f2307648e753ac3be5ac6b8897ab81a902d120`
audit-validate2.log | 0 | 12 | `61b6b81920b49513d6ac09c5c9b5a999ea7c34797802ec29ac26e286bceeae3d`
audit-validate3.log | 0 | 11 | `067f70a187c9f2368dc187cdcbf8cb0d61f8c8497e21378c44faf4a8b69a02f0`
callers-after.log | 0 | 0 | `62309aa8cfb6ddddcb89ac3eb6ee6c503691fd3988e1b4b5b52749ddeee93907`
callers-before.log | 0 | 0 | `58bf44d7d4dd4b831bb2882e0f54b813d4712ddfd8090c6c42f61139844cbcf5`
callers-final.log | 0 | 0 | `62309aa8cfb6ddddcb89ac3eb6ee6c503691fd3988e1b4b5b52749ddeee93907`
commands-before.log | 0 | 2 | `c3dd1fab67979a2db4e4f242bc2679895e0e53bc81d1c9012e1f6fc15dd7a90d`
guides-before.log | 0 | 0 | `f8eb6293a538e68c3e578d4d18b596e1c4921ee2cef669d807889baa458972a6`
guides-check.log | 0 | 0 | `9ef99c315de1f3bcc312fe49a8426513a3340820fbe3cdb942899025e8e24209`
guides-direct1.log | 0 | 1 | `9ef99c315de1f3bcc312fe49a8426513a3340820fbe3cdb942899025e8e24209`
guides-direct2.log | 0 | 1 | `9ef99c315de1f3bcc312fe49a8426513a3340820fbe3cdb942899025e8e24209`
guides-direct3.log | 0 | 1 | `9ef99c315de1f3bcc312fe49a8426513a3340820fbe3cdb942899025e8e24209`
guides-gate.log | 0 | 28 | `6dc3738e383b8ae8680dcfcfefaf9efb0233297e4a476b4688072a9fc62c6e32`
guides-suite.log | 0 | 139 | `fa8f5258e715427f8aaf460dade789eb271efa04e92076f42fb0c987c2425d9f`
guides-upgrade1.log | 0 | 4 | `a0e0e1dda98a74ae5344de4a54713eb49b00b3cc47f6446db9aa940aef4a1c5e`
guides-upgrade2.log | 0 | 3 | `b5a614639b578938f02fada3acc2b0532d0dcc1f3d8cfc76021609a1fcd7230e`
guides-upgrade3.log | 0 | 4 | `caa015689d1d118a4e84b3e3aa07246afd36d3c7106b3705bbb46cfa059287bb`
guides-validate1.log | 0 | 13 | `91811cd560f1d9774fdb757d0ff2a671f5cc64b4f237e12678d6591c4c2fc439`
guides-validate2.log | 0 | 13 | `b8abdaa5188976b953a279daf3f90426019b787b9531c2afa5fc4e4eb029d987`
guides-validate3.log | 0 | 12 | `8dfd39c84bc437a09c715952eb9e2a75a745dbecafb2986fd95ad20ef68411bb`
hooks-before.log | 0 | 0 | `6767d4f8f4a9da3b3defe2c22f507dd7d26ea34dbf2a8082f50811fb66a0763c`
hooks-direct1.log | 0 | 7 | `bfcb97542f595aa4ce2dab35d94c51bfce226c06c290c0973ddf0c292807eb80`
hooks-direct2.log | 0 | 6 | `69e046174da397c50f82d9370cbe9bd11dea97d5ef6960f501ee4f3cdcd6ef73`
hooks-direct3.log | 0 | 7 | `3b84ae6fbc2a154233ea1305be04f2b5666790bb7f016beac4312a9ed59d3f15`
hooks-gate.log | 0 | 29 | `965ae0ec703f2554db9cf9ba314041b4d4e3f6e1cdb0e23ae81ba2bc697e94e8`
hooks-suite.log | 0 | 136 | `fa8f5258e715427f8aaf460dade789eb271efa04e92076f42fb0c987c2425d9f`
hooks-upgrade1.log | 0 | 5 | `a8955f5a41265216156859826914a79edb675c7af23cc50feb6bc285433e84a0`
hooks-upgrade2.log | 0 | 4 | `b488f7e2414f3c245ef1ed4131781d9839ed46c71da2e132e5b2a746512d53f0`
hooks-upgrade3.log | 0 | 4 | `0372f6336e26ab579c13c2b826bb203e78e2dd8699e99ec5569b5f9154f03fe4`
hooks-validate1.log | 0 | 14 | `a4dc95fac6b77d2a2bcbe2542cc2c7ad6e16298875919dfd20dae9742b8067dc`
hooks-validate2.log | 0 | 13 | `846e2bde311650c741c5fbe06ead8c4aef7633fb4bafd1ce4b442d79b4f694b4`
hooks-validate3.log | 0 | 14 | `1ffd06575cb0acb0c662e15a9fd32dd2e4802890863b7453fcec2716ce2f4aa0`
hyperTest-before.log | 0 | 1 | `0a54c6488f04ad4486946ba2f9be5a7b70a97f5090ab3275ce051ceaa3a421de`
hyperTest-hooks.log | 0 | 1 | `82d4090a034d7005a9469640f32ba56dd223b9ed3f81341de3450e41698f4823`
invariantTest-before.log | 0 | 3 | `888a88840abd48905495fe4cb9bd7f9d2c371506d0e6a645074e280a751bbb1a`
invariantTest-hooks.log | 0 | 2 | `75c5fc4df810402730229af298602e3c5076c47654bbcc4d113717499f093e8e`
inventoryHooks-hooks.log | 0 | 0 | `128824bd5db3ab3882e644f516f4661e9320446d36433a3d74d6370ced816442`
lint-before.log | 0 | 2 | `1e14d8ffd4b64f3af048eae6d2963f57e565606a617b00504c45d02fa45dccdc`
lint-direct1.log | 0 | 2 | `bd1e0f6f9425526b888f13086f14d6c4361575594e84f45b8eda33405facdf37`
lint-direct2.log | 0 | 2 | `bd1e0f6f9425526b888f13086f14d6c4361575594e84f45b8eda33405facdf37`
lint-direct3.log | 0 | 2 | `bd1e0f6f9425526b888f13086f14d6c4361575594e84f45b8eda33405facdf37`
lint-focus.log | 0 | 2 | `4c08043176979e44b33b003cae41876f448112becea57e3dfd87bfe3ee954c55`
lint-gate.log | 0 | 27 | `fc6ba5d440bbac2b2ae0774ced7d707faae8edf4e621ea5d9fd840ee72f2948f`
lint-invariants.log | 0 | 1 | `c5fdcc65536e49cc806c79a4c08adc14d6813e793f68e94c27f4e5db3fb6c7df`
lint-probe.log | 0 | 1 | `bd1e0f6f9425526b888f13086f14d6c4361575594e84f45b8eda33405facdf37`
lint-suite.log | 0 | 133 | `fa8f5258e715427f8aaf460dade789eb271efa04e92076f42fb0c987c2425d9f`
lint-upgrade1.log | 0 | 4 | `24015927db0f772d7fd4de0ddcfd86205845988cd869df7334f7d01c2f18969c`
lint-upgrade2.log | 0 | 3 | `8dec3f5fa723f4c9ebae14cf3359627549fa4d2191b4d1d99737463d04823ea5`
lint-upgrade3.log | 0 | 3 | `9f1b87495e43069a41edd37fbae4bd090df4f2fc6d0a3530d8506e2b520d487d`
lint-validate1.log | 0 | 13 | `ef68b5a74c283d1649dbb445e51c794e7bc6a3253999fde9a9edfc9b6edaed07`
lint-validate2.log | 0 | 12 | `d341ee748d7c96bb0db2787fb1f69a4a718e7e24f684c21f1651764b5d56d0ad`
lint-validate3.log | 0 | 12 | `dbac5fa6de53fddd914225fdd774501c9f673c0fe73cd41efc299f6c1d51f8a9`
literals-after.log | 0 | 0 | `4ccae75bc2d40b67a56bbaa397c86c3c2728fc3fa360296df41c0ed84342c153`
literals-before.log | 0 | 0 | `0dfe647ddd4edbb9fb3e937eaf2931afb815693c1b195de15184660f7d8c658c`
literals-final.log | 0 | 0 | `4ccae75bc2d40b67a56bbaa397c86c3c2728fc3fa360296df41c0ed84342c153`
move-before.log | 0 | 56 | `7f046ea4c8faa16941b12eba78287807e3658a9cfa538431bb543eb2b86b9604`
move-closure.log | 0 | 59 | `b0e83b3feef18b353e1d24ae26a356a58bb6a32511ebbcf825ea96358af33f2f`
move-direct1.log | 0 | 2 | `2d762dbb73496a2650103b882dd0b265c050eda256a420c8696137fc5aca16d3`
move-direct2.log | 0 | 2 | `2d762dbb73496a2650103b882dd0b265c050eda256a420c8696137fc5aca16d3`
move-direct3.log | 0 | 2 | `2d762dbb73496a2650103b882dd0b265c050eda256a420c8696137fc5aca16d3`
move-focus.log | 0 | 38 | `a7577eda8c185c7a0f399610e3660e3ae606f5b0e9140c0e7c07be6af195c5d8`
move-gate.log | 0 | 30 | `3d22282a5fed6adbe46057fd7d8cc43fcdf6a71f7d417be763be7a83c84aeb26`
move-invariants.log | 0 | 1 | `f83dd2ba9350b69977b03f3b0e5eab37886b830eee8881de8c9140e940b86b92`
move-optional.log | 0 | 10 | `7b5850206449c85b6967bb4642f7c705e1742e5a810197930533ca3204353a9e`
move-probe.log | 0 | 2 | `2d762dbb73496a2650103b882dd0b265c050eda256a420c8696137fc5aca16d3`
move-scan.log | 0 | 0 | `e9fd738d278143b34faa19ba2ef51bbe6aaa4d6330efab7ed26d13eceff0503d`
move-suite.log | 0 | 141 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
move-upgrade1.log | 0 | 4 | `b3bf2edd999e33754c68ab5a4dac9592ab56f5d7cd9f95634738cb11bf025413`
move-upgrade2.log | 0 | 3 | `d1ceafa658c6d90c8bd292fe49af0637c4d0a92a685aef959d2386e503d3e682`
move-upgrade3.log | 0 | 3 | `44de3749781ef2db4bc876cfbaf835d194802fc944a0e1e8d6f9d9d21673b503`
move-validate1.log | 0 | 17 | `8fd9f5141ba2b326d767f2a7b8e2bd597d3c0ba811029668f02adfae2a88a56c`
move-validate2.log | 0 | 13 | `e9b49d6c89c2e0e5fb83a5a6813df60e6a3ee4489f3fbd2014d0c939fc0c2448`
move-validate3.log | 0 | 13 | `4f80cb9470c154bfe2ed387a6011ce8d8c1b5efbf315071400baee743bb2f059`
new-before.log | 0 | 2 | `463f613febc7af0f761d834fda1d6c1b803ede41ef866f2f27e2ec5171d99a48`
new-direct1.log | 0 | 2 | `4291a52e6f10e82cfbc61148c01edc882b1d366cf36dcae9388e4db3dd988256`
new-direct2.log | 0 | 2 | `4291a52e6f10e82cfbc61148c01edc882b1d366cf36dcae9388e4db3dd988256`
new-direct3.log | 0 | 2 | `4291a52e6f10e82cfbc61148c01edc882b1d366cf36dcae9388e4db3dd988256`
new-focus.log | 0 | 2 | `5aff24a72e7be117f195ed7d7707f9999557574d315bbc33bd2fd9b4ae76a7c5`
new-gate.log | 0 | 27 | `39776d7392b3666b039ea532480af004cf38cb9e288555d1620865a925a17188`
new-invariants.log | 0 | 1 | `c5fdcc65536e49cc806c79a4c08adc14d6813e793f68e94c27f4e5db3fb6c7df`
new-probe.log | 0 | 2 | `4291a52e6f10e82cfbc61148c01edc882b1d366cf36dcae9388e4db3dd988256`
new-suite.log | 0 | 131 | `49a28b69d63cda6aebca537f9fa4e6ee00d004657fe16c0736ce4798716eee2f`
new-upgrade1.log | 0 | 4 | `ccc9341232b2944f373f2bb53c2c8f80b3d4eaac429c64c274e618785e06631e`
new-upgrade2.log | 0 | 3 | `c8df157efea92ad662790d4bfb78ce751e2cc279b8704c1b753697e3cff3a1f7`
new-upgrade3.log | 0 | 3 | `ce23e40670f6d585d6c6ad0e6584d2821786b829dd6891f19991004d3c505c42`
new-validate1.log | 0 | 14 | `03ddf8feb9bf3c949b4d0257a06dcd7b187e6fb732cbda3dc656ee3e655a3f2f`
new-validate2.log | 0 | 13 | `af0c3df37f38941d6c4d18c598eaa385b14b4795eae674cdca17aee3beb21404`
new-validate3.log | 0 | 12 | `ade36f88dc0c55361cf1d6c0807f2f7987fe50ae1b2fec69586133fe704fd1d0`
optTests-hooks.log | 0 | 5 | `b94c52e8a39451a23e511da43d16d4969d27772f88b090f58a5e97622e10983b`
ready-before.log | 0 | 2 | `64e8b99bd24446ff7b913f057c55b9ed4eecef685ffbe92db1b5ee4adf5f975a`
ready-direct1.log | 0 | 2 | `7df9617d714873756d9acc2fd99f67a820c1b5ed6b3cc2fcedc100c98e32d82b`
ready-direct2.log | 0 | 2 | `7df9617d714873756d9acc2fd99f67a820c1b5ed6b3cc2fcedc100c98e32d82b`
ready-direct3.log | 0 | 2 | `7df9617d714873756d9acc2fd99f67a820c1b5ed6b3cc2fcedc100c98e32d82b`
ready-focus.log | 0 | 2 | `06af4a9ae24c4f2ef9b7c17c46e33d49a586157dd8faef02abb847592551afe2`
ready-gate.log | 0 | 23 | `86af15c106d24824ab1fd3a70ca839df78f8e8fbbe098875f8bc22cc3324ad06`
ready-invariants.log | 0 | 1 | `bcaf377f0a9dbbd9976876cd1492dda4a6c270a3ebdd3ebcf247d305892b88cc`
ready-probe.log | 0 | 1 | `7df9617d714873756d9acc2fd99f67a820c1b5ed6b3cc2fcedc100c98e32d82b`
ready-suite.log | 0 | 118 | `fa8f5258e715427f8aaf460dade789eb271efa04e92076f42fb0c987c2425d9f`
ready-upgrade1.log | 0 | 4 | `90ff1bc903faef9591496e8dbb2b2acab9216448ad1c13ba0158814fc43c3d3e`
ready-upgrade2.log | 0 | 3 | `d51f5ddbee2dfd5252750b5f1d75d199261b8880eaff52b2859b6c2a7be5f734`
ready-upgrade3.log | 0 | 3 | `7c7b9d459359a4a73db6519f8e9ecf79607515fc0b4731882ea473ede1611713`
ready-validate1.log | 0 | 12 | `58ba1ffc1ef50389348ec2dcce4bf2bdca1b95fda3045638ec3fe16ec1d3d85f`
ready-validate2.log | 0 | 11 | `13b0fbb7367bd629947b160fc68c7fe00dd455280330e61f65031a9aa47e574d`
ready-validate3.log | 0 | 11 | `c8fbb125a0d4cc6f213bbc38d62632fdacf850f129c7740c267da1d7907343e2`
renumber-direct1.log | 0 | 2 | `b1938dfb85c7897f0215c57d7503489caeca20b967612e397d7c9c724355de62`
renumber-direct2.log | 0 | 2 | `b1938dfb85c7897f0215c57d7503489caeca20b967612e397d7c9c724355de62`
renumber-direct3.log | 0 | 2 | `b1938dfb85c7897f0215c57d7503489caeca20b967612e397d7c9c724355de62`
renumber-gate.log | 0 | 26 | `5850606980451b2f36d33d748b0b33569bc2edaae537e0591ff935e82327c3ab`
renumber-invariants.log | 0 | 1 | `fb93ddb15c1c9545bffa8a0fdc1c8abf40bd62dac0bbb9bfe62499d0620d3e1b`
renumber-probe.log | 0 | 1 | `b1938dfb85c7897f0215c57d7503489caeca20b967612e397d7c9c724355de62`
renumber-suite.log | 0 | 131 | `fa8f5258e715427f8aaf460dade789eb271efa04e92076f42fb0c987c2425d9f`
renumber-upgrade1.log | 0 | 4 | `9e50b187953f269de6ae94fd067a3905837ec7aa3cc415e6fbc0f36bd019054e`
renumber-upgrade2.log | 0 | 3 | `472a20a6dc5c0cdf8f39f856e80a51e142ad21014b3e8a1d0dc7e7a0a8064557`
renumber-upgrade3.log | 0 | 3 | `06c4b31c825ed3374fc88a3057fa310e6278cf2ca0ee93730dfbaa02df4e2a92`
renumber-validate1.log | 0 | 12 | `8b5f2c398b33c1a52f69d932ed8aeda1786057c2905973774511f834ffdc678d`
renumber-validate2.log | 0 | 13 | `177dfa0cfbd707fc633a3640f3870357dd6b9db1a4d2f4df8897caa0e7cfe190`
renumber-validate3.log | 0 | 11 | `500554a61736889684b5967073dfe52d7ed5438b6cf8699741c9dcb08434bbe1`
start-before.log | 0 | 6 | `ec2bb894c0c68aebef88bbafdf81a0a7c8d2865580d79be45ad5955a492250b2`
start-direct1.log | 0 | 2 | `c5bdb93df0c65ef4d8287f10cd5388361217bf8c7c52891dde0fe8085080b2e1`
start-direct2.log | 0 | 2 | `c5bdb93df0c65ef4d8287f10cd5388361217bf8c7c52891dde0fe8085080b2e1`
start-direct3.log | 0 | 2 | `c5bdb93df0c65ef4d8287f10cd5388361217bf8c7c52891dde0fe8085080b2e1`
start-focus.log | 0 | 4 | `48e9996934349b4815e4a30f384d62dca26c31cb4dc843c879ca7554a40a4479`
start-gate.log | 0 | 28 | `cc154b6509584668f9257092349b067d2dac060844ccb48cc2509cff98e2a508`
start-invariants.log | 0 | 1 | `a7567b78e22d5736b4b6fdde6f092c14fb58e128a75ca0ed45d33c5b0eb4cca4`
start-probe.log | 0 | 1 | `c5bdb93df0c65ef4d8287f10cd5388361217bf8c7c52891dde0fe8085080b2e1`
start-suite.log | 0 | 136 | `09ca2339130b9bf920483e2422674f465257f7437e61ba89064fea1c8ffa92fd`
start-upgrade1.log | 0 | 4 | `5c0f29386e5f070f9a43430048415c154c64a7f9c898439f64c7b2412b8dafbb`
start-upgrade2.log | 0 | 4 | `c50660c8ae108a50c8310d203ca4bb9d201e14042b1dd46196098023c28a58e1`
start-upgrade3.log | 0 | 3 | `6a3aa0fc1a8b771faa6f2f30bcae622a0e501dc3e54441dccc22aabdf718dead`
start-validate1.log | 0 | 14 | `6e3833ac2464b2b5114878ba9f27ecdf6bde78fd62588518ffe713b8af8f39e6`
start-validate2.log | 0 | 14 | `37d5088b44dc66a5f5f27ac36f3b76370dd5b92349ffe2ac1413a9982d90caa5`
start-validate3.log | 0 | 11 | `fd8527ada78a36b902c770881aee88cb96a10ca658cf897697dfe50b2653a0b1`
transfer-before.log | 0 | 4 | `7d6fdedef2d38825c8659e5bcd49beb6bf7d33151f92a709250a6f27f3ac1b6e`
transfer-check.log | 0 | 4 | `5ac6399b0049d0555849cacd3572c05f4d5bb6cfe384b26744ec9d2e1d28fba5`
transfer-direct1.log | 0 | 6 | `8fb47aa18cb27f054a13a089642e25812c536c74598404841872779195115a36`
transfer-direct2.log | 0 | 6 | `7e529dc0b7629077b8f363d53f20edcbef787fc43991b6469beb336331b4858a`
transfer-direct3.log | 0 | 6 | `7cddfe9ca658dda62c6d4e0bed437edc326369aa1de06a82c0ddeae07ca5113c`
transfer-gate.log | 0 | 29 | `e1b8bade035f665589f6601692b7565f3fdc9e60e037160c1540e0a596490f51`
transfer-suite.log | 0 | 128 | `d1d2aec21d2828c06482f1fec9d559f233790044e93ed3cebb99ec3d65ee6765`
transfer-upgrade1.log | 0 | 4 | `b2a111f5562561aa41160eef6f0d6ee6dbf77e5533949555a520da72cf0156ee`
transfer-upgrade2.log | 0 | 4 | `ac61e7a3cb4d9909ab37883fd372749d5a894af8e6eb440307e0e21c62634bce`
transfer-upgrade3.log | 0 | 4 | `2e9c3144b04c009c1e034d83aa7ed42cc01a93f8920ad0b80c6bc5ad6f43dc77`
transfer-validate1.log | 0 | 13 | `43605a376b0a5b31a24f360277c97990ea760f4d2f6cc988c3ca967bef47a7b5`
transfer-validate2.log | 0 | 12 | `581aa3e7b590a994f923daf703184fcb6fe4d3b282f0021839231c8f398a4d13`
transfer-validate3.log | 0 | 12 | `12b48753d1e50d68a6b32e92772bc28b1d549a9000904beca28a1634e13d800f`
verify-before.log | 0 | 3 | `eed0eba9a2c993757b6488db11b06b8ae53b38d685bbc5489fb18c6bd5c1870a`
verify-direct1.log | 0 | 2 | `4a3e494068b29debce3c05809a7d1d50cd724e31783328c1522b01a7929ad8e1`
verify-direct2.log | 0 | 2 | `4a3e494068b29debce3c05809a7d1d50cd724e31783328c1522b01a7929ad8e1`
verify-direct3.log | 0 | 2 | `4a3e494068b29debce3c05809a7d1d50cd724e31783328c1522b01a7929ad8e1`
verify-focus.log | 0 | 3 | `3ef8afe21118ff5b2c2e6755826a8ef07dee2e609f23809ad904bd438a4d2a7c`
verify-gate.log | 0 | 24 | `9e0e4a67b0c950d523da1b782fb45e31f02c6b6b4420741bad677f69781532be`
verify-invariants.log | 0 | 1 | `bcaf377f0a9dbbd9976876cd1492dda4a6c270a3ebdd3ebcf247d305892b88cc`
verify-probe.log | 0 | 1 | `4a3e494068b29debce3c05809a7d1d50cd724e31783328c1522b01a7929ad8e1`
verify-suite.log | 0 | 118 | `fa8f5258e715427f8aaf460dade789eb271efa04e92076f42fb0c987c2425d9f`
verify-upgrade1.log | 0 | 4 | `29429630ee2a7319046408a2813c0ac245bd530db812df8faf3854d09c04a4bf`
verify-upgrade2.log | 0 | 3 | `c3fc7242ecf7d2c02e3b70eb335dc3c2faa900e7a575ca7af4b017809f685c22`
verify-upgrade3.log | 0 | 3 | `0fedd003d41cedfb0e47767dc0a76ec020d0498fb1c5c123b4d181d0a1dacdd8`
verify-validate1.log | 0 | 12 | `1cba4c78bf5e8ff827bd3bf534232c62e6312e8665b7277714b9e25c4cf7bf04`
verify-validate2.log | 0 | 11 | `b93f48e8abecef4895f212ed916e84ccf9d0bcd982c602b560eb663fcaf09ed4`
verify-validate3.log | 0 | 11 | `6a3cd060d251afc748b0ef2e57b541ddde149bc8ed0150ecacdc9bb48e993057`

</details>
