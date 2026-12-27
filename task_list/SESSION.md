# Queue session

<!-- task.js plan: start -->
## Project goal

Make the harness easier to read and maintain. Trace each decision to checked evidence. Compare accuracy and token use fairly with dev.

## Session target

Finish the model-free part of the Conductor trial. Clear the owner checks on steps 1 to 7. Freeze the build, compare it with dev c423e6b and audit both. Rehearse step 8 only after adoption and owner approval.

## Done looks like

Report the scores, audit, costs, limitations and one recommendation. Require a passing final check, verified evidence and ADOPT. Otherwise keep dev. Deployment needs separate approval. The trial ends with a keep or drop decision for each addition.

<!-- task.js plan: end -->

## Queue status

Queue: 3 ready, 0 taken, 15 waiting, 13 done. So far: 13 items, 1,541 min, 9,852,392 priced tokens from 11 of 13 items.

## Latest changes

- Released the hold. If next-decision is not adopt, add a new round: web research, improvements, retest. The 40 million cap covers the first pass; each later round gets its own cap, written on the board before it starts.
- Task 179 keeps the pause, holds the closed analysis, separates the estimate from launch limits and requires matched evidence, an audit and blind reading before adoption. The old release and round budgets apply only to the archived plan.
- Skipped the four superseded items. The owner released the isolated build on this PC. All evidence and spending holds remain.
- For the disposable upgrade tests, keep current Codex approval rules active. Flag older backups for review and keep them inactive until removal. No permission to install on a live home.
- Validate the review on the isolated build. Queue verified corrections before freeze. Keep all owner and evidence holds. Do not deploy or spend benchmark tokens.
- Test a separate report retry. A new timed read depends on a retained retry and the existing owner hold. Preserve the failed attempts.
- List the removed skills, agents, commands and styles before the owner decides what to keep. No restoration or removal on this PC.
- Use reviewers and progress eligible private work autonomously. Keep the inventory choice, timed reading, first PC replay and all spending and deployment holds.
- Merged the remote plan in 79b66cb. Queued the Conductor trial as seven trial items. The first four use no model. Model runs wait for an approved gain and token cap and PC. The trial never changes the build compared with dev.
- Owner holds become recorded decisions by the lead. Judge on accuracy then token use then style. Reading time is dropped. Luna and Haiku runs are approved on this PC. Installing on a live home and merging to main stay with the owner.
- Queued codex-lead-bug, to be settled before the freeze, and cross-routing after it. Astra's report that it was blocked by the environment's approval restrictions is recorded as reported and not yet reproduced.

## Now

- nothing running

## Done, newest first

- **second-look Look again at token use after the fixes**: inconclusive (2026-12-27 20:17, task 217, 477 min, 3,427,721 priced tokens). The second look did not run. The usage limit refused all four sessions that started
- **coding-grader Find a coding grader that runs without admin rights**: adopted (2026-12-27 20:16, task 210, 510 min, 8,108,757 priced tokens). The official coding grader runs in a sandbox without Docker or admin rights and tells good programs from broken ones Results: docs/harness-investigation/build/coding-grader.md.
- **trial-versions Prepare the four versions to compare**: adopted (2026-12-27 20:15, task 221, 466 min, 1,791,816 priced tokens). Four versions that differ by one added section each. All pass the suite and both clients load and use each one Results: task_list/checks/221.json.
- **fix-unreadable Do not let a stray unreadable folder stop the queue**: adopted (2026-12-27 12:28, task 220, 3 min, 245,550 priced tokens). A stray unreadable folder no longer stops the queue. One that hides tracked or listed files still does Results: docs/harness-investigation/build/fix-unreadable.md.
- **fix-citations Find commit IDs that hold no letter**: adopted (2026-12-27 12:24, task 219, 0 min). The citation check now finds commit IDs made of digits only. It had skipped about 4% of short IDs Results: task_list/checks/219.json.
- **prep-audit Write the freeze and citation checks before the runs**: adopted (2026-12-27 12:23, task 218, 2 min, 314,883 priced tokens). The freeze and citation checks are scripts fixed before any comparison run. On the first look, all 18 runs are accounted for with no wrong link Results: task_list/checks/218.json.
- **fix-group-turns Ask workers to group steps in one turn**: adopted (2026-12-27 12:20, task 216, 0 min, 131,973 priced tokens, finish refused 1 time). The rules now ask for a script and its run in one turn. It costs 30 tokens of reading. second-look decides whether it stays Results: docs/harness-investigation/build/fix-group-turns.md.
- **fix-finish-turns End a finished item in fewer turns**: adopted (2026-12-27 12:19, task 214, 11 min, 1,160,877 priced tokens). The last finish ends the queue itself, or prints one command that commits the work and then the report Results: docs/harness-investigation/build/fix-finish-turns.md.
- **prep-readers Write the blind reader script before the freeze**: adopted (2026-12-27 12:18, task 215, 2 min, 195,974 priced tokens). The reader script, its prompt, 12 planted pairs and the counting rule are fixed before any comparison run exists Results: task_list/checks/215.json.
- **style-pilot Find the report wording that readers understand best**: not-adopted (2026-12-27 12:12, task 212, 14 min, 2,145,353 priced tokens). Keep the build's wording. Three alternatives did not help readers, and the two instructions made reports about 40% longer Results: docs/harness-investigation/build/style-pilot.md.
- **fix-new-files List a new file on the open task without a command**: adopted (2026-12-27 12:07, task 213, 0 min). A new code file joins the session's only open task by itself. Existing files, several open tasks and other sessions' files are still refused Results: docs/harness-investigation/build/fix-new-files.md.
- **fix-bom Read Python files that start with a byte-order mark**: adopted (2026-12-27 12:07, task 211, 12 min, 2,235,201 priced tokens). The nesting check now reads Python files saved by PowerShell. It had skipped every script in 4 of 9 candidate sessions Results: docs/harness-investigation/build/fix-bom.md.
- **early-look Take a cheap first look at real token use**: measured (2026-12-27 12:06, task 205, 44 min, 4,926,723 priced tokens). No proven saving yet. The candidate used 0.87 times dev's tokens, but one pair carries it. Nine write refusals and extra turns after the finish are general waste to fix first Results: docs/harness-investigation/build/early-look.md.

## Next

1. codex-lead-bug Find out why Codex could not run the queue
2. practice-again Repeat the practice coding run after the unreadable-folder fix
3. trial-plan Fix the trial plan and estimate its cost

## Waiting on you

- trial-codex Run the four versions on GPT-6 Luna: sign in to a separate Codex profile for clean Luna runs. This is optional
- post-review-flow Consider multi-model reviews after adoption: approve a separate review automation project after adoption

## Waiting on other items

- second-look-2 Look again at token use after the fixes, second try: waits on practice-again
- trial-claude Run the four versions on Claude Haiku 5.5: waits on trial-plan (needs adopted)
- trial-decision Decide which trial additions to keep: waits on trial-claude
- cross-routing Let Claude Code and Codex each lead and use the other as a helper: waits on codex-lead-bug
- freeze-check Check every correction and settle the build to freeze: waits on practice-again (needs adopted), second-look-2, codex-lead-bug
- gate-text Compare with dev without a model, then freeze: waits on freeze-check (needs adopted)
- gate-setup Check the benchmark set-up: waits on gate-text (needs adopted)
- gate-answers Compare answers and tokens with dev: waits on gate-setup (needs adopted)
- gate-audit Trace both builds from reports to saved evidence: waits on gate-answers (needs a result)
- gate-coding Compare coding with dev: waits on gate-setup (needs adopted)
- gate-readers Have models read the eight hidden pairs: waits on gate-audit (needs a result)
- gate-decision Decide: adopt, reject or keep dev: waits on gate-answers, gate-audit, gate-coding, gate-readers
- build-boards Step 8: rehearse the board move: waits on gate-decision (needs adopted)

## Standing rules

Read PROJECT_PLAN.md, this page and the item brief before claiming work. Record any conflict and hold the affected work.
Only one PC runs this queue. The owner released it on 24 December 2026 and closed final-owner-read, next-decision, r2-analysis and r2-decision. Never start those four.
Use the installed task command in candidate for the board. Make build changes only in private/redesign-build on redesign from 1c82b25. Keep Conductor trial scripts in tools/redesign/8-conductor and its output in private/conductor-trial. The trial never changes the redesign branch. Leave the live harness and unrelated changes alone.
Judge on accuracy first, then token use, then style. The owner delegated every other decision on 27 December 2026. Record each one with its reason. Installing on a live home, moving a live board and merging to main still need the owner.
Push candidate and builds/redesign after each finished item. The repository is public. Search the new commits for keys, sign-in tokens and private text first.
Take one build change at a time. Commit it in the private copy. Run the step comparison against its parent, the full suite and the direct test. Repeat order or timing checks three times. Keep all outcomes.
On a regression or unclear change, revert only that change and verify the retained tree. Missing setup or evidence holds the decision. Never revert the starting point or a frozen build.
A plain wait orders work. Check actual prerequisite verdicts and committed bytes. The live tool can offer an inconclusive :result. Never bypass a failed check by removing a wait. An adopted verdict is a claim. Where a saved number meets a limit, finish with --run on a script that reads the saved file.
For each item save docs/harness-investigation/build/<id>.md. Give the action, reason and limit first. Link the request, inputs, exact commits, commands, exits, outputs, counts and keep or revert decision. Separate verified facts, claims and gaps.
Write one idea per sentence. Name versions by role. Cite counts with denominators. Keep diagnostics in logs. Use the four required closing lines. Never publish credentials or private inputs.
Give each part one job. Use direct names, early returns and at most three nested decisions or loops in new code. Test behaviour and observed faults. Keep production duplication blocking. Size warnings apply only to the experimental build.
Follow tools/redesign/gate/README.md. Freeze the protocol before runs. Keep rules.json unchanged. Use the same inputs and limits for both builds. Keep answers, grades and reader keys away from workers.
Test workers use Claude Haiku 5.5 or GPT-6 Luna only. The comparison with dev uses Haiku. Luna may read and judge text but not run a build, because its normal profile loads the live guide. Start at most four workers in total and none below 3.5 GiB free. Run the campaigns in sequence.
One lead session owns the plan and checks the combined result. Only the lead delegates. Give each helper one ready item, its own files and one check. It must claim the item before writing.
After a failure name the cause before retrying the affected work. If the same failure returns, try a different check or record it inconclusive. Continue unrelated work.
Set a token cap before every model run and stop at it. Haiku and Luna use is approved. No other paid model may be a test worker.
Record all usage, failures, exclusions and retries.
Only recommend adoption if the final static checks, audit and judge all pass. Missing proof or disputed findings keep dev. A recommendation grants no deployment permission.

## History

123 archived items. 92 saved results. [Queue archive](queue/archive/) · [Archived sessions](archive/queue-plans/) · [Results ledger](results.jsonl).

## Stage updates

### claude-resume-2026-12-27

Claude stopped at the five-hour limit. Logs give 15:00 London as the reset on 27 Dec. On return check queue status --full and git status. Keep the uncommitted files and prior attempts. Resume the existing records in task_list/open. If the previous session has ended, adopt each by ID as needed. Logs below are under private/redesign-logs/. No final reports found for these three items. Start with model-free task 221 trial-versions. private/conductor-trial/versions.json exists. trial-versions/suite-2.log through suite-4.log each show 369 passed, 2 skipped, 0 failed. Check baseline evidence, adjacent diffs, both clients in throwaway homes and reading costs before reporting. Preserve the untracked trial.cjs. For 217 second-look, run.log ended with no complete pairs on c423e6b vs 2f06f5c. Check saved campaigns and remaining budget before any retry. Account for all 18 sessions. For 210 coding-grader, calibrate-2.log, practice.log and grade-1.log exited 0. practice-2.log stopped at the limit on etl_pipeline and file_backup for both builds. Check saved results before retrying incomplete practice work. Keep the eight reserved problems closed. Respect existing spending and owner holds.

### trial-versions-expect

Expected: each addition costs 100 to 200 tokens of reading, only core/AGENTS.md differs between neighbours, and all four versions pass the suite and work for both clients. Proved wrong if any other file differs, a suite test fails or a client does not load the added text.

### fix-unreadable-expect

Expected: no change in the text to read. A practice session with a stray unreadable folder closes both items. Proved wrong if begin or finish still refuses for an untracked, unlisted folder, or if either accepts one that hides a tracked or listed file.

### second-look-expect

Expected: no refused write for a new file, about 16 to 18 turns per session on the candidate against 19.6 before, 0.70 to 0.90 times dev's tokens over the complete pairs, and a mean score within 0.4 of dev's. Proved wrong by any refusal of a new file, more than 19 turns, a ratio above 0.90, or a mean score more than 0.4 below dev's. Cap 35 million.

### fix-group-turns-expect

Expected: about 25 more tokens to read and one to three fewer turns per session in second-look, with no fall in scores. Proved wrong if second-look shows as many turns as the first look after allowing for the removed refusals, or a lower mean score than dev.

### fix-finish-turns-expect

Expected: the text to read in the scenario falls or rises by under 60 tokens, because the end report moves from next to finish. Sessions should need one or two turns after finish instead of up to four. Proved wrong if the scenario text rises by more, or if second-look still shows git status or next after finish in most sessions.

### style-pilot-expect

Expected: the four wordings score within 5 points of each other, because Haiku already leads with the result, so the build stays as it is. Proved wrong if a wording beats the current one on a paired sign-flip test across the 12 cases, after correcting for three comparisons, with no more wrong actions and no more lost limits. Cap 8 million tokens.

### fix-bom-expect

Expected: no change in the text to read and no other test affected. Proved wrong if a marked file still comes back unread, or if any suite test changes.

### coding-grader-expect

Expected: the runner's local environment works in WSL without Docker or root, and an unprivileged namespace can cut off the network and the Windows drives. Three gradings of each practice program give the same counts. Proved wrong if counts differ, if a good and a broken program score alike, or if graded code can read a Windows file or open a connection.

### trial-cases-expect

Expected: the grader accepts 15 of 15 good states and rejects 15 of 15 bad ones and all 15 untouched starts, in three identical rounds. Most likely to go wrong: a pause case that a worker could pass by doing nothing. Proved wrong by any mismatch, or by hidden check text found in a worker folder.

### fix-verdict-expect

Expected: with a named check, all 9 verifier cases and the two direct cases behave as required, and items without one do not change. Text to read rises by under 60 tokens. Proved wrong by any miss in gate-check.cjs, any suite failure or a STOP from the step comparison.

### decision-trial-gate-1

trial-gate is not adopted: a verifier that skips its check can still release work. trial-versions, trial-plan and freeze-check now wait on fix-verdict:adopted instead, which is a stricter wait. Correction to the trial-gate report: no prediction was written down before its first run. The script held only the required outcome for each case.

### early-look-expect

Expected: over the nine pairs the candidate uses 0.95 to 1.15 times dev's tokens, because a session's cost is mostly the conversation being reread each turn, not the guide. Proved wrong if the summed ratio is 0.90 or lower, or above 1.15. Cap 35 million.

