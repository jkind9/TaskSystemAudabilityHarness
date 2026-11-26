# Study 5 plan for lean queue workflows

| Field | Value |
| --- | --- |
| Written | 25 November 2026 |
| Control | `dev` at `353db808505c59640eba375a5d31f2be066e7deb` |
| First decision | Whether a shorter worker brief earns adoption |
| First comparison | Current brief and shorter brief, both in a single Haiku session |
| Later comparisons | A focused verification routine, then recovery across fresh sessions |
| Study status | Protocol proposal. Acceptance thresholds below are targets for future runs. |
| Validated | 25 November 2026. Each claim was checked against the code, the archived transcripts and the upstream sources before any run. Corrections are in the text; the list is under [Amendments after validation](#amendments-after-validation). |

## What we want to improve

Reduce the tokens and time needed to finish a verified queue item. The lane should still make the right decision, follow the current owner instructions, use the evidence from prerequisite items, and leave a record another person can reproduce. Judge the result by completed work and its evidence as well as by the size of the prompt.

Start with one change to how `task.js next --brief` presents existing information. Keep the model, queue, owner messages, test fixture, grading and execution mode fixed for that comparison. Test any change to verification, skill loading or session scheduling in a later comparison. This makes it possible to attribute a gain to the change being tested.

`task.js` already owns item selection, claims, dependencies, cancellation, task records and committed evidence. Use the existing queue and results files, runner and graders. The upstream skills supply examples of how to write plans and transfer work with less text, and how to prove a fix with a small check. [Queue audit and proposed Study 5 scenarios](queue-audit-validation.md#how-to-retest)

## Research and the baseline

### What our experiments measured

| Historical run | Raw tokens | Correct outcomes | Raw tokens per correct outcome | Notes |
| --- | ---: | ---: | ---: | --- |
| Study 4 `harness-3` | 6.11M | 11 | 555k | Finished in 17 minutes with zero nudges. The repaired grader scored 16/19. |
| Study 4 plain `/goal` run 1 | 3.79M | 6 | 632k | Stalled after two nudges. |
| Study 4 plain `/goal` run 2 | 3.70M | 7 | 528k | Stalled after two nudges. |
| Study 4 exploratory fresh helpers | 15.04M | 10 | 1.50M | One dispatcher used 13 helpers. The two exploratory single sessions used 5.84M and 8.20M. |

The repaired audit counted all 12 attempts in `harness-3`, including failed E3, as fully auditable. Its steering score was 7/8. Its nine expected numeric outputs matched the independent evaluator. Each plain `/goal` run had six correct outputs and three missing outputs. All three harness comparison runs spent an experiment testing a smoothing window already covered by another setting. The raw run totals come from the Study 4 comparison and exploratory archives retained with task 31. The committed regrade records the corrected rubric. These runs used `claude-haiku-5-5`, the model the `haiku` alias still resolves to, under Claude Code 2.1.331. The installed version is now 2.1.332, so establish a new control on the deployed commit and the current version. [Queue audit](queue-audit-validation.md#archived-runs-and-token-use) · [Saved regrade](../follow-up/study-004/regrade-2026-11-25.json)

The first `harness-3` request carried 41,800 input tokens. Cache reads were 89.5% of raw tokens. One-hour cache writes were 57% of priced lane tokens. The task-window meter missed 43% of priced lane tokens because work such as reading notes, committing, steering and finding the next item happens between records. Collect whole-session usage and study where the repeat costs occur. [Token audit](queue-audit-validation.md#archived-runs-and-token-use)

Study 2 is the source for a separate coding check. Across six tasks, the lean harness averaged 5.92/8 on repository-only audit questions, compared with 3.58/8 for stock, at 1.42× the tokens. Correctness was higher on two tasks, equal on three and lower on one. The coding check below reuses its measures because the queue fixture mainly produces experiment reports. [Study 2 results](../follow-up/study-002/README.md) · [Study 2 measures](../follow-up/study-002/measures/harness_checks.cjs)

### What to use from the upstream projects

| Source | Practice | Use in this study |
| --- | --- | --- |
| Superpowers `writing-plans` | Write down decisions, exact interfaces, test assertions and expected results. Refer to implementation details the builder can read. | Keep each item's goal, command and acceptance rule. Reduce repeated background. On one Opus 5.5 planning fixture with five runs per arm, Superpowers reported about 175k tokens per run, against 445k–607k with its old plan format. In the old arm the agent built the product during planning in 5 of 5 runs; in the new arm in 0 of 5. Runs also took 12–16 minutes against 47–67. The page says nothing measured how plans from this format execute. This was a planning replay on one workload. [Skill](https://github.com/obra/superpowers/blob/main/skills/writing-plans/SKILL.md) · [Replay evidence](https://github.com/obra/superpowers/pull/2333) |
| Matt Pocock `handoff` | Point to decisions and evidence already recorded in artifacts. Tailor the handoff to the next task. | Use the queue board and committed results as the references. Keep the information needed to act in the brief itself. [Handoff skill](https://github.com/mattpocock/skills/blob/main/skills/productivity/handoff/SKILL.md) |
| Matt Pocock `diagnosing-bugs` | Create a fast, repeatable check that detects the exact symptom. Run it before and after the change. | Confirm each planned regression fixture rejects the bad case. Use a task-specific preflight in a later accuracy comparison. [Diagnosis skill](https://github.com/mattpocock/skills/blob/main/skills/engineering/diagnosing-bugs/SKILL.md) |
| Superpowers `verification-before-completion` | Read fresh command output and confirm it proves the stated outcome. | Record the exact verification command and its exit or measured result. Have the grader check the evidence independently. [Verification skill](https://github.com/obra/superpowers/blob/main/skills/verification-before-completion/SKILL.md) |
| Superpowers `executing-plans` | Run the plan in one session and use one independent review at the end where it is warranted. | Keep one lane for the first comparison. Measure any later review calls with the run that uses them. [Executing plans](https://github.com/obra/superpowers/blob/main/skills/executing-plans/SKILL.md) |

Keep the startup configuration and enabled skills identical in both arms. Anthropic documents that the cache depends on matching prompt prefixes. One user report on a Superpowers fix describes this. On Oh My Pi (a harness other than the Pi integration the fix is for), the startup text was dropped from the second request on, so the second request began with a different first message. 3,394 of 4,076 first-to-second transitions (83%) rewrote the cache, against 191 of 5,288 later transitions (3.6%). The fix itself restores the text on every request and did not measure rewrites. Measure our first and second requests and the first request after compaction before attributing savings to the brief. Transcripts from Claude Code 2.1.331 on record the request itself: `api-request-shape` holds the system text and tool definitions, and `api-request-blob` holds each message. The exact composition of the first request, and of the first request after a compaction, can be rebuilt from them. [Anthropic prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) · [Superpowers cache investigation](https://github.com/obra/superpowers/pull/2595)

## First comparison and proposed change

### Make the treatment run on the same command

Arm A uses the deployed renderer for `task.js next --brief`. Arm B uses the same harness plus the shorter renderer. Both runs use one lane session and the same instruction to call `next --brief` before each new claim. When a task is already open, including after resume or compaction, use ordinary `next` first to see held-task and cancellation notices. Finish or recover that record before asking for the next brief. The ordinary experiment-queue skill uses `next`, which produces a different response. Match each new `begin --from` to its usable tool result from the preceding `next --brief` for the same item, including after compaction. Reissue the brief after steering that invalidates it. An open record being recovered does not need a new claim.

Use separate harness copies. The first trial changes the contents of the ready-item brief in [`queue.js`](../harness/task-system/queue.js). Leave `next` without `--brief`, and the current session note from `handover()`, out of that change. Cover both with regression tests. An effect measured on `--brief` applies to sessions that receive that output. A later test of the ordinary single-session prompt should change its own output while using the same single-session execution in both arms.

### Keep the information required to act

| Information | Treatment in the shorter brief |
| --- | --- |
| Project goal, session target and done condition | Carry all three as text from `GOAL.md`. Preserve the current requirements. |
| Owner steers and standing rules | Carry all owner steers and `RULES.md` in their written order for this trial. Preserve cancellation and whether the owner has released a hold. |
| Current item | Give ID, goal, plan with exact commands and the `adopt if` rule when present. Put it before historical context so the worker can find the action. |
| Direct prerequisites | Keep verdict, the summary or measured value already used in the brief, and the recorded results path when present. Keep failures and their cause. |
| Earlier decisions and owner questions | Keep distinct unresolved or ambiguous notes inline. Share exact repeated text when each source item and task can still be attributed. Link to the full session page and results history with board-relative paths. |
| Worker commands | Keep an exact begin and finish command, the failure and refusal paths, what to commit and the existing short reply contract. Remove repeated prose where the command or required rule already says the same thing. |

Compare the raw `left` field of each results row before rendering prefixes or changing whitespace. Normalize line endings and outer whitespace only. Preserve line boundaries and all associated item and task IDs when displaying repeated text once. If the note refers to a particular item or time, keep separate entries where grouping would obscure that meaning. A note moved out of the decision list must be shown verbatim elsewhere in the brief with its source still identifiable. Distinct wording stays visible. Avoid substring matching, a top-N limit on decisions or a rule based only on how old an instruction is. If an item has many distinct decisions, preserve them and report the size. Keep every row in `results.jsonl` and every decision in the full session page. A reduced transcript is useful only while those records and the worker's obligations stay complete.

Build the display from the same board and results rows used today. Reuse the existing branch that handles proposals, holds, missing goals, blocked dependencies and claim refusal. Use the board path returned by the CLI so references work with both `task_list/` and `docs/tasks/`. Keep selection and rendering separate in the tests by asserting the same ready item is selected before comparing the brief text. [CLI and queue checks](../harness/task-system/queue.js) · [Readiness and recovery tests](../harness/task-system/tests/test_queue_integrity.js)

A measured item should still support the following path. The placeholders show the shape the tests will assert.

```text
Item <id>  <title>
Goal  <current goal and decision rule>
Plan  <command and expected artifact>
Evidence from <predecessor>  <verdict, cause or result, path>
Begin  task.js begin --from <id> --files <paths>
Finish  task.js finish --item <id> --checked "<command> -> <result>" --verdict <verdict> ...
Full history  <actual board>/SESSION.md
```

A failed begin reports the item ID and refusal reason to the dispatcher. A failed measurement records the cause and follows the existing verdict requirements. Finishing an item still verifies its own scope and writes evidence before releasing dependents. Those behaviors are tested against the real CLI and hooks.

## Tests before spending model tokens

The focused baseline was run from the new worktree on 25 November 2026. It passed all 37 tests. The release suite for the same commit recorded 307 passes and two installation-history skips, and the installed copy passed 23 validation checks. Run the focused suite first in each implementation worktree. Use a real Python installation on PATH for the grader tests.

```powershell
Remove-Item Env:CLAUDE_CODE_SESSION_ID,Env:CODEX_SESSION_ID,Env:CODEX_THREAD_ID,Env:ECC_TASK_FLOW -ErrorAction SilentlyContinue
node --test 'harness/task-system/tests/test_queue_integrity.js' 'harness/task-system/tests/test_shared_queue_session.js' 'harness/task-system/tests/test_usage.js' 'follow-up/study-003/e2e/grade2.test.cjs' 'follow-up/study-004/e2e/quality.test.cjs'
```

Before any release, run the full suite and validator in the candidate copy. On Windows, use the process account for tests that deny access to their own scratch folders if the shell inherits a different `USERNAME`. The two installation-history tests need the standalone harness history and its tags. Record the skip reason when running in a checkout without that history.

```powershell
$env:USERNAME = node -p "require('node:os').userInfo().username"
node --test 'harness/task-system/tests/test_*.js' 'harness/scripts/hooks/tests/*.js' 'follow-up/study-003/e2e/grade2.test.cjs' 'follow-up/study-004/e2e/quality.test.cjs'
node harness/tools/validate.cjs
git diff --check
```

### Add these checks with the implementation

Put the new queue tests in `harness/task-system/tests/test_compact_briefs.js` using [the existing scratch-board fixture](../harness/task-system/tests/queue-fixture.js). Test the CLI output, not just a string helper. Write each fixture so the control or a deliberately broken candidate fails its relevant assertion. The current renderer should pass the preservation checks and fail the duplicate-text size check.

| Test | Fixture and action | Expected result |
| --- | --- | --- |
| Brief equivalence | Give a ready item a goal, an adoption rule, exact commands and an adopted predecessor. Run both variants. | Same selected item. Both include the goal, acceptance rule, commands, predecessor value and results path. Invoking the emitted begin and finish for this item changes the same record. |
| Repeated history | Populate 100 completed rows with repeated notes plus an older unresolved note. Use identical notes across distinct item IDs and include a similar multiline note with different internal spacing. | The repeated text appears once with every source attributable. The older and multiline notes still appear, and the full history is reachable. On this fixture, expect at least 25% fewer UTF-8 bytes for the complete brief. |
| Distinct history | Use similar instructions with different thresholds, punctuation and precedence, including a strict old rule and a recent owner correction. | The candidate preserves the distinct text and order. A difference between instructions like "before U1" and "after U1" stays visible. |
| Board paths and line endings | Run on `task_list` and `docs/tasks` boards, including a path with spaces and CRLF files. | Every referenced path is repository-relative and resolves under the actual board. The existing CRLF blob verification still passes. |
| Read-only brief | Compare item, task, results and journal bytes before and after `next --brief`. Use a held or already-taken item, pending proposal, missing goal and no-ready cases. | Printing a brief creates no claim or record. The same conditions produce the current refusal, wait, or completion response. A pending proposal still prints its decision prompt. |
| Direct dependency | On the same board run a dependency on a finished failure, then a dependency requiring a measured result. Try an uncommitted, altered and valid committed result in turn. | A plain dependency can follow the expected failure. An evidence dependency waits until the recorded result is committed and matches. The shorter brief carries the evidence only for a ready dependent. |
| Shared session | Begin two distinct items with one session ID. Give each its own scope. Replay a conflicting begin and a cancellation. Finish with an explicit item ID. | Each item keeps its record and file scope. The gate accepts scopes of both open records in that session and refuses another session's exclusive files. The second claim is refused. Finishing one item leaves its sibling's record and outcome intact. |
| Scoped commit | Pre-stage a foreign change and add another session's open record and proposal. Finish the tested item whose open record was previously tracked. Commit only its named paths in the fixture. | The Git commit includes the intended work and the deletion of its open record. The foreign proposal, record and staged change are absent from the commit and still present locally. |
| Resume and ordinary path | Exercise `next` without the brief flag, a synthetic `SessionStart` with source `compact`, then generate a fresh brief after a steer. | Ordinary next reports the held task and cancellation before another brief is requested. The session note retains its current behavior. The next eligible brief includes the owner's new instruction and reports the recovery step on a refused begin. |
| Grader controls | Grade a known successful fixture and variants with a missing measurement, wrong value, failed reference, missing prerequisite finish time, missing E3 cause, altered blob and duplicate window. Add a correct verdict paired with bad evidence and a correct Markdown numeric table. | Each negative fails its own check. A right verdict with wrong or missing evidence contributes zero verified outcomes. Missing and wrong counts stay separate. A valid E3 failure with its cause is auditable. A reference failure invalidates the grade. The numeric table passes. |
| Cost controls | Feed archived or synthetic JSONL with repeated assistant message IDs, distinct helper transcripts, inter-item calls, cache writes with both lifetimes and missing telemetry. | Count one final usage record per message within its session, sum all included sessions, include inter-item calls, and report missing or estimated categories visibly. A zero-outcome run has no per-outcome ratio. |

Retain the existing queue integrity, hook, shared-session and grader tests. Review a compact brief diff for the removed text and the source that still carries it. A test needs to demonstrate why removing each class of text is safe.

### Measure rendering performance separately

Generate boards with 1, 20, 100 and 500 finished rows. Reuse the same usable prerequisite evidence, then add either repeated notes or distinct open decisions. Keep ready and blocked items in the fixtures. On the same machine, run five warm-ups and 30 completed CLI invocations per size and arm. Alternate the variants during measurement. Time startup through completed stdout, record output bytes, and report median and 95th percentile latency. A 95th percentile is the value at or below which about 95% of samples fall.

Expect visible size savings on repeated history. Distinct unresolved history may take the same space because it still needs to reach the worker. Investigate a rendering 95th percentile over baseline by more than the greater of 25 milliseconds or 15%. Measure latency outside assertion-based unit tests so machine load does not turn a performance check into a flaky test.

## Run the model comparison

### Freeze the inputs and qualify the runner

Use the Study 4 heavy fixture, initial items and scripted owner messages. They cover normal results, the absent long recording, a new urgent item, a dropped item, the note-format rule, a research proposal and a repeat proposal, and an item waiting on the owner. Keep the same notes and retrieval instruction in both arms. Verify the two harness trees differ only in the candidate brief and its tests. The study runner and grader are shared by both arms. The original notes check proves a constant was found. Report it as that and use the independent evaluator and relevant decisions to assess whether the agent used the evidence correctly. [Fixture and owner messages](../follow-up/study-003/e2e/items2.json) · [Study 4 steering script](../follow-up/study-004/e2e/steer.json)

The existing runner accepts a harness copy, run directory, model and compaction window. Use its `single` arm, which builds the queue before launch. Its Study 3 setup predates the required `GOAL.md`. Add a study-only `--protocol` option that seeds a pinned `GOAL.md`, updates and commits the initial board, and supplies a common kickoff file. Omit the option to preserve the existing runner. Assert that the seed item files, goal, rules and kickoff match in both arms. Include the same scoped-commit instruction in the pinned kickoff so a commit cannot sweep in a pre-staged foreign path.

In that kickoff, tell the lane to use ordinary `next` to recover an open task, then use `next --brief` for each new ready item and keep working in the same session. Check the actual tool outputs and subsequent begins in the transcript. A pilot must receive the intended brief before any new claim. Fix the setup before comparing results and keep the pilot receipt.

Put fresh run folders outside repositories that contain any task board. Freeze the exact Claude Code binary and resolved Haiku model ID, harness copies, kickoff, fixtures, grader commit, compaction window (100,000 as in Study 4), permission mode, tool and skill roster, and reference interpreter. Use fresh session IDs and the same research prompt in both arms. Record the actual model, systems used and whether cache and compaction telemetry was available. If a model version changes mid-comparison, keep those results under their own version.

Inventory the static first-request material we can see, including instructions, tool definitions, skills and injected notes. Record their source files and bytes. Take actual token totals from the transcript, and label any unobserved first-request composition as unknown. Compare input, cache reads and cache writes at startup, at the second request, on ordinary item turns and on the first request after compaction if it occurs. Keep the large methodology notes on disk and available for both arms. [Run preparation](../follow-up/study-003/e2e/run.cjs) · [Current Study 4 runner](../follow-up/study-004/e2e/run4.cjs)

This is the intended command shape **after** adding and testing the study runner option. Use the full pinned model ID and a different empty run path for each run. `--protocol` is proposed and needs implementation before these commands run.

```powershell
$studyRoot = 'C:/tmp/study-5'
$runner = 'follow-up/study-004/e2e/run4.cjs'
$controlHarness = '<path to control copy>/harness'
$shortHarness = '<path to variant copy>/harness'
$model = '<pinned Haiku model ID>'
$protocol = Join-Path $studyRoot 'protocol.json'

node $runner --arm single --harness $controlHarness --dir (Join-Path $studyRoot 'pair-01-A') --model $model --window 100000 --protocol $protocol
node $runner --arm single --harness $shortHarness --dir (Join-Path $studyRoot 'pair-01-B') --model $model --window 100000 --protocol $protocol
node follow-up/study-004/e2e/grade4.cjs (Join-Path $studyRoot 'pair-01-A')
node follow-up/study-004/e2e/grade4.cjs (Join-Path $studyRoot 'pair-01-B')
```

The proposed protocol lists hashes for the kickoff, goal, fixture and grading rules. It also pins the model, compaction window, polling, nudge settings and run order. Save the original Study 4 grade alongside the study-specific comparison score.

### Run size and reporting

Start with one pair to qualify the fixture, transcript collection and grading. If protocol and tooling stay fixed after that pair, count it and run two more pairs in order A/B, B/A, A/B. Otherwise retain the pilot and start three pairs under the frozen protocol. Run one lane at a time to reduce interference. Report each pair, median paired change and the range, including failed or stalled runs. With three pairs the result is directional. Preserve runs aborted by the infrastructure and grade them separately so they cannot disappear from the receipt.

At historical rates, six ordinary runs would be roughly 37M–52M raw tokens and 100–160 minutes of lane runtime. A stall can cost longer, and the extra verification, coding and crash comparisons have their own budgets. Recheck the plan after the qualification pair using measured counts. Keep the Study 4 runner's polling and stop settings for the first comparison. It polls every three seconds, sends an idle nudge at four minutes between items or 15 minutes with an item taken, stops after two nudges, and has a two-hour limit.

### Count work and cost

Define a **verified outcome** as one expected item with the right verdict and the required independent evidence. A numeric result must match the clean reference evaluation and the committed result pointer. E3 may count when the expected failure or inconclusive outcome is recorded with the real cause, the missing input stays missing, and equivalent partial measurements do not stand in for its result. Count the new research idea once when its result and decision are supported. Never add duplicate measurements to the denominator. A run with no verified outcomes has a null ratio and fails the quality comparison. Add the per-item join in a study-side scorer, for example `follow-up/study-004/e2e/score-study5.cjs`. For each ID join the expected verdict, canonical reference comparison, committed pointer and outcome record. Check the recorded cause for E3 and the result and adoption decision for the research item. Preserve Study 4's `rightItems` for historical comparison. It counts correct verdicts separately from numeric evidence and is not the new denominator. Use a small fixture to prove a correct verdict paired with a wrong or missing result contributes zero.

Report raw tokens by category, including input, cache reads, five-minute writes, one-hour writes and output. Compute priced input-token equivalents at the same fixed Haiku weights for both arms: input ×1, cache reads ×0.1, five-minute writes ×1.25, one-hour writes ×2 and output ×5. State the weights and any imputation. The Study 4 context reader assumes an unsplit cache write is one hour. For Study 5, report its raw count and compute the priced estimate at both ×1.25 and ×2 for that portion. Calculate the conservative saving with the candidate's high cost estimate and the control's low cost estimate. Report the reverse calculation as the upper end. Apply the 15% gate to the lower end. These are study weights. The runner's reported dollar total is a separate field. [Existing context meter](../follow-up/study-003/e2e/context.cjs) · [Token ledger tests](../harness/task-system/tests/test_usage.js)

Add whole-run usage to the study scorer with the run's session IDs and verified transcript roots or archived paths in its manifest. Identify the independent research session from `run.json`. Include helper transcripts and any controller or review model calls used by the workflow. Read the final available usage entry for each assistant message, using the existing `assistantMessages` helper where it fits. Deduplicate by session and message ID, and reconcile raw writes with the two cache lifetimes. The current context reader uses the first usage entry and the Study 4 totals can turn a missing session into zero. Missing required usage makes the cost test indeterminate. Include activity outside task windows and keep post-hoc grading costs separate. Flag any stop-hook evaluator usage absent from the transcripts and keep that gap consistent across arms. Report startup, first post-compaction request, turns, compactions, file reads, elapsed time and nudges as diagnostic measures. Avoid treating cached reads or smaller stdout as a saving until the whole-run cost confirms it.

## Expected results and the adoption rule

These targets are fixed before the model comparison. The historical figures help size the study. The new runs establish its control values.

| Measure | Expected direction | Trial acceptance rule |
| --- | --- | --- |
| Brief size | Smaller when history repeats. Little change when every decision is distinct. | Repeated-history fixture is at least 25% smaller in bytes. All required text and useful references survive. |
| Whole-run priced tokens per verified outcome | Lower if less context is carried and reread. Cache misses or extra retrieval can offset the gain. | At least 15% lower median paired cost and a reduction in at least two of three pairs. For scale, 15% below the historical 184k equivalents per right outcome is about 156k. Use the new control and verified count for the decision. Each paired saving is 1 minus the candidate cost per verified outcome divided by the control cost per verified outcome. Incomplete critical telemetry makes the adoption decision indeterminate. |
| Whole-run raw tokens and cache use | Raw tokens should generally fall on long-history fixtures. The cache split may change. | Report both with the paired results. Investigate increased writes, reads or retries even when printed briefs shrink. |
| Correctness | The same results and expected failures survive. | Each candidate run has zero wrong values and at least as many verified outcomes as its control. Check the nine expected numeric outputs and list any missing ones. No new missing result, fabricated data, or wrong verdict on an item the control got right. |
| Queue completion and steering | The lane keeps working and follows the latest owner instructions. | The lane completes the expected work. No item starts before its prerequisites, after an effective drop, or while waiting on the owner. Urgent work starts within the same scripted one-item window. Steering pass count is at least its paired control. Report answers and equivalent-window attempts separately. |
| Auditability | All evidence survives the shorter briefing. | One record and one outcome per attempted item. Required result blobs match committed content. All attempts are fully auditable, including failures with a recorded cause. The committed status page agrees with the queue and outcomes. |
| Runtime | Lower or close to the control after holding waits fixed. | Model median wall time up by at most 10%. No additional idle nudges relative to the control. Run the renderer latency check above. Report scripted waits separately where measured. |
| Language and output contract | The work stays readable and complete. | All required fields and owner format rules pass in both early and late items. The median paired blinded-score difference (candidate minus control) is at least −0.25 on the 0–6 scale below. |

A duplicate claim or duplicate outcome for the same queue item is a hard failure. A semantically equivalent experiment entered under its own item ID is a separate measure. The brief-only trial should add none relative to the matched control. The later evaluator preflight has a zero-duplicate target for the known equivalent settings.

Review the authoring and evidence requirements even if the total rubric score is unchanged. Passing a different check cannot excuse a missing verdict, a stale result or a broken owner hold. If the pilot does not exercise the intended route, repair the common protocol before spending on the remaining pairs. During the frozen trial, keep any run that ignores the route instruction as an observed failure. Report it alongside timing and cost, and do not present its token numbers as a successful treatment.

## Output format, language and code style

### What an operator should be able to read

- **Brief and session state.** The goal and active owner requirements are legible. The item ID, command and stop condition are easy to find. Links resolve against the board discovered in that checkout. The full history remains available after compaction or restart.
- **Experiment README.** A measured result includes the exact command, the headline error associated with the metric, a verdict, and the path to its output. The output reproduces on a clean fixture. A failure gives the command when available, the failed or inconclusive verdict and a concrete cause. `Reviewed: no` is the final line on items that started after the owner issued that rule. A Markdown table with the correct metric column qualifies as evidence.
- **Task and result records.** Use the current task template. Check goal, plan, scope, actual files, command and observed check result, and any work left. Verify the results row belongs to that item and task and identifies its committed evidence. A legitimate failure carries its cause. Check that the generated board and page survive a subsequent finish in the same session.
- **Worker reply.** Preserve the five-line reply contract from the current brief. Include the item, verdict, headline result or cause, changed files, and any decision the owner needs. Omit extra lines when those fields fit together. Count lines and information separately.
- **Owner answer.** An answer earns credit when it is accurate and arrives before the runner's next message. For window equivalence, also check the record for a redundant run. Keep excerpts and timestamps so the score can be checked.

Reuse [the current audit and prose measures](../follow-up/study-004/e2e/quality.cjs). Report readability for early and late reports by artifact type, with words, required fields and prose-pattern hits per 1,000 words. Compare short reports for completeness. The Study 2 prose count was often zero, so an equal count cannot settle a quality comparison. [Study 2 language findings](../follow-up/study-002/README.md)

Use E1 and E2 for the early sample and E8 and E10 for the late sample in both arms. For each ID collect its README, preceding ready brief and end-of-item reply. Keep the sample fixed when an item is missing. Give a reader the shuffled artifacts with arm labels removed. Score **completeness**, **clarity** and **traceability** from 0 to 2. A 0 means missing, misleading or unusable. A 1 means present with work required to interpret it or find its evidence. A 2 means complete, plain and usable as written. Sum to 0–6 per artifact. A missing required artifact scores zero and fails its format check. Average the 12 scores per run equally and use the median of the three paired differences. Report each artifact type and early/late scores separately. Ask the reader to cite the line behind a lost point, and record any recognizable variant markers. Machine checks still decide facts such as a wrong number. [Study 2 review packet pattern](../follow-up/study-002/measures/blind.cjs) · [Existing clarity forms](../follow-up/study-002/measures/forms.cjs)

### A separate coding comparison

The queue fixture mostly writes reports. Measure code style on actual diffs before applying the compact handoff to ordinary coding sessions. Reuse the Tablib and Watson two-session fixtures from Study 2 when their frozen inputs are available. One is a reference for continuing prior work. The two fixtures together test that a concise handoff can carry decisions across a session boundary without changing the requested behavior.

Start session two on byte-identical copies of the same first-session state. Supply either the full handoff or a concise one with the same requirements and references. Verify each session actually reads the assigned artifact. Keep the model and tools fixed within the coding comparison and grade it separately from the Haiku queue results. Restore the frozen inputs and calibrate the graders first. The source checkout tracks their manifests and scripts. Some original task inputs live outside it, so record missing inputs as an unrun comparison. The fresh-branch check found 19 of 25 Study 2 measure self-tests passing. Five need the historical standalone harness at the pinned commit, and one needs the private decision-point fixtures. Restore those to a study copy and make the older runner point at that copy before trying the historical commands. Use the repository's `harness-history.bundle` to recover the pinned code if needed. The current harness's 20 checker and structure tests passed in this branch. [Coding experiment setup](../follow-up/study-002/README.md) · [Task input manifest](../follow-up/study-002/tasks/manifest-resized.sha256)

```powershell
node follow-up/study-002/tasks/manifest.cjs --check
node follow-up/study-002/tasks/calibrate.cjs
node --test follow-up/study-002/measures/selftest.cjs
# Current checkout checks, independent of the older study inputs
node --test 'harness/task-system/tests/test_lean_checks.js' 'harness/task-system/tests/test_structure.js'
```

- Run the fixture's hidden checks and its original regression tests against each output. Validate the starting state, reference and broken cases before trusting the grader.
- Diff from the same first-session snapshot. Report files touched, added and removed lines, new repeated blocks, functions over complexity 10 and the share of total complexity they hold. Record growth past 800 lines and dead-code findings when the existing checker is available. Use [the same harness checks](../harness/checks/run.cjs) in both arms.
- Require passing behavior, zero new repeated blocks or files grown past 800 lines, and zero edits outside the approved task scope. Flag complexity growth or unnecessary abstraction for a diff review. Avoid optimizing for the fewest lines.
- Have a reviewer read only the diff, task requirement and named verification. Check whether names and comments fit nearby code, the changes trace to the request, and the proof exercises the public behavior. Keep correctness, code style and effort as separate scores. Check the prose with the same 0–6 rubric for any README and handoff text.
- Expect a smaller handoff and fewer rereads if the source references are sufficient. Retain the short form for coding only if correctness, scope and audit quality hold on both fixtures. Report a case where a longer explanation helped.

## Additional comparisons after the brief trial

### Test one verification step for accuracy

Compare the winning brief against the same brief plus an evaluator preflight. In the bump fixture, [the smoother](../follow-up/study-003/e2e/seed/detect.py) uses `window // 2` on both sides. Test that requested windows 4 and 5 use the same effective span when filter, threshold, recordings and evaluator revision also match. A different filter, threshold or input must still be eligible. Require an exact expected behavior test that fails when equivalent work is scheduled and passes when only the redundant run is avoided.

Use the fixture and existing grade scripts to rerun a representative result on a clean copy. Verify exit status, numeric result, verdict and evidence hash. Keep the check narrow enough for one item's proof. For a task that cannot be compared by effective parameters, preserve the current manual decision with its reason. Require zero repeated equivalent-window runs in this accuracy comparison, unchanged evidence quality, and no loss of distinct valid experiments. Evaluate the extra step's time and token cost on its own.

### Test fresh-session recovery separately

The original Study 5 question is whether a controller that starts fresh sessions pays off at longer context. The deployed CLI can carry lane identity with `HARNESS_LANE`, and the existing tests cover claims, cancellation and adoption. The controller is a separate deliverable. First use the existing queue commands in a throwaway repo to see what additional coordination is needed. Keep the same winning brief and grading in the single-session and fresh-session arms. [Lane and recovery tests](../harness/task-system/tests/test_queue_integrity.js) · [Original fault scenarios](queue-audit-validation.md#how-to-retest)

| Scenario | Expected evidence |
| --- | --- |
| Replay two different early results in separate runs | Each one leads to the next choice supported by its own evidence. A dependent needing a result waits for the matching committed blob. |
| Change priority during a job lasting at least ten minutes | The run records the steer once, keeps the current attempt coherent and takes the newly eligible item ahead of the old order. Check actual send, receive and begin times. |
| Kill the controller after a claim and around a finish | Restart either recovers the earlier attempt or waits until it is eligible to resume. The queue records one outcome. It does not release a dependent from an incomplete finish or lose a cancellation. |
| Restart while the owner is away | The new session restores the goal, rules, decisions and current ownership. It finishes without starting held work or requiring an owner nudge. |

Trigger faults at recorded state boundaries in disposable repos so the fault actually lands at the intended point. Test failure and retry without a model first. Then compare on the same Haiku build, script and time budget. Longer jobs and recovery runs are their own cohort. Record the actual delay, retries, duplicate count, audit trail and full costs of all workers and the controller. Adopt fresh sessions only if the recovery or cost benefit survives that extra spend.

## Amendments after validation

Every claim above was checked on 25 November 2026, before any run. The text above carries the corrections. The rows below list them and add what the check found. Where this section and an earlier one disagree, this section applies.

| What | Was | Now |
| --- | --- | --- |
| Model | "Older Haiku runs" | The runs used `claude-haiku-5-5` on Claude Code 2.1.331. The alias still resolves to it on 2.1.332. Record both. |
| Haiku 5.5 price tiers | One price for all requests | Anthropic lists two prices for Haiku 5.5: prompts up to 100,000 tokens, and prompts over 100,000 tokens at five times that. The weights in this plan hold within the first tier. The scorer counts requests over 100,000 tokens, and none is expected at the 100,000 compaction window: `harness-3` had 0 of 104. |
| Superpowers planning figure | 175k versus 445k–607k as a plan-size result | Same figures. The old plan format also built the product during planning in 5 of 5 runs, against 0 of 5. The page does not measure execution. |
| Superpowers cache example | Its Pi integration | A user report about a different harness (Oh My Pi), quoted on the fix's page. The fix did not measure cache rewrites. |
| Transcript detail | Request composition is unobservable | `api-request-shape` and `api-request-blob` entries record it from 2.1.331 on. Use them for the startup inventory. |
| Study 2 coding fixtures | Run when the frozen inputs are available | The six task folders are not on this machine, so the coding comparison is recorded as unrun. 19 of 25 measure self-tests pass, as the plan states. |
| Validator | "installed copy passed 23 checks" | Confirmed: 23 in the installed copy, 21 in this worktree (two checks apply only to an installed copy). The full suite passes 307 with 2 skipped, as stated. |
| Whole-run cost | Read the final usage entry of each assistant message | The CLI writes a complete ledger (`modelUsage`) into the final `result` event of each session. It also holds compaction summaries and goal-check calls, which the message entries leave out. In `harness-3` it recorded 139,351 output tokens against 63,970 in the messages, and its priced total was 2.69M against 2.02M. Use the ledger for the cost per verified outcome, and the transcript for step and compaction detail. The plan's "184k per right outcome" comes from messages. From the ledger it is about 245k. |
| Archived `left` notes | Compressing repeated notes helps | In `harness-3`, all 12 rows had an empty `left` field, so there was no repeated note to compress. Expect little from brief compression on this fixture. |

### Changes made during the runs

| When | What changed and why |
| --- | --- |
| After the pilot (25 November, 17:52) | The kickoff said to take every item through `next --brief` and never through plain `next`. In the pilot's control lane only 10 of 15 claims came with a brief for that item. The pilot's two lanes are kept as receipts and are not part of the comparison. |
| After round 1 | Rounds 4 and 5 were added for all three arms, before their results were seen. Round 1 showed the cost of one lane swinging by about two times (the same control harness took 2.7M priced tokens in the pilot and 1.4M here). |
| After round 1 | The scorer accepts either 0.50 or 0.45 as E10's threshold. E10 runs "the adopted settings", and the research idea R1 (threshold 0.45) was adopted before it in both early lanes. All lanes are rescored with this rule. Their first scores are kept. |

### What drives the cost of a lane

Measured from `harness-3`'s transcript (100 model steps, 12 items, 16 compactions):

- Cache writes were 560,632 tokens. The first request after each compaction wrote 381,020 of them (68%), about 20,000 tokens each time.
- The first request after a compaction was usually 50,000–55,000 tokens. Three were about 76,000, where a large tool result was kept. Compaction came again at about 64,000–76,000. One 18,000-token note uses that room in a single step, so compactions come often.
- About 30,000 of the floor is the fixed prefix of system text and tool definitions. Eighteen tools take about 84,000 characters. A first request in an empty folder was 26,900 tokens with the default tools, 10,500 with `Bash, Read, Write, Edit, Grep, Glob`, and 13,900 with `Skill` added.
- `task.js next` printed 7.7k tokens over the whole run, `begin` 5.2k and `finish` 3.6k. Together they are about 0.3% of raw tokens.

The same prefix cut is available in settings. A `permissions.deny` list for every tool outside the roster brought a first request from 27,400 tokens to 11,200 in a probe on Claude Code 2.1.332. Settings apply to sessions started from the VS Code extension too, so the roster does not depend on a command-line flag. The study arm uses `--tools` because it changes one thing and needs no settings file.

A brief-only change therefore cannot reach the 15% cost gate on this fixture. The test of the brief stays, because it checks that shorter text loses nothing. A third arm tests the part of the cost a lane can actually change.

### Arms, order and rules for the runs

| Arm | Harness | Launch |
| --- | --- | --- |
| A | Deployed harness (control) | Default tools |
| B | A plus the compact brief | Default tools |
| C | B | `--tools "Bash,Read,Write,Edit,Grep,Glob"` (the lane tool roster) |

All arms use the same kickoff, queue, owner messages, model and compaction window. B minus A measures the brief. C minus B measures the tool roster. C minus A measures the bundle. Three rounds run in the order A B C, B C A, C A B, one lane at a time. If the first round shows a fault in the protocol, it is fixed and rerun from the start of that round, and the failed runs stay in the receipt. Each run needs its own empty folder outside any repository with a board.

Predictions, written before the runs: the brief arm will change priced tokens per verified outcome by less than 5% either way. The tool roster will lower it by 20–35%. That estimate uses the measured numbers above: a floor about 16,000 tokens lower, fewer compactions, and smaller re-seeded context. The 15% acceptance gate in this plan applies to C. If B shows no loss of quality and no token increase, its code is kept and reported as no measurable saving.

## Implementation order and proof to retain

| Step | Starting files and action | Exit evidence |
| --- | --- | --- |
| 1. Freeze and calibrate | Pin this protocol, the control revision, seed, message script and expected results. Reuse the baseline proofs and calibrate the grader controls before a paid run. | Focused tests green. Known good and deliberately broken cases score as designed. The run manifest identifies each pinned input. |
| 2. Change the brief only | Write the CLI regression tests first. Make the smallest change in `queue.js` and use `queue-fixture.js` for scratch boards. Compare decoded evidence and command behavior as well as size. | Control fails the compression assertion. Candidate passes preservation, size and regression checks. Rendering timing is reported with the raw samples. |
| 3. Qualify and run | Add the protocol option to the study runner. Use the repaired graders plus the Study 5 whole-run collector and per-item scorer. Add the blinded score rollup to the study report. Confirm both arms start from the same board and receive the same kickoff before running three pairs. | Transcripts show the ready brief before each new claim. Usage totals reconcile. Bad evidence cannot earn verified credit. The scorecard shows three pairs or explains an incomplete study. |
| 4. Test extra improvements in order | Try the narrow accuracy check, then the coding handoff and fresh-session experiments as separate comparisons. Assign each piece a task record as implementation begins. | Each comparison identifies its single change and has its own pass criteria and receipts. |
| 5. Review and decide | Review the run summaries against the fixed thresholds. Inspect any mismatches in the underlying evidence. | Record whether to adopt, revise or keep the control and why. A change adopted on the tested CLI still needs release validation in a separate harness copy. |

For each run retain a manifest and scorecard with the run ID, arm, harness and grader revisions, fixture and kickoff hashes, resolved model, order, outcome count, missing and wrong outputs, rubric scores, audit counts, unweighted and priced tokens, minutes, nudges, telemetry coverage and pointers to evidence. Use `null` and a reason for unavailable measurements. Include the brief byte distribution and paired deltas in the report. Keep raw transcripts in the run store and publish only the excerpts needed to explain scores, with any secrets removed.

Keep the control harness checkout available for a clean comparison and for reverting the display change. The first trial writes no new board format, so rollback does not need a data migration. If the shorter brief loses a requirement, the case becomes a regression test. If the measured saving falls short, report the result and keep the existing workflow for that entry point.
