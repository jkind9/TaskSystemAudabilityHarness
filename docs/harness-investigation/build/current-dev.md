# Current development and the installed harness

Keep `c423e6b` as the [historical baseline](../../../tools/redesign/gate/README.md). The comparison before repairs used `2f06f5c`. The final candidate still needs to be selected and frozen. Use current dev as the practical reference for [core parity](../../../task_list/queue/core-parity.md). The installed harness has the same tracked files as dev. The smaller build already retries Windows lock errors. Its snapshot and write rules differ. This [inventory](../../../task_list/queue/current-dev.md) establishes which cases to replay. All behavioural results remain open.

## Four copies on 30 December 2026

| Copy | Commit | Git tree for the harness |
|---|---|---|
| Historical dev | `c423e6bfdc340fa17f584050b0f4f4b2425f33fe` | `b274ab2d6148f3c4a2dc8ddd69624e7bd5b544b8` |
| Private redesign | `2f06f5cd0857e5f37552b48ea1f1263aea61d006` | `a369e16738923fe7427a2cb559c0e3d50352a102` |
| Local dev | `90e0bd3f65e5d0b8573f17d85ee03d6bcea5554d` | `825483ac228c34b469b3d5a31a1d93555f34f49b` |
| Installed main, independent repository | `0a32cfc5264403f7f8316c236f08305a30290a87` | `825483ac228c34b469b3d5a31a1d93555f34f49b` |

The installed task command resolves into the installed repository. Its deployment message names `c2eb445a201e299f2fd1d3878c2cefcb27c9871a`. That commit and dev have identical harness trees. Dev is two commits ahead of its local remote-tracking ref. Git reported zero tracked edits or untracked non-ignored files in the three working copies. Compare the committed trees in fresh folders. Ignored generated and state files exist in all three. The installation also has local settings, validation data, rules and skills. The instruction hashes in the installation receipt are stale. The two actual client files match today's generated guides and the source text with machine notes. Both generated hook files point at the installed dispatcher. Client execution remains untested.

All four copies select v2 `core/policy.json` with `ECC_HOOK_PROFILE=minimal` and `ECC_TASK_FLOW=lean`. Historical dev and redesign have eight registrations. Current dev and the installation add `docs-snapshot` and `away-stop`. The latter is optional. Use fresh homes for each client. Test adapters separately from signed-in model runs. The [original comparison](../../../PROJECT_PLAN.md) uses Haiku 5.5. Clean Luna runs still need a separate profile.

## Replay for board integrity and core parity

In disposable copies use the dev fixtures pinned above. From each copy's `harness/` run `node --test task-system/tests/test_NAME.js`, replacing NAME with each name below. Start with dev. For redesign, bring across the individual cases and their fixtures into scratch and point them at the code under test. Keep its existing tests too. Match equivalent behaviour through the CLI or dispatcher where an internal helper or command differs. A missing import, failed setup or skipped case leaves the result open. Use temporary homes, repositories and hook state. Run lock and order cases three times. Record each exit and actual result. Run the [full suite and comparison](../../../tools/redesign/gate/README.md) separately.

| Change in dev | Test and required observation |
|---|---|
| `181b450`, `1383da2` Git LFS | `lfs_files`. At begin and finish skip a 5,000-byte asset matching its committed pointer. Count a 5,001-byte asset, a later size change and a deletion during the check. Reject quoted and incomplete pointers and absent LFS attributes. Read code normally. A same-size asset edit can escape detection. To check the read cost, count reads of the matching asset in both calls and require zero. |
| `9862930` Windows locks | `session_page_changes`. Inject one `EPERM` creating the queue lock, then permanent denial. Require a saved change first and a surfaced error second. Preserve both concurrent page updates. Redesign's `lock_retry` exercises three denials and permanent denial. Dev retries five times. Redesign allows up to 50 early attempts to retry. Compare results and bounded failure. |
| `6825ce0`, `b54de1d` session writes | `own_files`, `patch_rebuild`, `lean_hooks`. Permit the first file despite unrelated dirty work. Count a pending two-file patch immediately. Preserve scope after commit and compaction. Quoted examples are free. Deny two explicit redirects together. After one Codex redirect, another session gets its first file and the writer needs a claim for the next. Include PowerShell `Set-Content` and anonymous Git fallback. |
| `00ca27a`, `ec98d4e` hook state | `stop_once`. Point `HARNESS_STATE` at a regular file. Allow reads with a diagnostic, deny 801 lines and let Stop exit 0. Restore writable state and check one reminder per task on both adapters. |
| `c2eb445` begin snapshots | `lean_flow`. Deny Git metadata writes. Require an ignored board snapshot, earlier dirt excluded, mid-task commits counted and cleanup at finish. Move a snapshot to the old Git path and check recovery. Deny both locations and require a visible warning, only claimed files listed and the rest counted. Preserve redesign's refusal to certify without evidence. |
| `fcb2af7`, `0dbd7dc` check summaries | `lean_flow`. Accept named pass totals, numeric skips, zero errors and explicit exit 0. Refuse a bare total on first try. Keep a task open even on retry for positive failures in pytest, unittest and Node TAP, including a failure after a clean result. Preserve separate checks of actual runner exits. |
| `4f0fd0d`, `c1376fb` language checks | `finish_inputs`, `lean_hooks`. Check `.ps1 .psm1 .inl .cc .hh .cxx .hxx` as code for scope, duplicates and size. Refuse growth to 801 lines. Label C++ complexity and dead code unchecked alone and next to scored JavaScript. |
| `c2eb445` combined C++ | `lean_flow`. Grow the cyclic, repeated inline includes from 800 to 801 combined lines. Warn once for the affected source at finish, in the record and at audit. Allow closure. Ignore missing includes and the smaller source. |
| `579b709`, `f639046` client commands | `instruction_load` and `node tools/validate.cjs` on a disposable dev copy. Use a home containing spaces. Compare the first write and second refusal in both adapters. Codex must print a quoted absolute task path. Replay the two inputs through redesign's dispatcher directly because its validator was removed. |
| `e9a059c` missing paths | `lean_flow`. Begin with a typo, existing file, new file and glob. Warn only for missing literals and allow the task. |
| `31590fa`, `2b0af1a` test reliability | `lean_nospawn` checks canonical paths and simulated access denial. Preserve redesign's stronger protection when a skipped folder could hide tracked or claimed work. For retained lint checks run `node --test scripts/hooks/tests/test_hyperparam_gate.js` with a scratch path containing E6. Match only diagnostic lines. The legacy lint hook sits outside the lean profile. |
| `291c484` parallel edits and copies | `own_files`, `copy_ok`. Other sessions' claimed work stays out of this finish before and after their commit. Keep refusing ordinary production copies. If retaining the explicit exception, require a recorded reason scoped to one file. Reject a blank reason and unrelated copies. Decide separately whether to include that exception. |
| `291c484` reminders and notices | `commit_note`, `lean_hooks`, `fast_scenarios` distinguish dirty, clean and new repositories. Exclude commit prompts and away notifications from required core parity because they add optional messages and external delivery. If packaged, run `away` with its file transport. Check idle, busy, disabled, duplicate, invalid and failed-channel cases. |
| `291c484` instructions and replay | `instruction_load` checks closing a record while waiting and handing it over. Use `scenarios` on dev for S1–S8, including the three-part integration fixture. Compare file scope, refusals, reminders and working outputs on redesign. Exclude exact wording and the dev text budget because the guides differ. Keep `harness_invariants` for full-flow wording on dev only. |

Redesign still saves begin snapshots under Git metadata. Its gate consults dirty paths even with a session ID. Its shell normalisation lacks the explicit code-write inputs. Its shared code list omits the seven extensions above. Its finish parser expects an arrow for named checks and treats skipped counts as a skipped check. These are source observations. [Board integrity](../../../task_list/queue/board-integrity.md) and core parity own the execution and any repairs. Deployment utilities, CI and reporting outside `harness/` do not ship in the core. Check packaging with [release-package](../../../task_list/queue/release-package.md).

## Evidence

On Windows with Node v22.21.0 and git version 2.50.1.windows.1, the following reads exited 0. The controller was `candidate` at `0ad08de063304f9ce04647b05aa9fc17dd7dfdbe` with local planning changes. The initial restricted shell could not start. The reads used host execution. No benchmark calls ran. The lead selected `gpt-6.2-sol` at high effort for `/root/baseline`. The lead selected `gpt-6.2-sol` at high effort for independent review by `/root/check_host`. The reviewer verified the trees and history. The lead adopted this inventory for replay. Usage and cost are unknown.

- `git log c423e6b..dev --oneline -- harness` listed 18 commits. `git diff --name-only c423e6b dev -- harness` listed 77 files. Read the changes with `git diff c423e6b dev -- harness` by path. Inspect the other build with `git -C private/redesign-build show HEAD:harness/<path>`.
- `git rev-parse c423e6b c423e6b:harness dev dev:harness c2eb445 c2eb445:harness HEAD` and `git -C private/redesign-build rev-parse HEAD HEAD:harness` identify the inputs. Run `git status -sb -uall` and `git ls-files -oi --exclude-standard` in each checkout. For the two project copies restrict ignored files to `-- harness`.
- `git -C "$HOME/.agents/harness" rev-parse HEAD "HEAD^{tree}"` and `git -C "$HOME/.agents/harness" log -1 --oneline` identify the deployed source. `git -C "$HOME/.claude/task-system" rev-parse HEAD` gave the same commit. Read each copy's `core/policy.json` under its harness root.

From the installed root, compare the guides without writing them. Both guide comparisons for each client returned true. Compare the printed hashes against the installation receipt separately.

```powershell
node -e "const fs=require('fs'), h=require('os').homedir(), r=require('./tools/render.cjs'), t=r.instructionTexts()
for(const [client,live,generated] of [['codex','/.codex/AGENTS.md','INSTRUCTIONS.md'],['claude','/.claude/CLAUDE.md','CLAUDE.md']])
  console.log(client,fs.readFileSync(h+live,'utf8')===t[client],fs.readFileSync('generated/'+generated,'utf8')===t[client],r.hash(t[client]))"
```
