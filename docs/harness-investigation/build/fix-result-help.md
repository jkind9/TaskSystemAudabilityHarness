# Explain when a result releases work · fix-result-help

Keep the revised help and the corrections in both READMEs. A failed or inconclusive verdict blocks work that requires the result. Tracked evidence must match the commit and the working file. Ordinary ignored files are checked on disk.

- The [initial review](review-intake.md) found a wrong rule and one wording flag in `8c2176d19c28802e7aaacd83799a7cf2aad12adc`. The before test failed on the old help.
- First attempt `b5fb7a037bb32eda7b0a4ab4760df953fac2340f` corrected the verdicts. The step check passed. The diagnostic comparison with dev still stopped. Dev's checker objected to three consecutive openings with the word A. Both reviewers also identified the missing exception for ignored evidence.
- Revert `7413b1a3d6b9dc1fc6ccc7e90345cd0e02bf23b9` restored the original tree `d445d4c64946c4e55e5a8d609e04f2fa51a070fa`. All three commits passed their parent checks. Each suite passed 361 of 363 with the same two history skips.
- Each commit passed all ten dependency cases three times. This includes a measured contradiction the tool still accepts. The retry checked all three descriptions and the ignored-file behaviour. The final script passed against dev. This diagnostic does not freeze a build or authorise a model run.

[Request](../../../task_list/queue/fix-result-help.md) · [Task 196](../../../task_list/done/196_explain_when_a_result_can_release_dependent_work.md) · [Owner direction](../../../task_list/queue/STEERS) · [Runtime, input hashes and history skips](build-setup.md)

Parent `7413b1a3d6b9dc1fc6ccc7e90345cd0e02bf23b9`

Change `f9085988a77f07e8dfd03b2e93e219f8150a2d52`

| | Parent | Change |
|---|---:|---:|
| Promised behaviours that held | 13 of 13 | 13 of 13 |
| Text to read, about tokens | 3171 | 3181 |
| ... working rules | 950 | 950 |
| ... queue guide | 0 | 0 |
| ... messages in the scenario | 2220 | 2230 |
| Words per sentence | 8.8 | 8.8 |
| Sentences over 25 words | 5 | 5 |
| Flagged phrases | 1 | 0 |
| Words in the records and page | 193 | 193 |
| Code lines, without tests | 18056 | 18056 |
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
node tools/redesign/6-changing-queue/check.cjs private/redesign-build
@'
const fs=require('node:fs'),cp=require('node:child_process'),assert=require('node:assert/strict');
const root='private/redesign-build/';
const help=cp.execFileSync(process.execPath,['task-system/task.js','queue','--help'],{cwd:root+'harness',encoding:'utf8'});
for (const doc of [help, ...['README.md','harness/README.md'].map(p=>fs.readFileSync(root+p,'utf8'))]) {
 const text=doc.split(/\r?\n/).find(line=>line.includes(':result')&&/failed/.test(line));
 assert(text&&text.includes('inconclusive'),text);
 console.log(text.slice(0,160));
}
'@ | node
@'
const path=require('node:path'),fs=require('node:fs'),cp=require('node:child_process'),os=require('node:os');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'check-wording-'));
const run=(...args)=>cp.execFileSync('git',['-C','private/redesign-build',...args],{encoding:'utf8'});
run('archive','--output='+dir+'/checker.tar','c423e6b','harness/checks/prose.cjs','harness/scripts/lib/plain-language.js');
cp.execFileSync('tar',['-xf',dir+'/checker.tar','-C',dir]);
const checker=require(dir+'/harness/checks/prose.cjs');
for(const ref of ['8c2176d','b5fb7a0','HEAD']){
 const help=run('show',ref+':harness/task-system/queue.js').split('\n');
 for (const line of help.filter(l=>l.includes('plain wait accepts'))){
 const text=JSON.parse(line.trim().slice(0,-1));
 console.log(ref,text,JSON.stringify(checker.prosePatterns(text).hits));
 }
}
'@ | node
git -C $b revert --no-edit b5fb7a0
git -C $b rev-parse '7413b1a^{tree}' '8c2176d^{tree}'
@'
const fs=require('node:fs'),cp=require('node:child_process'),assert=require('node:assert/strict');
const root='private/redesign-build/';
const help=cp.execFileSync(process.execPath,['task-system/task.js','queue','--help'],{cwd:root+'harness',encoding:'utf8'});
assert.match(help,/ignored files on disk/);
for (const doc of [help, ...['README.md','harness/README.md'].map(p=>fs.readFileSync(root+p,'utf8'))]) {
 const text=doc.split(/\r?\n/).find(line=>line.includes(':result')&&/failed/i.test(line));
 assert(text&&text.includes('inconclusive'),text);
 console.log(text.slice(0,160));
}
'@ | node
node --test --test-name-pattern="a results file git ignores" private/redesign-build/harness/task-system/tests/test_queue_integrity.js
node tools/redesign/gate/gate.cjs c423e6b (git -C $b rev-parse HEAD) --repo private/redesign-build --final
```

Private logs under `private/redesign-logs/fix-result-help/`. Wall time includes any interruption.

File | Exit | Seconds | SHA-256
---|---:|---:|---
before.log | 1 | 1 | `a6053ca54095fb249ee0e798d9794c59124e591a41b5cea29bf4133b8be771b3`
cause.log | 0 | 0 | `7025f4ad412ea1501941a62084c035b8cec4810dabb8522ae1e203e03f72b5c8`
retry-depth.log | 0 | 2 | `7171caffe519ebca4c58a0ac50a0957753f49a1099be296c03b5b44ba81aca83`
retry-docs.log | 0 | 0 | `d517984d237fad31db3f8434b53815fd79e4bc4b8f9a61c41e2f0bdd8f4f9d3b`
retry-final.log | 0 | 34 | `a56a3465fa8adfe4bf9d9ef8201ae7498ba67fc53319e08c03ad6b76c86cf2e6`
retry-focus1.log | 0 | 18 | `8c9f594aebda9565c5493f72a0c38d038fcea562999e710462ad4b7e9aee79a2`
retry-focus2.log | 0 | 18 | `8c9f594aebda9565c5493f72a0c38d038fcea562999e710462ad4b7e9aee79a2`
retry-focus3.log | 0 | 17 | `8c9f594aebda9565c5493f72a0c38d038fcea562999e710462ad4b7e9aee79a2`
retry-gate.log | 0 | 33 | `203461ea853e820a334751a2df925276e7cbaae56b13504ddd1cab4eee44379b`
retry-ignored.log | 0 | 3 | `7a3b92e7631c8b26ebe037c68c85081bc9652c37a295abe397fbadcfa8c9f33c`
retry-suite.log | 0 | 167 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
rule-depth.log | 0 | 4 | `7171caffe519ebca4c58a0ac50a0957753f49a1099be296c03b5b44ba81aca83`
rule-docs.log | 0 | 0 | `a67bc8c8215216304cc588350849f3cb25f0cd0b5db597ac17b375fb03d14b88`
rule-final.log | 1 | 29 | `e5eac6eabb2b38df68da3435f86c7fd3d5dd976064ff2e96c1158b63fe47ec25`
rule-focus1.log | 0 | 16 | `8c9f594aebda9565c5493f72a0c38d038fcea562999e710462ad4b7e9aee79a2`
rule-focus2.log | 0 | 15 | `8c9f594aebda9565c5493f72a0c38d038fcea562999e710462ad4b7e9aee79a2`
rule-focus3.log | 0 | 13 | `8c9f594aebda9565c5493f72a0c38d038fcea562999e710462ad4b7e9aee79a2`
rule-gate.log | 0 | 28 | `55b85c3b5c27fce68a95b58a6748abe1b2b83e91cde1e383f19790c5b80b3df2`
rule-suite.log | 0 | 147 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`
undo-cause.log | 0 | 0 | `613d2d099cdf5d5499d12c4d28a7e34dbd78bb4a8ce24d7799516ed1b3c43277`
undo-depth.log | 0 | 2 | `7171caffe519ebca4c58a0ac50a0957753f49a1099be296c03b5b44ba81aca83`
undo-focus1.log | 0 | 15 | `8c9f594aebda9565c5493f72a0c38d038fcea562999e710462ad4b7e9aee79a2`
undo-focus2.log | 0 | 14 | `8c9f594aebda9565c5493f72a0c38d038fcea562999e710462ad4b7e9aee79a2`
undo-focus3.log | 0 | 13 | `8c9f594aebda9565c5493f72a0c38d038fcea562999e710462ad4b7e9aee79a2`
undo-gate.log | 0 | 27 | `7026a5dde9e45f052c46b740f53130bcd9486e03389ce7d5c9f69ac01f07a9d2`
undo-suite.log | 0 | 147 | `32696b72af434b250fa347e73fa32f69863db469bed51dfea8db560cc00d3f5a`

</details>
