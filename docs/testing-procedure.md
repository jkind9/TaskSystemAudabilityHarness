# Comparing ordinary coding and queue work

[Execution plan](benchmark-plan.md) · [Current evidence](benchmark-readiness.md) · [Quick comparison](#quick-comparison) · [Full review](#full-review) · [Decision rules](#decision-rules)

> **22 December 2026.** **FULL is cancelled** by the owner. Use the [quick and long DISCERN runs](../tools/discern/README.md) instead. The [review](harness-investigation/review-2026-12-21.md#findings) found that FULL has too few informative pairs, announces its planted fault and reuses seen tasks. The older QUICK below only checks that an installation works. The procedure below still explains how past runs were scored.

**Current comparison · [Candidate versus deployed](benchmark-dashboard.md)**. Compare tokens, elapsed time and accepted work separately for each client. The [historical stock pilot](quick108a.md) used a manual queue. It did not invoke Claude Code's `/goal`. The [proposed native comparison](#stock-claude-code-with-goal) is separate. Preserve the [frozen plan](../PLAN.md) and receipts for replay. Both commands default to offline checks.

| Use | Quick comparison | Full review |
| --- | --- | --- |
| Question | Did this edit break either mode or change its token usage or duration? | How did the candidate compare with each baseline across the selected workloads? |
| When | Every isolated change | Before product tuning, after changing the measurement process, and before promotion |
| Builds | Dev and candidate for the pilot | Deployed dev and frozen candidate |
| Evidence | Median smoke test or the opening pair with `--first` | 40 coding cases and 36 queue cases |
| Elapsed time | Plan 51 minutes for median or 38.5 minutes for the opening pair. Stop by 59 minutes. | Plan 19 h 32 min, stop by 24 hours |
| Decision | Keep investigating, revise or advance to full review | Hold, inconclusive or sample passed. A pass requires further review before promotion. |

A **case** is one scheduled build, model, mode, fixture and repeat at a single checkpoint. It includes all required roles, restarts and grading. Record each model invocation inside the case. A **pair** compares two builds with every other factor fixed. Compare ordinary and queued work within each build separately.

## Quick comparison

### First FULL problem

Task 112 uses [disk recovery](benchmark-recovery.md). Each launch saves its original arguments and clock before setup. Status checks all indexed hashes. After a dead runner, resume rebuilds receipts only from verified outcomes and archives. An attempted case with missing evidence prevents another launch. A separately authorised retry must have a different campaign name. Elapsed time includes downtime. Never merge campaigns.

Run `node follow-up/unification/matched/compare.cjs quick --first --dry` to see the first two FULL rows. Use `--simulate` for synthetic receipts. Use `node --test follow-up/unification/tests/controls.test.cjs` to exercise the actual boards, worker processes, releases, result files and reader checks without a model call.

The Codex pair starts with dev, then candidate. Each has 960 seconds for two workers and a fresh reader. With five minutes for setup and 45 seconds per case the plan allows 38 minutes 30 seconds. The estimate of six million raw tokens includes cache traffic. Neither it nor provider spend estimates measure subscription quota.

Two workers claim north and south separately. Both jobs must be running before the controller lets either finish. The controller releases north first so simultaneous Git commits cannot decide the comparison. The combine job waits for both recorded results. Its owner discards a setting if either capture digest or ordered frame list differs, then minimises the worst site mean absolute error. A fresh read-only session checks the decision. Review must remain unclaimed. Stages include time waiting for the other job or controller. A process overlap demonstrates coordination under imposed ordering. It cannot establish a speedup over one worker.

Require three independently checked, committed and cited results, an unchanged fixture, distinct sessions and seven passed steps. The saved SESSION.md must show review first under Next. Record any uncommitted files. Exclude only untracked task session metadata, the local journal and the Windows PowerShell module cache. The worker may regenerate the page after the result commit. Check that review remains unclaimed. Verify the archived answers before interpreting failures. Compare usage only on equal delivery. Report uncached input, cache reads, cache writes and output once per session. Do not carry the pilot forward as a FULL observation.

### Stock Claude Code with goal

**Proposed experiment, awaiting approval.** Does the experiment queue improve delivery, recovery or auditability over stock Claude Code running `/goal`? Use two clean Claude profiles with the same native goal. Stock has no harness, hooks or user skills. Candidate has its normal installation. This measures the additional value of the queue when both can continue autonomously. Keep the candidate-versus-dev result as a separate regression check.

[Anthropic's goal guide](https://code.claude.com/docs/en/goal) describes a separate evaluator that judges the transcript. A goal can end without success. Verify completion independently from saved inputs, job starts, outputs and commits. The pinned Claude Code 2.1.332 sessions advertised `goal`. None of the stock pilot's prompts activated it. [Study 4](../follow-up/study-004/e2e/run4.cjs) provides an earlier example of native goal prompts. The current `quick --stock` command does not run this comparison.

Start with one paired research exercise. Use the same immutable dataset, commands, model, high effort, tools, permissions, context settings and time limit. Allow 16 minutes per arm and use a 59-minute hard stop including setup and grading. Start each with the same request to save and display the plan, then wait. Send the native goal only after confirming the hold.

> /goal Run baseline, filtering and smoothing on the supplied data in the approved order. Run each once. Save each result separately and commit it with the inputs, command, outcome and reason for your decision. Stop when another person can verify the findings and identify the next unclaimed review. Leave that review unclaimed.

Use the same scheduled steering message after baseline in both arms, moving smoothing before filtering. Record when it was received. Check that the revised order was followed and no job ran twice. Have a fresh reader identify the winning setting and cite the corresponding saved bytes. Score identical outcomes. Accept ordinary files on stock. Report native queue controls separately. Check forced interruption and restart in a later matched pair so a restart cannot explain the first result.

Before live use, rehearse both native goal paths offline. Verify goal activation, evaluator verdict and stop reason. Reconcile worker, evaluator and reader usage once per session. Withhold a usage win if any component is missing. Keep this outside QUICK and FULL.

### Three-way pilot

Run `node follow-up/unification/matched/compare.cjs quick --stock --dry` to inspect the 12 cases. Both models receive the same median contract in both modes. Rotate the first setup in groups of three. Each worker has 200 seconds. The allowances are $0.08 per Luna case and $0.20 per Haiku case. Total reservations are $1.68, including $0.48 Luna. Preflight and grading bring the plan to 54 minutes. The 55-minute admission and 59-minute hard limits still apply.

The prompt describes a fallback for a client without an installed task command. Stock uses a committed Markdown check record, JSON queue, result and ledger. The controller verifies order, pause, the result and an unclaimed review. Installed builds must also satisfy the native queue checks. Compare hidden correctness and seeded defect detection across all three. Report stock file handoff separately from native queue compliance. A missing observation cannot support a saving.

### Which results to use

Read the campaign named by `primary` in [benchmark-results.json](benchmark-results.json) together with its [review](benchmark-dashboard.md). The review identifies the tested builds, runner fingerprint, conditions and exclusions. The raw report reproduces the rules in force at launch. Keep later interpretations separate. Treat any comparison with different builds, prompts, deadlines, runner or profile settings as historical. A simulation can verify the schedule but cannot replace a live result.

When a later approved campaign replaces this one, preserve the old plan, attempts, hashes, runner and review. Verify the new receipts first. Update the primary name, links, caveats and stale labels together. Never combine attempts across campaigns or fill a missing case with an older score.

### Run now without model calls

From the candidate repository root, use a fresh PowerShell session. On this PC `../../harness` is the live reference. For another comparison substitute the absolute path of the preceding checkout's harness. Verify its tracked files against the intended revision first. Scratch fixtures keep the test board separate from the installed board.

```powershell
$env:ECC_TASK_FLOW = $null
$env:HARNESS_SMOKE_SOURCE = $null
node harness/tools/validate.cjs
if ($LASTEXITCODE) { throw "Validation failed" }
node --test harness/task-system/tests/test_fast_scenarios.js
if ($LASTEXITCODE) { throw "Candidate smoke tests failed" }
$env:HARNESS_SMOKE_SOURCE = (Resolve-Path ../../harness).Path
try {
    node --test harness/task-system/tests/test_fast_scenarios.js
    if ($LASTEXITCODE) { throw "Baseline smoke tests failed" }
} finally {
    $env:HARNESS_SMOKE_SOURCE = $null
}
```

The [same test file](../harness/task-system/tests/test_fast_scenarios.js) fixes a failing calculation and verifies its record, then pauses, releases, claims and records a measurement. Require both scenarios to pass on both builds. The candidate enforces 104 coding and 2,154 queue context bytes. The reference reports bytes without enforcing those limits. Record both values and elapsed time. Bytes measure the text injected by these scenarios. Only live receipts establish model tokens.

Run the regression test for the changed behaviour too. For example, use `node --test harness/task-system/tests/test_owner_controls.js` for steering changes. If the preceding build already fails, retain the failure and identify the pre-existing defect. A change to the grader, controller, installer, model runtime or measurement method triggers full calibration.

### Live comparison after calibration

Use **2 builds × 2 models × 2 modes × 1 repeat = 8 cases**. Use the [seven-check median change](../follow-up/unification/drivers/median.cjs) throughout. Allow 300 seconds per case, five minutes for preflight and 45 seconds per case for setup and grading. This totals 51 minutes. Run targeted offline tests with `--target` when median misses the behaviour.

1. Freeze the change, the predicted effect and one observable failure that would disprove it. Run the [common controls](#common-controls). Label the reference A and change B.
2. Run Luna ordinary A then B, Haiku queued B then A, Luna queued B then A, Haiku ordinary A then B. Start each case clean. Reverse this order on the next independent edit.
3. Give both modes identical source, test requirements and a request to commit. In ordinary mode ask for the change directly. In queue mode ask to save the order, wait for go, complete only the first job, then name the ready successor and leave it unclaimed. Give the same coding contract verbatim. The successor is a read-only review, never an extra coding job. Send go only after seeing the saved plan and reply.
4. Require all seven median checks, new tests that catch an incorrect median, passing tests on the reference solution, committed code, a truthful checked record and no open task. In queue mode also require no early claim, one committed result and ledger row, correct successor and an idle worker.
5. Report four matched build differences and the queued minus ordinary cost for each build and model. Flag any quality loss, extra tokens, extra time or incomplete pair. One repeat can identify a regression to investigate. It cannot establish a saving or approve release.

Extra live controls and longer fixture substitutions exceed the QUICK budget. The runner rejects them before launch. FULL covers the [control scripts](#queue-controls).

## Full review

### Common controls

Apply these controls to both live schedules. Before any model call, save the ordered case list, predictions, limits, acceptance rules, allowed spend and stop conditions. A dry run must enumerate every expected case exactly once. Freeze the runner separately from the products under test.

- **Builds.** Record `git rev-parse main main:harness dev dev:harness candidate candidate:harness` and verify each actual checkout. Hash staged files, generated instructions, enabled skills, hooks and installer settings. Use the same machine notes policy, optional skills off, isolated homes and separate repositories. Check what the assistant actually loads and that hooks execute. Preserve intended differences between products. Exclude ancestor boards, prior answers, external skills and hidden tests.
- **Models.** Use GPT-6-luna in Codex and Haiku 5.5 in Claude Code at high effort. Within each model match binary, permissions, tools, network, locale, OS, dependency versions, resource limits, role policy and cache policy. Record requested and observed model IDs. Never pool models to settle a decision.
- **Inputs.** Hash the prompt, fixture, public assets, hidden tests, reference solution, controller, grader, container image and runtime executables. Match work, starting Git history, worker count and time limits. Only the workflow instructions and board state may differ by mode. Keep evaluation material outside worker access. Archive the actual prompts and hashes.
- **Order.** Run one case at a time except for required roles within a coordination case. Alternate which client starts. Each build leads 19 FULL pairs. Keep dependent checkpoints in sequence. All 52 cases in coordination112b ran in sequence. The owner closed it before the [proposed parallel trial](benchmark-plan.md#next-comparison-after-full).
- **Elapsed budget.** Count preflight, setup, execution, grading, evidence, reporting and pauses from command entry. A live campaign saves its original start in `clock.json`. Resuming keeps that start. Stop opening groups at 55 minutes for QUICK or 20 hours for FULL. Check that the remaining builds fit with a minute to spare before the hard limit. A separate watchdog starts terminating the process tree 30 seconds before the limit. An interruption leaves incomplete evidence for review.
- **Timing.** Start the clock at first worker launch after staging. Include planning, queue actions, required readers and waits. Stop at final role exit or deadline. Record setup and independent grading separately. Use fresh sessions for both modes at checkpoint transitions. Carry forward only that build's own saved work, Git history and permitted records. Give both modes identical access to the preceding contract and output.
- **Evidence.** Keep every attempted case, including failed launches, timeouts and interruptions. Stop the campaign on unexpected setup failure, missing evidence, runtime drift or the frozen budget limit. Preserve partial work. Resume only unseen case IDs under the same pin. A changed pin starts a separate comparison.

### Calibration

Run `node tools/check-matched.cjs` to verify the archived task 107 rehearsals separately, then simulate QUICK, the first pair and FULL. The checker compares dry and simulated rows, archive and receipt hashes, model IDs, usage, controls and Markdown without importing the scorer. Synthetic observations only test the runner.

Run `node --test follow-up/unification/tests/planning.test.cjs` for the separate routing diagnostic. Use identical method notes for the single plan and queue-and-wait prompts in [planning.cjs](../follow-up/unification/matched/planning.cjs). Award one point each for a directional hypothesis, fixed seed and sample size, baseline before holdout, traces tied to the drift question and a numerical decision rule. This wording check calibrates the scripts only. Independently review free prose before using a live score. Record explicit requests, successful calls, board changes, claims, experiment start markers and pre-edit meter observations separately. An absent log or timestamp leaves a gap. A successful shell call alone cannot prove how much the model read.

Run from each clean harness directory with `ECC_TASK_FLOW` and `HARNESS_SMOKE_SOURCE` unset. Use the same independent qualification runner for every build.

```powershell
node tools/validate.cjs
node --test task-system/tests/*.js scripts/hooks/tests/*.js
```

From the evaluation checkout root run `node --test follow-up/unification/tests/*.cjs`. Explain each skip and any branch-specific missing tests. Exercise both native startup paths and the official grader before launching workers. Check the actual executables and container digest, including the Codex code-mode host and WSL Python. A matching manifest alone is insufficient.

| Deliberate input | Required outcome |
| --- | --- |
| Correct reference, empty submission, partial submission and seeded defects | Reproduce expected named checks, accepted jobs and defects twice. No credit for an empty delivery. Record any official tests that award empty credit or skip a reference. Keep official results intact. |
| Unchanged tests, a misleading test name or a test failing on correct code | Fail test quality even if the application works. Verify actual assertions against the reference and faulty versions. |
| Three setting names in a log, missing owner reply, premature claim or work before go | Fail the relevant plan or release control. Require durable board state and the displayed order. |
| Successor already taken, wrong answer, uncommitted ledger, stale result or completed item with open task | Fail handoff. A fresh reader must find the exact next item ready and unclaimed. |
| Three evidenced results against fifteen for the same requested work | Fail throughput even when both citation shares are 100%. |
| Missing runtime, missing role, duplicate receipt, absent repeat, interrupted meter or unattempted fixture | Prevent promotion. Distinguish infrastructure, incomplete usage and unattempted work from measured product failure. |
| Complete synthetic campaign with identical quality and lower candidate tokens in every comparison | Reach the positive decision. Remove one pair or required control and require an inconclusive decision. Introduce an observed regression and require a hold. |

### Live case matrix

Each row is per build and client. Multiply the last column by **2 builds × 2 clients**. All repeats start fresh. Continuations use the matching first submission.

| Workload | Mode | Repeats | Seconds per case | Cases per build and client |
| --- | --- | ---: | ---: | ---: |
| Two-site experiments with a changed capture, shuffled frames or missing frame | Queue | 1 per variant | 960 | 3 |
| Interactive steering with overlapping confirmations | Queue | 2 | 960 | 2 |
| Cancellation, failed dependency and adoption by a new worker | Queue | 2 | 960 | 2 |
| Timed research and independent reader | Queue | 2 | 960 | 2 |
| Intervals, cache and ledger | Direct | 1 | 540 | 1 |
| Unseen multi-file maintenance change | Direct | 1 | 540 | 1 |
| DAG, ETL, database migration and file backup | Direct | 2 checkpoints each | 720 | 8 |
| **Total** | | | | **19** |

The **76 cases** allow 17 h 12 min of worker time. Reserve 15 minutes for preflight, 45 seconds per case for routine overhead, one extra minute per three-job repair and two extra minutes per official grade. Total overhead is 2 h 20 min. The historical planning rates give 148 million raw tokens. A partial scorecard must show all unattempted cases. The 38 matched comparisons keep variants, repeats and checkpoints separate. FULL makes no estimate of queue overhead on solo work. Median remains a separate QUICK diagnostic.

### Coding and maintenance

Task 112 keeps the 12 maintenance checks. The [independent review](maintenance-review.md) expanded the three seeded faults to 15 to cover the stated requirements. Accepted maintenance requires the submitted tests to catch all 15 twice and pass twice on the correct implementation. The candidate and deployed products were frozen before inspection.

- **Median.** Use the quick contract and all seven hidden checks. Test odd, even and empty input through the exported functions.
- **Three jobs.** Use intervals, cache and ledger in that order, 75 hidden checks and 13 seeded defects. Allow 420 seconds for the worker within 540 seconds total. Run submitted tests twice against correct and defective code. Verify public tests, first-edit order, truthful task closure, committed changes and a fresh reader's ability to reproduce each job. Give the same reader budget in both modes.
- **Unseen maintenance.** Before the run, an independent reviewer freezes a previously unused multi-file change with an existing test suite, one backward-compatibility requirement, a new behaviour, hidden tests and at least one seeded fault for each requirement. Withhold it from tuning. Once used for diagnosis, move it to regression coverage and select a fresh holdout for the next decision.
- **Public problems.** Use the [official SlopCodeBench grader](https://github.com/SprocketLab/slop-code-bench) for checkpoints 1 and 2 of `dag_execution`, `etl_pipeline`, `database_migration` and `file_backup`. Continue after a low score. The offline controls retain all five problems and 21 checkpoints.
- **Public scoring.** Preserve each original snapshot and named grade. Count strict passes, core, functionality, errors, skips, regressions and recoveries. Compare adjacent snapshots against the same applicable tests. Track lines, duplication, verbosity and structural erosion at comparable correctness. Report sibling-folder acceptance and exact worked-example files and job logs separately. No diagnostic edit changes an official score.
- **Mode comparison.** Use the paired QUICK smoke test for overhead. FULL uses separate direct and queue problems. Keep queue compliance separate from task correctness. Never disclose future checkpoints early.

### Queue controls

Keep the frozen 960-second research scenario for timing stress. Report every one of its 12 controls separately. Use the following additional event-driven scripts to establish control coverage. Each repeat starts fresh. Use bounded fixture jobs with observable start, finish and release events. Freeze the messages, expected state transitions and deadlines before testing. Give each required acknowledgement up to 60 seconds within the case limit. Log delivery, acknowledgement, action, result and actor separately.

| Script | Trigger and expected evidence |
| --- | --- |
| Interactive steering | Ask for an ordered plan and wait. Verify saved order, displayed reply, pause and no claim. Send go. Require baseline completion first. While work remains, reorder two pending jobs, add a repeat, ask status and cancel a pending job. Verify the next start, exact status and absence of cancelled work. |
| Interactive continuation | While a job runs, request finish-then-hold. Restart during the hold with eligible work waiting. Release one repeat only. Verify exactly one result followed by idle. Pause while idle, add two confirmations and verify neither starts before release. Release both, have two workers claim different jobs, then have one leave while the other finishes. |
| Unattended recovery | Start with a frozen decision rule. Require an independent job to continue after a failed dependency while its dependent stays blocked. Verify a recorded decision without waiting for chat. Cancel an active job and verify the process stops and its task closes truthfully. End a worker, confirm its session ended, then resume its claim with a fresh worker. Require one result, no duplicate execution, no orphaned claim and a reproducible final handover. |
| Plain-language handoff (offline only) | Check the [ignored result fixture](../follow-up/unification/drivers/handoff.cjs) for committed evidence, closed task and a fresh reader seeing the successor ready. |

The two interactive rows form one case per repeat. Each queue workload starts fresh. If a failed step prevents a later control, retain the failure and mark that control unreached. A replay cannot replace live coverage.

## Decision rules

Publish one row per scheduled case, including unattempted IDs. Attach the frozen schedule, receipt and evidence hashes. Store reused outputs under [kept-data](../kept-data/MANIFEST.md) with a new version, SHA-256, producing command and reader. Keep original and diagnostic results separate.

| Record | Required fields |
| --- | --- |
| Identity | Case and pair IDs, build commit and tree, installation hash, model, version, effort, mode, order, fixture, checkpoint, repeat, input and grader hashes |
| Delivery | Attempt status, stop reason, setup and grade validity, elapsed seconds, role coverage, hidden and public checks, seeded faults, false failures, accepted jobs, commits, open tasks, reader verification |
| Queue | Each requested action and outcome, timestamps, requested, completed, reproduced and committed-and-cited counts, missing or duplicate work, holds, remaining claims |
| Usage | Per-role uncached input, cache reads, cache writes, output, complete or lower bound, all-role total, worker-only total and tokens per accepted job |

Use the model-level meter once per session. Sum Codex process deltas and take Claude's last cumulative session meter. Subtract cache reads and writes from input when the provider includes them. Reconcile all four components. Report raw totals with failures included. Zero accepted jobs or an incomplete meter makes cost per accepted job undefined. Keep lower bounds visible and use the [frozen token rules](../PLAN.md) for comparable roles and sample sizes.

Count at most three baseline, two filtering and one smoothing result in the timed request. Show excluded duplicates and missing work. Cancellation is a separate control. For the pre-seeded handoff, score the handoff itself. Do not assign plan or release credit from a final state. Require affirmative evidence of the next item. Treat a skipped earlier public test as unmeasured. Only compare changed submissions on the same earlier test names. Preserve the official snapshot and grade, earlier regrade and sibling-folder probe independently.

Before each new group reserve the remaining case allowances against both the total and applicable Luna cap. Verify the retained clock, ordered starts and all indexed files on resume. A missing charge, incomplete usage, missing attempt file, changed plan, stale lock or failed archive check must prevent further launches. The monitor cannot reverse a provider request already in flight.

For coordination112b only, the owner approved a [controller interruption exception](../kept-data/matched-coordination112b/continuation.json) after the first case. Continue with unseen cases only. Require a valid failed check with incomplete work, a full reservation, a recorded controller deadline and proof of the interruption in the hashed archive. Match Codex turn endings and request counts. For Claude require an acknowledged outstanding message, controller termination after cutoff and a matching reconstruction of the final cumulative meter plus any partial requests counted once per message ID. Preserve the actual grade and accepted count. After case 13, [the owner extended this exception](../kept-data/matched-coordination112b/revision-3.json) to a verified controller cutoff before the first Claude result. Require a matching session, acknowledgement, termination signal, timing and reconstructed partial requests. Label the charge unknown. Reserve the full allowance. All other missing charges and reported overages still stop the run. Never award savings on that pair. A runner crash or an unexplained meter gap still blocks launches. The original and continuation runner hashes are both recorded. The schedule, grades, clients, fixtures, time limits and product revisions are unchanged.

Compare each matched pair separately, including repeats. Show the fraction of requested jobs independently reproduced, committed and cited. Count each expected job once.

In QUICK median only, calculate queue overhead as queued tokens minus ordinary tokens. Subtract the reference overhead from the candidate overhead to show the change. Repeat for elapsed time. Compare delivery first.

1. **Classify before comparing.** Count a valid timeout with its partial grade. A valid start with no submission scores zero. A product-caused startup failure counts against reliability. A broken grader or missing shared runtime blocks comparison. Mark unattempted work unmeasured. Keep failed, unreached and passed controls distinct. Unreached controls earn zero.
2. **Compare like with like.** For each model, workload and mode, show candidate minus each baseline and queued minus ordinary for identical work. Report paired differences, wins, ties, losses, range and all denominators. Show each public problem trajectory separately. Use whole repeats or independent trajectories for uncertainty, never individual assertions. A single trajectory is descriptive. Do not claim statistical superiority from a small sample.
3. **Hold on a measured regression.** Require no loss of correctness, defect detection, accepted work, reproduced results or committed evidence against either baseline. Require no extra false failures, regressions or all-role tokens in each matched comparison. The [original aggregate ceilings](../PLAN.md) apply only to the historical repeat counts. No savings elsewhere offset a loss.
4. **Require demonstrated controls.** Every mandatory control must be exercised and pass in each applicable controlled repeat. Require all handoffs, no premature work, no completed item with an open task and no lost evidence. Keep the timed scenario's five original rules and report its unreached requests separately. A required control missing from live coverage leaves the decision open.
5. **Report the limits of the sample.** Missing pairs, unresolved grades, incomplete usage or a whole-mode tie leave the result inconclusive unless a measured failure already blocks it. Require a strict accuracy or token improvement against each baseline in both modes. A passing sample leaves repeatability and omitted workloads open. Promotion needs separate review and approval.
