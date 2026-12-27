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

Queue: 6 ready, 0 taken, 15 waiting, 8 done. So far: 8 items, 52 min, token usage unmeasured.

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

- nothing running

## Done, newest first

- **audit-old-suite Classify failures from the old tests**: adopted (2026-12-26 10:08, task 202, 4 min, finish refused 1 time). Accept the failure inventory. All 112 old failures across 25 files have identified causes. Ten failures represent whole files. Results: docs/harness-investigation/build/audit-old-suite.md.
- **check-tagged Check both skipped version tests on a copy with the real tags**: adopted (2026-12-26 10:03, task 201, 3 min). Accept both version checks. Each passed in three tagged copies per runtime. One wrapper misread the Node 24 output. Results: docs/harness-investigation/build/check-tagged.md.
- **retry-reports Retry action-first reports in isolation**: adopted (2026-12-26 10:00, task 200, 13 min). Keep b7b0d04 for timing. Reverted the first retry after losing a purpose. Fixed pasted headings and retained all limits. Results: docs/harness-investigation/build/retry-reports.md.
- **fix-style-upgrade Retire only the old managed writing style on a folder change**: adopted (2026-12-26 09:46, task 199, 10 min). Keep f7f8aa2. All six upgrades cleared the obsolete default. Personal styles and rollback passed. Results: docs/harness-investigation/build/fix-style-upgrade.md.
- **fix-install-guide Correct the installation and update instructions**: adopted (2026-12-26 09:36, task 198, 3 min). Keep 9a77de8. The install and update commands resolve and passed validation in three disposable homes. Results: docs/harness-investigation/build/fix-install-guide.md.
- **test-list-loader Document and test the saved list loader**: adopted (2026-12-26 09:33, task 197, 3 min). Keep c29a7a3. The documented command worked from a scratch installation and the new test covers conflicting waits. Results: docs/harness-investigation/build/test-list-loader.md.
- **fix-result-help Explain when a result can release dependent work**: adopted (2026-12-26 09:29, task 196, 9 min). Keep f908598. Both guides and queue help explain the hold. The final script passed against dev. Results: docs/harness-investigation/build/fix-result-help.md.
- **review-intake Validate the parallel review of the isolated build**: adopted (2026-12-26 09:20, task 195, 7 min). Verified the review of 8c2176d and queued the corrections. The comparison stopped on wording. Do not deploy. Results: docs/harness-investigation/build/review-intake.md.

## Next

1. early-look Take a cheap first look at real token use
2. keep-list Record which removed features stay out
3. style-pilot Find the report wording that readers understand best
4. trial-gate Test whether a wrong verdict can release dependent work
5. trial-cases Build the trial cases and an outside grader
6. coding-grader Find a coding grader that runs without admin rights

## Waiting on you

- trial-codex Run the four versions on GPT-6 Luna: sign in to a separate Codex profile for clean Luna runs. This is optional
- post-review-flow Consider multi-model reviews after adoption: approve a separate review automation project after adoption

## Waiting on other items

- trial-versions Prepare the four versions to compare: waits on trial-gate (needs adopted)
- trial-plan Fix the trial plan and estimate its cost: waits on trial-gate (needs adopted), trial-cases (needs adopted), trial-versions (needs adopted)
- trial-claude Run the four versions on Claude Haiku 5.5: waits on trial-plan (needs adopted)
- trial-decision Decide which trial additions to keep: waits on trial-claude
- freeze-check Check every correction and settle the build to freeze: waits on early-look, keep-list (needs adopted), style-pilot, trial-gate
- gate-text Compare with dev without a model, then freeze: waits on freeze-check (needs adopted)
- gate-setup Check the benchmark set-up: waits on gate-text (needs adopted)
- gate-answers Compare answers and tokens with dev: waits on gate-setup (needs adopted)
- gate-audit Trace both builds from reports to saved evidence: waits on gate-answers (needs a result)
- gate-coding Compare coding with dev: waits on gate-setup (needs adopted), coding-grader
- gate-readers Have models read the eight hidden pairs: waits on gate-audit (needs a result)
- gate-decision Decide: adopt, reject or keep dev: waits on gate-answers, gate-audit, gate-coding, gate-readers
- build-boards Step 8: rehearse the board move: waits on gate-decision (needs adopted)

## Skipped

- review-inventory Decide which removed features to keep: The owner delegated the choice on 27 December. keep-list records it.
- build-links-replay Step 1: replay the 85 saved records: The 85 private records are on a PC the owner will not use for this. gate-audit opens every candidate citation in 128 new runs instead. The 79 exact and 6 uncited result stays unverified.
- build-reports-read Step 2: the owner times the paired reports: The owner will not time reports. It also waited on build-reports, which ended inconclusive. style-pilot measures the reports by reader accuracy instead.
- retry-reports-read Time the eight reports after the retry: The owner said timing matters less than token use, style and accuracy. style-pilot measures the reports by reader accuracy instead.
- review-ready Verify every correction before requesting a freeze: Its two owner checks are replaced. freeze-check does the rest.
- gate-reading The owner compares eight hidden pairs: The owner will not read the eight pairs. gate-readers has models read them blind and reports the choices as model preferences.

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

105 archived items. 80 saved results. [Queue archive](queue/archive/) · [Archived sessions](archive/queue-plans/) · [Results ledger](results.jsonl).
