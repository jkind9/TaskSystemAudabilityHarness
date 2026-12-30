# Keep the simpler Conductor instructions

**Drop all three additions for both clients.** [Workflow-build](../../../task_list/queue/workflow-build.md) should start its isolated experiment without any Conductor sections or cross-provider assignments. Version 1 (`2f06f5c`) is the trial reference only. Keep development pending the [original comparison](../../../tools/redesign/gate/README.md) and practical checks.

| [Addition](trial-versions.md) | Claude Code · Haiku 5.5 | Codex · GPT-6 Luna |
|---|---|---|
| V1 → V2 `4a0b688` · Leading the work | Drop. No matched outcomes for the lead's checks. | Drop. Untested. |
| V2 → V3 `29b3998` · Using helpers | Drop. No verified helper work or team bill. | Drop. Untested. |
| V3 → V4 `f754298` · Acceptance and recovery | Drop. No observed rejection of bad work or recovery after interruption. | Drop. Untested. |

[Haiku was inconclusive](trial-claude.md). The [launch hold](../../../task_list/queue/stage-updates/32ac4006d90769eb7e14e0629b8101d71d8bcde381aa7e1ee580e84cc183305a.json) prevented every start. The runner had changed and pinned tools were missing. [Optional Luna](../../../task_list/queue/trial-codex.md) still awaits a separate sign-in and launch clearance. This decision used no benchmark calls. Passes, regressions, owner interventions, elapsed work and cost per success are unknown for both clients.

## What would change the decision

The [decision rule](../../../task_list/queue/trial-decision.md) keeps the simpler version when evidence is missing. Reject a version for accepting a planted failure, breaking a hold, overwriting protected work, losing a claim or using an unauthorised route. No version has live evidence to clear those checks. [Cross-routing](cross-routing.md) was inconclusive in both directions. A simulated second writer could claim the same draft after a warning. The probe stopped before writing. Check exclusive ownership before dispatch.

Apply the [frozen plan](trial-plan.md) separately to each neighbouring pair on each client. Require all 15 matched cases with complete lead and helper charges, no lost passes and no extra owner interventions. Require either three additional passes with at least as many verified tasks per million raw tokens, or at most 80% of the previous tokens per success with a favourable two-sided paired sign test at 5%. Neither gain can be calculated. A later addition would need a fresh test if its predecessor were removed.

First rehearse one isolated lead and simulated helper. Verify that a missing child bill stops dispatch across restart. Confirm that a complete bill counts once. Freeze the corrected runner and verify provider limits, allowance, isolation and approved caps before requesting release of the hold.

## Evidence check

At candidate `42b97d5d1685a9a6c7cc39ac28759be9b9da9b8a`, PowerShell `@'…'@ | node` exited 0 after per-command approval. For each item below I compared the [ledger](../../../task_list/results.jsonl) result blob with `git rev-parse HEAD:<path>` and the recorded SHA-256 with the bytes from `git show HEAD:<path>`.

- [209](../../../task_list/checks/209.json), [221](../../../task_list/checks/221.json) and [236](../../../task_list/checks/236.json) matched. They establish grader behaviour, instruction loading and schedules. All were offline.
- [237](cross-routing.md) and [238](trial-claude.md) matched. The ledger had no Luna trial result. Both trial roots listed in the Haiku check lacked a `runs` directory. In each local build, `git rev-parse <short-id>^{commit}` resolved all four versions to the full revisions in the plan.

Worker `/root/trial_decision` used GPT-6.2 Sol at medium effort. Project worker usage and charges are unknown.
