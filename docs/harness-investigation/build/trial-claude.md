# Claude Haiku 5.5 trial

**Inconclusive. All 60 sessions lack observations.** The [launch hold](../../../task_list/queue/stage-updates/32ac4006d90769eb7e14e0629b8101d71d8bcde381aa7e1ee580e84cc183305a.json) applies. I made zero benchmark calls and spent zero benchmark tokens or dollars. No lead or helper started in this check. There were no model failures, retries, waits for workers or external grades. Successes, actual delegation and comparative costs remain unknown. No neighbouring pair supports a change.

[Task 238](../../../task_list/queue/trial-claude.md) requires every session and a complete meter. The [plan](trial-plan.md) proposes 120 million raw tokens, US$36 and 15 unattended hours for Haiku. Only the offline design was adopted.

## Offline check

At candidate `f1385bf2fcc5abab1729fb02c081d978b9db1acb`, the following check used Node 22.21.0 and Git. Run from candidate with the original local rehearsal available. Read the frozen files under `private/conductor-trial/p236-Fnv8zf`. Use the nested `private/conductor-trial` for the three JSON files. The check reads the files in place. It never invokes a campaign.

- All 13 SHA-256 values matched the [approval sheet](trial-plan.md). The source commit was `fa0c83e1368b569b8ae0b2954582c63872ce6f73`. Study 6 resolved to `79db5bc4b15c3c12139b5f69bdba1dc56170179e`. Both local build repositories resolved the four short names to the full commits below. The first probe selected the wrong commit from the report. Scoping the lookup to its offline evidence section corrected the check.
- The H order matched the plan row by row. The [runner](../../../tools/redesign/8-conductor/trial.cjs) writes receipts under `runs`. Both trial roots lacked that directory. The scratch directory was absent too. The event files under the build's older prelaunch archive belong to a different comparison. The [untouched layouts](trial-plan.md) test the grader only.
- The working copy differed at `tools/discern`, `worker.cjs` and `plan.cjs`. The live trial folder lacked both plan and order files. The pinned Claude Code 2.1.332 binary and Python kit were absent. The [practice repair](practice-meter.md) still lacks an enforceable live token limit. The frozen runner schedules four leads and counts helper requests. The approved design requires one lead and verified child charges.

| Version | Commit | Scheduled | Recorded starts | Missing |
|---|---|---:|---:|---:|
| 1 | `2f06f5cd0857e5f37552b48ea1f1263aea61d006` | 15 | 0 | 15 |
| 2 | `4a0b68826766c326c362dc89d457d8e51b5fb945` | 15 | 0 | 15 |
| 3 | `29b39980b3440c8cc5dae0adc148515bd170c218` | 15 | 0 | 15 |
| 4 | `f754298e979db125477e6257f4f5ae32f12f0c18` | 15 | 0 | 15 |

[Independent schedule review](../../../task_list/checks/236.json) confirmed both client schedules. The [meter review](meter-preflight.md) also found that completed usage leaves outstanding spend unbounded.

<details>
<summary>Repeat the offline check in PowerShell</summary>

```powershell
@'
const fs=require('node:fs'),git=(...a)=>require('node:child_process').execFileSync('git',a,{encoding:'utf8'}).trim(),assert=require('node:assert/strict')
const page=fs.readFileSync('docs/harness-investigation/build/trial-plan.md','utf8')
const base='./private/conductor-trial/p236-Fnv8zf/', dir='private/conductor-trial/'
const {hashPart}=require(base+'tools/redesign/gate/freeze.cjs')
const hashes=Array.from(page.matchAll(/^([a-z0-9./-]+) ([a-f0-9]{64})$/gm))
assert.equal(hashes.length,13)
for(const [,name,expected] of hashes){
 const path=name.startsWith('tools/')?name:dir+name
 assert.equal(hashPart(base+path),expected)
 if(!fs.existsSync(path)) console.log('Missing locally',path)
 else if(hashPart(path)!==expected)console.log('Working copy differs',name,hashPart(path))
}
const [source,study]=page.slice(page.indexOf("Use candidate")).match(/\b[a-f0-9]{40}\b/g)
assert.equal(git('rev-parse',source+'^{commit}'),source)
assert.equal(git('rev-parse','refs/archive/2026-11-27/study6-contained-retest'),study)
const plan=require(base+dir+'trial.json')
const rows=require(base+dir+'order.json').filter(s=>s.client==='H')
assert.deepEqual(rows,plan.rows.map(r=>({id:'H/'+r.id,client:'H',caseId:r.case,commit:plan.versions.find(v=>v.name===r.version).commit.slice(0,7)})))
assert.equal(new Set(rows.map(r=>r.id)).size,60)
for(const v of plan.versions){
 assert.ok(page.includes(v.name+' '+v.commit))
 for(const p of [dir,base+dir])assert.equal(git('-C',p+'build','rev-parse',v.commit.slice(0,7)+'^{commit}'),v.commit)
 const cases=rows.filter(r=>r.commit===v.commit.slice(0,7))
 assert.equal(new Set(cases.map(r=>r.caseId)).size,15)
}
for(const root of [dir+'runs',base+dir+'runs','C:/tmp/h6/discern/']){
 assert.equal(fs.existsSync(root),false,root)
 console.log('Absent',root)
}
for(const path of ['C:/tmp/h6/bin/claude.exe','C:/tmp/h6/discern/python/python.exe'])assert.equal(fs.existsSync(path),false,path)
console.log('13 frozen hashes, 4 commits and 60 H rows match.')
'@ | node
```

</details>

## Smallest next check

On the prepared PC, rehearse one isolated lead and one simulated helper without a model. Hide the grader and other runs. Prove that an outstanding team reservation blocks an over-budget start. Drop a child receipt and restart. Require the missing charge to keep dispatch stopped. Then verify a complete parent and child bill counts once. Before release, freeze the revised runner and order, confirm enforceable provider limits and available balance, and obtain approval for the budget and lift of the launch hold.

Worker `/root/trial_gate` used GPT-6.2 Sol at medium effort. Project worker usage and cost are unknown. Ordinary PowerShell startup returned access denied. The approved shell ran the corrected offline check with exit 0.
