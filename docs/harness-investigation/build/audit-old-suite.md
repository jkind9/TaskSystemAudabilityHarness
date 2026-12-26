# Why 112 old tests failed

Accept the accounting of the old failures. Keep deployment on hold. All 112 failures trace to changes in the reviewed build. That explains the count. It cannot establish that every removal is safe or that the retained build has no regressions.

## Evidence

In a disposable copy of `8c2176d19c28802e7aaacd83799a7cf2aad12adc` we replaced the two test directories with those from `1c82b255eb7b81f3372b2e7b86f83f38572c6652`. Node 22.21.0 reproduced [task 195](review-intake.md) with 301 passes, 112 failures and two history skips out of 415. The runner SHA-256 is `aa214d45695e0c55c8626415655a722017088c6a88571d5e797ed3a02fab378e`. We removed only its display limit in memory. The frozen tool is unchanged.

The earlier log displayed 41 failed test names. The new index contains all 112. Ten failures count whole files. Their own output is in file-errors.log. A failure at import can prevent other assertions from running. A test expecting a refusal can also pass because a command disappeared. Do not treat the 301 passes as a compatibility score.

## Where the assumptions changed

Counts use the first failing assertion or the failing file. Three independent reviewers checked the command, installation and measurement changes. The counts script reconciles each test file with the classification below. It checks arithmetic only.

| Earlier expectation | Failures | Decision and remaining coverage |
|---|---:|---|
| [Old board commands](build-cut-commands.md) | 57 | 44 move previews and transitions include a nested Git test. Another eight concern move, start and new. Two board scope cases, one missing Git case and two worktree cases use retired paths. Tests now exercise begin and close, receipts, staged peers and repository boundaries. The old HIGH and CRITICAL start restriction went with start. |
| [Removed hooks and mixed command probes](build-cut-commands.md) | 25 | 21 call the removed session writer. Four files call the old completion, experiment or language hooks, including a mixed test of retired commands. Current tests cover the active note, single reminder, ownership and experiment settings. Transcript reconstruction and the former completion checks are gone. |
| [Catalogue](build-cut-catalogue.md) | 5 | One profile imports the deleted skills list. Two uninstall cases expect a skills folder or link. One assumes web rules and one the default style. The new tests check retained script links and personal settings. The [separate style issue](fix-style-upgrade.md) required a fix. |
| [Queue instructions](build-cut-guide.md) | 3 | Two expect skill documents. One rejects the addition of queue to the guide. The command list and rule coverage now run against help. |
| [Optional tools](build-cut-extras.md) | 10 | Six file failures cover the worktree planner, diagram, report, structure, totals and prose. The other four expect the old propagation path, two automatic structure measures or a 12-line repetition report. Optional tests cover these. Automatic prose, unused code and project structure reports are gone. |
| [File size](build-warnings.md) | 7 | Four edit checks and three finish checks expected refusals or the old message. Warning tests cover growth, a shrinking file, session scope, Python and Svelte. Production duplication still blocks closure. |
| [Nesting](build-warnings.md) | 5 | Two input tests, two without subprocesses and one finish test expected complexity scores or identical fallback output. The trial measures nesting and warns when it cannot finish the check. |

On the [retained tree](retry-reports.md), 43 of 43 selected tests passed in each of three runs. They cover board scope, saved changes, staged files, missing tools, size warnings, transition guards and optional structure counts. Both versions can allow one added line to complete an existing six-line match. The optional check counts 12 lines across both locations. The [version checks](check-tagged.md) ran separately.

Input Git trees were `89d56e4c2ac9b6dcff582ef9e13df65bf7db2054` for the reviewed harness, `0bfeebc53a09d53de0809e63371dd2301160673c` for task tests and `af16f8be1666a9a9af1cac74b236d4f8a8509b1c` for hook tests.

[Request](../../../task_list/queue/audit-old-suite.md) · [Task 202](../../../task_list/done/202_classify_failures_from_the_old_tests.md) · [Runtime and input hashes](build-setup.md)

Retained commit b7b0d04ec36208f6c281f6305c5dfccec21d6d77. No benchmark tokens used.

<details>
<summary>Reproduction and private logs</summary>

```powershell
$b='private/redesign-build'
$s='private/redesign-start'
git -C $b diff 1c82b25 8c2176d -- harness/task-system/tests harness/scripts/hooks/tests harness/optional/tests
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
const runner=fs.readFileSync('tools/redesign/run-harness-tests.cjs','utf8').replace('.slice(0, 2500)','');
const run=cp.spawnSync(process.execPath,['-e',runner,'runner',scratch],{env,encoding:'utf8',windowsHide:true,maxBuffer:32000000});
console.log(run.stdout,run.stderr);process.exitCode=run.status??2;
'@ | node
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
const cases=['harness_invariants','install_profile','lean_checks','queue_flow','report','structure','usage_totals'].map(n=>'task-system/tests/test_'+n+'.js');
cases.push(...['hyperparam_gate','plain_language_gate','worktree_fleet'].map(n=>'scripts/hooks/tests/test_'+n+'.js'));
delete env.ECC_TASK_FLOW;
const run=cp.spawnSync(process.execPath,['--test','--test-reporter=tap','--test-concurrency=2',...cases],{cwd:target,env,encoding:'utf8',windowsHide:true,maxBuffer:32000000});
console.log(run.stdout,run.stderr);process.exitCode=run.status??2;
'@ | node
@'
const fs=require('node:fs'),assert=require('node:assert/strict');
const full=fs.readFileSync('private/redesign-logs/audit-old-suite/full.log','utf8');
let file='',n=0;
const groups={};
for(const line of full.split(/\r?\n/)){
 if(/^(task-system|scripts\/hooks)\/tests\/test_.+\.js$/.test(line))file=line;
 if(!/^not ok \d+ - /.test(line))continue;
 assert.ok(file);
 (groups[file]??=[]).push(line.replace(/^not ok \d+ - /,''));
 n++;
}
for(const [name,tests] of Object.entries(groups).sort()){
 console.log(name,tests.length);
 for(const test of tests)console.log('  '+test);
}
console.log('Files',Object.keys(groups).length,'failures',n);
assert.match(full,/415 tests, 301 passed, 112 failed, 2 skipped/);
assert.equal(n,112);
'@ | node
@'
const fs=require('node:fs'),assert=require('node:assert/strict');
const index=fs.readFileSync('private/redesign-logs/audit-old-suite/index.log','utf8');
const files=new Map([...index.matchAll(/\/test_(\w+)\.js (\d+)/g)].map(([,name,n])=>[name,Number(n)]));
assert.equal(files.size,25);
const groups={
 commands:{dry_run:44,transition_guards:8,board_scope:2,no_git:1,review_regressions:2},
 hooks:{session_handoff:21,stop_once:1,hyperparam_gate:1,plain_language_gate:1,harness_invariants:1},
 catalogue:{install_profile:1,uninstall:2,instruction_load:1,review_regressions:1},
 help:{rules_kept:2,lean_flow:1},
 optional:{worktree_fleet:1,queue_flow:1,report:1,structure:1,usage_totals:1,lean_checks:1,live_queue_regressions:1,review_regressions:1,lean_flow:2},
 size:{size_gate_scope:4,lean_flow:3},
 nesting:{finish_inputs:2,lean_nospawn:2,lean_flow:1}
};
for(const [group,counts] of Object.entries(groups)){
 for(const [file,n] of Object.entries(counts))files.set(file,files.get(file)-n);
 console.log(group,Object.values(counts).reduce((a,b)=>a+b));
}
for (const [file,left] of files)assert.equal(left,0,file);
console.log('All 25 file counts reconcile.');
'@ | node
node --test private/redesign-build/harness/task-system/tests/test_board_scope.js private/redesign-build/harness/task-system/tests/test_overnight_calls.js private/redesign-build/harness/task-system/tests/test_live_queue_regressions.js private/redesign-build/harness/task-system/tests/test_lean_nospawn.js private/redesign-build/harness/task-system/tests/test_size_gate_scope.js private/redesign-build/harness/task-system/tests/test_transition_guards.js private/redesign-build/harness/optional/tests/test_structure.js
```

Private logs under `private/redesign-logs/audit-old-suite/`. Times include concurrent checks.

File | Exit | Seconds | SHA-256
---|---:|---:|---
counts.log | 0 | 0 | `5580cd52b0554b79e1d392bac2d3e075a270bd9200e9f7791643da6ea4c8ac7f`
file-errors.log | 1 | 4 | `d43a609bf2e7afaed9b8172a9e96364776bcb3b506a4fb47fe6630b1161b5af4`
full.log | 1 | 173 | `90a7e1b2efe5b2d66cdf569069a8884993e2679225d80a8d24625b5c44879278`
index.log | 0 | 0 | `33706d951cd890f4fe82b4d82da14b71d1a7e88d7ab31a725c3f63acef9bb7b9`
retained1.log | 0 | 30 | `dd35f74fb635333d9b5ede1c65062a5af5e73879a8d9f0a7048cd0f55de7b0c8`
retained2.log | 0 | 29 | `24ae63b12cbc2dcfe904772461b6471bf0261c3e91a6ef79e8dd9adc9c450f8d`
retained3.log | 0 | 29 | `9b789a2b586af72307ab03ed4aea650d49dfeef19a89644c67c6b08b3feb7035`

</details>
