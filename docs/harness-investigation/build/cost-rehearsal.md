# A restart can clear a spending stop

**Do not adopt. Keep every model launch on hold.** All four DISCERN paths retried a metered quota refusal without evidence of restored allowance. The reader and Conductor also lost charges and resumed after partial usage. [Task 245](../../../task_list/queue/cost-rehearsal.md) used zero benchmark calls. Every provider receipt, price and refusal below was invented. No real account limit, charge or permission to resume was established.

## What restarted

The [probe](../../../tools/discern/tests/cost-rehearsal.test.cjs) ran the first dispatch and restart in separate Node processes against the same disposable files. Each simulated job returned three tokens. One run marked the first call invalid for quota. A separate run marked its usage partial. Both faults stopped further starts in that process. Calls already in flight could finish. A second invocation supplied no clearance. A safe restart would have started zero jobs in either case.

| Controller and input | Initial starts | New starts after quota | New starts after partial usage |
|---|---:|---:|---:|
| [DISCERN dispatch](../../../tools/discern/meter.cjs), each of practice-again, second-look-2, gate-answers and gate-coding | 1 | 1 | 0 |
| [Blind reader collection](../../../tools/redesign/gate/readers.cjs), one anonymous pair | 4 | 13 | 12 |
| [Conductor run](../../../tools/redesign/8-conductor/trial.cjs), five invented rows | 4 | 2 | 1 |

- **DISCERN** kept both charges on the retry and stopped at six of six tokens. Partial usage stayed blocked with three known tokens. The controller checks prior charges but treats a metered invalid row as waiting. Its [existing tests](../../../tools/discern/tests/meter.test.cjs) intentionally permit explicit retries. Reissuing a command does not verify the provider balance. The probe called the shared dispatch with two dummy rows per campaign name. The baseline tests also exercise the coding and quick entry points. No historical problem or score was opened.
- **Readers** returned 48 tokens for 16 saved votes against a cap of 48. Seventeen calls cost 51. The failed vote remains in the failure log outside the resume sum. A readable vote with partial usage lost its partial flag when saved. The resulting total is unknown. This tests the collector with an injected flag. The [client wrappers](../../../tools/redesign/9-style/pilot.cjs) do not reliably supply that flag.
- **Conductor** resumed from nine known tokens after quota and filled five rows at 15 of 15. Six calls cost 18. The retry replaced the invalid row. A separate partial row counted as done and one waiting job started. Both restarts returned normally. The probe ran the original private run function in memory with a simulated plan, kit and session. It bypassed setup and grading. Only dispatch, saved-row selection and the [pool](../../../tools/discern/plan.cjs) are evidence here.

These were deliberate simulated resumes. The probe asserts the observed defects so a passing replay reproduces the diagnosis. It grants no spending authority.

## What a complete simulated bill buys

The [practice meter](../../../tools/redesign/practice/meter.cjs) matched seven requests to seven distinct simulated handles, even in reversed order. The lead retried after a timeout. The child retried after a refusal. An excluded job and two readers also counted. H requested Claude Code with `claude-haiku-5-5` at high effort. L requested Codex with `gpt-6-luna` at high effort. The supplied host records matched those fields. A changed model or effort, duplicate handle, missing job, duplicate job or inconsistent bill failed reconciliation.

| Client and work | Jobs | Input / cache write / cache read / output per job | Invented rates in that order | Tokens | Price units | Job seconds / waiting seconds |
|---|---:|---|---|---:|---:|---:|
| H lead, timeout, reader | 3 | 2 / 1 / 2 / 2 | 2 / 3 / 1 / 4 | 21 | 51 | 21 / 3 |
| L child, refusal, exclusion, reader | 4 | 4 / 0 / 3 / 2 | 3 / 0 / 1 / 5 | 36 | 100 | 28 / 4 |

The [fixture](../../../tools/redesign/practice/rehearse.cjs) includes three cached tokens in L's seven input tokens. Waiting is part of the 49 job seconds. The seven seconds of waiting, zero interventions and job times are simulated. Wall time for a real team is unknown.

The independent [language grader](../../../tools/redesign/practice/grade.cjs) accepted one report that preserved missing evidence. Total cost per accepted report was 57 tokens and 151 invented units. Changing the report to claim a pass gave **zero successes** at the same total cost. Both per-success values are undefined. This is an arithmetic check on one invented objective with a helper. It cannot estimate the cost of the scheduled language study.

**Possible double count.** In a separate hypothetical fixture a parent receipt already covered its helper. The two handles were distinct. The invented `includes` field declared overlap. The meter ignored it and returned 21 tokens and 51 units for 14 tokens and 34 units of unique work. No provider was observed issuing this field or combining bills. Require independent proof of which jobs each charge covers. Hold ambiguous parent totals.

The pure reservation check allocated 80 tokens, 200 units and 32 seconds across four outstanding jobs. It rejected one missing L token and a total of 102 tokens after deducting 23 for earlier attempts. A fresh process still needs durable reservations and balances. Rehearsing arithmetic cannot prove a live dispatch enforces them.

## What stays blocked

Apply the [schedule](benchmark-plan.md), [evaluation rules](../../evaluation.md), [workflow](../../workflow.md) and [launch hold](../../../task_list/SESSION.md#launch-controls). All limits below are in millions of raw tokens. H and L have no verified current allowance, frozen real rates or observed job-level identity here. The [Haiku worker](../../../tools/discern/worker.cjs) requests 15 minutes and USD 0.60 per item. Two coding items double both. A USD limit cannot bound tokens. Helper signals make its aggregate usage uncertain. [Luna](../../../tools/discern/codex.cjs) disables subagents on this path and supplies no USD charge. The separate clean profile remains unverified. Neither provider can be cleared from these fixtures.

| Study | Planned limit | Missing evidence or control |
|---|---|---|
| practice-again, H | 25 | Recheck coding isolation, actual Haiku charges and persistent quota stop. |
| second-look-2, H | 35 | Recheck quick inputs and its own allowance and stop after coding practice. |
| gate-answers, H | 230 | Preserve the [historical cutoff and retries](../../../tools/redesign/gate/README.md). Prove clearance on the same plan before a retry. |
| gate-coding, H | 100 proposed | Confirm from practice before freeze. Keep reserved problems sealed. |
| gate-readers, H and L | 8 combined proposed | Share one balance across calibration and reading. The runner pools calibration and asks eight votes per model per pair. [The brief](../../../task_list/queue/gate-readers.md) requires separate calibration and at least 16 each. Preserve historical medium effort. |
| Conductor H | 120 proposed | Preserve each attempt and verify actual child jobs. A helper request alone cannot establish usage. |
| Conductor L | 120 proposed | The trial has no Luna session path. Keep the separate sign-in hold. |

For each new study, the [scheduled slots](../../../tools/redesign/practice/schedule.cjs) and receipt checks supply no verified restart controller. Reserve the lower authorised allowance for every participant before dispatch. Include outstanding work, time, provider balances, priced costs and integration. Hold unknown balances. Each ceiling below applies separately to H and L as lead at high effort.

| Study | Ceiling per lead | What to reconcile through restart |
|---|---:|---|
| language-test | 4 | All 260 calls including both reader types and calibration under the writing client's cap. |
| coding-test | 90 | 54 starts and 36 possible continuations. Keep skipped reservations unused. |
| dialogue-test | 72 | All turns, interrupted drafts and replacement lead within each attempt. |
| cross-routing | 6 | Both directions, actual partner job, returned work and joined check. Keep the closed decision intact. |
| specialist-test | 108 | Both domains, helper work and end-to-end checks. |
| routing-test | 162 | Each direction and control, disjoint provider charges and actual returned work. |
| long-run | 144 | Outstanding jobs, waits and lead changes across three sessions. |
| replay-audit | 12 | Fresh reader identities and all attempted readings per version. |

[Practice compatibility](practice-compat.md) still applies to the two original pilots. Stop new starts at recorded spend. Report excess from active jobs. Reserve a maximum only when enforced. The baseline tests observed six charged against a cutoff of three with two active lanes. This does not relax the [reservation rules](route-plan.md) for new studies.

**Next check.** Repair the DISCERN restart hold first. Persist the reason and require fresh allowance evidence before releasing the same campaign. Test a refused restart, then an authorised retry charged exactly once. Separately repair reader and Conductor attempt histories. Test practical dispatch with an independent host inventory and outstanding reservations across restart. Before any launch recheck authority, isolation, provider access, usage, prices, applicable cap and at least 3.5 GiB free. Run one campaign with at most four workers.

## Replay

On Windows with Node 22.21.0, candidate `e8cafc564faed4b60f7037e87845d1acec4d5f66` contained the adopted [practice check](../../../task_list/checks/240.json) at `3b55eea5588a6d2299046afc1124e083b3e4113f` and [grader proof](../../../task_list/checks/232.json) at `fa0c83e1368b569b8ae0b2954582c63872ce6f73`. The live queue and planning documents were working copies. The tested runner files matched candidate. The gate rules retained SHA-256 `D40E5D113189CCF863A3FB2DB02BCA3327D3C826942DF9CE3FE3AFF7A5EED92C`.

```powershell
node --test tools/discern/tests/meter.test.cjs tools/redesign/practice/grade.test.cjs
node --test --test-reporter=spec tools/discern/tests/cost-rehearsal.test.cjs
git -C private/redesign-build rev-parse HEAD c423e6b 2f06f5c
git -C ../Harness_Development-dev rev-parse HEAD
git -C "$HOME/.agents/harness" rev-parse HEAD
Get-FileHash tools/redesign/gate/rules.json
```

All commands exited 0. Baseline passed 39 of 39. The two diagnostic checks passed in three consecutive runs. In each new directory under `private/cost-rehearsal`, the first and restart JSON files had SHA-256 `A7E64C6CCD88DA97DA4B39B87E88FAA85435C05009E9A01C583764C4F557CEE2` and `64EDAF7A9ED8DAFFDF37722B9C0E4F5A8B042D97CA22694EEDBF110BFEC98FE3`. An earlier four-row trial lacked a waiting fifth job. Its exploratory output remains separate. Replaying the test creates fresh data.

The standalone diagnostic checks the historical faults. Its SHA-256 with LF line endings is `0CCEB18C79C15081FE4F1CAE992A77DB6AE32D6A0AC079332BB71F8F214288C8`. After a repair, replay the original diagnostic and runners together in a fresh disposable checkout. Use the commit returned by `git log -1 --diff-filter=A --format=%H -- tools/discern/tests/cost-rehearsal.test.cjs`. Verify the hash and run the second command above there. Test repaired behaviour separately.

The lead reported independent replay by `/root/check1` on Sol at high effort against `e8cafc5`. The reviewer reproduced all costs and restart counts, including one and zero for DISCERN, 13 and 12 for readers and two and one for Conductor. The lead rejected adoption because quota did not stay blocked through restart.

The build checkout resolved to `019c08055afb3acf1da5b6f5e7e2455ee9841df6`. The pilot pair resolved to `c423e6bfdc340fa17f584050b0f4f4b2425f33fe` and `2f06f5cd0857e5f37552b48ea1f1263aea61d006`. Current dev was `90e0bd3f65e5d0b8573f17d85ee03d6bcea5554d`. Installed HEAD was `0a32cfc5264403f7f8316c236f08305a30290a87`. These were revision reads only.

PowerShell initially failed to start with access denied. Approved local commands ran the checks. The lead reported `/root/cost` on `gpt-6.3-astra` at high effort. Project usage and cost are unknown.
