# Preserve the selected writing style across folder changes · fix-style-upgrade

Keep the revised upgrade. The installer now checks the previous installation record before removing its default style. It keeps the old link and warns if the style is personal or its origin is unknown. Keep that folder available while anything refers to it.

- The parent `9a77de8c35378ae46d94cb28780c61b0d9e6d5c7` left a missing style selected after upgrades from both dev and the older trial. The first draft passed a test for the default. Two reviewers identified a custom-style failure. The extra test reproduced the broken link.
- The first committed attempt `0b90f4d86da16373c677d63f301d089d7ba225ce` preserved custom styles. It passed the comparison with dev and three rounds of two upgrades. The focused run failed 1 of 18 tests. The full suite failed 1 of 365, with 2 skips. Reading invalid settings earlier changed whether the Codex directory existed before a retry. The later removal left an extra directory.
- Revert `317860f34260e53bb9ead99bedd561b2afea9f96` restored the exact parent tree `92dcedd948c05efb8c62aac164c35331dec9f399`. Its 17 checks passed three times. The suite passed 362 of 364 with two history skips. The retry identifies the previous style link first and reads settings at the original point.
- All 18 focused checks passed three times. The test includes a dedicated record, a shared name, missing history and a custom file. Across three runs from both earlier builds, all six upgrades cleared the default. Removal matched all 18 top-level entries examined in each home. This checks files and link targets. It does not cover every file inside personal folders.
- Each parent comparison passed. The retained version also passed the diagnostic comparison against dev. Separate installs still showed 316 old skill preferences and a link to prior approval rules. We left approval handling alone. Review those dependencies before retiring any old folder.

[Request](../../../task_list/queue/fix-style-upgrade.md) · [Task 199](../../../task_list/done/199_retire_only_the_old_managed_writing_style_on_a_fol.md) · [Owner direction](../../../task_list/queue/STEERS) · [Runtime, input hashes and history skips](build-setup.md)

Parent `317860f34260e53bb9ead99bedd561b2afea9f96`

Change `f7f8aa271a6f651be7ec1172e62703e7a9aa8f79`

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
| Code lines, without tests | 18058 | 18089 |
| Functions nested over three levels | 0 | 0 |
| Deepest nesting | 3 | 3 |
| Copied lines | 402 | 402 |
| Files over 800 lines | 1 | 1 |

Suite on the change above · 365 tests, 363 passed, 0 failed, 2 skipped. No benchmark tokens used.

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
node --test --test-name-pattern="an upgrade in a separate checkout" private/redesign-build/harness/task-system/tests/test_install_profile.js
node --test private/redesign-build/harness/task-system/tests/test_install_profile.js private/redesign-build/harness/task-system/tests/test_review_regressions.js private/redesign-build/harness/task-system/tests/test_uninstall.js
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
node tools/redesign/gate/gate.cjs c423e6b (git -C $b rev-parse HEAD) --repo private/redesign-build --final
git -C $b revert --no-edit 0b90f4d
git -C $b rev-parse '317860f^{tree}' '9a77de8^{tree}'
```

Private logs under `private/redesign-logs/fix-style-upgrade/`. Wall time includes any interruption.

File | Exit | Seconds | SHA-256
---|---:|---:|---
before-roots.log | 1 | 6 | `deeaa72eed02d34434dc4656c4d136fa680f3dcbc923888faa044dea8bbbd4ba`
before.log | 1 | 1 | `2af279f1ed1a3b8e4f1ccb42064a5f579bcee8cc91d5cd8547d890c6c7096ee1`
change-depth.log | 0 | 2 | `9f2dd6e46dadb6abae534a16e485f20b76991ad9d7392340fb8a2e516247baba`
change-final.log | 0 | 32 | `79485d24454b3c5826a1b0d02a38abee5fb2bd0ae9874bc1d939d47041baec09`
change-focus1.log | 0 | 8 | `f73ad8aa30ada8e8134ba5f83842d715dd4c870fef702f68ff810fca4d307ef4`
change-focus2.log | 0 | 7 | `783251796c73e331fd91128ba365de4ccfcb6a115f6433d2fa86492a6b6e6681`
change-focus3.log | 0 | 7 | `e6cfc48eab96c316c7e939862ca50f69b71e3a82d1f373ceef6c366d7b9870cb`
change-gate.log | 0 | 32 | `073fc3c102653074137cfe33eee8afc3dd3b6cda7e585aef58957ab022138972`
change-profiles1.log | 1 | 5 | `6b4848be4eda70f62b0e3d1dbb90c93441d586b64910e48cc882ce0dbede2764`
change-suite.log | 1 | 165 | `246216b85fd30ab9f6f31d8dfb85c4a20ed6cd4b07ad10f0b88a0f94c9afe197`
custom-before.log | 1 | 1 | `d007e6987f95d641196dd7d5fc0a6e506e9a60ad161fdfb5241f72e5c8c47d16`
custom-direct.log | 0 | 2 | `004b707d06bd4d0ded82a0cb5a2c303055c95234cca69c0ffd38a16833303820`
redone.log | 0 | 1 | `784a028fba212bf3a36698cec93a7adbb6445d413bd53fe08f66075d6ec23ad6`
retry-depth.log | 0 | 3 | `9f2dd6e46dadb6abae534a16e485f20b76991ad9d7392340fb8a2e516247baba`
retry-direct.log | 0 | 2 | `d2663e6510237478b90bf2c416003d5ca2a7d9a781da74b20eceff8547d11184`
retry-final.log | 0 | 35 | `7902b32f33ba921dfd891a4bbb6c19e4d078a0286842d551ae6443a6caff8cdd`
retry-focus1.log | 0 | 10 | `3048ac6ddc0ed3c972bd3e7afc7127fb3ab3cc53d0199eb0fc0f192c61841f62`
retry-focus2.log | 0 | 8 | `a132986e40255fc348faeb16efc671dd72eea97e4361ea5c3ce7b9f901b12ffe`
retry-focus3.log | 0 | 6 | `5491b5ae16a8f0a02037b8f25c3f8bdba113c2ff948faa30fb2b5a459a0065ee`
retry-gate.log | 0 | 34 | `dea3180f9527a6a431906ed63bf3c0e0ed64afeb16ee2fe4cb90121125f91c53`
retry-profiles1.log | 0 | 5 | `a410d69a776e3b7433d36cf45a4d270cf590827a69d0cfd7e766fc4b7c3290eb`
retry-profiles2.log | 0 | 5 | `7cce8d2819913b915bb640e99908cec741498a287f254f3097c6be2e7b1026ae`
retry-profiles3.log | 0 | 5 | `f62bf23c68bae2928d09d216d45e92a33bc93958c4f0aab92acf33c48ca5c18c`
retry-suite.log | 0 | 163 | `26de153ebc32b3609c40f0650e69c223899994a367936700ca56e094fa157c49`
undo-depth.log | 0 | 2 | `7171caffe519ebca4c58a0ac50a0957753f49a1099be296c03b5b44ba81aca83`
undo-focus1.log | 0 | 4 | `89b42fc403650ce81f01a73012ba7f3e21dc0a656196d1a12bf3336930082850`
undo-focus2.log | 0 | 4 | `1b67b2461fffc9d4ec47dbff56f180090ec0eda49ed60b6f5b39f62435dc9b1e`
undo-focus3.log | 0 | 4 | `df2853e230b25ba20d08236693a9f5bf48d442c49815193fec167a46de5d981c`
undo-gate.log | 0 | 29 | `92153c3422e8018af6a863eac5620b12f7c9be28beecd07558d769ea867d957c`
undo-suite.log | 0 | 157 | `7a5b0ef048b87cdd5d3a157662dc6d8d641cf0f76e869e6a415b0e29ba833bd4`

</details>
