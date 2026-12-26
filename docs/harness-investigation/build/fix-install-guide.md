# Run validation from the optional tools folder · fix-install-guide

Keep the corrected installation and update guide. The old path failed the file check. Both commands now resolve to the retained validator. The guide also identifies the separate test home, optional checks, removed catalogue, file size warning and remaining duplicate block.

In 3 of 3 fresh scratch homes, the documented installer and update passed all 22 checks each. Removal succeeded in every case. The comparison with dev was diagnostic. These fresh installs do not cover replacing a prior checkout. The next item covers that case.

[Request](../../../task_list/queue/fix-install-guide.md) · [Task 198](../../../task_list/done/198_correct_the_installation_and_update_instructions.md) · [Owner direction](../../../task_list/queue/STEERS) · [Runtime, input hashes and history skips](build-setup.md)

Parent `c29a7a30b27e5d5353cf99a28a176adb54ff5dd3`

Change `9a77de8c35378ae46d94cb28780c61b0d9e6d5c7`

| | Parent | Change |
|---|---:|---:|
| Promised behaviours that held | 13 of 13 | 13 of 13 |
| Text to read, about tokens | 3235 | 3235 |
| ... working rules | 950 | 950 |
| ... queue guide | 0 | 0 |
| ... messages in the scenario | 2284 | 2284 |
| Words per sentence | 8.8 | 8.8 |
| Sentences over 25 words | 5 | 5 |
| Flagged phrases | 0 | 0 |
| Words in the records and page | 193 | 193 |
| Code lines, without tests | 18058 | 18058 |
| Functions nested over three levels | 0 | 0 |
| Deepest nesting | 3 | 3 |
| Copied lines | 402 | 402 |
| Files over 800 lines | 1 | 1 |

Suite on the change above · 364 tests, 362 passed, 0 failed, 2 skipped. No benchmark tokens used.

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
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root='private/redesign-build',first=fs.readFileSync(root+'/README.md','utf8').split('## Install')[1].split('## Everyday')[0];
const checks=first.match(/node [\w/]+validate\.cjs/g);
assert(checks.length>=2,checks);
for(const cmd of checks)assert(fs.existsSync(path.join(root,'harness',cmd.split(' ')[1])),cmd);
console.log(checks.length,'validator commands resolve');
'@ | node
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
for(const pass of ['install','update']){
 console.log(pass);
 run('tools/install.cjs');
 run('optional/validate.cjs');
}
run('tools/uninstall.cjs');
'@ | node
node tools/redesign/gate/gate.cjs c423e6b (git -C $b rev-parse HEAD) --repo private/redesign-build --final
```

Private logs under `private/redesign-logs/fix-install-guide/`. Wall time includes any interruption.

File | Exit | Seconds | SHA-256
---|---:|---:|---
before.log | 1 | 0 | `1f8b4a84a2dc585697b0ff53cb866e193e2539d0c2945c890709252915af4b62`
change-depth.log | 0 | 2 | `7171caffe519ebca4c58a0ac50a0957753f49a1099be296c03b5b44ba81aca83`
change-final.log | 0 | 30 | `bf619c4ef0d1d0cf3c9f61509ca9326a633a8c7f7b5d939de4d4585330f2d223`
change-focus1.log | 0 | 29 | `35416fc43cb7483fdc9450ef09ce273926024954407c98e0944dd149fefd6cad`
change-focus2.log | 0 | 24 | `a9884ced3682db8974f9fdb52b4e3136422df1a32c11fadba1c01d34a28cae7c`
change-focus3.log | 0 | 24 | `6422a2c9fae19127d9499dd91385d80849b88e9ecc6d4bba9024936c322d6484`
change-gate.log | 0 | 29 | `675eaf8753e86c6ae215e73fd04de1c7dc0e5c6bbab444261bdd4d8b0ef803b7`
change-paths.log | 0 | 0 | `0d80d6f1bdb45f8ea250f83fa37f3694c39bcba88fa3c2c29c91dcaf9f937adf`
change-suite.log | 0 | 152 | `7a5b0ef048b87cdd5d3a157662dc6d8d641cf0f76e869e6a415b0e29ba833bd4`
paths.log | 0 | 0 | `0d80d6f1bdb45f8ea250f83fa37f3694c39bcba88fa3c2c29c91dcaf9f937adf`

</details>
