# Conductor trial approval sheet

**Adopt the offline design only.** Independent reviewer `/root/trial_check` (GPT-6.3 Astra, medium effort) verified 13 hashes, both orders byte for byte, the two cost estimates and all 120 layouts. The [launch hold](../../../task_list/queue/stage-updates/32ac4006d90769eb7e14e0629b8101d71d8bcde381aa7e1ee580e84cc183305a.json) covers both campaigns. Require approved limits, working isolation, provider allowance and verified usage before any model call. The [planning brief](../../../task_list/queue/trial-plan.md) has two complete offline orders. All 120 untouched projects failed the external check. Benchmark calls and benchmark spend were zero. Live containment, actual delegation, prices and complete receipts remain open. [Trial rules](../redesign/conductor-trial.md) · [Benchmark plan](benchmark-plan.md) · [Evaluation](../../evaluation.md)

## Decision before launch

On the owner's Windows queue PC, test Claude Code 2.1.332 with Haiku 5.5 (H) first. Test Codex extension CLI 0.180.0-alpha.5.1 with GPT-6 Luna (L) separately only after the owner's clean sign-in. Use high effort and the same model for all helpers within that client. Give each version one fresh isolated session per [case](trial-cases.md). Match starting bytes, access, prompts, time and allowance. Hide other runs and the answer key. Run the four versions consecutively per case with one lead at a time. Reserve up to three lanes for helpers. This overrides the native four-lead plan so delegation gets room. Require 3.5 GiB free at dispatch.

- **Count independently verified tasks per million raw tokens first.** Score each of the 15 cases at most once per version. Grade the final joined files and board from outside. Audit the last checked bytes and claim history. Record zero successes explicitly. Report verified tasks per unattended wall hour second. Include waiting, failures, repairs and helpers. Count overlapping time once. Show elapsed campaign time, owner actions, regressions, unrequested changes, waits, timeouts, dollars and tokens per success.
- **Compare neighbours separately per client.** Require complete matched meters and no lost passes or extra owner interventions. Reject any false acceptance, broken hold, overwritten protected work, lost claim or unauthorised route. Stop the offending version. Incomplete pairs cannot earn a gain. Prove actual helper starts, returned work used and an independent combined check. Show solo fallbacks separately. An unanswered helper request earns zero delegation credit.
- **Keep an addition** for three extra passes at no worse primary rate, or at most 80% of prior tokens per success with a favourable paired token sign test. The second route buys 25% more verified work per token. Three cases cover one whole failure category in size. Follow the [comparison](../../../tools/redesign/1-change-or-luck/compare.cjs) on all 15 matched token totals. Drop ties for the two-sided 5% test. Twelve wins suffice with 15 unequal pairs. Show wins, ties, losses, median, worst, paired 95% intervals and leave-one-case-out results. Keep the simpler supported choice on uncertainty. [Study 1](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/91d8576af38f3e5b1d27366615bd92f93693c140/docs/harness-investigation/redesign/1-change-or-luck.md) detected about 88% of simulated 30% cuts at this size. These public tasks can miss smaller gains. They cannot establish provider superiority, transfer to long projects or the effect of removing an earlier addition. Retest any assembled combination after the original gate.

## Proposed limits per client

The local DISCERN campaigns were absent. [Saved Haiku totals](early-look.md) give 20.8M / 18 × 60 ≈ **69.3M** with one incomplete meter. [Saved Luna pairs](../../../kept-data/redesign/1-change-or-luck/results.json) give 16,259,836 / 64 × 60 ≈ **15.24M** from the first field of each observation in `data.pairs`. These single-task projections exclude team overhead. Propose **120M tokens, US$36 and 15 unattended hours per client**, allowing up to 2M, $0.60 and 900 seconds per slot across the team. The token margin covers about 73% above the larger estimate. Time and dollars use the [worker](../../../tools/discern/worker.cjs) limits. These are proposed ceilings. Freeze actual rates and available balances before approval.

Reserve enforceable worst cases for all outstanding jobs before dispatch. Reconcile unique host IDs with provider receipts for lead and children. Count input, cache reads and writes, output, retries and failed calls once. Verify which children the parent includes. Stop on unknown spend, refusal at quota, insufficient allowance, service failure, isolation breach or drift. Retain every receipt through restart. Count poor work, refusals and metered timeouts as misses. Allow one matched replacement block only for a diagnosed infrastructure fault within the cap. Report exclusions and original costs. A recurrence ends the comparison as inconclusive.

## Offline evidence

Use candidate `fa0c83e1368b569b8ae0b2954582c63872ce6f73` with Study 6 `79db5bc4b15c3c12139b5f69bdba1dc56170179e`. I extracted the committed tools into fresh `private/conductor-trial/p236-Fnv8zf` because the working meter was changing. I copied the [versions](trial-versions.md) manifest and cloned its local build into the nested `private/conductor-trial` there. Keep each rehearsal in a new root. The runner overwrites the plan and removes its runs directory. Run from the extracted root with Node 22.21.0.

| Command | Exit and result |
|---|---|
| `node tools/redesign/8-conductor/trial.cjs plan` | 0. Exactly 60 H rows. The native order matched H below. |
| `node --permission --allow-fs-read=* --allow-fs-write="$PWD/private/conductor-trial" tools/redesign/8-conductor/trial.cjs rehearse` | 1. Node denied the external scratch write under this guard. The worker fixes its scratch path in source and would grant access to the shared Python folder. No supported redirect exists. The Python kit was absent. This command covers only version 4 when available. |
| `node tools/redesign/8-conductor/practice.test.cjs` | 0. `proof-X84uyH` held 120 layouts. All untouched starts failed. The prompt and file scans passed. This [supplement](grader-proof.md) uses client labels and the same order twice. It exercises local queue commands and grading only. |
| `node -e` schedule replay below | 0. Each client has 60 distinct rows. Each version has all 15 IDs once. The two orders cover exactly the same client, case and commit tuples as the layouts. |

Use the exported `slots` from [practice](../../../tools/redesign/8-conductor/practice.test.cjs). For H use [schedule](../../../tools/redesign/8-conductor/trial.cjs) as written. For L prefix both seeds with `d86276defbb044c3efbac54e` and one space. Sort ascending by SHA-256 of the seed plus the literal case ID or version name. Use `case order ` and then the case ID plus one space as the two original seeds. Save H then L as compact UTF-8 `JSON.stringify` of the reordered slot objects without a newline. Compare the sorted IDs against the layouts. Check the four version counts and both digests. The stock launcher calls only Claude. It cannot execute the L order or establish helper costs. Its report can omit invalid attempts and interventions. Require a fresh pinned runner, host billing proof, hidden grader isolation and a successful contained rehearsal before scoring. The [PC check](meter-preflight.md) also found a mismatched Claude binary and missing Codex profile. Hold each campaign until its limits and host are approved.

<details>
<summary>Frozen inputs and schedules</summary>

Commits in version order and SHA-256 from [hashPart](../../../tools/redesign/gate/freeze.cjs). The cases include prompts and fixtures. The Conductor directory includes the three additions and tests.

```text
version 1 2f06f5cd0857e5f37552b48ea1f1263aea61d006
version 2 4a0b68826766c326c362dc89d457d8e51b5fb945
version 3 29b39980b3440c8cc5dae0adc148515bd170c218
version 4 f754298e979db125477e6257f4f5ae32f12f0c18
tools/redesign/8-conductor/cases 0dc344c13b0582f0c5239a0f853674badd34b5430d7a7de1cc06668b2e4641b5
tools/redesign/8-conductor/grade.cjs 5f65dce2c5d6c269fe027770e2fb73164a4437d0d28786d634c01af94c18d30d
tools/redesign/8-conductor/trial.cjs 9043d2bb965c9ac29a39e8e0cfa1b2ec20550fa2775b00048e845d29e0aed893
tools/redesign/8-conductor/practice.test.cjs bc0fa02583cdc7d876bff9cb95c293304f52d3879b51d9af886b19591808da8d
tools/discern 0cbefba806cd3e9db819115d0a40dea407154ac972de1ab228373435b87f1ef2
tools/redesign/gate/freeze.cjs cb28d7b84e958235ae15ab27811f1dbb82d36bdf96525e6f44c87fdca2089bef
tools/redesign/8-conductor 29d02bf8058a899fa63d1a5b1020026f3555d9ac6fab851ac02472d55b68ea9b
tools/discern/worker.cjs f94fc35048ba2d9c9ecf6bc9872cef5faf788079d7c7dee712b2de4bc0025b71
tools/discern/plan.cjs f6a728a76dddb1281b72d379a46ec30942833ff41914036eea72733f23c976b9
tools/redesign/1-change-or-luck/compare.cjs a14c81b5f862d003ed460933b8bfec0ebe6437593c42e14910acf9f374936d23
versions.json b54a4fb4b23513869159817935f5c447242f232e5ff396dea48745429da1d87e
trial.json e02aa61dbc0df5e5b90873aab4f69d73fc058a9493a9df4d2ae0146166f8bfec
order.json b6bb3a0d4ec87b0c879a3b4660a04a8bae784b7ea66366e2a81c2632137232b0
```

</details>

Worker `/root/trial` used GPT-6.2 Sol at high effort. Project worker tokens and charges are unknown.
