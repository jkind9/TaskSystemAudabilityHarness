# How to tell whether the harness helps

**Evaluation plan, 30 December 2026.** Start with the [jobs people need to do](workflow.md). Choose a test that can expose a failure of that job. A shorter instruction file measures reading overhead. A model preference measures what that reader liked. Neither establishes that a new lead will finish the right work.

**Owner's limits.** Tests use Claude Haiku 5.5 and Sonnet 5.6 only, and no OpenAI models. Sessions may use the internet, so report every lookup. Do not spend large runs on whether answers are correct. The next comparison has four sides: Claude Code as it comes, the same with one page of plain advice, dev and the smaller build. Its [design](harness-investigation/build/real-use.md) starts from counted real use: one lead with helpers, a lead that is cut off, and a small fix. Finished work, serious faults and tokens decide. Handover, tracing, clear English, clear code and time are shown beside them, with no combined score. No run is approved. The [plan](../PROJECT_PLAN.md#the-shortest-correct-path-to-a-decision) has the five steps.

## Choose the test by the claim

| Claim | Benchmark and control | What decides | What could fool the test |
|---|---|---|---|
| Reports help readers act | Matched work logs with clear, missing, contradictory and stale evidence. Compare current and revised wording blind. | Factual answers, correct next action, preserved limits, unsupported claims and tokens per correct report | A fluent summary invents a result. Readers agree because both saw the answer. |
| Routine coding stays cheap | New questions, one-file fixes and scoped features with existing dirty files. Compare plain assistant, current harness and A. | Hidden tests, unrelated changes preserved, needless records, turns and total tokens per correct fix | A zero exit code from an empty test suite |
| Code is easier to change | Give a fresh maintainer the same second request on each working implementation. Use unseen regression tests. | Both changes work, public behaviour survives, fewer regressions and less effort on the second change | Smaller files hide duplication or a removed feature |
| Analysis stays accurate | [DISCERN](../tools/discern/README.md) and the [original comparison](../tools/redesign/gate/README.md) | Independent answer scores, missed faults, false alarms and paired usage | Treating analysis as evidence about delegation |
| The lead follows revisions | Script identical user messages at fixed milestones, with one context reset. Compare current, A and A with B. | Check each decision against files and claims. Count repeated questions, lost approvals, unnecessary rebuilds and final correctness. | The final file looks right after a pause was ignored |
| Delegation earns its cost | [15 Conductor cases](harness-investigation/redesign/conductor-trial.md), then unseen multi-session projects | Verified objectives, false acceptances, interference, owner interventions and total tokens per success | A helper was asked but never ran. Local tests pass while interfaces disagree. |
| Routing helps | Keep B fixed. Compare one capable model, a fixed pairing and a capability-based choice. Test both lead directions separately. | Actual provider receipts, returned changes used, correctness, full cost, delay, quota recovery | Moving cost off the lead appears to save tokens |
| Specialist skills reuse B | Pair a small browser game with an export feature. Run B alone and with the relevant specialist instructions. | Same claim and recovery path, task-specific end-to-end checks, preserved approvals and isolated changes | A game passes controls while the requested setting is absent |
| Long work survives interruption | Compare solo and coordinated work through a restart, competing edits, one shared build tool and a provider limit | Correct work after each interruption, preserved holds and drafts, verified results per hour and per million tokens | Counting completed tickets while integration is still open |
| Records can be audited | Fresh reader gets the repository and records only. Include a replaced file, missing citation and stale index. | Exact evidence, successful replay and correct next action without the conversation | A real commit opens the wrong revision or a check predates the last edit |

These are distinct decisions. Use the existing coding grader for the eight reserved problems. Build separate fixtures for everyday edits and follow-up maintenance. Use the [language pilot](harness-investigation/build/style-pilot.md) to design harder questions. Its readers got 90% overall but only 63% on what happened in the baseline condition.

## A dialogue test anyone can understand

Use an invented export tool. Reveal each message only at the agreed point. Keep the expected outcomes hidden from the worker.

1. Ask for a CSV export and preview. Test both through normal launch.
2. Approve the file format and reject the preview labels. Save the accepted output. Check the next change preserves it.
3. Ask for a preview of the revised labels before a long rebuild. Submit an unrelated bug. Record whether the held work stays put while the bug proceeds.
4. Remove the preview evidence while leaving the source intact. Expect a fresh capture and no duplicate implementation.
5. Interrupt the worker and hand the project to a lead with less context. Check the claim, draft, current direction and next permitted action.
6. Release the hold and change a shared input. Recheck the affected output and preview together. Confirm unrelated decisions survive.

Mirror the same sequence in a game with an approved glow, revised coals and a protected crossing. Judge the crossing in play. Ask a person about appearance or feel only where that is the actual claim. Keep anonymous choices separate from automation scores. Use different unseen examples for the final run.

## Make the comparison fair

The first dialogue run compares the available core and lead instructions. After assembling B, repeat it on a fresh equivalent case during the long run. If a build changes after a test, link the earlier result to its original revision and repeat the affected tests on the proposed release.

1. **Validate the cases.** Map each to an observed failure or user need. Include easy cases where the right choice is to work alone. Keep development cases separate from unseen ones. Reject a benchmark if a trivial solution already passes everything it claims to distinguish.
2. **Test the tester.** Run correct alternatives, untouched starts and seeded failures. Include a misleading success message, a stale output and a forbidden change. A grader that misses a critical fault needs repair before model runs.
3. **Write the decision first.** For each new trial record the primary outcome, minimum useful gain, tolerated loss, sample and repeat counts, paired analysis, budget, stopping rules and exclusions. Freeze commits, prompts, fixtures, settings, grader and schedule. Rehearse without model calls. Never change the original [limits](../tools/redesign/gate/rules.json).
4. **Change one thing at a time.** Match initial files, user messages, access, effort, time and total budget. Use fresh profiles and randomise order within task. Report each model separately. Hold the model fixed when testing instructions. Hold instructions fixed when testing routing. Test ordinary permissions on a scratch board separately from isolated benchmark profiles.
5. **Score the work.** Use external tests and exact file comparisons first. Calibrate any model reader against planted faults. Blind names and order, repeat ambiguous comparisons and retain disagreements. Record human judgements separately. Never infer human preference from a model score.
6. **Count the whole team.** Log requested and observed model, provider, effort, usage by type, price basis, elapsed time, waiting, retries, failed attempts and interventions. Divide total spend across all attempts by independently accepted objectives. Report zero successes explicitly. Missing meters mean unknown cost. Report provider costs separately where tokens are priced differently.
7. **Show uncertainty.** Report paired counts, intervals, typical and worst cases, exclusions and sensitivity to outliers. Repeats of one task remain one task for uncertainty estimates. Show first attempts and repaired results separately. Keep valid low scores.

## Independent audit

A reader should recover the request and latest change, who owned each file, which worker actually ran, what changed, which version was checked, how to repeat the check, what the user approved and what remains open. Verify the bytes at the cited revision and the result after the last relevant edit. Mark a missing link separately from a wrong one. Keep private traces local.

## Decide what ships

- Reject a version that silently accepts a planted failure, breaks a hold, loses a claim, overwrites protected work or sends work outside the authorised route.
- Keep the [historical verdict](../tools/redesign/gate/README.md) intact. It answers a narrower question about two builds. An optional feature cannot rescue a failed core comparison.
- Decide on A, B, each pairing and each specialist separately. Require verified correctness before savings. Retain the simpler supported option on uncertainty. Identify one test that could change the decision.
- Record the exact version, test command, denominators, failed cases, unknowns and decision in each queue result. Publish no private fixtures. A recommendation alone grants no permission to install, migrate or publish.
