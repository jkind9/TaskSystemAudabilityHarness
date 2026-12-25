# Keep unclear results from releasing dependent work · build-hold

Keep the hold for both offers and direct claims. Review the underlying numbers separately. The tool cannot spot a wrong verdict from the label alone.

- The parent held the first 2 failed cases. It wrongly offered B on the first unclear case, where counts disagreed. The check stopped there.
- On each of 3 runs, 2 failed and 4 inconclusive outcomes blocked both paths. All 10 queues still offered cleanup and independent work when requested. Three clear outcomes allowed dependent work.
- The tenth case hid counts of 3 and 9 under a measured verdict. The queue allowed B in all 3 runs. This matches the scripted rule. Treat the contradictory evidence as inconclusive in real use.
- The scenario now passes all 13 behaviours. Its estimated reading cost fell by 142 tokens. The records and page grew by 9 words. The figures measure one scripted path.
- [Patch](../redesign/patches/6-hold.patch) SHA-256 `a4d23050c69ef649494c4be443b7202d4205643819f0641030be11b318f7be39`. [Check](../../../tools/redesign/6-changing-queue/check.cjs) SHA-256 `c3f4d03dc15ed1f552455a263a3dcda9f8d65680bf26f03b4c6c0f6e399e8140`.

[Request](../../../task_list/queue/build-hold.md) · [Task 193](../../../task_list/done/193_step_6_hold_back_work_after_an_unclear_result.md) · [Owner direction](../../../task_list/queue/STEERS) · [Runtime, input hashes and history skips](build-setup.md)

Parent `f55c319f4bf58df95e6a3ca0c056b5d683b8ad4d`

Change `62d7101d34acdaa6c465f0e53db1e9c0f18a0c94`

| | Parent | Change |
|---|---:|---:|
| Promised behaviours that held | 12 of 13 | 13 of 13 |
| Text to read, about tokens | 3313 | 3171 |
| ... working rules | 950 | 950 |
| ... queue guide | 0 | 0 |
| ... messages in the scenario | 2362 | 2220 |
| Words per sentence | 8.8 | 8.8 |
| Sentences over 25 words | 5 | 5 |
| Flagged phrases | 1 | 1 |
| Words in the records and page | 184 | 193 |
| Code lines, without tests | 18025 | 18027 |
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
$patch=(Resolve-Path docs/harness-investigation/redesign/patches/6-hold.patch).Path
git -C $b apply --check $patch
git -C $b apply $patch
node tools/redesign/6-changing-queue/check.cjs private/redesign-build
```

Private logs under `private/redesign-logs/build-hold/`. Wall time includes any interruption.

File | Exit | Seconds | SHA-256
---|---:|---:|---
before.log | 1 | 3 | `9233c30b0a1aa7c10b24eebe12612ff98bb6c4db34dcad554c0d18b309dd95bb`
hold-depth.log | 0 | 2 | `a29cba6c38ac3a897c023e355c38b02ef687c4deabd0618f3ecb8d8ac2840755`
hold-focus1.log | 0 | 14 | `8c9f594aebda9565c5493f72a0c38d038fcea562999e710462ad4b7e9aee79a2`
hold-focus2.log | 0 | 13 | `8c9f594aebda9565c5493f72a0c38d038fcea562999e710462ad4b7e9aee79a2`
hold-focus3.log | 0 | 12 | `8c9f594aebda9565c5493f72a0c38d038fcea562999e710462ad4b7e9aee79a2`
hold-gate.log | 0 | 25 | `2b83413535e58a7bf09ec98e141e358e17b04234ab90160b275adf8f55068334`
hold-suite.log | 0 | 139 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`

</details>
