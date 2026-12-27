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

Queue: 1 ready, 4 taken, 15 waiting, 4 done. So far: 4 items, 28 min, 1,364,181 priced tokens.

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

## Now

- early-look Take a cheap first look at real token use (task 205)
- fix-bom Read Python files that start with a byte-order mark (task 211)
- style-pilot Find the report wording that readers understand best (task 212)
- coding-grader Find a coding grader that runs without admin rights (task 210)

## Done, newest first

- **trial-cases Build the trial cases and an outside grader**: adopted (2026-12-27 11:45, task 209, 10 min, 526,360 priced tokens). The grader accepts all 15 good states and rejects all 15 bad ones and all 15 untouched starts in three rounds, and no worker folder holds an answer Results: task_list/checks/209.json.
- **fix-verdict Let a queue item name the check that decides its verdict**: adopted (2026-12-27 11:42, task 208, 8 min, 543,071 priced tokens). An item can name the command that decides its verdict. With one named, a wrong or empty check no longer releases dependent work. Text to read rose by 18 tokens to 55% of dev's Results: docs/harness-investigation/build/fix-verdict.md.
- **trial-gate Test whether a wrong verdict can release dependent work**: not-adopted (2026-12-27 11:33, task 207, 7 min, 339,158 priced tokens). A separate scripted check held B in all six bad cases. But a verifier that skips its script, or runs one that checks nothing, still released B after a 9 against a limit of 2 Results: docs/harness-investigation/build/trial-gate.md.
- **keep-list Record which removed features stay out**: adopted (2026-12-27 11:25, task 206, 3 min, 306,779 priced tokens). 239 skill folders, 50 agents, 83 commands and 1 style stay out; the add-back instruction showed 7 of 7 items in both assistants in a throwaway home, 0 of 7 before Results: task_list/checks/206.json.

## Next

1. trial-versions Prepare the four versions to compare

## Waiting on you

- trial-codex Run the four versions on GPT-6 Luna: sign in to a separate Codex profile for clean Luna runs. This is optional
- post-review-flow Consider multi-model reviews after adoption: approve a separate review automation project after adoption

## Waiting on other items

- fix-new-files List a new file on the open task without a command: waits on fix-bom
- trial-plan Fix the trial plan and estimate its cost: waits on trial-versions (needs adopted)
- trial-claude Run the four versions on Claude Haiku 5.5: waits on trial-plan (needs adopted)
- trial-decision Decide which trial additions to keep: waits on trial-claude
- freeze-check Check every correction and settle the build to freeze: waits on early-look, fix-bom (needs adopted), fix-new-files, style-pilot
- gate-text Compare with dev without a model, then freeze: waits on freeze-check (needs adopted)
- gate-setup Check the benchmark set-up: waits on gate-text (needs adopted)
- gate-answers Compare answers and tokens with dev: waits on gate-setup (needs adopted)
- gate-audit Trace both builds from reports to saved evidence: waits on gate-answers (needs a result)
- gate-coding Compare coding with dev: waits on gate-setup (needs adopted), coding-grader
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

119 archived items. 88 saved results. [Queue archive](queue/archive/) · [Archived sessions](archive/queue-plans/) · [Results ledger](results.jsonl).

## Stage updates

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

