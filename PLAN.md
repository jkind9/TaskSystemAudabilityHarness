# Study 5 decision and plan for the next harness iteration

26 November 2026. Review draft on `study-5-harness-plan`. The installed harness is `dev` at `353db80`. The compact brief, planning state and revised session page exist on this branch. The changes and trials below are proposed.

**Judge the harness by the work it leaves behind.** Can the owner find the current decision, understand why it was made and change the code safely later? Organisation, modularity, maintainability, language, code style and sensible AI use matter alongside auditability. Compare token cost once the candidate meets those needs. Use the current single session with default tools as the control. Fyld’s 26 November handover records an owner pause, so the next trial belongs on a copy.

| In order | Work | What warrants the next step |
|---|---|---|
| 1 | Regrade the saved runs and repeat the Fyld handover check on a copy after the fixes. Fix `queue --help`, evidence checks and avoidable `finish` retries. | Known bad results fail. The copy preserves both open records, the owner’s hold and the evidence policy. |
| 2 | Qualify the one-page view. Compare the corrected brief with default tools and with six tools in otherwise identical single sessions. | The owner can recover the state from the page. Use the six tools only if they meet the cost and quality thresholds below. The default set stays available for the helper trial. |
| 3 | After Fyld’s priority review and run order, pilot one fresh helper at a time on up to ten approved items. Use the tool set qualified for that work. | The pilot measures the whole run and demonstrates handoff, verification and recovery on real work. A historical cost difference alone cannot establish a saving. |
| 4 | Introduce concurrent helpers only for work that can overlap under the project’s rules. If cost is still unclear, compare one lane with serial fresh helpers on the same long queue. | A matched comparison supports any change of default. Parallelism also has to earn its place in elapsed time. |

The owner’s decisions stand. `task_list/SESSION.md` is the one page they should need to read. An agent chooses priorities, decides proposals and interprets results. Code checks claims and dependencies. The ceiling is one GPU helper, one CPU helper and one research helper. A project can require fewer.

## How to tell whether the harness helps

Use the existing page, diff, tests and result record. Observe the next real follow-up on the code when it arrives.

| Priority | What the studies show | What to look for in Fyld |
|---|---|---|
| Organisation and auditability | Readers answered 18/18 questions with either page layout. In Study 2, reviewers using the repository alone answered more audit questions with lean records. | From the page, find the latest steer, the next action and who owns it. Trace one decision to the command, measurement and verdict. |
| Modularity | In TinyDB the lean run gave storage-format handling its own module. In tablib it shared an importer by converting already-parsed data back to JSON. Both avoided duplication. | On the next change to a stage, check that the rule has one clear home and that its interface lets callers use it directly. |
| Maintainability and code style | Across six tasks, lean added zero duplicate blocks and stock added five, three in documentation. Both scored 54/72 on the technical-debt review. | Check the follow-up diff for unrelated edits, local naming conventions, compatibility and a test that catches the changed behaviour. Note any rework needed to understand the earlier change. |
| Language | Readers preferred the revised page. Across the six coding tasks, average clarity was 3.3/5 for lean and 3.7/5 for stock. | A reader should be able to say what changed, what the measurement supports and what needs a decision without asking the author. |
| Sensible AI use | Fresh helpers increased cost in Study 3. The cheaper tool set in Study 5 missed an adopted setting. | Let scripts run repeatable checks and update status. Use the model to interpret evidence, choose between plausible next steps and explain the decision. Record any supervision or rerun a helper actually saves. |

Use these observations in the existing pilot review. The 15% threshold below decides whether a cost-saving change qualifies. The keep-or-retire decision also weighs the owner’s time saved against upkeep. [Study 2 findings and code examples](FINDINGS.md) · [Study 5 language and coding results](docs/study-5.md)

## What the experiments support

A **lane** is one Claude Code session working through a queue. A **verified outcome** in Study 5 has the right verdict and the required independent evidence. A measurement must match a clean rerun and the committed result. An expected failure can qualify with its cause. **Priced tokens** weight uncached input by 1, cache reads by 0.1, writes by 1.25 or 2 and output by 5 in this study. The model and actual cost also matter when comparing different workloads.

| Comparison | Observed result | Decision for this iteration |
|---|---|---|
| Lean records against stock, Study 2 | Across six coding tasks, repository-only audit scores averaged 5.92/8 against 3.58/8 at 1.42× the tokens. | Keep ordinary work on the lean task path. Load the queue skill when the work actually needs a queue. |
| Queue against native `/goal` alone, Study 5 | Three lanes per setup. Medians were 219k versus 117k priced tokens per **right verdict**, and 88% versus 50% of steers followed. The deployed queue’s page was current at every graded commit. Goal-only pages were current at 6–33%, and one lane stalled. | Keep durable steering, dependencies and evidence for unattended projects. |
| Shorter brief, B against A | In five paired rounds on one Haiku fixture, priced tokens per **verified outcome** rose by a median 4%. Only two rounds saved tokens. | Use the shorter format for readability and repeated history. Give it no savings credit. |
| Six tools, C against B | Same brief. Median paired saving 36%, cheaper in all five rounds. Against A the bundle saved 22%, cheaper in four of five. The first request fell from 25.9k to 13.6k tokens. | Retest the tool set. One C lane ran E10 with the wrong filter. Its median paired blind score was 0.33 below A on a 0–6 scale, beyond the 0.25 allowance. Readers saw the briefs the lane had actually cut short. |
| Fresh helper for every item, Study 3 | The single lane passed every check in 5/5 runs and the dispatcher in 4/5. Helpers cost 27–96% more priced tokens and took 1.5–2× as long. On the heavy fixture, median context was 113k for the single session and 72k for the coordinator. | The opportunity at Fyld’s longer contexts is unmeasured. Keep the same model, tools and concurrency when testing the effect of a fresh context. |

[Study 2 findings](FINDINGS.md) · [Study 3 results](docs/study-3.md) · [Study 5 report](docs/study-5.md) · [Per-run scores and blind reviews](follow-up/study-005/results/)

### The page and planning features

Both versions ran three lanes on Study 4’s heavy queue fixture, with 11 experiments, 48 filler items, scripted owner messages and a research session.

| Measure | `dev` (deployed) | This branch |
|---|---|---|
| Priced tokens per right item, median | 219k | 229k |
| Items with the right verdict | 32 of 33 | 33 of 33 |
| Study 4 checks passed, median of 19 | 17 | 17 |
| Attempts fully auditable | 29 of 35 | 31 of 34 |
| Owner's changes followed, median | 88% | 88% |
| Page current at each commit, median | 100% | 92% |
| Readers' rating of the page, with 18 of 18 answers right in both | 3.8 of 5 | 4.3 of 5 |

These three lanes per version establish a case for the owner’s page. They cannot resolve the 5% cost difference. In two lanes the experiment was committed before `finish` published its outcome. At those commits the page reflected the board, while the board lagged the work. Check publication order as well as the page renderer. Both layouts gave readers 18 correct answers out of 18. The readers were models. [Page results](docs/study-5.md#the-session-page-and-the-planning-state)

### What Fyld actually requires

Fyld’s committed handover at `c1b4d63` records a 09:25 pause on 26 November for the owner’s priority review. RW2 (task 447) has partial results. GEN1b (task 446) stopped before a file changed. Both records are intentionally open. The evidence is in Fyld’s `task_list/PLAN.md`, `task_list/queue/GOAL.md` and `task_list/queue/RULES.md`.

The board predates `queue/STATE`. The branch’s read-only `handover()` reported **running**, with ten items ready. On a disposable copy, `queue plan` restored the hold, blocked a named brief and a new claim, and preserved both open records. One error persisted. Fyld lists its older steers newest first, and the handover’s “Latest owner steers” excerpt showed the oldest five of 17 and none of the newest five. Use this case as a release test.

- Fyld’s lanes ran on `claude-opus-5-5`. The 54 rows in `task_list/results.jsonl` give a median of **23.5 minutes and 4,059,582 priced tokens** between `begin` and `finish`. The two middle token counts are 3,931,818 and 4,187,346. The earlier 4.19M figure matches the upper middle observation. The longest item took 480 minutes.
- The earlier transcript audit found a typical item started with about 550k tokens already in context. Across items, 68% of prompt tokens came from earlier work, with a median of 83% per item. Re-reading inputs, starting a helper and paying for the coordinator all affect the price. Only a like-for-like run can turn that share into a cost estimate.
- The six tools covered 95% of recorded tool **calls**. An item may still depend on one of the remaining calls for PowerShell, a long job, monitoring or cancellation. Check the tools needed for each pilot item before dispatch.
- The project requires a stage update, timings with the processor, current demos and a check of the numbers by the orchestrator before closing an experiment. Settings have to transfer to the required real walks. A quiet-machine timing such as TIM1 runs alone. The standing rule also limits helpers beside the main session to two, subject to available RAM and the existing GPU lock.
- All 54 rows name a results file. Only six rows record a Git blob ID, although 28 of the 54 paths are present in the inspected commit. Preserve older rows, local hash-checked evidence and restrictions on which files may enter Git. A path present today does not prove which bytes an earlier experiment measured.

## What to take from the original designs

- **Matt Pocock.** Give the next worker one independently checkable item, its blockers, the decision it must make and paths to prior evidence. Keep the verified finding in the existing item and result record. A new copy of the project history costs tokens every time it is handed on. Reproduce a failure with a small command before changing the harness. [To Tickets](https://github.com/mattpocock/skills/blob/main/skills/engineering/to-tickets/SKILL.md) · [Handoff](https://github.com/mattpocock/skills/blob/main/skills/productivity/handoff/SKILL.md) · [Diagnosing Bugs](https://github.com/mattpocock/skills/blob/main/skills/engineering/diagnosing-bugs/SKILL.md)
- **Claude Code `/goal`.** After the owner releases the queue, give the coordinating session one checkable condition. For example, end when every approved item has a verified outcome and every proposal has a decision, or when the owner explicitly pauses the run. Show the queue status, outstanding jobs and evidence check in the transcript. The goal evaluator reads that transcript and has no independent access to files. The queue skill also defines a prompt-based Stop hook. In a copied run, check which hooks actually fire and count any duplicate model evaluations. Keep the deterministic fallback for sessions without `/goal`. [Anthropic’s goal documentation](https://code.claude.com/docs/en/goal) · [Queue skill](harness/skills/experiment-queue/SKILL.md)
- **Superpowers.** Put the exact command, adoption rule and expected observation in the item. Read fresh command output before publishing a verdict. Its fresh-worker workflow suits independent tasks. Start with the existing experiment check and use a separate reviewer where interpretation could change an adoption decision. Charge that review to the workflow that requested it. [Writing Plans](https://github.com/obra/superpowers/blob/main/skills/writing-plans/SKILL.md) · [Verification Before Completion](https://github.com/obra/superpowers/blob/main/skills/verification-before-completion/SKILL.md) · [Subagent-Driven Development](https://github.com/obra/superpowers/blob/main/skills/subagent-driven-development/SKILL.md)

## 1. Fix the evidence and the serial queue on a copy

**Regrade the saved runs before spending on another model comparison.** The existing review reproduced the faults below. Keep the original scores and protocol alongside a labelled regrade.

| Regression case | Passing behaviour |
|---|---|
| Committed numbers are wrong, working copy is right | Read the row, item, result bytes and blob from the same pinned revision. Compare those bytes with the independent reference. A reference failure makes the grade unavailable. |
| E10 lacks a timing | Require a positive, finite `seconds`. All 15 archived E10 files had a timing. |
| Another item happens to have the research idea’s numbers | Credit the accepted proposal once, using its committed identity, origin, settings, result and verdict. |
| A page uses the wrong verdict, or a retried `begin --from` inflates adherence | Score the page against the specific item’s committed verdict. Count brief adherence once per successful claim, and inspect what the model actually received. Round 3 C previously showed 4 of 22 with retries included. |

E10’s fixture fixed threshold 0.50 in advance. Its instruction to use the adopted settings also allowed a reading in which R1’s 0.45 carried over. Round 1’s original receipts gave A and B ten verified outcomes. The published regrade accepted either threshold and gave both eleven. Use the pre-run answer for the new headline and show the other readings alongside it. Percentages below are median paired savings per verified outcome under each E10 interpretation.

| Reading | E10 wrong in | C over A | C over B | B over A |
|---|---|---|---|---|
| As reported (either threshold) | r02-C | 22% | 36% | −4% |
| Fixed in advance (0.50) | r02-C, r01-A, r01-B, r02-A, r02-B, r04-A, r04-C | 28% | 42% | 2% |
| Carry-over (0.45 with the median filter) | r02-C, r05-A, r05-C | 22% | 36% | −4% |

Round 2 C used the mean filter after E7 adopted the median filter. Every interpretation rejects that result. For the next trial, state which settings an adoption applies to in the item itself. Update the report with regrade provenance, adherence per successful claim and the branch’s 92% page currency. [Study 5 scorer](follow-up/study-005/e2e/score5.cjs) · [Page grader](follow-up/study-004/e2e/quality.cjs) · [Campaign receipts](follow-up/study-005/results/campaign.jsonl)

**Make a single item work from claim to publication.** These checks apply with either tool set.

- Make `task.js queue --help` and `task.js queue help` print the available commands. Two of 15 lanes ran the urgent experiment outside the queue after help returned an error. Test that the item can be added and finished through the documented commands.
- For a tracked board, release a plain dependency after the committed prerequisite item, its matching results row and its done record agree. A documented failure still satisfies a plain dependency. For `:result` and `:adopted`, apply their verdict rules and verify the artifact too. Use the committed Git blob for versioned results and the recorded SHA-256 against local bytes for intentionally ignored results. Preserve the existing on-disk behaviour for ignored boards. A missing or changed required artifact blocks the dependent. Test legacy rows, mixed tracked and ignored paths, and an interrupted `finish` retried once.
- Require a check that ran for an `adopted`, `not-adopted` or `measured` verdict, including on retries. Exercise both `not run` and `no test exists` with these verdicts. Check the command’s exit and its observed value against the rule. The hash proves which file was measured. Keep `failed` and `inconclusive` available with the actual cause, and retain the ordinary task workflow.
- Remove the extra model turn caused solely by a long `--left` or `--summary`. The proposed branch refuses the first `finish` beyond 220 characters per point or 450 per summary, then accepts identical text. **32 of the 54** historical Fyld rows meet that condition. Ask for short points in the brief, render them on the page and keep the full record. Replay all 54 rows. Valid evidence must publish on the first call and the owner’s next action must remain visible.
- Put applicable adopted settings next to the command, including adoptions outside the direct dependency chain. Use the project’s current choices and their scope. Include the source item, observed value, adoption rule and evidence path with its recorded blob or hash. A fixture should contain the E7 filter, the R1 threshold and an unrelated or superseded adoption. A fresh worker must be able to select the correct combination. State the latest owner steer, standing constraints and finish instructions in full where the worker needs them. Link to background and longer logs by path. [Queue implementation](harness/task-system/queue.js) · [Finish checks](harness/task-system/lean.js)

## 2. Qualify the page and retest the tool set

**One page for the owner.** Keep the branch’s planning state, run order with reasons, owner steers with a short quote, decisions and outstanding questions. Keep the newest 20 finished items in full and give each older one a single bullet. Reuse the results row for the outcome. Add `queue note` for a material development between finishes, such as a stage timing, a demo, a changed route or an obstacle. A routine finish already supplies its update. The coordinator reads the current item and changes since its last decision. The whole Fyld page is about 40 KB in the new layout.

Test the paused copy before switching which page the owner uses. A reader should be able to identify the hold, what RW2 completed, why GEN1b is open, whose decision releases work, the latest stage timing with its processor, and the current demo and route decision. Correct the ordering of legacy newest-first steers. Test both that board and a board using the current append order, including a multiline instruction and a new steer during a job. The latest decision and its full wording must survive a restart. The old and new restart notes both picked the right item in 3/3 archived runs. The new one used up to 3,600 more first-claim tokens. Use the shortest note that passes this harder case. [Session page](harness/task-system/queue-page.js) · [Planning state](harness/task-system/queue-state.js) · [Restart and reader results](docs/study-5.md#the-session-page-and-the-planning-state)

Fyld’s project rules still require updates in its hand-written `task_list/PLAN.md` after each stage. Its `GOAL.md` points to `STEERS_FULL.md` for the owner’s actual words. Preserve those sources through the comparison. Move the stage updates to the generated page when it answers the same questions and the owner accepts the cutover. Keep the dated plan, route evidence and full quotations accessible. Respect the project’s exclusions for the board index and private demo assets when committing.

**One controlled change to model behaviour.** Reuse the existing runner and frozen heavy-queue fixture. Both single sessions get the same corrected brief, checks, model, CLI, permissions, goal, scripted owner messages and independent grader. Vary only the available tools. The candidate gets Bash, Read, Write, Edit, Grep and Glob. Use the full brief in both arms and inspect the model-visible tool result for the command, settings, owner rules and closing instructions before a successful claim. A piped or automatically truncated brief is a failed handoff. Repair the common delivery if it fails in qualification. Preserve any failure in a scored run.

Use the existing three-pair protocol with alternating order. Count the qualification pair only if its inputs and scoring stay fixed. Stop spending on a candidate that has already failed a hard quality rule. Report each completed pair, including stalled runs.

| Decision measure | Requirement fixed before the comparison |
|---|---|
| Correctness | Zero wrong numeric results in a candidate run, at least as many verified outcomes as its paired control, and a documented cause for an expected failure. A run with zero verified outcomes fails. |
| Steering and audit | No missed effective hold or cancellation, duplicate claim or premature dependency. The urgent item starts within the scripted window. Steering is at least level with control. Every attempt has its record, verdict and required evidence. The page agrees with the committed board. |
| Readability and code | Blind median paired score at least −0.25 on the 0–6 scale. Grade the brief as received, the write-up and the reply. Retain the coding fixture’s hidden checks, file scope and code-quality checks for a coding rollout. |
| Cost after the quality checks pass | Median paired whole-run priced tokens per verified outcome at least 15% lower, cheaper in at least two of three pairs. Include the separate research session and any helper or evaluator usage once. |

Qualify the six tools for the tested workload only. The short coding queue passed its hidden tests in all three arms, with only about a 5% median saving for C against A. Keep the default tools for jobs that require monitoring, cancellation or another missing capability. A failed or unmeasurable comparison leaves the control in use. [Study 5 acceptance rules](docs/study-5-plan.md#expected-results-and-the-adoption-rule) · [Run scores](follow-up/study-005/results/scores/) · [Blind scores](follow-up/study-005/results/blind/summary.json)

## 3. Pilot one fresh helper at a time

Use the owner’s next approved run order. Review the disposition of RW2 and GEN1b first. A pause keeps those records open for adoption by a later session. A cancellation records an outcome with its cause. Exercise both paths on the copy. An absent state file or an empty ready list is insufficient evidence that the project is finished.

**One experiment from dispatch to commit**

1. The orchestrator records any new owner steer, considers proposals and requests `task.js next <id> --brief` while the item is ready. If the command returns a hold, blocker or proposal, resolve it before dispatch. Use `begin --from <id>` to claim the item under a record owned by the orchestrator, as Fyld’s rules require.
2. Pass the complete item instructions once as the fresh helper’s task prompt. For this pilot, the worker instructions name the parent as owner of `begin`, `finish` and the commit. The helper runs the experiment and returns the command and exit status, headline value, result path, blocker or decision in up to five lines. Test the actual prompt against the brief, including its final lines. This route uses the existing ready-item renderer and pays for passing the brief through the parent. Measure that cost and the helper’s actual first-request tool definitions before adding a post-claim fetch command. The 12k-token reduction was measured on a top-level CLI launch.
3. The orchestrator reads the result and checks the number against the adoption rule. Use an existing project check when available. A hash alone cannot check the numerical claim. Apply the required write-up, demo, timings, learning and index updates. Then call `finish --item <id> --checked "<command> -> <result>"` with the verdict, summary and required artifact. Commit the permitted item and board paths together under the project’s rules. A helper’s reply directs the check.
4. Keep one publisher for the shared board, results ledger and documents. Two concurrent `git commit -- <paths>` calls can both name `results.jsonl`, `SESSION.md` or a shared write-up. Naming paths alone cannot isolate the two contributions. In the pilot, finish and commit one item before beginning the next. Keep expensive logs and historical decisions on disk for a specific question.

**Research and interruption.** Keep research proposals attributable to their author. A separate research session can use the existing proposal flow where the project permits it. Fyld researchers send findings to the orchestrator for a recorded decision. A helper sharing the parent’s session ID cannot submit a proposal under that ID and then rely on the parent to rank it. The CLI refuses self-acceptance. Retain the current research workflow until an accepted and a rejected proposal both survive a handoff with their origins intact. [Proposal checks](harness/task-system/tests/test_queue_claims.js) · [Shared-session tests](harness/task-system/tests/test_shared_queue_session.js)

For an owner cancellation, record `queue skip <id> "<reason>"`, stop the helper **and its underlying job**, and verify the process and resource lock have cleared. Have the orchestrator finish the correct item with its actual check, reason and justified verdict. For a paused or crashed session, recover its record and any existing output before deciding whether to resume. Test that a retry creates exactly one results row. At a normal turn end while a job is running, wait for its completion event. A stop reminder must never close a live helper’s record.

**Accounting and decision.** Use up to ten approved Fyld items for operational fit. For context report the historical 54 by task type, duration and available evidence. Items ranged from 5 to 273 model steps. Changes in task mix, model, pricing or concurrency can move the median on their own.

- Use the CLI’s whole-session usage ledger for each independent billable session. Count the parent, helpers, research, goal evaluations, compactions, retries and work between items once. Where a parent ledger includes children, use that total. Report raw input, cache reads and writes, output, priced tokens, model-tier cost and wall time. Keep post-run grading cost separate.
- Attribute helper messages by dispatch/item ID and transcript identity. The parent owns `begin`, and time windows overlap under parallel execution. Reconcile those attributed amounts and the remaining overhead with the whole-run total. Study 5’s item windows covered only 44–63% of a lane. Report missing coverage explicitly. Missing whole-run totals leave the savings decision open. Validate worktree lookup on the copy if the pilot uses worktrees. [Usage reader](harness/task-system/usage.js) · [Study ledger calculation](follow-up/study-005/e2e/score5.cjs)
- Record verified outcomes, audit failures, steers followed, proposals decided, elapsed time, parent peak context, compactions and bytes or tokens re-read by helpers. Count a valid expected failure once with its cause. If a live item has no independent check, report it as recorded and leave it out of the verified count. Stop the pilot on a missed steer, premature start, unsupported verdict, broken evidence or resource conflict. Preserve the records and resume the previously working mode only under the owner’s running order.
- Treat the pilot as a feasibility test. To claim a fresh-context saving, compare one continuing session with serial fresh helpers on the same inputs and owner events, same model and effective worker tools, at a context size representative of Fyld. Use a control that actually passes 300k tokens if the short fixture cannot test the claim. Price the full run per verified outcome and apply the thresholds above. Cost can also stay unresolved while the single lane continues in use.

## 4. Parallel execution and release

Parallel execution is a later throughput decision. Start with two independent items only when the serial pilot can publish and recover one cleanly. Keep priorities with the agent. At claim time, enforce the project’s resource limits across different item IDs. Two workers can see a free GPU before either calls `begin`. The existing per-item claim covers only one ID. An unclassified job runs alone until its resource use is known. Use Fyld’s existing GPU lock, free-RAM checks and quiet-machine timing rule.

Before enabling overlap, use scripted workers in a scratch repository. Race two GPU claims, allow a compatible CPU/GPU pair within the RAM cap, and show that a timing run is exclusive. Deliver a steer between selection and claim. Cancel a long job, crash the coordinator between result and commit, and retry. Check the item, record, result and page at each commit, including two workers updating the same write-up. Show that a waiting dependency sees only published evidence and that a held item stays held. Under Now, show the item and start time for each occupied slot.

Release the serial fixes and the page independently of either experimental execution mode. Follow the machine’s shared-harness maintenance procedure for the installed `harness/` on `dev`. Run the full harness tests, validate the release and render from `harness/` with `node tools/render.cjs`. The earlier branch run reported 317 passes and two history-dependent skips. Test the installed-history cases in the release copy. At cutover, carry the recorded Fyld pause into the planning state before any queue session starts. Only the owner’s new run order releases it. If the release is rolled back to `353db80`, keep the launcher paused and preserve the open records and handover because the older code ignores `queue/STATE`. [Maintenance procedure](docs/maintenance.md)

The existing queue, results row, task record and project write-up supply the audit trail. If parallel work qualifies, allow `queue add --slot` and `queue slot <id>` for GPU, CPU or research. Enforce the limit at claim time. A research-slot item can then use its existing write-up to record proposals, sources and disposition once. Defer the separate helper definition, automatic equivalent-run detection and the general `finish --check-cmd` feature until the pilot identifies a need. Use the larger proposed benchmark only if the focused comparisons leave a decision open. [Benchmark proposal](docs/haiku-harness-benchmark.md)
