# Why the Codex queue stopped on Windows

**30 December 2026 · Shell launch failed before Node started.** The managed sandbox could not start PowerShell even for `Write-Output ready`. With individual commands approved outside that sandbox, one Codex session claimed, wrote, checked and committed three consecutive items on the isolated redesign. Ordinary sandbox startup remains blocked. This reproduces the symptom in the [handover](../../../HANDOVER.md), without establishing what happened in the owner's earlier session.

## Where the refusal occurred

The [request](../../../task_list/queue/codex-lead-bug.md) came after [use-cases](use-cases.md) on candidate `0ad08de063304f9ce04647b05aa9fc17dd7dfdbe`. The host used managed permissions, `workspace-write`, restricted network and `approvals_reviewer=auto_review`. Both working directories were inside the writable project. The outer repository's Git metadata had read access only. The scratch repository had its own Git metadata.

The exact refusal before the host's directory and command fields was

```text
Failed to create unified exec process: CreateProcessAsUserW failed: 5 (Access is denied.)
```

The full messages, paths, commands and outputs stay on this PC in ignored `private/codex-lead-bug-226/evidence.json`. SHA-256 is `F0D25F981B1759EB70F33A075F9F906DBBDCD9125196CBDF7FA57F036753D2AD`. The opening read batch and all three probes below failed before a process could return an exit code. Each identical command ran with exit 0 under `require_escalated`. No approval was denied.

| Probe | What it establishes |
|---|---|
| `Write-Output ready` | The failure needs no board, Node, Git or task hook. |
| Same command requesting `C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe` | The error still named `WindowsApps\pwsh.exe`. This did not test a different executable. |
| `node ../../redesign-build/harness/task-system/task.js queue status --full` from the scratch board with `login=false` | The same failure occurred with `-NoProfile`. The approved command found A ready. |

The narrowest working change tested was per-command approval. No profile, hook or approval rule changed. The Codex host administrator can investigate Windows sandbox process creation and repeat the first probe under ordinary permissions. The evidence does not identify which Windows permission failed. The scratch repo had no active Git hook. The test cannot establish whether other write hooks or an outer Git lock would allow a live commit.

## Replay the three claims

Use a fresh Git repository with a base commit and a configured author. Set `$cli` to the absolute path of `private/redesign-build/harness/task-system/task.js` from clean redesign `2f06f5cd0857e5f37552b48ea1f1263aea61d006`. The run used PowerShell 7.7.1, Node 22.21.0 and Git 2.50.1.windows.1. The local evidence entries include the setup and three complete command batches. The board is beside the log in `board/`.

1. Run `node $cli queue goal --goal 'Check launch and commit on Windows' --target 'Write a marker for each step' --done 'Each marker matches the item recorded in its commit.'`
2. Run `node $cli queue add 'Write marker A' --id step-a --adopt-if 'A is the only line.'` Repeat for B and C, adding `--waits-on step-a:adopted` and `--waits-on step-b:adopted` respectively.
3. Repeat this block for A, B and C, changing the letter and item together. Check the saved session page before asking the CLI what comes next.

```powershell
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
node $cli queue status --full
node $cli next
node $cli begin --from step-a --files a.txt
Set-Content -Path a.txt -Value A
if ((Get-Content -Raw a.txt).TrimEnd() -cne 'A') { throw 'marker mismatch' }
node $cli finish --item step-a --checked 'Get-Content a.txt -> A' --left none --verdict adopted --result a.txt --summary 'Verified marker A.' --commit 'Record marker A'
git log -1 --format=%H --name-only
git show HEAD:a.txt
Get-Content task_list/SESSION.md
node $cli next
node $cli queue status --full
```

All three batches exited 0 with native command errors set to stop execution. For each row in `task_list/results.jsonl`, `git rev-parse` confirmed the parent and result blob. `Get-FileHash` matched the working file to the saved SHA-256. `git show` returned the expected letter. Only local IDs and the journal remained untracked.

| Scratch commit | Result | Saved page after finish | Fresh next and status |
|---|---|---|---|
| `761f5433670fbb56ac3fdee132c6493c0dc0c8df` | A | B waits for a.txt to be committed | B ready |
| `952b53f77eb4a2e494d44d6649287b9160a30589` | B | C waits for b.txt to be committed | C ready |
| `9ffc19ec59e7f6f4e18b267c4311f1ee05d11ba7` | C | Three done | Queue finished |

## Two separate harness issues

The saved page lagged after both dependency commits. Inspect `git show 761f543:task_list/SESSION.md` and `git show 952b53f:task_list/SESSION.md` in the scratch repository. Use fresh status and verify the result commit before dispatch.

The isolated CLI also printed claim and finish instructions pointing to the installed command. From the scratch board, `node "$HOME/.claude/task-system/task.js" finish --commit "Probe capability"` on installed `0a32cfc5264403f7f8316c236f08305a30290a87` exited 1 with

```text
unknown flag --commit for finish — nothing was changed.
```

This refusal came from argument parsing. On the installed board, run finish and then commit the named files. Use the isolated CLI throughout a redesign replay. The lead assigned stale summaries to [board-integrity](../../../task_list/queue/board-integrity.md) and the command path mismatch to [isolated-cli](../../../task_list/queue/isolated-cli.md).

The lead reported two OpenAI host selections at high effort. `/root/windows` (`gpt-6.3-astra`) ran the probes and wrote this report. `/root/check_host` (`gpt-6.2-sol`) independently verified the private log and scratch commits. Usage and cost are unknown. No benchmark calls ran. The lead accepted the diagnosis only. The approved run cannot establish unattended operation under ordinary Windows permissions.
