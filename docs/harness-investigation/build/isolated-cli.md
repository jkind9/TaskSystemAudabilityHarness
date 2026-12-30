# Queue commands stay on the selected build

**Keep the fix in the isolated redesign.** A fixed home path sent a scratch worker to another copy of the CLI. The fault reproduced without a PowerShell profile. Six fresh scratch commits verified the correction. The live installation, development tree and historical inputs stayed unchanged.

## What switched builds

The [request](../../../task_list/queue/isolated-cli.md) follows the [Windows investigation](codex-lead-bug.md). On parent `2f06f5cd0857e5f37552b48ea1f1263aea61d006`, I put the same source in two locations under one disposable home and working folder. Both paths contained spaces. Both runs used PowerShell 7.7.1 with `-NoProfile`, Node 22.21.0 and Git 2.50.1.windows.1.

| Where the worker started | Where the printed claim and finish pointed before | Where they point now |
|---|---|---|
| Separate scratch build | Scratch home, wrong copy | Separate scratch build |
| Scratch home under `.claude` | Scratch home | Scratch home |

The parent printed `node "$HOME/.claude/task-system/task.js"` in both locations. I resolved that string against the disposable home and used the original entry to inspect both prompts safely. The compact brief already derived the path from its own folder.

On redesign `d6fac0fee8a8c31bb4b6f97473db071ed3298156`, `queue-routing.js` supplies the quoted path to both brief formats. The briefs define `T` once as shorthand for the command. Replace `T` with that command when running a step. Plain `next`, the close prompt and the missing-check retry print the full command. The correction covers ordinary paths with spaces. Shell metacharacters and switching machines between steps were outside this test.

## Check the result

The [step comparison](../../../tools/redesign/gate/README.md#check-a-change) held 13 of 13 behaviours. Estimated reading increased from 3,318 to 3,415 tokens with the longer paths. Production lines rose from 18,138 to 18,139. The original comparison and release decision remain separate.

The first attempt, `373d9cca0a1641829bfbe051389e051c3de3fe19`, passed the step gate. Its suite had 369 passes, one failure and two skips. The manual commit test matched a path with `\S+`, which excludes spaces. It now requires the quoted path and checks its identity against the fixture's CLI. Only that test differs between the two attempts. The final suite passed 370 tests. The two installation tests require the separate harness history with tags v1 and v2.

For each replay, create a new Git repository with a base commit and author. Use a fresh home. Extract `git archive <revision>:harness` into `scratch build` and `scratch home/.claude`. Set `HOME` and `USERPROFILE` for the child processes to the scratch home. In each repository start with the matching `task-system/task.js` as `$cli`.

```powershell
node $cli queue goal --goal 'Check queue guidance' --target 'Record a marker' --done 'Read the marker in Git'
node $cli queue add 'Write marker A' --id step-a --adopt-if 'A is the only line.'
node $cli next step-a --brief
node $cli next
```

Use the quoted path from **Claim it** as `$claim` and the path from **Close it** as `$finish`. Require each to resolve to the starting CLI before executing it.

```powershell
node $claim begin --from step-a --files a.txt
Set-Content a.txt A
if ((Get-Content -Raw a.txt).TrimEnd() -cne 'A') { throw 'wrong marker' }
node $finish finish --item step-a --checked 'Get-Content a.txt -> A' --verdict adopted --result a.txt --summary 'Verified marker A.' --left none --commit 'Record marker A' --next
git show HEAD:a.txt
git show HEAD:task_list/results.jsonl
git rev-parse HEAD:a.txt
Get-FileHash a.txt
```

Each committed row named `step-a` and verdict `adopted`. All six read back `A`. Each Git blob matched `f348826bc876717668c6964ebee6bdac7a51f93f`. Each file matched SHA-256 `26ffd5886253906a36a7ea0f6e26056fc36472626cb4894bcb100a34dc69d1db`.

| Replay | Separate scratch build | Scratch home |
|---|---|---|
| 1 | `a67d438f2da7aafda0ecead49740be9f86db1d46` | `8e2faec5d12ac3dfcd304ff441e87cc9231b1cde` |
| 2 | `e17bb57053c693379b9731428db3651268e74124` | `ef9e14f818282d7e2bac1373aadde5ef246e47ba` |
| 3 | `cd13714d7f27d2b2b056fd1cbeef7ce96d7bf0da` | `7c7fc7f04e5b5cb972e744ab0a2df0802e1a0335` |

## Commands and evidence

Run from candidate with the tools at `4daab70fbbca8006625abd5f17d5ec7c631694e2`. The test scripts did not change during the run. The logs and disposable copies stay under `private/redesign-logs/isolated-cli/`. The nested repository required its own file claim. Its local task 111 closed in `work/`. The clean test copy and retained redesign contain only the five source and test changes.

```powershell
$log = 'private/redesign-logs/isolated-cli'
$build = "$log/final"
$tests = "$build/harness/task-system/tests"
node --test "$tests/test_cli_location.js" "$tests/test_fewer_steps.js" "$tests/test_fast_scenarios.js"
node tools/redesign/run-harness-tests.cjs $build
node tools/redesign/gate/gate.cjs 2f06f5c d6fac0f --repo $build
node tools/redesign/6-changing-queue/check.cjs $build
node --test private/redesign-build/harness/task-system/tests/test_cli_location.js
```

All five commands exited 0. The focused run passed eight tests. Each of three queue checks held six cases and offered four. A hidden conflict marked measured still requires review. The retained tree was clean after the last check. The parent failed the new regression test as expected. To replay locally, use `pwsh -NoProfile -File "$log/replay.ps1" 2f06f5c <fresh-folder> -ExpectMismatch` for the parent. For the correction use `d6fac0f` and omit `-ExpectMismatch`. The script's source directory followed the clean checkout for each attempt.

The host selected OpenAI `gpt-6.3-astra` at high effort for `/root/cli`. The lead used `/root/cli_review` on the same model at medium effort for JavaScript review. Independent PowerShell replay by `/root/cli_entry` on `gpt-6.2-sol` at medium effort verified the marker, blob and SHA-256 in `private/cli-review/board with spaces` at `68f383400dddf712d442d1b9472be34d6a5ace39`. Usage and cost are unknown. No model trial ran. This result leaves ordinary Windows sandbox startup unresolved.

<details>
<summary>Local evidence and SHA-256</summary>

| File | Exit | SHA-256 |
|---|---:|---|
| `after1.log` | 0 | `ebbb3d00a7973bd851d5c86e6e289727f840ddf809320cea13f483139efbd431` |
| `after2.log` | 0 | `87921af053b376210e1784976c768396549a2da49cbf9ac47912befbd2a8104b` |
| `after3.log` | 0 | `f85ca17b84e8c6b2286e9dbe11001db92a0145f1bbd06085957a17284321da10` |
| `direct-first.log` | 0 | `0e654ea289ea5d7d270f7f6bd67a01dea41e8b092959b6fb3dc360644b4f8d2f` |
| `direct.log` | 0 | `dcd1d30cb6a1fc0c4a23b4c1dfc6c4b9a1e57fba0f1f481a0217d2e1a899bc9c` |
| `fewer.log` | 0 | `864861378ebcb21b2d78555dd1a3a17d8aec0ed3a6bd3b864e97181f335c5dea` |
| `final-direct.log` | 0 | `8a32959f637c8d0ae89164c7e6eaac3cd324f552a3d2eb7a57cd1317f6d486c5` |
| `final-gate.log` | 0 | `03c3033c5cc7fa33903d4def0b78b2d21455783030084dc7c0928a61b5b4815f` |
| `final-queue1.log` | 0 | `8680e144677203bd31ee77e942bd27457c2eb8b50993a5d318e2f71d1a3b6756` |
| `final-queue2.log` | 0 | `8680e144677203bd31ee77e942bd27457c2eb8b50993a5d318e2f71d1a3b6756` |
| `final-queue3.log` | 0 | `8680e144677203bd31ee77e942bd27457c2eb8b50993a5d318e2f71d1a3b6756` |
| `final-suite.log` | 0 | `0af1439fe71e02d5886a121473e693527c98f27550c21c3933d752eae56b6769` |
| `final1.log` | 0 | `dfca204558dbd4f1b75ba68c844f419ca6f2ff72d6edbb36a0a9fdeb2d4f716f` |
| `final2.log` | 0 | `72fddbecaa0c6b57583848298e867bcc5fe093f0591e0efd96655dfae52b917f` |
| `final3.log` | 0 | `cec438ff7a6f14495f038aacf7e01079b58d673a60e69ebb300c6404fa76b19f` |
| `gate.log` | 0 | `b6e0e66da0ed68a916bf93bf48d2baf72aaba1f664984450d2797585f4ad88a5` |
| `parent-final-test.log` | 1 | `1d479a486f7ca5d03bfa73523f408828fa92f9f9e6b416015afc374eb7b88861` |
| `parent-tests.log` | 1 | `51c554e42229405a0cfec17fc7295db2b8dfc91d16738cab9ec32a826190485d` |
| `parent.log` | 0 | `4f57a53fbb832a6e88e4a62de5c44e5479fce93d74d52995cc021503ca9c95b5` |
| `queue1.log` | 0 | `8680e144677203bd31ee77e942bd27457c2eb8b50993a5d318e2f71d1a3b6756` |
| `queue2.log` | 0 | `8680e144677203bd31ee77e942bd27457c2eb8b50993a5d318e2f71d1a3b6756` |
| `queue3.log` | 0 | `8680e144677203bd31ee77e942bd27457c2eb8b50993a5d318e2f71d1a3b6756` |
| `replay.ps1` | script | `53e831eeefe9dcf9dcbd17a7bf0fcb604a0045a57ce8dc9ef295450886a54755` |
| `retained.log` | 0 | `bff53244888e9f1d0436c6378478ce393f100123222dd34b6f8f83727eddc134` |
| `suite.log` | 1 | `a9ca4c8a383f279f3c22eaba95c705bdc5f36989af64c115cd521dbe9f662dc2` |

</details>
