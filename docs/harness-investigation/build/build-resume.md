# Read the current instructions after takeover · build-resume

Keep the reminder to reread SESSION.md before resuming. The reply alone left the draft blue in all 3 runs. Only the page supplied the change to amber. This tests a scripted reader. A person or model could still miss the reminder.

- Before the change the takeover reply omitted the page. The [interruption check](../../../tools/redesign/4-long-work/check.cjs) stopped at that assertion. Its input SHA-256 was `5d3854c25b1816913ebf4c709c6a59057960434728b50904604987db6aab3acb`.
- In 3 of 3 runs the command blocked an unconfirmed takeover. After confirmation the new session held only C. It saved amber at width 7, preserved A and B and offered D next. The three logs have the same digest.
- Leaving out any one of six facts made two different actions look possible in the fixture. The scratch hash accepted the original and rejected missing and changed content. The first PC replay remains separate.
- The table compares with the immediate parent. One promised behaviour still needs the next step.

[Request](../../../task_list/queue/build-resume.md) · [Task 192](../../../task_list/done/192_step_5_resume_interrupted_work.md) · [Owner direction](../../../task_list/queue/STEERS) · [Runtime, input hashes and history skips](build-setup.md)

Parent `fa2831ada6acb06f960ee9e11b3ecdf7b48c3a23`

Change `f55c319f4bf58df95e6a3ca0c056b5d683b8ad4d`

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
| Code lines, without tests | 18025 | 18025 |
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
node tools/redesign/4-long-work/check.cjs private/redesign-build
```

Private logs under `private/redesign-logs/build-resume/`. Wall time includes any interruption.

File | Exit | Seconds | SHA-256
---|---:|---:|---
before.log | 1 | 4 | `2c677245c07335e1a4619fb0f179fdd506b8d1fb8e62d99443d175737002c4db`
takeover-depth.log | 0 | 2 | `a29cba6c38ac3a897c023e355c38b02ef687c4deabd0618f3ecb8d8ac2840755`
takeover-focus1.log | 0 | 7 | `2220b29a1047c91cda8e9eb9a14f076d0e893bb60618e7a0a555fdc4d41f19fa`
takeover-focus2.log | 0 | 7 | `2220b29a1047c91cda8e9eb9a14f076d0e893bb60618e7a0a555fdc4d41f19fa`
takeover-focus3.log | 0 | 6 | `2220b29a1047c91cda8e9eb9a14f076d0e893bb60618e7a0a555fdc4d41f19fa`
takeover-gate.log | 0 | 25 | `608c465f189155594de447808ebcc95d958e55987989abfd9487ab6c5ddc108e`
takeover-suite.log | 0 | 122 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`

</details>
