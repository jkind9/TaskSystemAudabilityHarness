# Does one lead with helpers finish more verified work?

**30 December 2026.** This trial isolates the parts of [workflow B](../../workflow.md). The [verdict check](../build/fix-verdict.md), [15 cases](../build/trial-cases.md) and [four versions](../build/trial-versions.md) are prepared. Model results remain open. The original proposal below is preserved from [7886d30](https://github.com/jkind9/TaskSystemAudabilityHarness/commit/7886d30). The last section gives the current decision rules.

Keep model choice fixed within each comparison. Check that a helper actually ran and contributed. Report any fallback to solo work. The [separate tests](../../evaluation.md) cover cross-provider selection, long projects and transfer to specialist skills. Passing these 15 cases alone cannot settle those questions.

## The plan

Test whether one lead can finish more verified work per unattended hour by handing off selected tasks. Use [The Conductor Method v2.0 by Alaster Sagar](The-Conductor-Method-v2.0.md) as a reference. Keep the shared Claude Code and Codex guide. Leave the installation block in the reference file. Run the trial in an experiment folder after steps 5–7 and before moving boards. Keep the paused queue separate.

## How the lead works

1. Write down the outcome and the check that would disprove success. Work alone on small or tightly coupled changes. Only the lead delegates. Give each helper a distinct ready item, the files it owns, the minimum context and a check. Require a successful claim before writing. If delegation is unavailable, work alone and label any self-check.
2. When a costly decision rests on weak evidence, ask for the strongest objection and the cheapest test that could settle it. Keep dissent until the evidence settles it. In the [review trial](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/91d8576af38f3e5b1d27366615bd92f93693c140/docs/harness-investigation/redesign/7-ready-made-flows.md), voting lost 13 of 27 correct findings on one table. Keep one check as the default.
3. The lead tests the combined change against the original request. Check for incompatible interfaces, duplicated work and changes outside the request. Rerun the relevant test on the combined tree. Record the command, result and remaining uncertainty once on the board.
4. On failure, retry only the affected work after identifying a cause. If the same failure returns, try a different diagnostic check or mark the result inconclusive. Hold dependants and continue unrelated work. After a restart, follow the takeover and owner rules above.

## First test without model calls

On published `main` at `0c3e9d1`, a scratch queue accepted a worker's “adopted” verdict for error 9 against a limit of 2. Committing the result released the dependent item. The file was intact, but the decision was wrong. Replay this on the redesign build before drawing conclusions about it.

Use the existing queue. Have A save the measurement, VERIFY wait on `A:result` and independently compare the saved number with the limit, and B wait on `VERIFY:adopted`. In the scratch replay, B started at 2 and stayed blocked at 9 or a missing value. Unrelated C could start in all three cases. Check both the offered item and a direct claim. Also try a stale result, a conflicting measurement and an interrupted verifier. A worker's verdict alone must never release B. Use a deterministic check wherever the rule permits one.

## Decide what earns a place

Compare the same redesign build four ways. Start with its usual workflow, then add the lead instructions alone, then selective delegation, then independent acceptance and recovery. Compare adjacent versions on matched tasks in random order, separately for each client. Include a small solo fix, independent changes that clash when combined, a misleading success report, a worker interruption and an owner pause. Keep the inputs, model, effort and external grader fixed within each comparison. Record which helpers actually ran.

Count objectives the independent grader accepts per unattended hour. Include failures, retries, waiting and all helpers. Report owner interventions, incorrect acceptances, regressions, unnecessary additions and total tokens and cost per accepted objective. Mark incomplete meters explicitly. [Set a worthwhile gain](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/91d8576af38f3e5b1d27366615bd92f93693c140/docs/harness-investigation/redesign/1-change-or-luck.md) before the first run. Record why each expense was needed.

Reject any version that accepts a seeded failure, violates a hold, overwrites peer work or loses a claim. Keep a change only if it meets the agreed gain without more regressions or owner interventions. Keep the simpler workflow if the result is inconclusive. Save each decision and its evidence in the experiment folder. No installation or merge is part of this trial.

## How this project runs it

The plan above was written while the queue was paused. The owner released it on 24 December, so each step is now an item on that [queue](../../../task_list/SESSION.md). The first four use no model, so a session can work through them without the owner. The "takeover and owner rules above" are in [PROJECT_PLAN.md](../../../PROJECT_PLAN.md#owner-rules).

| Item | What it settles | Can start |
|---|---|---|
| `trial-gate` | Whether a wrong "adopted" verdict can release dependent work, and whether a separate check stops it | Now |
| `trial-cases` | Whether an outside grader accepts good finished work and rejects bad work | Now |
| `trial-versions` | Whether the four versions differ only by the addition under test | After `trial-gate` is adopted |
| `trial-plan` | The measures, run order, worthwhile gain and token cap, fixed before any run | After the three above are adopted |
| `trial-claude` | The comparison on Claude Haiku 5.5 | After `trial-plan` is adopted |
| `trial-codex` | The same on GPT-6 Luna | Optional. It needs a separate Codex sign-in by the owner. |
| `trial-decision` | Which additions to keep | After `trial-claude` |

- **What counts most.** The owner ranked accuracy first, then token use, then style. So the main figure is correctly finished tasks per million tokens, and any wrongly accepted result rejects a version. Hours and waiting are recorded but do not decide. This replaces the hourly measure in the plan above.
- **Base.** The prepared versions start from `2f06f5c`. Verify the hashes before use. If the core changes, report the trial against its original base and retest retained behaviour on the assembled version.
- **Where the work goes.** Scripts and cases go in `tools/redesign/8-conductor/`. Run output goes in `private/conductor-trial/`.
- **The trial does not change the build being compared with dev.** Anything it keeps joins the harness after `gate-decision`. Otherwise the dev comparison would have to start again.
- **How many cases.** Use 15 different tasks, three of each kind named above. In [study 1](https://github.com/jkind9/TaskSystemAudabilityHarness/blob/91d8576af38f3e5b1d27366615bd92f93693c140/docs/harness-investigation/redesign/1-change-or-luck.md), 15 tasks run once per build found 88% of simulated 30% token savings. Smaller gains can be missed.
- **Models.** The Conductor Method says to delegate only to OpenAI models. This harness serves Claude Code and Codex, so each client uses its own. The method's install block stays in the reference file.
