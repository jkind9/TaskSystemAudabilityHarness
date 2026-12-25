# Queue session

<!-- task.js plan: start -->
## Project goal

Make the harness easier to read and maintain. Trace each decision to checked evidence. Compare accuracy and token use fairly with dev.

## Session target

After release, test steps 1 to 7 in isolation. Freeze the build, compare with dev c423e6b and audit both. Rehearse step 8 only after adoption and owner approval.

## Done looks like

Report the scores, audit, costs, limitations and one recommendation. Require a passing final check, verified evidence and ADOPT. Otherwise keep dev. Deployment needs separate approval.

<!-- task.js plan: end -->

## Queue status

Queue: 0 ready, 0 taken, 10 waiting, 14 done. So far: 14 items, 1,212 min, token usage unmeasured.

## Latest changes

- Released the hold. If next-decision is not adopt, add a new round: web research, improvements, retest. The 40 million cap covers the first pass; each later round gets its own cap, written on the board before it starts.
- Task 179 keeps the pause, holds the closed analysis, separates the estimate from launch limits and requires matched evidence, an audit and blind reading before adoption. The old release and round budgets apply only to the archived plan.
- Skipped the four superseded items. The owner released the isolated build on this PC. All evidence and spending holds remain.
- For the disposable upgrade tests, keep current Codex approval rules active. Flag older backups for review and keep them inactive until removal. No permission to install on a live home.

## Now

- nothing running

## Done, newest first

- **build-lists Step 7: load a saved list as queue items**: adopted (2026-12-25 14:06, task 194, 6 min). Keep 8c2176d. Three interrupted loads restored all five items. Failed review two remained visible. Both agreed actions were added once. Results: docs/harness-investigation/build/build-lists.md.
- **build-hold Step 6: hold back work after an unclear result**: adopted (2026-12-25 14:00, task 193, 3 min). Keep 62d7101. Failed and unclear results held dependent work. All 13 scripted behaviours now pass. Results: docs/harness-investigation/build/build-hold.md.
- **build-resume Step 5: resume interrupted work**: adopted (2026-12-25 13:57, task 192, 3 min). Keep f55c319. All three recoveries needed the page and preserved the saved work. Results: docs/harness-investigation/build/build-resume.md.
- **build-flatten Limit every function to three nested levels**: adopted (2026-12-25 13:55, task 191, 55 min). Keep fa2831a. No function exceeds three levels across 1,844 functions. Storage and assignment are separate. Results: docs/harness-investigation/build/build-flatten.md.
- **build-cut-commands Step 4: retire the eight old commands**: adopted (2026-12-25 13:00, task 190, 29 min). Keep the eight command cuts and retire 48 unused hooks through 043f2a8. Production code fell from 26,366 to 18,028 lines. Results: docs/harness-investigation/build/build-cut-commands.md.
- **build-cut-extras Step 4: move optional tools out of routine use**: adopted (2026-12-25 12:31, task 189, 33 min). Keep the optional tools separate through 7e1e72e. Routine code fell from 28,770 to 26,366 lines. The full tree grew by 81 lines. Results: docs/harness-investigation/build/build-cut-extras.md.
- **build-cut-catalogue Step 4: remove bundled skills, agents, commands, rules and styles**: adopted (2026-12-25 11:58, task 188, 30 min). Keep five cuts through 9ef56f6. They removed 534 files. All 15 standard upgrades preserved personal settings in both clients. Results: docs/harness-investigation/build/build-cut-catalogue.md.
- **build-cut-guide Step 4: fold the queue guide into help**: adopted (2026-12-25 11:25, task 186, 25 min). Keep 64b196d. Reading fell by 831 estimated tokens. Three of three upgrades kept current approvals and restored seven original files. Results: docs/harness-investigation/build/build-cut-guide.md.
- **build-warnings Step 3: warn about size and nesting**: adopted (2026-12-25 11:00, task 185, 18 min). Keep 51edecf and 4f34a14. One warning per oversized file or deep function. Four early returns gave none. Results: docs/harness-investigation/build/build-warnings.md.
- **build-scan Step 3: simplify the file scan**: adopted (2026-12-25 10:42, task 184, 3 min). Keep 9a9ad53. Three runs found the same two files among eight. Scan nesting fell from four levels to two. Results: docs/harness-investigation/build/build-scan.md.
- **build-reports Step 2: put the next action first in reports**: inconclusive (2026-12-25 10:38, task 183, 989 min). Keep the original reports. Both changes were reverted. The retry passed 12 direct checks but failed the full suite on a hook that passed separately. Results: docs/harness-investigation/build/build-reports.md.
- **build-links Step 1: repair commit links**: adopted (2026-12-24 18:09, task 182, 5 min). Keep 10ec75b for local work. Three checks found the original after replacement and deletion. Results: docs/harness-investigation/build/build-links.md.
- **build-messages Fix the two faulty messages**: adopted (2026-12-24 18:04, task 181, 6 min, finish refused 1 time). Keep 1020adf. Both message tests passed and the two history tests still need a standalone clone. Results: docs/harness-investigation/build/build-messages.md.
- **build-setup Make the working copy**: adopted (2026-12-24 17:57, task 180, 7 min, finish refused 1 time). Both clean trees matched the pinned start. The comparison reproduced the known gaps. Fix the two messages next. Results: docs/harness-investigation/build/build-setup.md.

## Next

- nothing ready

## Waiting on you

- build-links-replay Step 1: replay the 85 saved records: run this on the first PC, which holds the private records
- build-reports-read Step 2: the owner times the paired reports: time the eight reports on a private copy of tools/redesign/2-language/read.md and record the actions
- gate-setup Check the benchmark set-up: confirm first PC and approve both Luna launch thresholds (60M and 55M) including in-flight usage
- gate-reading The owner compares eight hidden pairs: read private/gate-reading.md and write A, B or tie after each pair
- build-boards Step 8: rehearse the board move: approve a board migration rehearsal after adoption

## Waiting on other items

- gate-text Compare with dev without a model, then freeze: waits on build-lists (needs adopted: docs/harness-investigation/build/build-lists.md is not committed yet), build-links-replay (needs adopted), build-reports-read (needs adopted)
- gate-answers Compare answers and tokens with dev: waits on gate-setup (needs adopted)
- gate-audit Trace both builds from reports to saved evidence: waits on gate-answers (needs a result)
- gate-coding Compare coding with dev: waits on gate-setup (needs adopted)
- gate-decision Decide: adopt, reject or keep dev: waits on gate-answers, gate-audit, gate-coding, gate-reading

## Skipped

- final-owner-read The owner reads six reports: The blind reading of eight pairs replaces the old six reports.
- next-decision Decision: adopt, reject or inconclusive: The frozen comparison with dev replaces the starting build decision.
- r2-analysis Round 2: two more queues of unseen analysis: The owner prohibited this run. The second round is closed.
- r2-decision Round 2: decision: The closed round cannot support a release decision. The new gate replaces it.

## Standing rules

Read PROJECT_PLAN.md, this page and the item brief before claiming work. Record any conflict and hold the affected work.
Only one PC runs this queue. Wait for explicit release and a decision on final-owner-read, next-decision, r2-analysis and r2-decision. Never start these closed-round items.
Use the installed task command in candidate for the board. Make build changes only in private/redesign-build on redesign from 1c82b25. Leave the live harness and unrelated changes alone.
While the owner is away, limit work to research, tests in experiment folders, documentation and visualisations. Installation, moving live boards, pushing and merging each need permission.
Take one build change at a time. Commit it in the private copy. Run the step comparison against its parent, the full suite and the direct test. Repeat order or timing checks three times. Keep all outcomes.
On a regression or unclear change, revert only that change and verify the retained tree. Missing setup or evidence holds the decision. Never revert the starting point or a frozen build.
A plain wait orders work. Check actual prerequisite verdicts and committed bytes. The live tool can offer an inconclusive :result. Never bypass a failed check by removing a wait.
For each item save docs/harness-investigation/build/<id>.md. Give the action, reason and limit first. Link the request, inputs, exact commits, commands, exits, outputs, counts and keep or revert decision. Separate verified facts, claims and gaps.
Write one idea per sentence. Name versions by role. Cite counts with denominators. Keep diagnostics in logs. Use the four required closing lines. Never publish credentials or private inputs.
Give each part one job. Use direct names, early returns and at most three nested decisions or loops in new code. Test behaviour and observed faults. Keep production duplication blocking. Size warnings apply only to the experimental build.
Follow tools/redesign/gate/README.md. Freeze the protocol before runs. Keep rules.json unchanged. Use the same inputs and limits for both builds. Keep answers, grades and reader keys away from workers.
Test workers use GPT-6 Luna or Claude Haiku 5.5 only. The comparison uses Luna only. Start at most four workers in total and none below 3.5 GiB free. Run the campaigns in sequence.
No paid work before the first PC passes setup and the owner approves both launch thresholds and in-flight usage. Estimate 102M tokens. Launch thresholds total 115M. Record all usage, failures, exclusions and retries.
Only recommend adoption if the final static checks, audit and judge all pass. Missing proof or disputed findings keep dev. A recommendation grants no deployment permission.

## History

87 archived items. 66 saved results. [Queue archive](queue/archive/) · [Archived sessions](archive/queue-plans/) · [Results ledger](results.jsonl).
